"""Exportaciones a Excel, CSV y SPSS. Las de investigación no contienen nombres, códigos de acceso ni secciones con nombre."""
import csv
import zipfile
from io import BytesIO, StringIO

from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference

from contenidos.catalogo import COMPETENCIAS, DESEMPENOS
from cuentas.models import Estudiante
from nucleo.excel import a_bytes, agregar_hoja

from .estadistica import analizar, comparar_grupos, matriz_correlaciones

GRUPOS = dict(Estudiante.Grupo.choices)
CODIGOS_COMPETENCIA = [c for c, _, _ in COMPETENCIAS]
PRUEBAS = [("pre", "pretest"), ("pos", "postest"), ("ret", "examen de retención")]


def _variable(prefijo, codigo):
    return f"{prefijo}_{codigo.lower().replace('.', '_')}"


def diccionario():
    """(variable, descripción, tipo, valores) en el orden de las columnas exportadas."""
    base = [
        ("codigo", "Código anónimo del estudiante", "Texto", "MP-XXXXXXXX"),
        ("grupo", "Grupo de investigación", "Nominal", "experimental; control; sin_asignar"),
        ("seccion_cod", "Identificador interno de la sección", "Nominal", "Entero"),
        ("completo", "Rindió pretest y postest", "Dicotómica", "1 = sí; 0 = no"),
        ("pre_nota", "Nota del pretest", "Escala", "0 a 20; vacío = no rindió"),
        ("pos_nota", "Nota del postest", "Escala", "0 a 20; vacío = no rindió"),
        ("ret_nota", "Nota del examen de retención", "Escala", "0 a 20; vacío = no rindió"),
        ("dif_nota", "Postest menos pretest", "Escala", "-20 a 20; vacío si falta una nota"),
        ("pre_pct", "Rendimiento en el pretest (%)", "Escala", "0 a 100; vacío = no rindió"),
        ("pos_pct", "Rendimiento en el postest (%)", "Escala", "0 a 100; vacío = no rindió"),
        ("dif_pp", "Mejora en puntos porcentuales", "Escala", "-100 a 100; vacío si falta un dato"),
        ("minutos", "Tiempo activo de estudio en minutos", "Escala", "0 o más"),
        ("dias_activos", "Días con actividad de estudio", "Escala", "0 o más"),
        ("practicas", "Prácticas terminadas", "Escala", "0 o más"),
        ("lecciones", "Lecciones completadas", "Escala", "0 o más"),
        ("ejercicios", "Ejercicios resueltos en prácticas", "Escala", "0 o más"),
        ("primer_intento", "Ejercicios correctos al primer intento y sin pistas", "Escala", "0 o más"),
        ("con_ayuda", "Ejercicios correctos con pista o segundo intento", "Escala", "0 o más"),
        ("no_resueltos", "Ejercicios no resueltos", "Escala", "0 o más"),
        ("intentos", "Respuestas enviadas en prácticas", "Escala", "0 o más"),
        ("pistas", "Pistas utilizadas", "Escala", "0 o más"),
        ("errores", "Preguntas falladas registradas", "Escala", "0 o más"),
        ("errores_superados", "Errores superados con repasos", "Escala", "0 o más"),
        ("dominio_promedio", "Dominio promedio estimado por el motor (%)", "Escala", "0 a 100; vacío = sin datos"),
    ]
    for prefijo, nombre in PRUEBAS:
        base += [(_variable(prefijo, c), f"Rendimiento en el {nombre}: {n} (%)", "Escala", "0 a 100; vacío = no rindió") for c, n, _ in COMPETENCIAS]
    for prefijo, nombre in PRUEBAS:
        base += [(_variable(prefijo, c), f"Rendimiento en el {nombre}: {c} (%)", "Escala", "0 a 100; vacío = no rindió") for c in DESEMPENOS]
    base += [(_variable("dom", c), f"Dominio actual estimado: {c} (%)", "Escala", "0 a 100; vacío = sin datos") for c in DESEMPENOS]
    return base


def fila_anonima(f):
    datos = {v: f.get(v) for v, *_ in diccionario() if v in f}
    datos.update(codigo=f["codigo_anonimo"], seccion_cod=f["seccion"], completo=int(f["completo"]))
    for prefijo, _ in PRUEBAS:
        datos.update({_variable(prefijo, c): f[prefijo].get(c) for c in (*CODIGOS_COMPETENCIA, *DESEMPENOS)})
    datos.update({_variable("dom", c): f["dominio"].get(c) for c in DESEMPENOS})
    return datos


def _tabla(filas):
    variables = [v for v, *_ in diccionario()]
    ordenadas = sorted((fila_anonima(f) for f in filas), key=lambda d: d["codigo"])  # sin el orden por apellido
    return variables, [[d.get(v) for v in variables] for d in ordenadas]


def investigacion_csv(filas):
    variables, tabla = _tabla(filas)
    salida = StringIO()
    escritor = csv.writer(salida, lineterminator="\r\n")
    escritor.writerow(variables)
    escritor.writerows(["" if v is None else v for v in fila] for fila in tabla)
    return salida.getvalue().encode("utf-8-sig")


def investigacion_spss(filas):
    """ZIP con los datos y la sintaxis que los importa con etiquetas y niveles de medida."""
    definicion = diccionario()
    formato = lambda v, tipo: "A20" if v in ("codigo", "grupo") else "F8.2"  # noqa: E731
    comillas = lambda t: t.replace("'", "''")  # noqa: E731
    sintaxis = "\n".join([
        "* Ajusta la ruta del archivo antes de ejecutar.",
        "GET DATA /TYPE=TXT /FILE='C:\\datos\\mathpro_datos.csv' /ENCODING='UTF8' /DELCASE=LINE",
        " /DELIMITERS=',' /QUALIFIER='\"' /ARRANGEMENT=DELIMITED /FIRSTCASE=2 /VARIABLES=",
        *(f"  {v} {formato(v, t)}" for v, _, t, _ in definicion), ".",
        "VARIABLE LABELS", *(f"  {v} '{comillas(d)}'" for v, d, _, _ in definicion), ".",
        "VALUE LABELS completo 0 'No' 1 'Sí'.",
        "VARIABLE LEVEL " + " ".join(v for v, _, t, _ in definicion if t == "Escala") + " (SCALE)",
        " / codigo grupo seccion_cod completo (NOMINAL).",
        "EXECUTE.", "",
    ])
    salida = BytesIO()
    with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("mathpro_datos.csv", investigacion_csv(filas))
        z.writestr("importar_en_spss.sps", sintaxis.encode("utf-8-sig"))
    return salida.getvalue()


ETIQUETAS = [
    ("n", "n"), ("media", "Media"), ("mediana", "Mediana"), ("moda", "Moda"), ("desviacion", "Desv. estándar"), ("varianza", "Varianza"),
    ("minimo", "Mínimo"), ("maximo", "Máximo"), ("q1", "Q1"), ("q3", "Q3"),
]
NOMBRES = {
    "pre_nota": "Pretest", "pos_nota": "Postest", "ret_nota": "Retención", "dif_nota": "Diferencia de notas", "dif_pp": "Puntos porcentuales",
    "minutos": "Minutos activos", "ejercicios": "Ejercicios",
}
NOTAS = [
    "Las celdas vacías son datos ausentes: no equivalen a cero.",
    "La desviación y la varianza son muestrales (n − 1).",
    "Las comparaciones de entrada y salida usan solo a quienes rindieron ambas pruebas.",
    "Una correlación o una mejora observada no demuestra causalidad.",
    "Las preguntas oficiales requieren validación pedagógica antes de usarse como instrumento de investigación.",
]


def _hoja_descriptivos(libro, filas):
    grupos = [("Todos", filas)] + [(GRUPOS[g], [f for f in filas if f["grupo"] == g]) for g in GRUPOS]
    tabla = []
    for nombre, grupo in grupos:
        if grupo:
            for clave, d in analizar(grupo)["descriptivos"].items():
                tabla.append([nombre, NOMBRES[clave], *(", ".join(map(str, d[k])) if k == "moda" else d[k] for k, _ in ETIQUETAS)])
    agregar_hoja(libro, "Descriptivos", ["Grupo", "Variable", *(n for _, n in ETIQUETAS)], tabla)


def investigacion_excel(filas):
    libro = Workbook()
    agregar_hoja(libro, "Datos", *_tabla(filas))
    _hoja_descriptivos(libro, filas)
    columnas = ["Código", "n", "Pretest (%)", "Postest (%)", "Diferencia (p.p.)", "Desv. pretest", "Desv. postest"]
    comparacion = comparar_grupos(filas, [*CODIGOS_COMPETENCIA, *DESEMPENOS])
    agregar_hoja(libro, "Comparación", columnas, [list(c.values()) for c in comparacion])
    m = matriz_correlaciones(filas)
    nombres = [v["nombre"] for v in m["variables"]]
    agregar_hoja(libro, "Correlaciones", ["Pearson (r)", *nombres], [[n, *(c["r"] for c in fila)] for n, fila in zip(nombres, m["valores"])])
    agregar_hoja(libro, "Diccionario", ["Variable", "Descripción", "Tipo", "Valores"], diccionario())
    agregar_hoja(libro, "Notas", ["Lectura de los datos"], [[n] for n in NOTAS])
    return a_bytes(libro)


def diccionario_excel():
    libro = Workbook()
    agregar_hoja(libro, "Diccionario", ["Variable", "Descripción", "Tipo", "Valores"], diccionario())
    return a_bytes(libro)


def _nota(porcentaje):
    return porcentaje if porcentaje is None else round(porcentaje / 5, 1)


def grupal_excel(filas):
    """Reporte para el docente, con nombres y todo de 0 a 20. La exportación de investigación conserva la escala de 0 a 100."""
    libro = Workbook()
    columnas = [
        "Estudiante", "Código", "Sección", "Grupo", "Pretest", "Postest", "Diferencia", "Dominio (0 a 20)", "Minutos activos",
        "Días activos", "Prácticas", "Ejercicios", "Aciertos a la primera (0 a 20)", "Lecciones", "Errores", "Errores superados", "Necesita apoyo",
    ]
    agregar_hoja(libro, "Estudiantes", columnas, [
        [
            f["nombre"], f["codigo"], f["seccion_texto"], GRUPOS[f["grupo"]], f["pre_nota"], f["pos_nota"], f["dif_nota"],
            _nota(f["dominio_promedio"]), f["minutos"], f["dias_activos"], f["practicas"], f["ejercicios"], _nota(f["porcentaje_aciertos"]), f["lecciones"],
            f["errores"], f["errores_superados"], "Sí" if f["necesita_apoyo"] else "No",
        ]
        for f in filas
    ])
    comparacion = comparar_grupos(filas, CODIGOS_COMPETENCIA)
    nombres = {c: corto for c, _, corto in COMPETENCIAS}
    hoja = agregar_hoja(libro, "Competencias", ["Competencia", "Pretest (0 a 20)", "Postest (0 a 20)", "Diferencia", "n"], [
        [f"{c['codigo']} {nombres[c['codigo']]}", _nota(c["pre"]), _nota(c["pos"]), _nota(c["diferencia"]), c["n"]] for c in comparacion
    ])
    grafico = BarChart()
    grafico.title, grafico.y_axis.title, grafico.y_axis.scaling.max, grafico.y_axis.scaling.min = "Pretest y postest", "Nota", 20, 0
    grafico.x_axis.delete = grafico.y_axis.delete = False
    grafico.add_data(Reference(hoja, min_col=2, max_col=3, min_row=1, max_row=5), titles_from_data=True)
    grafico.set_categories(Reference(hoja, min_col=1, min_row=2, max_row=5))
    grafico.width, grafico.height = 20, 9
    hoja.add_chart(grafico, "A8")
    agregar_hoja(libro, "Desempeños", ["Estudiante", *DESEMPENOS], [[f["nombre"], *(_nota(f["dominio"].get(c)) for c in DESEMPENOS)] for f in filas])
    _hoja_descriptivos(libro, filas)
    return a_bytes(libro)
