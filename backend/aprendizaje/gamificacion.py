"""Puntos, niveles, insignias, reto diario y misiones. Nada de esto modifica las calificaciones."""
from datetime import timedelta
from math import isqrt

from django.db import IntegrityError, transaction
from django.db.models import Q, Sum
from django.utils import timezone

from nucleo.parametros import todos

from .models import Actividad, EjercicioPractica, ErrorAprendizaje, Insignia, Logro, MovimientoXP, Practica

XP_PRIMER_INTENTO = {1: 5, 2: 8, 3: 12}
XP_CON_AYUDA = 3
XP_NIVEL_JUEGO = {1: 10, 2: 15, 3: 20}
ACTIVIDADES_DE_ESTUDIO = (
    Actividad.Tipo.LECCION, Actividad.Tipo.PRACTICA, Actividad.Tipo.LABORATORIO, Actividad.Tipo.EVALUACION, Actividad.Tipo.JUEGO,
)

# código, nombre, descripción, categoría, icono
INSIGNIAS = [
    ("primer-paso", "Primer paso", "Termina tu primera práctica.", "insignia", "footprints"),
    ("explorador-matematico", "Explorador matemático", "Completa actividades en 5 simuladores distintos.", "insignia", "compass"),
    ("dominio-fracciones", "Dominio de fracciones", "Logra C1.1 y C1.5.", "insignia", "pizza"),
    ("experto-porcentajes", "Experto en porcentajes", "Alcanza el nivel Destacado en C1.2.", "insignia", "percent"),
    ("maestro-algebra", "Maestro del álgebra", "Logra los cinco temas de Regularidad y cambio.", "insignia", "variable"),
    ("arquitecto-geometrico", "Arquitecto geométrico", "Logra los cinco temas de Forma y localización.", "insignia", "box"),
    ("analista-datos", "Analista de datos", "Logra los cinco temas de Datos e incertidumbre.", "insignia", "chart-line"),
    ("superando-errores", "Superando mis errores", "Supera 10 errores con repasos en días distintos.", "insignia", "refresh-ccw"),
    ("constancia-semanal", "Constancia semanal", "Estudia 7 días seguidos.", "insignia", "flame"),
    ("reto-superado", "Reto superado", "Acierta al menos el 80 % de un reto avanzado.", "insignia", "swords"),
    ("mejora-notable", "Mejora notable", "Sube 4 puntos o más entre el examen inicial y el final.", "medalla", "trending-up"),
    ("medalla-bronce", "Medalla de bronce", "Llega al nivel 5.", "medalla", "medal"),
    ("medalla-plata", "Medalla de plata", "Llega al nivel 10.", "medalla", "medal"),
    ("medalla-oro", "Medalla de oro", "Llega al nivel 15.", "medalla", "medal"),
    ("campeon-competencias", "Campeón de las competencias", "Logra los 20 temas.", "medalla", "trophy"),
    ("crucinumeros-10", "Cruce de números", "Supera 10 niveles de Crucinúmeros.", "insignia", "puzzle"),
    ("crucinumeros-40", "Mente cruzada", "Supera 40 niveles de Crucinúmeros.", "insignia", "puzzle"),
    ("crucinumeros-77", "Camino completo", "Supera los 77 niveles de Crucinúmeros.", "medalla", "puzzle"),
]

# Recompensas virtuales: nivel que desbloquea cada pieza del avatar.
AVATAR = {
    "figura": {
        "circulo": 1, "cuadrado": 1, "triangulo": 1, "trapecio": 1, "pentagono": 2, "corazon": 2, "hexagono": 3, "nube": 4, "estrella": 5, "flor": 6,
        "rombo": 7, "cubo": 9, "octagono": 10, "cilindro": 13, "cono": 16,
    },
    "color": {
        **dict.fromkeys(["indigo", "turquesa", "verde", "naranja", "rosa", "morado", "rojo", "gris"], 1), "celeste": 2, "menta": 4, "lima": 7, "crema": 10,
    },
    "rostro": {"alegre": 1, "guino": 1, "risa": 1, "calma": 1, "curioso": 2, "lengua": 3, "sorpresa": 5, "tierno": 7, "travieso": 9, "asombro": 11},
    "accesorio": {
        "ninguno": 1, "vincha": 1, "lentes": 2, "gorra": 3, "audifonos": 4, "lazo": 5, "chullo": 6, "sol": 7, "birrete": 8, "sombrero": 9, "boina": 10,
        "cantuta": 11, "corona": 12, "antenas": 13, "mago": 15, "casco": 18,
    },
    "companero": {
        "ninguno": 1, "lapiz": 1, "cuy": 2, "dado": 3, "gato": 4, "cactus": 5, "escuadra": 6, "llama": 8, "buho": 9, "calculadora": 11, "robot": 14, "condor": 17,
    },
    "fondo": {"liso": 1, "puntos": 1, "plano": 2, "olas": 3, "tejido": 5, "montanas": 6, "mosaico": 8, "rayos": 10, "noche": 12, "espiral": 15},
}
AVATAR_INICIAL = {"figura": "circulo", "color": "indigo", "rostro": "alegre", "accesorio": "ninguno", "companero": "ninguno", "fondo": "liso"}

# clave, texto, meta, medida, puntos
RETOS_DIARIOS = [
    ("ejercicios", "Resuelve 10 ejercicios correctamente", 10, "aciertos", 20),
    ("primera", "Acierta 6 ejercicios al primer intento", 6, "primera", 20),
    ("laboratorio", "Completa una actividad del laboratorio", 1, "laboratorio", 20),
]
MISIONES_SEMANALES = [
    ("practicas", "Termina 3 prácticas", 3, "practicas", 30),
    ("dias", "Estudia en 3 días distintos", 3, "dias", 30),
    ("lecciones", "Completa una lección", 1, "lecciones", 30),
]


def nivel_de(xp):
    """El nivel n empieza en 50·n·(n−1) puntos: 0, 100, 300, 600, 1000…"""
    nivel = (1 + isqrt(1 + 4 * (xp // 50))) // 2
    piso, techo = 50 * nivel * (nivel - 1), 50 * nivel * (nivel + 1)
    return {"nivel": nivel, "xp": xp, "xp_nivel": xp - piso, "xp_meta": techo - piso}


def estado_xp(estudiante):
    return nivel_de(estudiante.movimientos_xp.aggregate(t=Sum("puntos"))["t"] or 0)


def otorgar(estudiante, puntos, motivo, clave):
    """Suma puntos una sola vez por `clave`. Devuelve los puntos otorgados."""
    if puntos <= 0:
        return 0
    try:
        with transaction.atomic():
            MovimientoXP.objects.create(estudiante=estudiante, puntos=puntos, motivo=motivo, clave=clave)
    except IntegrityError:
        return 0
    return puntos


def xp_por_ejercicio(ejercicio, dominio, p):
    """Cada pregunta premia una vez. Lo básico deja de premiar al alcanzar «Logrado» y hay un máximo diario."""
    estudiante, pregunta = ejercicio.practica.estudiante, ejercicio.version.pregunta
    if pregunta.dificultad == 1 and (dominio or 0) >= p["umbral_logrado"]:
        return 0
    if ejercicio.estado == EjercicioPractica.Estado.PRIMER_INTENTO:
        puntos = XP_PRIMER_INTENTO[pregunta.dificultad]
    elif ejercicio.estado == EjercicioPractica.Estado.CON_AYUDA:
        puntos = XP_CON_AYUDA
    else:
        return 0
    return otorgar(estudiante, min(puntos, _disponible_hoy(estudiante, p)), "Ejercicio resuelto", f"preg:{pregunta.pk}")


def xp_por_nivel(estudiante, nivel, dificultad, p):
    """Cada nivel del juego premia una vez y comparte el máximo diario con las prácticas."""
    puntos = min(XP_NIVEL_JUEGO[dificultad], _disponible_hoy(estudiante, p))
    return otorgar(estudiante, puntos, "Nivel de Crucinúmeros", f"juego:{nivel}")


def _disponible_hoy(estudiante, p):
    hoy = estudiante.movimientos_xp.filter(Q(clave__startswith="preg:") | Q(clave__startswith="juego:"), fecha__gte=_inicio_del_dia())
    return int(p["xp_maximo_diario"] - (hoy.aggregate(t=Sum("puntos"))["t"] or 0))


def _inicio_del_dia(fecha=None):
    ahora = timezone.localtime()
    fecha = fecha or ahora.date()
    return ahora.replace(year=fecha.year, month=fecha.month, day=fecha.day, hour=0, minute=0, second=0, microsecond=0)


def dias_de_estudio(estudiante, desde=None):
    consulta = estudiante.actividades.filter(tipo__in=ACTIVIDADES_DE_ESTUDIO)
    if desde:
        consulta = consulta.filter(fecha__gte=_inicio_del_dia(desde))
    return {timezone.localtime(f).date() for f in consulta.values_list("fecha", flat=True)}


def racha(estudiante):
    """Días seguidos con actividad de estudio. Sigue viva si hoy aún no estudia pero ayer sí."""
    dias, hoy = dias_de_estudio(estudiante), timezone.localdate()
    dia = hoy if hoy in dias else hoy - timedelta(days=1)
    total = 0
    while dia in dias:
        total, dia = total + 1, dia - timedelta(days=1)
    return total


def dias_semana(estudiante):
    """De lunes a domingo de esta semana: si estudió ese día."""
    hoy = timezone.localdate()
    lunes = hoy - timedelta(days=hoy.weekday())
    dias = dias_de_estudio(estudiante, lunes)
    return [lunes + timedelta(days=i) in dias for i in range(7)]


def _medir(estudiante, medida, desde):
    inicio = _inicio_del_dia(desde)
    resueltos = EjercicioPractica.objects.filter(practica__estudiante=estudiante, resuelto__gte=inicio)
    if medida == "aciertos":
        return resueltos.exclude(estado=EjercicioPractica.Estado.NO_RESUELTO).count()
    if medida == "primera":
        return resueltos.filter(acerto_primera=True).count()
    if medida == "laboratorio":
        return estudiante.actividades.filter(tipo=Actividad.Tipo.LABORATORIO, fecha__gte=inicio).count()
    if medida == "practicas":
        return estudiante.practicas.filter(fin__gte=inicio).count()
    if medida == "dias":
        return len(dias_de_estudio(estudiante, desde))
    return estudiante.lecciones.filter(completada__gte=inicio).count()


def misiones(estudiante):
    """Reto de hoy y misiones de la semana (desde el lunes), con premio automático al cumplirse."""
    hoy = timezone.localdate()
    lunes = hoy - timedelta(days=hoy.weekday())
    filas = [("diario", hoy, RETOS_DIARIOS[hoy.toordinal() % len(RETOS_DIARIOS)])]
    filas += [("semanal", lunes, m) for m in MISIONES_SEMANALES]
    salida = []
    for tipo, desde, (clave, texto, meta, medida, puntos) in filas:
        avance = min(meta, _medir(estudiante, medida, desde))
        if avance >= meta:
            otorgar(estudiante, puntos, "Reto diario" if tipo == "diario" else "Misión semanal", f"{tipo}:{clave}:{desde}")
        salida.append({"tipo": tipo, "clave": clave, "texto": texto, "meta": meta, "avance": avance, "puntos": puntos, "cumplida": avance >= meta})
    return salida


def avances(estudiante, p):
    """{insignia: (lleva, meta, unidad)} con sus datos actuales; se merece al llegar a la meta."""
    dominios = {
        d.desempeno.codigo: d.dominio or 0
        for d in estudiante.dominios.select_related("desempeno") if d.evidencias >= p["evidencia_minima"]
    }
    logrados = {c for c, d in dominios.items() if d >= p["umbral_logrado"]}
    temas = lambda *codigos: (len(logrados & set(codigos)), len(codigos), "temas")  # noqa: E731
    competencia = lambda n: temas(*(f"C{n}.{i}" for i in range(1, 6)))  # noqa: E731
    simuladores = {
        a.get("simulador") for a in estudiante.actividades.filter(tipo=Actividad.Tipo.LABORATORIO).values_list("datos", flat=True)
    }
    xp, niveles = estado_xp(estudiante)["xp"], estudiante.niveles_juego.filter(superado__isnull=False).count()
    medalla = lambda nivel: (xp, 50 * nivel * (nivel - 1), "puntos")  # noqa: E731  (piso del nivel, ver `nivel_de`)
    return {
        "primer-paso": (estudiante.practicas.filter(fin__isnull=False).count(), 1, "prácticas"),
        "explorador-matematico": (len(simuladores), 5, "simuladores"),
        "dominio-fracciones": temas("C1.1", "C1.5"),
        "experto-porcentajes": (int(dominios.get("C1.2", 0) >= p["umbral_destacado"]), 1, "temas"),
        "maestro-algebra": competencia(2),
        "arquitecto-geometrico": competencia(3),
        "analista-datos": competencia(4),
        "superando-errores": (estudiante.errores.filter(estado=ErrorAprendizaje.Estado.SUPERADO).count(), 10, "errores"),
        "constancia-semanal": (racha(estudiante), 7, "días"),
        "reto-superado": (estudiante.practicas.filter(tipo=Practica.Tipo.RETO, porcentaje__gte=80).count(), 1, "retos"),
        "medalla-bronce": medalla(5),
        "medalla-plata": medalla(10),
        "medalla-oro": medalla(15),
        "campeon-competencias": (len(logrados), 20, "temas"),
        **{f"crucinumeros-{meta}": (niveles, meta, "niveles") for meta in (10, 40, 77)},
    }


def _cumplidas(estudiante, p):
    """Insignias que el estudiante merece con sus datos actuales."""
    from evaluaciones.servicios import comparar

    mejora = comparar(estudiante)["diferencia"]
    return {c for c, (lleva, meta, _) in avances(estudiante, p).items() if lleva >= meta} | (
        {"mejora-notable"} if mejora is not None and mejora >= 4 else set()
    )


def descripcion(insignia):
    """Las bases ya sembradas guardan «desempeños»: al estudiante se le dice «temas»."""
    return insignia.descripcion.replace("desempeños", "temas")


def insignias(estudiante, p):
    """Todas las insignias. Las pendientes llevan su avance solo si la meta tiene más de un paso."""
    obtenidas, lleva = dict(estudiante.logros.values_list("insignia_id", "fecha")), avances(estudiante, p)
    filas = []
    for i in Insignia.objects.all():
        avance, meta, unidad = lleva.get(i.codigo, (0, 1, ""))
        mostrar = i.codigo not in obtenidas and avance < meta and meta > 1
        filas.append({
            "codigo": i.codigo, "nombre": i.nombre, "descripcion": descripcion(i), "categoria": i.categoria, "icono": i.icono,
            "fecha": obtenidas.get(i.codigo), "avance": {"lleva": avance, "meta": meta, "unidad": unidad} if mostrar else None,
        })
    return filas


def actualizar(estudiante, p=None):
    """Revisa misiones e insignias después de una actividad. Devuelve las insignias nuevas."""
    p = p or todos()
    misiones(estudiante)
    tiene = set(estudiante.logros.values_list("insignia_id", flat=True))
    nuevas = list(Insignia.objects.filter(codigo__in=_cumplidas(estudiante, p) - tiene))
    for insignia in nuevas:
        _, creada = Logro.objects.get_or_create(estudiante=estudiante, insignia=insignia)
        if creada:
            Actividad.objects.create(estudiante=estudiante, tipo=Actividad.Tipo.LOGRO, descripcion=f"Obtuvo «{insignia.nombre}»")
    return [{"codigo": i.codigo, "nombre": i.nombre, "descripcion": descripcion(i), "icono": i.icono} for i in nuevas]


def validar_avatar(avatar, nivel):
    """Devuelve el avatar completo si sus piezas existen y están desbloqueadas; si no, None. Las partes que no llegan toman su valor inicial."""
    if not isinstance(avatar, dict) or not avatar or not set(avatar) <= set(AVATAR):
        return None
    if not all(isinstance(valor, str) and AVATAR[parte].get(valor, 999) <= nivel for parte, valor in avatar.items()):
        return None
    return {**AVATAR_INICIAL, **avatar}
