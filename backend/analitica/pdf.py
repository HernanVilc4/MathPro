"""Reportes en PDF con los datos guardados. Colores y niveles coinciden con los de la plataforma."""
from datetime import timedelta
from io import BytesIO
from xml.sax.saxutils import escape

from django.utils import timezone
from django.utils.formats import date_format
from reportlab.graphics.charts.barcharts import VerticalBarChart
from reportlab.graphics.charts.legends import Legend
from reportlab.graphics.shapes import Drawing, Rect, String
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from aprendizaje.motor import NIVELES
from contenidos.catalogo import COMPETENCIAS, DESEMPENOS
from contenidos.numeros import num

from .consultas import promedio
from .estadistica import analizar, comparar_grupos

PETROLEO, PRE, POS, TINTA, SUAVE, LINEA = (colors.HexColor(c) for c in ("#07424D", "#AD4E06", "#3F6B1F", "#10262B", "#E6EDEC", "#B7C6C6"))
CORTO = {c: corto for c, _, corto in COMPETENCIAS}
BASE = ParagraphStyle("base", fontName="Helvetica", fontSize=9, leading=12.5, textColor=TINTA)
CELDA = ParagraphStyle("celda", BASE, fontSize=8, leading=10)
CABECERA = ParagraphStyle("cabecera", CELDA, fontName="Helvetica-Bold", textColor=colors.white)
TITULO = ParagraphStyle("titulo", BASE, fontName="Helvetica-Bold", fontSize=17, leading=21)
SUBTITULO = ParagraphStyle("subtitulo", BASE, fontName="Helvetica-Bold", fontSize=11.5, leading=15, spaceBefore=12, spaceAfter=5, textColor=PETROLEO)
CIFRA = ParagraphStyle("cifra", BASE, fontName="Helvetica-Bold", fontSize=15, leading=18, alignment=TA_CENTER)
PIE_CIFRA = ParagraphStyle("pie", BASE, fontSize=7.5, leading=9, alignment=TA_CENTER)


def _valor(v, sufijo="", signo=False):
    if v is None:
        return "Sin dato"
    texto = num(round(float(v), 2))
    return f"{'+' if signo and v > 0 else ''}{texto}{sufijo}"


def _tabla(encabezado, filas, anchos, extra=()):
    datos = [[Paragraph(escape(str(c)), CABECERA) for c in encabezado]]
    datos += [[Paragraph(escape(str(c)), CELDA) for c in fila] for fila in filas]
    tabla = Table(datos, colWidths=anchos, repeatRows=1)
    tabla.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PETROLEO), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SUAVE]),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, LINEA), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3), *extra,
    ]))
    return tabla


def _cifras(pares, ancho):
    tabla = Table([[Paragraph(escape(v), CIFRA) for v, _ in pares], [Paragraph(escape(t), PIE_CIFRA) for _, t in pares]], colWidths=[ancho / len(pares)] * len(pares))
    tabla.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), SUAVE), ("INNERGRID", (0, 0), (-1, -1), 4, colors.white), ("LINEBELOW", (0, 0), (-1, 0), 0, SUAVE),
        ("TOPPADDING", (0, 0), (-1, 0), 8), ("BOTTOMPADDING", (0, 1), (-1, 1), 8),
    ]))
    return tabla


def _barras(etiquetas, series, ancho, titulo):
    """Barras agrupadas de 0 a 100 %. Un dato ausente deja el espacio vacío."""
    dibujo = Drawing(ancho, 175)
    dibujo.add(String(0, 163, titulo, fontName="Helvetica-Bold", fontSize=9, fillColor=TINTA))
    g = VerticalBarChart()
    g.x, g.y, g.width, g.height = 28, 28, ancho - 40, 110
    g.data = [tuple(valores) for _, valores in series]
    g.categoryAxis.categoryNames = etiquetas
    for textos in (g.categoryAxis.labels, g.valueAxis.labels, g.barLabels):
        textos.fontName, textos.fontSize = "Helvetica", 7.5
    g.valueAxis.valueMin, g.valueAxis.valueMax, g.valueAxis.valueStep = 0, 100, 25
    g.valueAxis.visibleGrid, g.valueAxis.gridStrokeColor = True, LINEA
    g.barSpacing, g.groupSpacing = 1, 12
    g.barLabels.nudge = 6
    g.barLabelFormat = lambda v: "" if v is None else f"{v:.0f}"
    for i, color in enumerate((PRE, POS)[: len(series)]):
        g.bars[i].fillColor, g.bars[i].strokeColor = color, None
    dibujo.add(g)
    leyenda = Legend()
    leyenda.x, leyenda.y, leyenda.fontSize, leyenda.alignment = ancho - 150, 168, 8, "right"
    leyenda.fontName, leyenda.columnMaximum, leyenda.dx, leyenda.dy, leyenda.deltax = "Helvetica", 1, 7, 7, 70
    leyenda.colorNamePairs = [(c, n) for c, (n, _) in zip((PRE, POS), series)]
    dibujo.add(leyenda)
    return dibujo


def _pie(aviso):
    def dibujar(lienzo, doc):
        lienzo.saveState()
        lienzo.setFont("Helvetica", 7.5)
        lienzo.setFillColor(colors.HexColor("#465A5F"))
        lienzo.drawString(doc.leftMargin, 1 * cm, f"MathPro · Generado el {timezone.localtime():%d/%m/%Y %H:%M} · {aviso}")
        lienzo.drawRightString(doc.pagesize[0] - doc.rightMargin, 1 * cm, f"Página {doc.page}")
        lienzo.restoreState()

    return dibujar


def _documento(historia, titulo, es_demo, pagina=A4, portada=None):
    salida = BytesIO()
    doc = SimpleDocTemplate(
        salida, pagesize=pagina, title=titulo, author="MathPro", leftMargin=1.8 * cm, rightMargin=1.8 * cm, topMargin=1.5 * cm, bottomMargin=1.8 * cm
    )
    pie = _pie("Datos ficticios de demostración" if es_demo else "Uso interno de la institución")

    def primera(lienzo, doc):
        if portada:
            portada(lienzo)
        pie(lienzo, doc)

    doc.build(historia, onFirstPage=primera, onLaterPages=pie)
    return salida.getvalue()


def _lista(elementos, vacio):
    return Paragraph("<br/>".join(f"• {escape(e)}" for e in elementos) or escape(vacio), BASE)


def individual(ficha):
    e, c, r = ficha["estudiante"], ficha["comparacion"], ficha["resumen"]
    ancho = A4[0] - 3.6 * cm
    matriz = {f["codigo"]: f for f in ficha["matriz"]}
    nivel = lambda n: NIVELES.get(n, "Sin dato")  # noqa: E731
    fortalezas = [f"{x} {DESEMPENOS[x][1]} ({matriz[x]['dominio']:.0f} %)" for x in ficha["superados"]]
    dificultades = [
        f"{x} {DESEMPENOS[x][1]} ({matriz[x]['dominio']:.0f} %)" + (f": {matriz[x]['dificultad_identificada'].lower()}" if matriz[x]["dificultad_identificada"] else "")
        for x in ficha["reforzar"]
    ]
    historia = [
        Paragraph("Ficha académica del estudiante", TITULO),
        Paragraph(
            f"<b>{escape(e['nombre'])}</b> · Código {escape(e['codigo'])} · {escape(e['seccion'] or 'Sin sección')} · Periodo {escape(e['periodo'] or 'sin asignar')}<br/>"
            f"{escape(e['institucion'])} · Registro: {timezone.localtime(e['registro']):%d/%m/%Y} · Última conexión: "
            + (f"{timezone.localtime(e['ultima_conexion']):%d/%m/%Y %H:%M}" if e["ultima_conexion"] else "nunca"),
            BASE,
        ),
        Spacer(1, 10),
        _cifras([
            (_valor(c["pretest"]), "Examen inicial (0-20)"), (_valor(c["postest"]), "Examen final (0-20)"), (_valor(c["diferencia"], signo=True), "Diferencia de notas"),
            (_valor(c["puntos_porcentuales"], signo=True), "Puntos porcentuales"), (_valor(ficha["progreso"], " %"), "Progreso general"),
        ], ancho),
        Paragraph("Resultados por competencia", SUBTITULO),
    ]
    comp = {x["codigo"]: x for x in c["competencias"]}
    if comp:
        historia.append(_barras(
            [CORTO[k] for k in comp], [("Pretest", [x["pre"] for x in comp.values()]), ("Postest", [x["post"] for x in comp.values()])], ancho, "% de acierto en los exámenes",
        ))
    historia += [
        _tabla(
            ["Competencia", "Pretest", "Dominio actual", "Postest", "Diferencia (p.p.)", "Desempeños logrados"],
            [
                [
                    CORTO[x["codigo"]], _valor(comp.get(x["codigo"], {}).get("pre"), " %"), _valor(x["dominio"], " %"), _valor(comp.get(x["codigo"], {}).get("post"), " %"),
                    _valor(comp.get(x["codigo"], {}).get("diferencia"), signo=True), f"{x['logrados']} de {x['total']}",
                ]
                for x in ficha["competencias"]
            ],
            [ancho * p for p in (0.27, 0.13, 0.16, 0.13, 0.15, 0.16)],
        ),
        Paragraph("Actividad en la plataforma", SUBTITULO),
        _tabla(
            ["Tiempo activo", "Días de actividad", "Prácticas", "Ejercicios", "Al primer intento", "Con ayuda", "Pistas", "Lecciones"],
            [[f"{r['minutos']} min", r["dias_activos"], r["practicas"], r["ejercicios"], r["primer_intento"], r["con_ayuda"], r["pistas"], f"{r['lecciones_completadas']} de 20"]],
            [ancho / 8] * 8,
        ),
        Paragraph("Seguimiento de los veinte desempeños", SUBTITULO),
        _tabla(
            ["Desempeño", "Inicial", "Dominio actual", "Final", "Ejerc.", "Dificultad identificada", "Estado"],
            [
                [
                    f"{f['codigo']} {f['nombre']}", nivel(f["nivel_inicial"]),
                    f"{_valor(f['dominio'], ' %')} · {nivel(f['nivel'])}" if f["dominio"] is not None else "Sin dato", nivel(f["nivel_final"]), f["ejercicios"],
                    f["dificultad_identificada"] or "No identificada", f["estado_texto"] + ("" if f["evidencia_suficiente"] else " (evidencia preliminar)"),
                ]
                for f in ficha["matriz"]
            ],
            [ancho * p for p in (0.26, 0.12, 0.19, 0.11, 0.07, 0.13, 0.12)],
        ),
        KeepTogether([Paragraph("Fortalezas", SUBTITULO), _lista(fortalezas, "Aún no hay desempeños con dominio confirmado.")]),
        KeepTogether([Paragraph("Dificultades por reforzar", SUBTITULO), _lista(dificultades, "No se registran desempeños por debajo del nivel Logrado.")]),
        KeepTogether([
            Paragraph("Recomendaciones", SUBTITULO),
            _lista([f"{x['desempeno'] or ''} {x['accion_texto']}: {x['mensaje'] if x['modificada_por'] else x['motivo']}".strip() for x in ficha["recomendaciones"] if x["vigente"]][:8], "Sin recomendaciones vigentes."),
        ]),
    ]
    if ficha["observaciones"]:
        historia.append(KeepTogether([
            Paragraph("Observaciones del docente", SUBTITULO),
            _lista([f"{timezone.localtime(o['fecha']):%d/%m/%Y} · {o['docente'] or 'Docente'}: {o['texto']}" for o in ficha["observaciones"][:10]], ""),
        ]))
    return _documento(historia, f"Ficha de {e['nombre']}", e["es_demo"])


def grupal(filas, alcance, es_demo):
    ancho = landscape(A4)[0] - 3.6 * cm
    a = analizar(filas)
    comparacion = comparar_grupos(filas, CORTO)
    apoyo = [f for f in filas if f["necesita_apoyo"]]
    dominio = sorted(
        ((c, promedio((f["dominio"].get(d) for f in filas for d in DESEMPENOS if d.startswith(c)), 1)) for c in CORTO), key=lambda x: (x[1] is None, x[1] or 0)
    )
    nombres = {"pre_nota": "Pretest", "pos_nota": "Postest", "dif_nota": "Diferencia", "minutos": "Minutos activos", "ejercicios": "Ejercicios"}
    historia = [
        Paragraph("Reporte grupal", TITULO), Paragraph(escape(alcance), BASE), Spacer(1, 10),
        _cifras([
            (str(len(filas)), "Estudiantes"), (_valor(a["descriptivos"]["pre_nota"]["media"]), "Promedio del pretest"), (_valor(a["descriptivos"]["pos_nota"]["media"]), "Promedio del postest"),
            (_valor(a["descriptivos"]["dif_nota"]["media"], signo=True), f"Mejora promedio (n = {a['completos']})"), (str(len(apoyo)), "Requieren apoyo"),
        ], ancho),
        Paragraph("Pretest y postest por competencia", SUBTITULO),
        _barras([CORTO[c["codigo"]] for c in comparacion], [("Pretest", [c["pre"] for c in comparacion]), ("Postest", [c["pos"] for c in comparacion])], ancho, f"% de acierto de quienes rindieron ambas pruebas (n = {a['completos']})"),
        KeepTogether([
            Paragraph("Estadísticas descriptivas", SUBTITULO),
            _tabla(
                ["Variable", "n", "Media", "Mediana", "Desv. estándar", "Varianza", "Mínimo", "Máximo"],
                [[n, d["n"], *(_valor(d[k]) for k in ("media", "mediana", "desviacion", "varianza", "minimo", "maximo"))] for k, n in nombres.items() for d in [a["descriptivos"][k]]],
                [ancho * p for p in (0.2, 0.08, 0.12, 0.12, 0.14, 0.12, 0.11, 0.11)],
            ),
        ]),
        KeepTogether([
            Paragraph("Competencias con mayor dificultad", SUBTITULO),
            _lista([f"{c} {CORTO[c]}: dominio promedio {_valor(v, ' %')}" for c, v in dominio if v is not None], "Aún no hay datos de dominio."),
        ]),
        KeepTogether([
            Paragraph("Estudiantes que requieren apoyo", SUBTITULO),
            _lista([f"{f['nombre']} ({f['seccion_texto']}): dominio {_valor(f['dominio_promedio'], ' %')}" for f in apoyo], "Ninguno con los criterios actuales."),
        ]),
        Paragraph("Listado de estudiantes", SUBTITULO),
        _tabla(
            ["Estudiante", "Sección", "Pretest", "Postest", "Diferencia", "Dominio", "Minutos", "Prácticas", "Ejercicios"],
            [
                [f["nombre"], f["seccion_texto"], _valor(f["pre_nota"]), _valor(f["pos_nota"]), _valor(f["dif_nota"], signo=True), _valor(f["dominio_promedio"], " %"), _valor(f["minutos"]), f["practicas"], f["ejercicios"]]
                for f in filas
            ],
            [ancho * p for p in (0.25, 0.15, 0.09, 0.09, 0.1, 0.09, 0.08, 0.07, 0.08)],
        ),
        Spacer(1, 8),
        Paragraph("Los datos ausentes no se cuentan como cero. Una mejora observada no demuestra por sí sola que la plataforma la haya causado.", CELDA),
    ]
    return _documento(historia, "Reporte grupal", es_demo, landscape(A4))


def evaluacion(titulo, alcance, cifras, intervalos, columnas, filas, es_demo):
    ancho = A4[0] - 3.6 * cm
    texto = lambda v: v if isinstance(v, str) else _valor(v)  # noqa: E731
    historia = [
        Paragraph(escape(titulo), TITULO), Paragraph(escape(alcance), BASE), Spacer(1, 10),
        _cifras([(texto(v), t) for t, v in cifras], ancho),
        Paragraph("Estudiantes por intervalo de nota", SUBTITULO),
        _tabla([i for i, _ in intervalos], [[n for _, n in intervalos]], [ancho / len(intervalos)] * len(intervalos)),
        Paragraph("Resultados por estudiante", SUBTITULO),
        _tabla(columnas, [["" if v is None else texto(v) for v in f] for f in filas], [ancho * p for p in (0.25, 0.16, 0.08, 0.08, 0.12, 0.14, 0.17)]),
        Spacer(1, 8),
        Paragraph("Quien no rindió aparece sin nota y no cuenta en el promedio. Si hubo varios intentos, cuenta el primero entregado.", CELDA),
    ]
    return _documento(historia, titulo, es_demo)


# Una hoja para imprimir: textos más grandes que en los demás reportes y sin fondos.
TITULO_HOJA = ParagraphStyle("titulo_hoja", TITULO, fontSize=22, leading=27)
SECCION_HOJA = ParagraphStyle("seccion_hoja", SUBTITULO, fontSize=13, leading=17, spaceBefore=14, textColor=TINTA)
PIE_HOJA = ParagraphStyle("pie_hoja", BASE, fontSize=7.5, leading=9.5)
CIFRA_HOJA = ParagraphStyle("cifra_hoja", BASE, fontName="Helvetica-Bold", fontSize=18, leading=22)
ROMBO = ((2,), (1, 2, 3), (0, 1, 3, 4), (1, 2, 3), (2,))
VERBOS = {"inactividad": "Contacta a", "asignacion": "Acuerda un nuevo plazo con", "evaluacion": "Programa el examen de"}


def _franja(tejidos):
    """La misma tela de la ruta: una figura por desempeño logrado y, en los demás, hilos por tejer."""
    paso = A4[0] / len(tejidos)
    celda = paso / 5.6
    alto = 7 * celda

    def dibujar(lienzo):
        lienzo.saveState()
        lienzo.setFillColor(colors.HexColor("#FFC02E"))
        lienzo.rect(0, A4[1] - alto, A4[0], alto, stroke=0, fill=1)
        lienzo.setFillColor(TINTA)
        lienzo.setStrokeColor(colors.HexColor("#7A5600"))
        lienzo.setLineWidth(0.9)
        for i, tejido in enumerate(tejidos):
            x = i * paso + 0.3 * celda
            if not tejido:
                for h in (0.5, 2.5, 4.5):
                    lienzo.line(x + h * celda, A4[1], x + h * celda, A4[1] - 6 * celda)
                continue
            for y, columnas in enumerate(ROMBO):
                for c in columnas:
                    lienzo.rect(x + c * celda, A4[1] - (y + 2) * celda, celda, celda, stroke=0, fill=1)
        lienzo.restoreState()

    return dibujar


def _semana(hoy):
    """«Del 14 al 18 de diciembre de 2026»: de lunes a viernes de la semana de `hoy`."""
    lunes = hoy - timedelta(days=hoy.weekday())
    viernes = lunes + timedelta(days=4)
    inicio = "j" if lunes.month == viernes.month else r"j \d\e F" if lunes.year == viernes.year else r"j \d\e F \d\e Y"
    return f"Del {date_format(lunes, inicio)} al {date_format(viernes, r'j \d\e F \d\e Y')}"


def _alto(elementos, ancho):
    return sum(e.wrap(ancho, 10_000)[1] + e.getSpaceBefore() + e.getSpaceAfter() for e in elementos)


def semanal(filas, alertas, seccion, p):
    """Hoja para actuar esta semana. `alertas`: las abiertas de la sección, de la más a la menos urgente."""
    ancho, alto = A4[0] - 3.6 * cm - 12, A4[1] - 3.3 * cm - 12 - 14  # el marco de la página deja 6 puntos por lado; 14, el espacio bajo la franja
    hoy, institucion = timezone.localdate(), seccion.grado.institucion
    por_id = {f["id"]: f for f in filas}
    iniciales = {f["id"]: sorted((v, c) for c, v in f["dominio"].items() if v is not None and v < p["umbral_en_proceso"]) for f in filas}
    promedios = {c: promedio((f["dominio"].get(c) for f in filas), 1) for c in DESEMPENOS}
    entero = lambda v: "Sin dato" if v is None else f"{v:.0f} %"  # noqa: E731

    def motivo(a):
        # El texto de la alerta conserva los días que habían pasado cuando se creó.
        if a.tipo != "inactividad":
            return a.motivo
        ultima = por_id[a.estudiante_id]["ultima_conexion"]
        return f"No ingresa desde hace {(timezone.now() - ultima).days} días." if ultima else "Aún no ha ingresado a la plataforma."

    acciones, citados = [], set()
    con_dato = [(v, c) for c, v in promedios.items() if v is not None]
    if con_dato:
        valor, c = min(con_dato)
        n = sum(any(x == c for _, x in bajos) for bajos in iniciales.values())
        if n or valor < p["umbral_logrado"]:
            quienes = f"{n} estudiante{'s' if n > 1 else ''}" if n else "toda la sección"
            acciones.append((f"Trabaja {c} con {quienes}.", f"Es el desempeño más difícil de la sección: {entero(valor)} de dominio."))
            citados.add(c)
    urgente = {}
    for a in alertas:
        # Quien acaba de volver a ingresar conserva su alerta hasta la próxima revisión, una hora como máximo.
        if a.tipo != "inactividad" or not por_id[a.estudiante_id]["activo"]:
            urgente.setdefault(a.estudiante_id, a)
    for a in list(urgente.values())[: 3 - len(acciones)]:
        acciones.append((f"{VERBOS.get(a.tipo, 'Conversa con')} {por_id[a.estudiante_id]['nombre']}.", motivo(a)))
        citados.update(c for c in DESEMPENOS if c in a.motivo)

    def que_hacer(f):
        a = urgente.get(f["id"])
        if a:
            tema = a.desempeno or a.competencia
            return f"{tema.codigo}: {a.recomendacion}" if tema else a.recomendacion
        return f"Reforzar {iniciales[f['id']][0][1]}, su desempeño más bajo." if iniciales[f["id"]] else "Revisar su ficha."

    apoyo = sorted((f for f in filas if f["necesita_apoyo"]), key=lambda f: -len(iniciales[f["id"]]))
    asignadas = sum(f["asignadas"] for f in filas)
    cifras = [
        (str(len(apoyo)), "necesitan apoyo"), (str(sum(a.estado == "pendiente" for a in alertas)), "alertas pendientes"),
        (entero(promedio((f["dominio_promedio"] for f in filas), 1)), "dominio promedio"),
        (entero(100 * sum(f["asignadas_completas"] for f in filas) / asignadas if asignadas else None), "actividades hechas"),
    ]
    tabla_cifras = Table([[[Paragraph(v, CIFRA_HOJA), Paragraph(t, BASE)] for v, t in cifras]], colWidths=[ancho / 4] * 4)
    tabla_cifras.setStyle(TableStyle([
        ("LINEABOVE", (0, 0), (-1, 0), 2, TINTA), ("LINEBELOW", (0, 0), (-1, -1), 2, TINTA), ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))
    arriba = [
        Paragraph(f"Resumen semanal, {escape(str(seccion))}", TITULO_HOJA),
        Paragraph(f"{_semana(hoy)}. {escape(institucion.nombre)}.<br/>Cifras al {date_format(hoy, r'j \d\e F')}, de {len(filas)} estudiantes.", BASE),
        Spacer(1, 12), tabla_cifras,
        Paragraph("Tres acciones para esta semana" if len(acciones) == 3 else "Acciones para esta semana", SECCION_HOJA),
    ]
    if acciones:
        lista = Table([[Paragraph(f"<b>{i}</b>", CIFRA_HOJA), Paragraph(f"<b>{escape(que)}</b> {escape(por_que)}", BASE)] for i, (que, por_que) in enumerate(acciones, 1)], colWidths=[24, ancho - 24])
        lista.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
        arriba.append(lista)
    else:
        arriba.append(Paragraph("Con los datos de hoy no hay nada urgente.", BASE))
    arriba.append(Paragraph("Quiénes necesitan apoyo", SECCION_HOJA))

    def cuerpo(n):
        """La hoja con las primeras `n` personas de la tabla."""
        nombres, partes = set(citados), []
        if n:
            datos = [[Paragraph(f"<b>{t}</b>", CELDA) for t in ("Estudiante", "Desempeños en nivel inicial", "Qué hacer", "Hecho")]]
            for f in apoyo[:n]:
                codigos, hacer = [c for _, c in iniciales[f["id"]]], que_hacer(f)
                resto = len(codigos) - 6  # con más, cada persona ocuparía varias líneas: se citan los más bajos
                codigos = sorted(codigos[:6])
                nombres.update(codigos, (c for c in DESEMPENOS if c in hacer))
                casilla = Drawing(13, 13)
                casilla.add(Rect(1, 1, 11, 11, fillColor=None, strokeColor=TINTA, strokeWidth=1.3))
                datos.append([
                    Paragraph(f"<b>{escape(f['nombre'])}</b>", CELDA), Paragraph(", ".join(codigos) + (f" y {resto} más" if resto > 0 else "") or ("Sin datos" if f["dominio_promedio"] is None else "Ninguno"), CELDA),
                    Paragraph(escape(hacer), CELDA), casilla,
                ])
            tabla = Table(datos, colWidths=[ancho * x for x in (0.24, 0.29, 0.39, 0.08)])
            tabla.setStyle(TableStyle([
                ("LINEBELOW", (0, 0), (-1, 0), 2, TINTA), ("LINEBELOW", (0, 1), (-1, -1), 0.6, LINEA), ("VALIGN", (0, 1), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (1, 0), (1, -1), 14), ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]))
            partes.append(tabla)
        faltan = len(apoyo) - n
        if faltan:
            partes.append(Spacer(1, 4))
            partes.append(Paragraph(f"<b>{'Falta 1 estudiante' if faltan == 1 else f'Faltan {faltan} estudiantes'} que no caben en esta hoja.</b> Míralos en MathPro: Estudiantes, Necesitan apoyo.", CELDA))
        elif not apoyo:
            partes.append(Paragraph("Nadie, con los criterios actuales.", BASE))
        tejidos = sum(v is not None and v >= p["umbral_logrado"] for v in promedios.values())
        temas = f"Desempeños: {', '.join(f'{c} {DESEMPENOS[c][1]}' for c in sorted(nombres))}. " if nombres else ""
        pie = [Spacer(1, 8), Paragraph(escape(f"{temas}Franja: cada figura tejida es un desempeño que la sección tiene en nivel Logrado o más ({tejidos} de {len(DESEMPENOS)}). Uso exclusivo del docente."), PIE_HOJA)]
        return [*partes, Paragraph("Notas", SECCION_HOJA)], pie

    renglon = 22
    for n in range(len(apoyo), -1, -1):
        tabla, pie = cuerpo(n)
        libre = alto - _alto([*arriba, *tabla, *pie], ancho)
        if libre >= 2 * renglon:
            break
    renglones = Table([[""]] * max(2, int(libre // renglon)), colWidths=[ancho], rowHeights=renglon)
    renglones.setStyle(TableStyle([("LINEBELOW", (0, 0), (-1, -1), 0.6, LINEA)]))
    franja = _franja([v is not None and v >= p["umbral_logrado"] for v in promedios.values()])
    return _documento([Spacer(1, 14), *arriba, *tabla, renglones, *pie], f"Resumen semanal, {seccion}", institucion.es_demo, portada=franja)
