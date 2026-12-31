"""Reportes en PDF con los datos guardados. Colores y niveles coinciden con los de la plataforma."""
from datetime import timedelta
from io import BytesIO
from pathlib import Path
from xml.sax.saxutils import escape

from django.utils import timezone
from django.utils.formats import date_format
from reportlab.graphics.shapes import Drawing, Line, Rect, String
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from aprendizaje.motor import NIVELES
from contenidos.catalogo import COMPETENCIAS, DESEMPENOS
from contenidos.numeros import num

from .consultas import promedio
from .estadistica import analizar, comparar_grupos

PETROLEO, TINTA, SUAVE, LINEA, MAIZ, GRIS = (colors.HexColor(c) for c in ("#07424D", "#10262B", "#EEF3F2", "#B7C6C6", "#FFC02E", "#465A5F"))
SERIES = (colors.HexColor("#D9780F"), colors.HexColor("#A3154A"))  # pretest y postest
COLOR_COMPETENCIA = {"C1": "#0A6E7C", "C2": "#A3154A", "C3": "#AD4E06", "C4": "#3F6B1F"}
# Fondo y texto de cada nivel, como en la matriz de la plataforma. El nombre del nivel va siempre escrito.
COLOR_NIVEL = {
    "inicial": ("#FFC02E", "#10262B"), "en_proceso": ("#D5E8E9", "#10262B"), "logrado": ("#7DB7BE", "#10262B"), "destacado": ("#0A5F6C", "#FFFFFF"),
}


def _fuentes():
    """Archivo, la tipografía de la plataforma. Si faltan los archivos, el reporte sale igual con Helvetica."""
    carpeta = Path(__file__).parent / "fuentes"
    nombres = ("Archivo-Regular", "Archivo-Bold", "Archivo-Titulo")
    if not all((carpeta / f"{n}.ttf").exists() for n in nombres):
        return "Helvetica", "Helvetica-Bold", "Helvetica-Bold"
    for n in nombres:
        pdfmetrics.registerFont(TTFont(n, str(carpeta / f"{n}.ttf")))
    pdfmetrics.registerFontFamily(nombres[0], normal=nombres[0], bold=nombres[1], italic=nombres[0], boldItalic=nombres[1])
    return nombres


NORMAL, NEGRITA, TITULAR = _fuentes()
ALTO_FRANJA = 2.1 * cm
CORTO = {c: corto for c, _, corto in COMPETENCIAS}
BASE = ParagraphStyle("base", fontName=NORMAL, fontSize=9.5, leading=13.5, textColor=TINTA)
CELDA = ParagraphStyle("celda", BASE, fontSize=8.5, leading=10.5)
CABECERA = ParagraphStyle("cabecera", CELDA, fontName=NEGRITA)
TITULO = ParagraphStyle("titulo", BASE, fontName=TITULAR, fontSize=20, leading=24, spaceAfter=3)
SUBTITULO = ParagraphStyle("subtitulo", BASE, fontName=TITULAR, fontSize=12.5, leading=16, spaceBefore=15, spaceAfter=6)
CIFRA = ParagraphStyle("cifra", BASE, fontName=TITULAR, fontSize=17, leading=20)
PIE_CIFRA = ParagraphStyle("pie", BASE, fontSize=8.5, leading=10.5)


def _valor(v, sufijo="", signo=False):
    if v is None:
        return "Sin dato"
    texto = num(round(float(v), 2))
    return f"{'+' if signo and v > 0 else ''}{texto}{sufijo}"


def _nota(porcentaje, signo=False):
    return _valor(porcentaje if porcentaje is None else round(porcentaje / 5, 1), signo=signo)


def _tabla(encabezado, filas, anchos, extra=()):
    datos = [[Paragraph(escape(str(c)), CABECERA) for c in encabezado]]
    datos += [[Paragraph(escape(str(c)), CELDA) if not isinstance(c, Paragraph) else c for c in fila] for fila in filas]
    tabla = Table(datos, colWidths=anchos, repeatRows=1)
    tabla.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (-1, 0), 1.6, TINTA), ("LINEBELOW", (0, 1), (-1, -1), 0.5, LINEA), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("VALIGN", (0, 0), (-1, 0), "BOTTOM"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 4), ("TOPPADDING", (0, 0), (-1, -1), 3.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 4), *extra,
    ]))
    return tabla


def _cifras(pares, ancho):
    """La primera cifra va en maíz: es por donde se empieza a leer."""
    tabla = Table([[Paragraph(escape(v), CIFRA) for v, _ in pares], [Paragraph(escape(t), PIE_CIFRA) for _, t in pares]], colWidths=[ancho / len(pares)] * len(pares))
    tabla.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), MAIZ), ("BACKGROUND", (1, 0), (-1, -1), SUAVE), ("LINEAFTER", (0, 0), (-2, -1), 3, colors.white), ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 9), ("RIGHTPADDING", (0, 0), (-1, -1), 5), ("TOPPADDING", (0, 0), (-1, 0), 9), ("BOTTOMPADDING", (0, 0), (-1, 0), 1),
        ("TOPPADDING", (0, 1), (-1, 1), 0), ("BOTTOMPADDING", (0, 1), (-1, 1), 10),
    ]))
    return tabla


def _barra(dibujo, x, y, largo, alto, serie):
    """Con hilos (pretest) o sólida (postest): se distinguen también en una copia en blanco y negro."""
    color = SERIES[serie]
    dibujo.add(Rect(x, y, largo, alto, fillColor=color if serie else colors.white, strokeColor=color, strokeWidth=1.1))
    if not serie:
        for paso in range(1, int(alto // 2.6)):
            dibujo.add(Line(x, y + paso * 2.6, x + largo, y + paso * 2.6, strokeColor=color, strokeWidth=0.9))


def _barras(etiquetas, series, ancho, titulo):
    """Barras agrupadas, de 0 a 20: `series` llega de 0 a 100. Un dato ausente se dice con palabras."""
    texto = lambda x, y, t, **e: dibujo.add(String(x, y, t, **{"fontName": NORMAL, "fontSize": 9.5, "fillColor": TINTA, **e}))  # noqa: E731
    fila, alto, izquierda, base = 28, 10, 118, 22
    total = 30 + fila * len(etiquetas) + base
    dibujo = Drawing(ancho, total)
    texto(0, total - 10, titulo)
    x = ancho
    for i in (1, 0):
        x -= pdfmetrics.stringWidth(series[i][0], NORMAL, 9.5) + 28
        _barra(dibujo, x, total - 12, 10, 10, i)
        texto(x + 14, total - 10, series[i][0])
    escala = (ancho - izquierda - 44) / 100
    for v in (0, 25, 50, 75, 100):
        dibujo.add(Line(izquierda + v * escala, base, izquierda + v * escala, total - 26, strokeColor=LINEA if v else TINTA, strokeWidth=0.5 if v else 1.6))
        texto(izquierda + v * escala, 11, f"{v // 5}", fontSize=7.5, fillColor=GRIS, textAnchor="middle")
    for n, etiqueta in enumerate(etiquetas):
        y = total - 30 - fila * (n + 1) + 2
        texto(0, y + 8, etiqueta, fontName=NEGRITA)
        for i, (_, valores) in enumerate(series):
            v, abajo = valores[n], y + (1 - i) * (alto + 2)
            if v is not None:
                _barra(dibujo, izquierda, abajo, max(v * escala, 1), alto, i)
            texto(izquierda + (v or 0) * escala + 5, abajo + 2, _nota(v), fontName=NEGRITA, fontSize=8.5)
    return dibujo


def _logo(lienzo, x, y, lado):
    e = lado / 40
    lienzo.setFillColor(MAIZ)
    lienzo.rect(x, y, lado, lado, stroke=0, fill=1)
    lienzo.setStrokeColor(TINTA)
    lienzo.setLineWidth(3.8 * e)
    trazo = lienzo.beginPath()
    for i, (px, py) in enumerate(((8, 30), (15, 12), (21, 23), (27, 10), (32, 30))):
        (trazo.lineTo if i else trazo.moveTo)(x + px * e, y + (40 - py) * e)
    lienzo.drawPath(trazo)
    lienzo.setFillColor(SERIES[1])
    lienzo.rect(x + 24 * e, y + 29 * e, 6 * e, 6 * e, stroke=0, fill=1)


def _greca(lienzo, y, ancho):
    """Greca escalonada, el remate del tejido, con los colores de las cuatro competencias."""
    u, tonos = 2.4, [colors.HexColor(c) for c in ("#FFC02E", "#4FC3D4", "#F27BA5", "#9BCB6B")]
    for i in range(int(ancho // (u * 7)) + 1):
        lienzo.setFillColor(tonos[i % 4])
        for paso, largo in enumerate((6, 4, 2)):
            lienzo.rect(i * u * 7 + (6 - largo) / 2 * u, y + paso * u, largo * u, u, stroke=0, fill=1)


def _pie(aviso):
    def dibujar(lienzo, doc):
        lienzo.saveState()
        lienzo.setFont(NORMAL, 8)
        lienzo.setFillColor(GRIS)
        lienzo.drawString(doc.leftMargin, 1 * cm, f"Generado el {timezone.localtime():%d/%m/%Y %H:%M} · {aviso}")
        lienzo.drawRightString(doc.pagesize[0] - doc.rightMargin, 1 * cm, f"Página {doc.page}")
        lienzo.restoreState()

    return dibujar


def _recortar(texto, fuente, cuerpo, ancho):
    """El título de la franja va en una sola línea: si no cabe, termina en puntos suspensivos."""
    if pdfmetrics.stringWidth(texto, fuente, cuerpo) <= ancho:
        return texto
    while texto and pdfmetrics.stringWidth(f"{texto}…", fuente, cuerpo) > ancho:
        texto = texto[:-1]
    return f"{texto.rstrip()}…"


def _cabecera(titulo):
    def dibujar(lienzo, doc):
        ancho, alto = doc.pagesize
        lienzo.saveState()
        lienzo.setFillColor(PETROLEO)
        lienzo.rect(0, alto - ALTO_FRANJA, ancho, ALTO_FRANJA, stroke=0, fill=1)
        _greca(lienzo, alto - ALTO_FRANJA, ancho)
        _logo(lienzo, doc.leftMargin, alto - 1.45 * cm, 0.95 * cm)
        lienzo.setFillColor(colors.white)
        lienzo.setFont(TITULAR, 13)
        lienzo.drawString(doc.leftMargin + 1.25 * cm, alto - 1.13 * cm, "MathPro")
        lienzo.setFont(NORMAL, 9.5)
        lienzo.drawRightString(ancho - doc.rightMargin, alto - 1.1 * cm, _recortar(titulo, NORMAL, 9.5, doc.width - 4.5 * cm))
        lienzo.restoreState()

    return dibujar


def _nivel(n, antes=""):
    estilo = ParagraphStyle("nivel", CELDA, textColor=colors.HexColor(COLOR_NIVEL[n][1])) if n in COLOR_NIVEL else CELDA
    return Paragraph(escape(f"{antes}{NIVELES.get(n, 'Sin dato')}"), estilo)


def _fondo_niveles(filas, columnas):
    """Pinta las celdas de nivel. `columnas`: posición de la columna y clave del nivel en cada fila."""
    estilo = []
    for i, f in enumerate(filas, 1):
        for columna, clave in columnas:
            if f[clave] in COLOR_NIVEL:
                celda = (columna, i), (columna, i)
                estilo += [("BACKGROUND", *celda, colors.HexColor(COLOR_NIVEL[f[clave]][0])), ("BOX", *celda, 1.5, colors.white)]
    return estilo


def _desempeno(codigo, nombre):
    return Paragraph(f'<font color="{COLOR_COMPETENCIA[codigo[:2]]}"><b>{codigo}</b></font> {escape(nombre)}', CELDA)


def _documento(historia, titulo, es_demo, pagina=A4, portada=None, aviso="Uso interno de la institución"):
    """`portada` reemplaza la franja con la marca; la usa el resumen semanal, que es una hoja para imprimir."""
    salida = BytesIO()
    doc = SimpleDocTemplate(
        salida, pagesize=pagina, title=titulo, author="MathPro", leftMargin=1.8 * cm, rightMargin=1.8 * cm,
        topMargin=1.5 * cm if portada else ALTO_FRANJA + 0.6 * cm, bottomMargin=1.8 * cm,
    )
    pie, cabecera = _pie("Datos ficticios de demostración" if es_demo else aviso), _cabecera(titulo)

    def primera(lienzo, doc):
        portada(lienzo) if portada else cabecera(lienzo, doc)
        pie(lienzo, doc)

    def siguientes(lienzo, doc):
        if not portada:
            cabecera(lienzo, doc)
        pie(lienzo, doc)

    doc.build(historia, onFirstPage=primera, onLaterPages=siguientes)
    return salida.getvalue()


def _lista(elementos, vacio):
    return Paragraph("<br/>".join(f"• {escape(e)}" for e in elementos) or escape(vacio), BASE)


def individual(ficha):
    e, c, r = ficha["estudiante"], ficha["comparacion"], ficha["resumen"]
    ancho = A4[0] - 3.6 * cm
    matriz = {f["codigo"]: f for f in ficha["matriz"]}
    fortalezas = [f"{x} {DESEMPENOS[x][1]} ({_nota(matriz[x]['dominio'])} de 20)" for x in ficha["superados"]]
    dificultades = [
        f"{x} {DESEMPENOS[x][1]} ({_nota(matriz[x]['dominio'])} de 20)" + (f": {matriz[x]['dificultad_identificada'].lower()}" if matriz[x]["dificultad_identificada"] else "")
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
        Spacer(1, 12),
        _cifras([
            (_valor(c["pretest"]), "Examen inicial (0-20)"), (_valor(c["postest"]), "Examen final (0-20)"), (_valor(c["diferencia"], signo=True), "Diferencia de notas"),
            (_valor(ficha["progreso"], " %"), "Progreso general"),
        ], ancho),
        Paragraph("Resultados por competencia", SUBTITULO),
    ]
    comp = {x["codigo"]: x for x in c["competencias"]}
    if comp:
        historia.append(_barras(
            [CORTO[k] for k in comp], [("Pretest", [x["pre"] for x in comp.values()]), ("Postest", [x["post"] for x in comp.values()])], ancho, "Nota en los exámenes, de 0 a 20",
        ))
    historia += [
        _tabla(
            ["Competencia", "Pretest", "Dominio actual", "Postest", "Diferencia", "Desempeños logrados"],
            [
                [
                    CORTO[x["codigo"]], _nota(comp.get(x["codigo"], {}).get("pre")), _nota(x["dominio"]), _nota(comp.get(x["codigo"], {}).get("post")),
                    _nota(comp.get(x["codigo"], {}).get("diferencia"), signo=True), f"{x['logrados']} de {x['total']}",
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
                    _desempeno(f["codigo"], f["nombre"]), _nivel(f["nivel_inicial"]),
                    _nivel(f["nivel"], f"{_nota(f['dominio'])} · ") if f["dominio"] is not None else "Sin dato", _nivel(f["nivel_final"]), f["ejercicios"],
                    f["dificultad_identificada"] or "—", f["estado_texto"] + ("" if f["evidencia_suficiente"] else " *"),
                ]
                for f in ficha["matriz"]
            ],
            [ancho * p for p in (0.26, 0.11, 0.18, 0.11, 0.08, 0.14, 0.12)],
            _fondo_niveles(ficha["matriz"], ((1, "nivel_inicial"), (2, "nivel"), (3, "nivel_final"))),
        ),
        Spacer(1, 5),
        Paragraph("* Evidencia preliminar: todavía hay pocos ejercicios resueltos para confirmar el nivel.", CELDA),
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
        Paragraph("Reporte grupal", TITULO), Paragraph(escape(alcance), BASE), Spacer(1, 12),
        _cifras([
            (str(len(filas)), "Estudiantes"), (_valor(a["descriptivos"]["pre_nota"]["media"]), "Promedio del pretest"), (_valor(a["descriptivos"]["pos_nota"]["media"]), "Promedio del postest"),
            (_valor(a["descriptivos"]["dif_nota"]["media"], signo=True), f"Mejora promedio (n = {a['completos']})"), (str(len(apoyo)), "Requieren apoyo"),
        ], ancho),
        Paragraph("Pretest y postest por competencia", SUBTITULO),
        _barras([CORTO[c["codigo"]] for c in comparacion], [("Pretest", [c["pre"] for c in comparacion]), ("Postest", [c["pos"] for c in comparacion])], ancho, f"Nota de 0 a 20 de quienes rindieron ambas pruebas (n = {a['completos']})"),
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
            _lista([f"{c} {CORTO[c]}: dominio promedio {_nota(v)} de 20" for c, v in dominio if v is not None], "Aún no hay datos de dominio."),
        ]),
        KeepTogether([
            Paragraph("Estudiantes que requieren apoyo", SUBTITULO),
            _lista([f"{f['nombre']} ({f['seccion_texto']}): dominio {_nota(f['dominio_promedio'])} de 20" for f in apoyo], "Ninguno con los criterios actuales."),
        ]),
        Paragraph("Listado de estudiantes", SUBTITULO),
        _tabla(
            ["Estudiante", "Sección", "Pretest", "Postest", "Diferencia", "Dominio", "Minutos", "Prácticas", "Ejercicios"],
            [
                [f["nombre"], f["seccion_texto"], _valor(f["pre_nota"]), _valor(f["pos_nota"]), _valor(f["dif_nota"], signo=True), _nota(f["dominio_promedio"]), _valor(f["minutos"]), f["practicas"], f["ejercicios"]]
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
        Paragraph(escape(titulo), TITULO), Paragraph(escape(alcance), BASE), Spacer(1, 12),
        _cifras([(texto(v), t) for t, v in cifras], ancho),
        Paragraph("Estudiantes por intervalo de nota", SUBTITULO),
        _tabla([i for i, _ in intervalos], [[n for _, n in intervalos]], [ancho / len(intervalos)] * len(intervalos)),
        Paragraph("Resultados por estudiante", SUBTITULO),
        _tabla(columnas, [["" if v is None else texto(v) for v in f] for f in filas], [ancho * p for p in (0.25, 0.16, 0.08, 0.08, 0.12, 0.14, 0.17)]),
        Spacer(1, 8),
        Paragraph("Quien no rindió aparece sin nota y no cuenta en el promedio. Si hubo varios intentos, cuenta el primero entregado.", CELDA),
    ]
    return _documento(historia, titulo, es_demo)


# Lo mismo que los niveles del colegio, dicho para quien no conoce la escala.
EN_SENCILLO = {"inicial": "Necesita apoyo", "en_proceso": "Va en camino", "logrado": "Lo domina", "destacado": "Lo domina muy bien"}


def familia(d, docente):
    """Una hoja en lenguaje sencillo, sin códigos ni comparaciones con otros estudiantes."""
    ancho = A4[0] - 3.6 * cm
    nombre = escape(d["nombres"] or d["nombre"])
    grande = ParagraphStyle("familia", BASE, fontSize=11, leading=16)
    lista = lambda xs, vacio: Paragraph("<br/>".join(f"• {escape(x)}" for x in xs) or vacio, grande)  # noqa: E731
    horas, minutos = divmod(d["minutos"], 60)
    ayuda = [
        "Acuerden un horario corto: 20 o 30 minutos, tres veces por semana.",
        f"Pídale que le explique con sus palabras un ejercicio de «{d['reforzar'][0]}»." if d["reforzar"] else "Pídale que le explique con sus palabras lo último que aprendió.",
        "Recuérdele hacer los repasos de «Mis errores»: son ejercicios parecidos a los que falló." if d["repasos"] else "Pregúntele qué tema le gustó más y por qué.",
        "Reconozca su esfuerzo, no solo la nota. Equivocarse es parte de aprender.",
    ]
    dos = Table([[
        [Paragraph("Lo que ya domina", SUBTITULO), lista(d["domina"], "Todavía está empezando.")],
        [Paragraph("En lo que necesita practicar", SUBTITULO), lista(d["reforzar"], "Nada pendiente por ahora." if d["domina"] else "Lo sabremos cuando rinda su examen diagnóstico.")],
    ]], colWidths=[ancho / 2] * 2)
    dos.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 6), ("TOPPADDING", (0, 0), (-1, -1), 14)]))
    historia = [
        Paragraph("Informe para la familia", TITULO),
        Paragraph(f"<b>{escape(d['nombre'])}</b> · {escape(d['seccion'] or 'Sin sección')}<br/>{escape(d['institucion'])} · Matemática · {date_format(timezone.localdate(), r'j \d\e F \d\e Y')}", grande),
        Spacer(1, 10),
        _cifras([
            (f"{d['logrados']} de {d['total']}", "temas logrados en el año"), (str(d["dias"]), "días de estudio en las últimas 4 semanas"),
            (f"{horas} h {minutos} min" if horas else f"{minutos} min", "de estudio en ese tiempo"), (str(d["ejercicios"]), "ejercicios resueltos en ese tiempo"),
        ], ancho),
        Paragraph(f"Cómo va {nombre}", SUBTITULO),
        _tabla(
            ["Área de Matemática", "Cómo va", "Nivel del colegio", "Temas logrados"],
            [[CORTO[c["codigo"]], EN_SENCILLO.get(c["nivel"], "Aún sin datos"), _nivel(c["nivel"]), f"{c['logrados']} de {c['total']}"] for c in d["competencias"]],
            [ancho * x for x in (0.34, 0.26, 0.2, 0.2)], _fondo_niveles(d["competencias"], ((2, "nivel"),)),
        ),
        dos,
    ]
    if d["notas"]:
        historia += [
            Paragraph("Sus evaluaciones de este año", SUBTITULO),
            _tabla(["Evaluación", "Fecha", "Nota"], [[n["titulo"], f"{timezone.localtime(n['fecha']):%d/%m/%Y}", f"{_valor(n['nota'])} de 20"] for n in d["notas"]], [ancho * x for x in (0.6, 0.2, 0.2)]),
        ]
    historia += [
        KeepTogether([Paragraph("Cómo ayudar en casa", SUBTITULO), lista(ayuda, "")]),
        Spacer(1, 14),
        KeepTogether([Paragraph(f"{escape(docente)}<br/>Si tiene alguna pregunta, comuníquese conmigo.", grande)]),
    ]
    return _documento(historia, f"Informe de {d['nombre']}", d["es_demo"], aviso="Informe para la familia del estudiante")


# Una hoja para imprimir: textos más grandes que en los demás reportes y sin fondos.
TITULO_HOJA = ParagraphStyle("titulo_hoja", TITULO, fontSize=22, leading=27)
SECCION_HOJA = ParagraphStyle("seccion_hoja", SUBTITULO, fontSize=13, leading=17, spaceBefore=14, textColor=TINTA)
PIE_HOJA = ParagraphStyle("pie_hoja", BASE, fontSize=7.5, leading=9.5)
CIFRA_HOJA = ParagraphStyle("cifra_hoja", BASE, fontName=TITULAR, fontSize=18, leading=22)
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
        if a.referencia != "ingreso":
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
            acciones.append((f"Trabaja {c} con {quienes}.", f"Es el desempeño más difícil de la sección: {_nota(valor)} de 20 de dominio."))
            citados.add(c)
    urgente = {}
    for a in alertas:
        # Quien acaba de volver a ingresar conserva su alerta hasta la próxima revisión, una hora como máximo.
        if a.referencia != "ingreso" or not por_id[a.estudiante_id]["activo"]:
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
        (_nota(promedio((f["dominio_promedio"] for f in filas), 1)), "dominio, de 0 a 20"),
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
