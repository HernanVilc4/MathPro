"""Coherencia matemática del banco inicial y estructura de las lecciones."""
import importlib

import pytest

from contenidos.catalogo import DESEMPENOS
from contenidos.generadores.base import PLANTILLAS, Opcion, plantillas_de, producir
from contenidos.numeros import coincide
from contenidos.pasos import dividir

VISUALES = {
    "fraccion": {"num", "den"}, "tabla": {"columnas", "filas"}, "lineas": {"x", "series"}, "barras": {"x", "series"},
    "recta": {"min", "max", "divisiones"}, "plano": {"rango"}, "geometria": {"formas"}, "solido": {"solido"},
    "cubos": {"alturas"}, "vista": {"celdas"}, "balanza": {"izq", "der"}, "baldosas": set(), "urna": {"bolas"},
    "ruleta": {"sectores"},
}
COLORES = {"roja", "azul", "verde", "amarilla", "morada", "naranja", "blanca", "negra"}
SIMULADORES = {
    "C1.1": "fracciones", "C1.2": "descuentos", "C1.3": "conversor", "C1.4": "mercado", "C1.5": "razones",
    "C2.1": "sistemas", "C2.2": "funciones", "C2.3": "baldosas", "C2.4": "balanza", "C2.5": "proporcionalidad",
    "C3.1": "figuras", "C3.2": "volumenes", "C3.3": "triangulos", "C3.4": "secciones", "C3.5": "vistas",
    "C4.1": "ruleta", "C4.2": "tablas", "C4.3": "monedas", "C4.4": "lineas", "C4.5": "dados",
}
CODIGOS = list(DESEMPENOS)


def cargar(codigo):
    modulo = codigo.split(".")[0].lower()
    importlib.import_module(f"contenidos.generadores.{modulo}")
    return importlib.import_module(f"contenidos.lecciones.{modulo}").UNIDADES


def revisar_visual(v):
    assert v["tipo"] in VISUALES, v
    assert VISUALES[v["tipo"]] <= set(v), v
    if v["tipo"] in ("lineas", "barras"):
        assert all(len(s["valores"]) == len(v["x"]) and s["nombre"] for s in v["series"]), v
    if v["tipo"] == "tabla":
        assert all(len(f) == len(v["columnas"]) for f in v["filas"]), v
    if v["tipo"] == "urna":
        assert set(v["bolas"]) <= COLORES, v
    if v["tipo"] == "ruleta":
        assert {s["color"] for s in v["sectores"]} <= COLORES, v
    if v["tipo"] in ("cubos", "vista"):
        matriz = v.get("alturas") or v["celdas"]
        assert len({len(f) for f in matriz}) == 1, v


@pytest.mark.parametrize("codigo", CODIGOS)
def test_plantillas(codigo):
    cargar(codigo)
    usadas = set()
    for dificultad in (1, 2, 3):
        practica = plantillas_de(codigo, dificultad)
        assert len(practica) >= 2, f"{codigo} necesita dos plantillas de nivel {dificultad}"
        assert len(producir(practica, 15, usadas)) == 15
    examen = plantillas_de(codigo, examen=True)
    assert len(examen) == 2 and all(p.dificultad == 2 for p in examen)
    for p in examen:
        assert len(producir([p], 6, usadas)) == 6
    tipos = set()
    for p in (p for p in PLANTILLAS.values() if p.desempeno == codigo):
        for semilla in range(40):
            e = p.generar(semilla)
            assert not e.problemas(), (p.familia, semilla, e.problemas(), e.enunciado)
            assert p.generar(semilla).huella == e.huella, f"{p.familia} no es reproducible"
            tipos.add(e.tipo)
            for v in [e.visual, *(o.visual for o, _ in e.opciones(0))] if isinstance(e.respuesta, Opcion) else [e.visual]:
                if v:
                    revisar_visual(v)
            if e.tipo in ("grafico", "tabla"):
                assert e.visual, p.familia
            if e.tipo == "imagen":
                assert all(o.visual for o, _ in e.opciones(0)), p.familia
            if e.tipo in ("opcion", "imagen"):
                assert isinstance(e.respuesta, Opcion), p.familia
            if e.tipo == "numerica":
                assert not isinstance(e.respuesta, Opcion), p.familia
            if not isinstance(e.respuesta, Opcion):
                assert coincide(e.texto_respuesta, e.texto_respuesta), p.familia
    assert len(tipos) >= 2, f"{codigo} usa un solo tipo de pregunta"


@pytest.mark.parametrize("codigo", CODIGOS)
def test_leccion(codigo):
    unidad = next(u for u in cargar(codigo) if u["desempeno"] == codigo)
    assert unidad["titulo"] and unidad["objetivo"] and unidad["previos"]
    principal, alternativa = unidad["leccion"], unidad["alternativa"]
    assert len(principal["explicacion"].split()) >= 120
    assert len(alternativa["explicacion"].split()) >= 70
    assert principal["cotidianos"] and principal["resumen"] and principal["repaso"] and alternativa["resumen"]
    assert principal["simulador"] == SIMULADORES[codigo]
    assert len(principal["ejemplos"]) >= 3 and len(alternativa["ejemplos"]) >= 1
    assert len(principal["visuales"]) >= 2 and alternativa["visuales"]
    for leccion in (principal, alternativa):
        for v in leccion["visuales"]:
            assert v["titulo"] and v["texto"]
            revisar_visual(v["visual"])
        for e in leccion["ejemplos"]:
            assert e["enunciado"] and len(e["pasos"]) >= 2 and e["respuesta"]
        textos = [leccion["explicacion"], leccion["resumen"], *(p for e in leccion["ejemplos"] for p in [e["enunciado"], *e["pasos"], e["respuesta"]])]
        assert all(t.count("$") % 2 == 0 for t in textos)


@pytest.mark.parametrize(
    "paso, antes, esperado, despues",
    [
        ("Pared completa: $4\\times 2.5=10$ m².", "Pared completa: $4\\times 2.5=$", "10", "m²"),
        ("Entradas: 25 × 5 = S/ 125. Costo total: 600 + 125 = S/ 725.", "Entradas: 25 × 5 = S/ 125. Costo total: 600 + 125 = S/", "725", ""),
        ("$x = \\frac{120}{10} = 12$ días.", "$x = \\frac{120}{10} =$", "12", "días"),
        ("Probabilidad: $P = \\frac{2}{9}$.", "Probabilidad: $P =$", "2/9", ""),
        ("Total: $3 \\times 400 = 1\\,200$ g.", "Total: $3 \\times 400 =$", "1200", "g"),
        ("Diferencia: 3 − 7 = −4.", "Diferencia: 3 − 7 =", "-4", ""),
    ],
)
def test_paso_con_valor_por_calcular(paso, antes, esperado, despues):
    (p,) = dividir([paso])
    assert (p["antes"], p["esperado"], p["despues"], p["texto"]) == (antes, esperado, despues, paso)


@pytest.mark.parametrize("paso", [
    "Comprueba: 9 ÷ 40 = 0.225.", "La regla es $y = 2x + 5$: lo que cuesta cada unidad.", "Casos favorables: 2 bolas negras.",
    "$x = 5 + y$", "Divide: $x \\approx 3.33$.",
])
def test_paso_sin_valor_se_muestra_tal_cual(paso):
    assert dividir([paso]) == [{"texto": paso}]


def test_pasos_de_todas_las_plantillas_se_muestran_bien():
    """Cada casilla deja las fórmulas cerradas a ambos lados y su valor coincide con el texto completo del paso."""
    for p in PLANTILLAS.values():
        for semilla in range(3):
            for paso in dividir(p.generar(semilla).procedimiento):
                if "esperado" in paso:
                    assert paso["antes"].count("$") % 2 == 0 and "$" not in paso["despues"], (p.familia, paso)
                    assert coincide(paso["esperado"], paso["esperado"]), (p.familia, paso)


def test_temas_del_estudiante_coinciden_con_el_catalogo():
    """La pantalla del estudiante guarda los 20 temas en palabras simples; los nombres deben ser los del catálogo."""
    import re
    from pathlib import Path

    fuente = (Path(__file__).resolve().parents[2] / "frontend/src/comun/competencias.tsx").read_text(encoding="utf-8")
    temas = dict(re.findall(r"'(C\d\.\d)': \{ nombre: '([^']+)', idea: '[^']+' \}", fuente))
    assert temas == {codigo: datos[1] for codigo, datos in DESEMPENOS.items()}
