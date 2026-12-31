"""Genera docs/diccionario-datos.md y docs/diagrama-er.md a partir de los modelos, para que no se desactualicen.

Uso, desde backend/: .venv/Scripts/python ../scripts/documentar_bd.py
"""
import os
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "backend"))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django  # noqa: E402

django.setup()

from django.apps import apps  # noqa: E402
from django.db import connection, models  # noqa: E402

MODULOS = {
    "cuentas": "Usuarios y organización escolar", "contenidos": "Contenido curricular y banco de preguntas",
    "evaluaciones": "Evaluaciones e intentos", "aprendizaje": "Aprendizaje, seguimiento y gamificación", 
    "clases": "Clase en vivo", "nucleo": "Parámetros y auditoría",
}


# Columnas sin ayuda en el modelo.
COMUNES = {
    "accion": "Acción registrada, en forma módulo.acción",
    "activa": "Si está en uso",
    "activo": "Periodo en curso",
    "actualizado": "Último cambio",
    "archivada": "Ya no se programa, pero conserva sus resultados",
    "archivo": "Ruta del archivo en el almacenamiento protegido",
    "atendida": "Momento en que se entregó la clave temporal",
    "autorizacion_familiar": "Si la institución registró el consentimiento de la familia",
    "avatar": "Figura, color, cara, accesorio, compañero y fondo elegidos",
    "cerrada": "La sesión terminó",
    "ciudad": "Ciudad de la institución",
    "clave": "Identificador único que evita duplicar el registro",
    "codigo": "Código único",
    "codigo_anonimo": "Código aleatorio que reemplaza al nombre en las exportaciones",
    "completada": "Momento en que se completó",
    "conocimientos_previos": "Lo que conviene repasar antes",
    "creada": "Fecha de creación",
    "creado": "Fecha de creación",
    "datos": "Datos con los que se tomó la decisión o detalle del hecho",
    "debe_cambiar_clave": "Obliga a cambiar la clave temporal al ingresar",
    "desaprobadas_seguidas": "Prácticas desaprobadas consecutivas",
    "descripcion": "Texto descriptivo",
    "desde": "Apertura; vacío = sin límite",
    "detalle": "Datos adicionales de la acción",
    "dominio": "Dominio actual estimado, de 0 a 100",
    "duracion_min": "Tiempo disponible en minutos",
    "ejemplos_cotidianos": "Aplicaciones a la vida diaria",
    "enunciado": "Texto con Markdown y LaTeX",
    "es_correcta": "Si es la respuesta correcta",
    "etapa": "Posición en la secuencia de días de repaso",
    "evidencias": "Cantidad de respuestas de práctica consideradas",
    "explicacion": "Por qué funciona el procedimiento",
    "fecha": "Fecha del registro",
    "fecha_autorizacion": "Fecha del consentimiento familiar",
    "fecha_revision": "Última revisión docente",
    "fin": "Término",
    "final": "Resultado del postest en el desempeño, de 0 a 100",
    "habilitada": "Visible y disponible para los estudiantes",
    "hasta": "Cierre; vacío = sin límite",
    "icono": "Símbolo de la insignia",
    "inicial": "Resultado del pretest en el desempeño, de 0 a 100",
    "inicio": "Comienzo",
    "instrucciones": "Indicaciones para el estudiante",
    "intentos": "Veces que falló el ejercicio",
    "intentos_maximos": "Intentos permitidos por estudiante",
    "ip": "Dirección desde la que se hizo",
    "limite": "Momento en que vence el tiempo; el servidor entrega lo guardado",
    "marcada": "Marcada por el estudiante para revisar",
    "motivo": "Razón mostrada o registrada",
    "nombre": "Nombre visible",
    "nombre_corto": "Nombre breve para la interfaz",
    "nota": "Nota de 0 a 20",
    "nota_revision": "Comentario de la última revisión docente",
    "numero": "Número correlativo",
    "objetivo": "Objetivo de aprendizaje",
    "objeto": "Registro afectado",
    "observacion": "Seguimiento escrito por el docente",
    "orden": "Posición en la lista",
    "orden_aleatorio": "Mezcla preguntas y alternativas por estudiante",
    "pasos": "Pasos resueltos o completados",
    "pistas": "Lista de pistas, de la más general a la más concreta",
    "pistas_usadas": "Pistas mostradas antes de resolver",
    "por_contexto": "Segundos por pantalla o actividad",
    "porcentaje": "Porcentaje de 0 a 100",
    "pregunta": "Consulta del estudiante",
    "procedimiento": "Lista de pasos de la solución",
    "publicada": "Visible para los estudiantes",
    "puntaje": "Valor de la pregunta",
    "puntos": "Puntos de experiencia otorgados",
    "realizado": "Momento en que se hizo el repaso",
    "recomendacion": "Sugerencia para el docente",
    "repaso": "Texto de repaso",
    "repasos_correctos": "Repasos acertados en días distintos",
    "requiere_aclaracion": "El equipo docente debe precisar su alcance",
    "respuesta": "Respuesta",
    "respuesta_dada": "Lo que contestó el estudiante",
    "resuelto": "Momento en que se cerró el ejercicio",
    "resumen": "Ideas principales",
    "segundos": "Tiempo activo acumulado",
    "simulador": "Simulador relacionado",
    "superado": "Momento en que se dio por superado",
    "texto": "Contenido escrito",
    "titulo": "Título visible",
    "tolerancia": "Diferencia aceptada en respuestas numéricas",
    "ultima_actividad": "Última práctica del desempeño",
    "ultima_falla": "Último error cometido",
    "ultimo_latido": "Última señal de actividad recibida",
    "unidad": "Unidad de medida de la respuesta",
    "url": "Dirección https del recurso",
    "valor": "Valor guardado",
    "vence": "Fecha límite",
    "vigente": "Si todavía se muestra al estudiante",
    "visual": "Figura en JSON (ver guía de contenidos)",
    "visuales": "Figuras con título y explicación",
}


def celda(texto):
    return str(texto).replace("|", "\\|").replace("\n", " ")


def descripcion(campo):
    partes = [str(campo.help_text)] if campo.help_text else []
    if campo.remote_field:
        partes.append(f"Referencia a `{campo.related_model._meta.db_table}`")
        borrado = getattr(campo.remote_field, "on_delete", None)
        if borrado:
            partes[-1] += {"CASCADE": ", se elimina junto con ella", "PROTECT": ", impide eliminarla", "SET_NULL": ", queda vacío si se elimina"}.get(borrado.__name__, "")
    elif campo.choices:
        partes.append("Valores: " + ", ".join(f"`{v}` ({t})" for v, t in campo.flatchoices))
    if not partes and str(campo.verbose_name).replace(" ", "_") != campo.name:
        partes.append(str(campo.verbose_name).capitalize())
    return ". ".join(p.rstrip(".") for p in partes) or COMUNES.get(campo.name, "")


def reglas(modelo):
    for r in modelo._meta.constraints:
        if isinstance(r, models.UniqueConstraint):
            yield f"Único: {', '.join(r.fields) or 'expresión'}" + (" (condicional)" if r.condition else "")
        else:
            yield f"Verificación `{r.name}`"
    for campos in modelo._meta.unique_together:
        yield f"Único: {', '.join(campos)}"
    for i in modelo._meta.indexes:
        yield f"Índice: {', '.join(i.fields)}"


def diccionario(modelos):
    total = sum(len(m) for m in modelos.values())
    lineas = [
        "# Diccionario de datos", "",
        f"Generado desde los modelos con `scripts/documentar_bd.py`: {total} tablas propias. Django agrega las suyas (sesiones, migraciones, permisos).", "",
        "Las columnas de la exportación de investigación tienen su propio diccionario dentro de la plataforma (Investigación → Diccionario de datos).", "",
    ]
    for app, titulo in MODULOS.items():
        lineas += [f"## {titulo}", ""]
        for m in modelos[app]:
            doc = (m.__doc__ or "").strip()
            lineas += [f"### `{m._meta.db_table}`", ""]
            if doc and not doc.startswith(f"{m.__name__}("):
                lineas += [" ".join(doc.split()), ""]
            lineas += ["| Columna | Tipo | Obligatorio | Descripción |", "|---|---|---|---|"]
            for c in m._meta.local_fields:
                marcas = " PK" if c.primary_key else " único" if c.unique else ""
                lineas.append(f"| `{c.column}` | {c.db_type(connection)}{marcas} | {'No' if c.null or c.blank else 'Sí'} | {celda(descripcion(c))} |")
            for c in m._meta.local_many_to_many:
                lineas.append(f"| `{c.name}` | varios a varios | No | Tabla `{c.m2m_db_table()}` con `{c.related_model._meta.db_table}` |")
            extra = list(reglas(m))
            lineas += ["", *(f"- {x}" for x in extra), ""] if extra else [""]
    return "\n".join(lineas).rstrip() + "\n"


def diagrama(modelos):
    lineas = [
        "# Diagrama entidad-relación", "",
        "Generado desde los modelos con `scripts/documentar_bd.py`. Se divide por módulo para que sea legible; las tablas de otros módulos aparecen sin columnas. Detalle de cada columna en el [diccionario de datos](diccionario-datos.md).", "",
    ]
    for app, titulo in MODULOS.items():
        lineas += [f"## {titulo}", "", "```mermaid", "erDiagram"]
        for m in modelos[app]:
            for c in [*m._meta.local_fields, *m._meta.local_many_to_many]:
                if c.remote_field and not c.auto_created:
                    otro = c.related_model._meta.db_table
                    union = "}o--o{" if c.many_to_many else "|o--o|" if c.one_to_one and c.null else "||--o|" if c.one_to_one else "|o--o{" if c.null else "||--o{"
                    lineas.append(f"    {otro} {union} {m._meta.db_table} : {c.name}")
        for m in modelos[app]:
            lineas.append(f"    {m._meta.db_table} {{")
            for c in m._meta.local_fields:
                clave = " PK" if c.primary_key else " FK" if c.remote_field else " UK" if c.unique else ""
                lineas.append(f"        {c.db_type(connection).split('(')[0].replace(' ', '_')} {c.column}{clave}")
            lineas.append("    }")
        lineas += ["```", ""]
    return "\n".join(lineas).rstrip() + "\n"


propios = {app: [m for m in apps.get_app_config(app).get_models() if m._meta.managed] for app in MODULOS}
(RAIZ / "docs/diccionario-datos.md").write_text(diccionario(propios), encoding="utf-8", newline="\n")
(RAIZ / "docs/diagrama-er.md").write_text(diagrama(propios), encoding="utf-8", newline="\n")
print(f"{sum(map(len, propios.values()))} tablas documentadas")
