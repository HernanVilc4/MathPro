"""Reportes en PDF con los datos guardados. Colores y niveles coinciden con los de la plataforma."""
from io import BytesIO
from xml.sax.saxutils import escape

from django.utils import timezone
from reportlab.graphics.charts.barcharts import VerticalBarChart
from reportlab.graphics.charts.legends import Legend
from reportlab.graphics.shapes import Drawing, String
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


def _documento(historia, titulo, es_demo, pagina=A4):
    salida = BytesIO()
    doc = SimpleDocTemplate(
        salida, pagesize=pagina, title=titulo, author="MathPro", leftMargin=1.8 * cm, rightMargin=1.8 * cm, topMargin=1.5 * cm, bottomMargin=1.8 * cm
    )
    pie = _pie("Datos ficticios de demostración" if es_demo else "Uso interno de la institución")
    doc.build(historia, onFirstPage=pie, onLaterPages=pie)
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
