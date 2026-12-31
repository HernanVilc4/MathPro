"""Parámetros pedagógicos y del sistema, modificables desde administración."""
import re

from rest_framework.exceptions import ValidationError

from .models import Parametro

# clave: (grupo, descripción, valor por defecto)
PARAMETROS = {
    "umbral_en_proceso": ("Niveles", "Porcentaje mínimo para el nivel En proceso", 50),
    "umbral_logrado": ("Niveles", "Porcentaje mínimo para el nivel Logrado", 70),
    "umbral_destacado": ("Niveles", "Porcentaje mínimo para el nivel Destacado", 85),
    "evidencia_minima": ("Motor adaptativo", "Respuestas necesarias para considerar suficiente la evidencia de dominio", 5),
    "ventana_evidencia": ("Motor adaptativo", "Respuestas recientes que se usan para calcular el dominio", 20),
    "decaimiento_evidencia": ("Motor adaptativo", "Peso relativo de cada respuesta respecto de la siguiente más reciente (0 a 1)", 0.9),
    "peso_pretest": ("Motor adaptativo", "Peso del pretest frente a una respuesta de práctica", 2),
    "topes_dificultad": ("Motor adaptativo", "Dominio máximo alcanzable con ejercicios básicos, intermedios y avanzados", [70, 90, 100]),
    "ejercicios_practica": ("Motor adaptativo", "Cantidad de ejercicios de una práctica independiente", 10),
    "regla_refuerzo_hasta": ("Motor adaptativo", "Porcentaje máximo de aciertos que activa refuerzo básico", 49),
    "regla_practica_hasta": ("Motor adaptativo", "Porcentaje máximo de aciertos que asigna otra práctica", 79),
    "regla_avance_hasta": ("Motor adaptativo", "Porcentaje máximo de aciertos que permite avanzar sin reto", 99),
    "desaprobadas_para_alerta": ("Motor adaptativo", "Prácticas desaprobadas seguidas que cambian la estrategia y avisan al docente", 3),
    "dias_repaso": ("Repasos", "Días de espera entre repasos espaciados", [1, 3, 7, 14, 30]),
    "repasos_para_superar": ("Repasos", "Repasos correctos en días distintos para dar un error por superado", 2),
    "segundos_inactividad": ("Tiempo activo", "Segundos sin interacción tras los que se pausa el registro", 120),
    "meta_diaria_min": ("Tiempo activo", "Minutos diarios recomendados", 30),
    "dias_sin_ingresar": ("Alertas", "Días sin ingresar o sin practicar que generan una alerta", 7),
    "errores_recurrentes": ("Alertas", "Errores pendientes en un desempeño que generan una alerta", 5),
    "caida_rendimiento": ("Alertas", "Caída en puntos porcentuales entre prácticas recientes que genera una alerta", 25),
    "sesiones_bajo_progreso": ("Alertas", "Prácticas seguidas sin mejora que generan una alerta", 5),
    "xp_maximo_diario": ("Gamificación", "Puntos de experiencia máximos por prácticas y por el juego en un día", 250),
    "exigir_diagnostico": ("Evaluaciones", "Exigir el pretest antes de abrir la ruta personalizada", True),
    "bloquear_sin_validar": ("Evaluaciones", "Impedir que se habiliten evaluaciones con preguntas sin aprobar por un docente", False),
    "dias_retencion": ("Evaluaciones", "Días después del postest para el examen de retención", 15),
    "dominios_video": ("Contenidos", "Dominios autorizados para enlaces de video", ["youtube.com", "youtu.be", "vimeo.com", "perueduca.pe"]),
    "tutor_activo": ("Tutor", "Mostrar el tutor virtual a los estudiantes", True),
    "tutor_mensajes_diarios": ("Tutor", "Respuestas con IA por estudiante al día; después sigue la ayuda sin IA", 10),
    "tutor_fotos_diarias": ("Tutor", "Fotos del procedimiento que la IA revisa por estudiante al día (0 oculta el botón)", 3),
    "conservacion_meses": ("Privacidad", "Meses que se conservan sesiones, mensajes del tutor y auditoría", 24),
    "exigir_autorizacion_familiar": ("Privacidad", "Impedir el acceso de estudiantes sin autorización familiar registrada", False),
}


def parametro(clave):
    guardado = Parametro.objects.filter(clave=clave).values_list("valor", flat=True).first()
    return PARAMETROS[clave][2] if guardado is None else guardado


def todos():
    valores = {clave: definicion[2] for clave, definicion in PARAMETROS.items()}
    valores.update(Parametro.objects.filter(clave__in=PARAMETROS).values_list("clave", "valor"))
    return valores


def validar(clave, valor):
    """Comprueba tipo, rango y, en los umbrales, el orden entre niveles."""
    if clave not in PARAMETROS:
        raise ValidationError({clave: "Parámetro desconocido."})
    defecto = PARAMETROS[clave][2]
    if isinstance(defecto, bool):
        valido = isinstance(valor, bool)
    elif clave == "dominios_video":
        valido = isinstance(valor, list) and all(isinstance(v, str) and re.fullmatch(r"[a-z0-9-]+(\.[a-z0-9-]+)+", v) for v in valor)
    elif isinstance(defecto, list):
        valido = (
            isinstance(valor, list)
            and bool(valor)
            and all(isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0 for v in valor)
            and valor == sorted(valor)
            and (clave != "topes_dificultad" or (len(valor) == 3 and valor[-1] <= 100))
        )
    else:
        valido = isinstance(valor, (int, float)) and not isinstance(valor, bool) and valor >= 0
        if valido and (clave.startswith(("umbral", "regla")) or clave == "caida_rendimiento"):
            valido = valor <= 100
        if valido and clave == "decaimiento_evidencia":
            valido = 0 < valor <= 1
        if valido and clave in ("ejercicios_practica", "ventana_evidencia", "segundos_inactividad", "desaprobadas_para_alerta", "repasos_para_superar"):
            valido = isinstance(valor, int) and valor >= 1 and (clave != "ejercicios_practica" or valor <= 30)
    if not valido:
        raise ValidationError({clave: "Valor no válido para este parámetro."})


def guardar(cambios, usuario):
    for clave, valor in cambios.items():
        validar(clave, valor)
    final = {**todos(), **cambios}
    if not final["umbral_en_proceso"] < final["umbral_logrado"] < final["umbral_destacado"]:
        raise ValidationError({"umbral_logrado": "Los umbrales deben ir de menor a mayor."})
    if not final["regla_refuerzo_hasta"] < final["regla_practica_hasta"] < final["regla_avance_hasta"]:
        raise ValidationError({"regla_practica_hasta": "Los límites de las reglas deben ir de menor a mayor."})
    for clave, valor in cambios.items():
        Parametro.objects.update_or_create(clave=clave, defaults={"valor": valor, "actualizado_por": usuario})
