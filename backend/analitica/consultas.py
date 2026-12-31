"""Conjunto de datos por estudiante. El panel, los reportes y la investigación parten de las mismas filas."""
from collections import defaultdict
from datetime import MAXYEAR, datetime, time, timedelta

from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncDate, TruncWeek
from django.utils import timezone
from django.utils.dateparse import parse_date
from rest_framework.exceptions import ValidationError

from aprendizaje.gamificacion import ACTIVIDADES_DE_ESTUDIO
from aprendizaje.models import (
    Actividad, Alerta, AsignacionEstudiante, DominioDesempeno, EjercicioPractica, ErrorAprendizaje, IntentoPractica, Practica,
    ProgresoLeccion, SesionAprendizaje,
)
from aprendizaje.motor import nivel
from contenidos.models import Desempeno
from cuentas.models import Matricula
from evaluaciones.models import IntentoEvaluacion, RespuestaEvaluacion
from nucleo.parametros import todos
from nucleo.permisos import estudiantes_visibles, secciones_visibles

PREFIJO = {"pretest": "pre", "postest": "pos", "retencion": "ret"}


class Filtros:
    """Lee y valida los filtros de la URL, siempre dentro del alcance del usuario."""

    def __init__(self, request):
        q = request.query_params
        self.usuario = request.user
        self.enteros = {c: self._entero(q, c) for c in ("institucion", "grado", "seccion", "periodo", "estudiante")}
        self.desde, self.hasta = self._fecha(q, "desde"), self._fecha(q, "hasta")
        if self.desde and self.hasta and self.hasta < self.desde:
            raise ValidationError({"hasta": "La fecha final debe ser igual o posterior a la inicial."})
        self.competencia, self.desempeno = q.get("competencia") or None, q.get("desempeno") or None
        self.nivel, self.grupo = q.get("nivel") or None, q.get("grupo") or None

    @staticmethod
    def _entero(q, campo):
        valor = q.get(campo)
        if valor and not valor.isdecimal():
            raise ValidationError({campo: "Valor no válido."})
        return int(valor) if valor else None

    @staticmethod
    def _fecha(q, campo):
        valor = q.get(campo)
        if not valor:
            return None
        try:
            fecha = parse_date(valor)
        except ValueError:
            fecha = None
        if fecha is None or fecha.year == MAXYEAR:  # sumarle un día o una semana ya no cabe en el calendario
            raise ValidationError({campo: "Usa el formato AAAA-MM-DD."})
        return fecha

    def rango(self, campo):
        """Condición de fechas para un campo de fecha y hora."""
        zona, condicion = timezone.get_current_timezone(), Q()
        if self.desde:
            condicion &= Q(**{f"{campo}__gte": datetime.combine(self.desde, time.min, zona)})
        if self.hasta:
            condicion &= Q(**{f"{campo}__lt": datetime.combine(self.hasta + timedelta(days=1), time.min, zona)})
        return condicion

    def matriculas(self):
        """Sin periodo elegido se usan las matrículas activas; con periodo, las de ese periodo aunque ya cerraran."""
        consulta = Matricula.objects.filter(
            seccion__in=secciones_visibles(self.usuario), estudiante__in=estudiantes_visibles(self.usuario)
        ).select_related("estudiante__usuario", "seccion__grado", "seccion__periodo")
        e = self.enteros
        consulta = consulta.filter(seccion__periodo=e["periodo"]) if e["periodo"] else consulta.filter(activa=True)
        for campo, filtro in {"institucion": "seccion__grado__institucion", "grado": "seccion__grado", "seccion": "seccion", "estudiante": "estudiante"}.items():
            if e[campo]:
                consulta = consulta.filter(**{filtro: e[campo]})
        if self.grupo:
            consulta = consulta.filter(estudiante__grupo=self.grupo)
        return consulta.order_by("seccion__grado__orden", "seccion__nombre", "estudiante__usuario__last_name")

    def de_tema(self, prefijo):
        """Condición por competencia y desempeño."""
        condicion = Q()
        if self.competencia:
            condicion &= Q(**{f"{prefijo}__competencia__codigo": self.competencia})
        if self.desempeno:
            condicion &= Q(**{f"{prefijo}__codigo": self.desempeno})
        return condicion


def _contar(consulta):
    """Filas (estudiante, clave, cantidad) → {estudiante: {clave: cantidad}}."""
    salida = defaultdict(dict)
    for estudiante, clave, n in consulta:
        salida[estudiante][clave] = n
    return salida


def _examenes(ids):
    """{(estudiante, periodo): {"pre": {nota, porcentaje, por desempeño}}} con el primer intento oficial entregado."""
    intentos = (
        IntentoEvaluacion.objects.filter(estudiante__in=ids, aplicacion__evaluacion__tipo__in=PREFIJO)
        .exclude(estado=IntentoEvaluacion.Estado.EN_CURSO).order_by("inicio")
        .values("id", "estudiante", "nota", "porcentaje", "aplicacion__evaluacion__tipo", "aplicacion__seccion__periodo", "version__numero", "fin")
    )
    salida, por_id = defaultdict(dict), {}
    for i in intentos:
        examenes, clave = salida[(i["estudiante"], i["aplicacion__seccion__periodo"])], PREFIJO[i["aplicacion__evaluacion__tipo"]]
        if clave not in examenes:
            examenes[clave] = por_id[i["id"]] = {
                "nota": float(i["nota"]), "porcentaje": float(i["porcentaje"]), "version": i["version__numero"], "fecha": i["fin"],
                "desempenos": {}, "competencias": {},
            }
    acumulado = defaultdict(lambda: [0, 0])
    totales = (
        RespuestaEvaluacion.objects.filter(intento__in=por_id).order_by()
        .values_list("intento", "pregunta__version_pregunta__pregunta__desempeno__codigo")
        .annotate(maximo=Sum("pregunta__puntaje"), logrado=Sum("pregunta__puntaje", filter=Q(es_correcta=True)))
    )
    for intento, codigo, maximo, logrado in totales:
        por_id[intento]["desempenos"][codigo] = round(float(100 * (logrado or 0) / maximo), 2)
        suma = acumulado[(intento, codigo[:2])]
        suma[0] += logrado or 0
        suma[1] += maximo
    for (intento, competencia), (logrado, maximo) in acumulado.items():
        por_id[intento]["competencias"][competencia] = round(float(100 * logrado / maximo), 2)
    return salida


def filas_estudiantes(filtros):
    """Una fila por matrícula con todas las variables de estudio. Número fijo de consultas, sin importar el tamaño."""
    p, f = todos(), filtros
    matriculas = list(f.matriculas())
    ids = [m.estudiante_id for m in matriculas]
    examenes = _examenes(ids)
    resueltos = EjercicioPractica.objects.filter(
        f.rango("resuelto"), f.de_tema("practica__desempeno"), practica__estudiante__in=ids, resuelto__isnull=False
    ).order_by()
    estados = _contar(resueltos.values_list("practica__estudiante", "estado").annotate(Count("id")))
    pistas = dict(resueltos.values_list("practica__estudiante").annotate(Sum("pistas_usadas")))
    primeras = dict(resueltos.filter(acerto_primera=True).values_list("practica__estudiante").annotate(Count("id")))
    intentos = dict(
        IntentoPractica.objects.filter(f.rango("fecha"), f.de_tema("ejercicio__practica__desempeno"), ejercicio__practica__estudiante__in=ids)
        .order_by().values_list("ejercicio__practica__estudiante").annotate(Count("id"))
    )
    practicas = dict(
        Practica.objects.filter(f.rango("fin"), f.de_tema("desempeno"), estudiante__in=ids, fin__isnull=False)
        .order_by().values_list("estudiante").annotate(Count("id"))
    )
    errores = _contar(
        ErrorAprendizaje.objects.filter(f.rango("fecha"), f.de_tema("desempeno"), estudiante__in=ids)
        .order_by().values_list("estudiante", "estado").annotate(Count("id"))
    )
    lecciones = dict(
        ProgresoLeccion.objects.filter(f.rango("completada"), estudiante__in=ids, completada__isnull=False)
        .order_by().values_list("estudiante").annotate(Count("id"))
    )
    tiempo = dict(SesionAprendizaje.objects.filter(f.rango("inicio"), estudiante__in=ids).order_by().values_list("estudiante").annotate(Sum("segundos")))
    dias = dict(
        Actividad.objects.filter(f.rango("fecha"), estudiante__in=ids, tipo__in=ACTIVIDADES_DE_ESTUDIO)
        .order_by().values_list("estudiante").annotate(n=Count(TruncDate("fecha"), distinct=True))
    )
    asignadas = {
        e: (total, hechas) for e, total, hechas in AsignacionEstudiante.objects.filter(estudiante__in=ids).order_by()
        .values_list("estudiante").annotate(total=Count("id"), hechas=Count("completada"))
    }
    graves = set(
        Alerta.objects.filter(estudiante__in=ids, prioridad=Alerta.Prioridad.ALTA).exclude(estado=Alerta.Estado.RESUELTA)
        .values_list("estudiante", flat=True)
    )
    dominios = defaultdict(dict)
    for e, codigo, valor, evidencias in DominioDesempeno.objects.filter(f.de_tema("desempeno"), estudiante__in=ids).values_list(
        "estudiante", "desempeno__codigo", "dominio", "evidencias"
    ):
        dominios[e][codigo] = (valor, evidencias)
    limite = timezone.now() - timedelta(days=int(p["dias_sin_ingresar"]))

    filas = []
    for m in matriculas:
        e, usuario = m.estudiante_id, m.estudiante.usuario
        x = examenes[(e, m.seccion.periodo_id)]
        pre, pos, ret = x.get("pre"), x.get("pos"), x.get("ret")
        valores = [v for v, _ in dominios[e].values() if v is not None]
        promedio = round(sum(valores) / len(valores), 1) if valores else None
        practicados = [v for v, n in dominios[e].values() if v is not None and n >= p["evidencia_minima"]]
        est, err = estados[e], errores[e]
        ejercicios = sum(est.values())
        fila = {
            "id": e, "nombre": str(usuario), "codigo": usuario.username, "codigo_anonimo": m.estudiante.codigo_anonimo,
            "grupo": m.estudiante.grupo, "seccion": m.seccion_id, "seccion_texto": str(m.seccion), "grado": m.seccion.grado.nombre,
            "periodo": m.seccion.periodo.nombre, "ultima_conexion": usuario.last_login,
            "activo": bool(usuario.last_login and usuario.last_login >= limite),
            "pre_nota": pre and pre["nota"], "pos_nota": pos and pos["nota"], "ret_nota": ret and ret["nota"],
            "pre_pct": pre and pre["porcentaje"], "pos_pct": pos and pos["porcentaje"],
            "dif_nota": round(pos["nota"] - pre["nota"], 2) if pre and pos else None,
            "dif_pp": round(pos["porcentaje"] - pre["porcentaje"], 2) if pre and pos else None,
            "completo": bool(pre and pos),
            **{
                prefijo: {**x[prefijo]["competencias"], **x[prefijo]["desempenos"]} if prefijo in x else {}
                for prefijo in ("pre", "pos", "ret")
            },
            "versiones": {prefijo: v["version"] for prefijo, v in x.items()},
            "dominio": {c: v for c, (v, _) in dominios[e].items()},
            "evidencias": {c: n for c, (_, n) in dominios[e].items()},
            "dominio_promedio": promedio, "nivel": nivel(promedio, p),
            "ejercicios": ejercicios, "aciertos_primera": primeras.get(e, 0),
            "primer_intento": est.get("primer_intento", 0), "con_ayuda": est.get("con_ayuda", 0), "no_resueltos": est.get("no_resuelto", 0),
            "porcentaje_aciertos": round(100 * primeras.get(e, 0) / ejercicios, 1) if ejercicios else None,
            "intentos": intentos.get(e, 0), "pistas": pistas.get(e) or 0, "practicas": practicas.get(e, 0),
            "errores": sum(err.values()), "errores_superados": err.get("superado", 0), "lecciones": lecciones.get(e, 0),
            "minutos": round((tiempo.get(e) or 0) / 60, 1), "dias_activos": dias.get(e, 0),
            "asignadas": asignadas.get(e, (0, 0))[0], "asignadas_completas": asignadas.get(e, (0, 0))[1],
            "necesita_apoyo": e in graves or bool(practicados and sum(practicados) / len(practicados) < p["umbral_en_proceso"]),
        }
        if not f.nivel or (fila["nivel"] or "sin_datos") == f.nivel:
            filas.append(fila)
    return filas


def promedio(valores, decimales=2):
    validos = [v for v in valores if v is not None]
    return round(sum(validos) / len(validos), decimales) if validos else None


def tareas_de_hoy(filas, alertas, desempenos, p):
    """Hasta tres cosas por hacer, de la más a la menos urgente. Cada una desaparece cuando se atiende.

    `alertas`: las pendientes de esas filas, de la más a la menos urgente.
    """
    T = Alerta.Tipo
    nombres = {f["id"]: f["nombre"] for f in filas}
    por_tipo = defaultdict(dict)  # tipo → {estudiante: su alerta más urgente}
    for a in alertas:
        por_tipo[a.tipo].setdefault(a.estudiante_id, a)

    def varios(tipo):
        quienes = [nombres[e] for e in por_tipo[tipo]]
        resto = len(quienes) - 3
        lista = ", ".join(quienes[:3]) + (f" y {resto} más" if resto > 0 else "")
        return len(quienes), lista, "1 estudiante" if len(quienes) == 1 else f"{len(quienes)} estudiantes"

    tareas = []
    n, lista, cuantos = varios(T.INACTIVIDAD)
    if n:
        tareas.append({
            "titulo": f"Comunícate con {lista if n == 1 else cuantos}", "motivo": "No ingresa o no practica." if n == 1 else f"No ingresan o no practican: {lista}.",
            "accion": "Ver su alerta" if n == 1 else "Ver quiénes son", "a": f"/alertas?estado=pendiente&tipo={T.INACTIVIDAD}",
        })
    en_riesgo = [a for a in alertas if a.tipo in (T.DESAPROBADAS, T.COMPETENCIA, T.CAIDA, T.BAJO_PROGRESO)]
    if en_riesgo:
        a = en_riesgo[0]
        tareas.append({"titulo": f"Conversa con {nombres[a.estudiante_id]}", "motivo": a.motivo, "accion": "Ver su ficha", "a": f"/estudiantes/{a.estudiante_id}"})
    # Quien ya tiene una actividad abierta de ese desempeño no necesita otra.
    con_actividad = set(AsignacionEstudiante.objects.filter(
        estudiante__in=nombres, completada__isnull=True, asignacion__vence__gte=timezone.now()
    ).values_list("estudiante", "asignacion__desempeno__codigo"))
    bajos = {
        d: sum((f["dominio"].get(d.codigo) is not None and f["dominio"][d.codigo] < p["umbral_en_proceso"] and (f["id"], d.codigo) not in con_actividad) for f in filas)
        for d in desempenos
    }
    d = max(bajos, key=bajos.get, default=None)
    if d and bajos[d]:
        tareas.append({
            "titulo": f"Refuerza {d.codigo} {d.nombre_corto} con {bajos[d]} estudiante{'s' if bajos[d] > 1 else ''}",
            "motivo": "Nivel inicial en este desempeño y sin una actividad para reforzarlo.", "accion": "Formar el grupo", "a": f"/actividades/grupos?desempeno={d.codigo}",
        })
    n, lista, cuantos = varios(T.EVALUACION)
    if n:
        tareas.append({"titulo": f"Programa un momento para la evaluación de {cuantos}", "motivo": f"Falta que la rinda{'n' if n > 1 else ''}: {lista}.", "accion": "Ver quiénes faltan", "a": f"/alertas?estado=pendiente&tipo={T.EVALUACION}"})
    n, lista, cuantos = varios(T.ASIGNACION)
    if n:
        tareas.append({"titulo": f"Acuerda otro plazo con {cuantos}", "motivo": f"Actividad vencida sin terminar: {lista}.", "accion": "Ver las actividades vencidas", "a": f"/alertas?estado=pendiente&tipo={T.ASIGNACION}"})
    return tareas[:3]


def panel(filtros):
    """Indicadores y series del panel docente, calculados con las filas filtradas."""
    filas, p = filas_estudiantes(filtros), todos()
    ids = [f["id"] for f in filas]
    desempenos = [
        d for d in Desempeno.objects.all()
        if filtros.competencia in (None, d.codigo[:2]) and filtros.desempeno in (None, d.codigo)
    ]
    codigos = [d.codigo for d in desempenos]
    competencias = sorted({c[:2] for c in codigos})

    def media_dominio(grupo, codigo):
        return promedio((f["dominio"].get(c) for f in grupo for c in codigos if c.startswith(codigo)), 1)

    radar = [
        {
            "codigo": c, "pre": promedio((f["pre"].get(c) for f in filas), 1), "actual": media_dominio(filas, c),
            "pos": promedio((f["pos"].get(c) for f in filas), 1),
        }
        for c in competencias
    ]
    con_dominio = [r for r in radar if r["actual"] is not None]
    dificil = min(con_dominio, key=lambda r: r["actual"]) if con_dominio else None
    secciones = defaultdict(list)
    for f in filas:
        secciones[f["seccion_texto"]].append(f)
    alertas = Alerta.objects.filter(estudiante__in=ids, estado=Alerta.Estado.PENDIENTE)
    total_alertas = alertas.aggregate(todas=Count("id"), altas=Count("id", filter=Q(prioridad=Alerta.Prioridad.ALTA)))
    asignadas, hechas = sum(f["asignadas"] for f in filas), sum(f["asignadas_completas"] for f in filas)
    por_competencia = dict(
        (c, (total, bien)) for c, total, bien in EjercicioPractica.objects.filter(
            filtros.rango("resuelto"), filtros.de_tema("practica__desempeno"), practica__estudiante__in=ids, resuelto__isnull=False
        ).order_by().values_list("practica__desempeno__competencia__codigo").annotate(total=Count("id"), bien=Count("id", filter=Q(acerto_primera=True)))
    )
    return {
        "indicadores": {
            "estudiantes": len(filas), "activos": sum(f["activo"] for f in filas), "inactivos": sum(not f["activo"] for f in filas),
            "pretest": promedio(f["pre_nota"] for f in filas), "postest": promedio(f["pos_nota"] for f in filas),
            "rindieron_pretest": sum(f["pre_nota"] is not None for f in filas), "rindieron_postest": sum(f["pos_nota"] is not None for f in filas),
            "mejora": promedio(f["dif_nota"] for f in filas), "con_ambos": sum(f["completo"] for f in filas),
            "actividades_completadas": round(100 * hechas / asignadas, 1) if asignadas else None, "asignadas": asignadas, "asignadas_completas": hechas,
            "minutos_promedio": promedio((f["minutos"] for f in filas), 1), "necesitan_apoyo": sum(f["necesita_apoyo"] for f in filas),
            "alertas": total_alertas["todas"], "alertas_altas": total_alertas["altas"], "competencia_dificil": dificil,
            "dominio": promedio((f["dominio_promedio"] for f in filas), 1),
        },
        "hoy": tareas_de_hoy(filas, list(alertas), desempenos, p),
        "radar": radar,
        "niveles": {
            n: sum((f["nivel"] or "sin_datos") == n for f in filas) for n in ("inicial", "en_proceso", "logrado", "destacado", "sin_datos")
        },
        "semanas": semanas(filtros, ids),
        "respuestas": [
            {"codigo": c, "ejercicios": t, "porcentaje": round(100 * b / t, 1)} for c, (t, b) in sorted(por_competencia.items())
        ],
        "secciones": [
            {
                # Porcentajes y no notas: se comparan con el dominio en un mismo eje.
                "seccion": nombre, "estudiantes": len(g),
                "pre": promedio((f["pre_pct"] for f in g), 1), "pos": promedio((f["pos_pct"] for f in g), 1),
                "dominio": promedio((f["dominio_promedio"] for f in g), 1), "minutos": promedio((f["minutos"] for f in g), 1),
            }
            for nombre, g in sorted(secciones.items())
        ],
        "desempenos": [
            {
                "codigo": d.codigo, "nombre": d.nombre_corto, "pre": promedio((f["pre"].get(d.codigo) for f in filas), 1),
                "actual": promedio((f["dominio"].get(d.codigo) for f in filas), 1), "pos": promedio((f["pos"].get(d.codigo) for f in filas), 1),
            }
            for d in desempenos
        ],
        "estudiantes": [
            {c: f[c] for c in (
                "id", "nombre", "codigo", "seccion_texto", "grupo", "activo", "ultima_conexion", "pre_nota", "pos_nota", "dif_nota", "dominio_promedio",
                "nivel", "minutos", "ejercicios", "porcentaje_aciertos", "practicas", "lecciones", "necesita_apoyo", "asignadas", "asignadas_completas", "dominio",
            )}
            for f in filas
        ],
        "evidencia_minima": p["evidencia_minima"], "dias_sin_ingresar": p["dias_sin_ingresar"],
        "umbrales": {n: p[f"umbral_{n}"] for n in ("en_proceso", "logrado", "destacado")},
    }


def semanas(filtros, ids, cantidad=12):
    """Evolución semanal: estudiantes con práctica, aciertos en la primera respuesta y minutos activos."""
    if filtros.desde:
        inicio = filtros.desde - timedelta(days=filtros.desde.weekday())
    else:
        hoy = timezone.localdate()
        inicio = hoy - timedelta(days=hoy.weekday(), weeks=cantidad - 1)
    fin = filtros.hasta or timezone.localdate()
    if (fin - inicio).days > 400:
        inicio = fin - timedelta(days=400 + (fin - timedelta(days=400)).weekday())
    filas, dia = {}, inicio
    while dia <= fin:
        filas[dia] = {"semana": dia, "estudiantes": 0, "ejercicios": 0, "porcentaje": None, "minutos": 0}
        dia += timedelta(weeks=1)
    resueltos = EjercicioPractica.objects.filter(
        filtros.rango("resuelto"), filtros.de_tema("practica__desempeno"), practica__estudiante__in=ids, resuelto__date__gte=inicio
    ).order_by().annotate(s=TruncWeek("resuelto")).values_list("s").annotate(
        personas=Count("practica__estudiante", distinct=True), total=Count("id"), bien=Count("id", filter=Q(acerto_primera=True))
    )
    for s, estudiantes, total, bien in resueltos:
        fila = filas.get(timezone.localtime(s).date())
        if fila:
            fila.update(estudiantes=estudiantes, ejercicios=total, porcentaje=round(100 * bien / total, 1))
    sesiones = SesionAprendizaje.objects.filter(filtros.rango("inicio"), estudiante__in=ids, inicio__date__gte=inicio).order_by()
    for s, segundos in sesiones.annotate(s=TruncWeek("inicio")).values_list("s").annotate(Sum("segundos")):
        fila = filas.get(timezone.localtime(s).date())
        if fila:
            fila["minutos"] = round(segundos / 60)
    return list(filas.values())


def estudiantes_de(usuario):
    """Estudiantes visibles con matrícula y usuario precargados."""
    return estudiantes_visibles(usuario).select_related("usuario__institucion").prefetch_related("matriculas__seccion__grado", "matriculas__seccion__periodo")
