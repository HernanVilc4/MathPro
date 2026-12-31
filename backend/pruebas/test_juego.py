"""Crucinúmeros: tableros resolubles, camino según la ruta y reglas del servidor."""
import random
from collections import Counter

import pytest

from aprendizaje import crucigrama, juego
from aprendizaje.models import Actividad, NivelJuego
from contenidos.models import Desempeno

from .conftest import rendir


@pytest.fixture
def ana(colegio):
    rendir(colegio.ana, colegio.aplicacion("pretest"), 20)
    return colegio.ana


def solucion(estudiante, nivel):
    casillas = NivelJuego.objects.get(estudiante=estudiante, nivel=nivel).tablero["casillas"]
    return {str(i): c["valor"] for i, c in enumerate(casillas) if not c["fija"]}


def test_plan_recorre_tres_veces_cada_tema():
    planes = [juego.plan(n) for n in range(1, juego.NIVELES + 1)]
    temas = [(posicion, dificultad) for tipo, posicion, dificultad in planes if tipo == "tema"]
    assert temas == [(t, d) for t in range(20) for d in (1, 2, 3)]
    assert Counter(p[0] for p in planes) == {"arranque": 3, "tema": 60, "repaso": 14}
    assert juego.plan(juego.NIVELES + 1)[0] == "mixto"


@pytest.mark.django_db
def test_todos_los_niveles_dan_tableros_correctos():
    orden = list(Desempeno.objects.all())
    for nivel in [*range(1, juego.NIVELES + 1), 78, 200]:
        for semilla in range(4):
            t = juego._tablero(nivel, orden, semilla % 2, random.Random(f"{nivel}-{semilla}"))
            casillas = t["casillas"]
            resuelto = {i: c["valor"] for i, c in enumerate(casillas) if not c["fija"]}
            assert crucigrama.revisar(t, resuelto) == [], nivel
            assert t["columnas"] <= 9 and t["filas"] <= 11 and len(resuelto) >= 2
            assert len({(c["x"], c["y"]) for c in casillas}) == len(casillas)
            assert all(len(c["valor"]) <= crucigrama.LARGO for c in casillas)
            assert not Counter(resuelto.values()) - Counter(t["fichas"])
            assert len(t["ecuaciones"]) == juego.FORMAS[juego.plan(nivel)[0], juego.plan(nivel)[2]][0]
            for i, p in enumerate(t["preguntas"]):
                c = next(c for c in casillas if c["pregunta"] == i)
                assert not c["fija"] and c["valor"] == p["valor"]
            enunciados = [(p["enunciado"], str(p["visual"])) for p in t["preguntas"]]
            assert len(set(enunciados)) == len(enunciados), nivel


def test_revisar_acepta_otra_solucion_y_senala_errores():
    casilla = lambda x, valor, fija=False, pregunta=None: {"x": x, "y": 0, "valor": valor, "fija": fija, "pregunta": pregunta}  # noqa: E731
    t = {"casillas": [casilla(0, "2"), casilla(2, "3"), casilla(4, "5", True)], "ecuaciones": [[0, "+", 1, 2]], "fichas": ["2", "3", "4"]}
    assert crucigrama.revisar(t, {0: "3", 1: "2"}) == []
    assert crucigrama.revisar(t, {0: "3", 1: "4"}) == [0, 1]
    assert crucigrama.revisar(t, {0: "2", 1: "2"}) is None, "solo hay una ficha con el 2"
    assert crucigrama.revisar(t, {0: "2"}) is None
    t["casillas"][0]["pregunta"] = 0
    assert crucigrama.revisar(t, {0: "3", 1: "2"}) == [0], "la operación se cumple, pero la pregunta pedía 2"


def test_jugar_un_nivel(ana, api):
    c = api(ana.usuario)
    camino = c.get("/api/mi/juego").json()
    ruta = list(ana.ruta.values_list("desempeno__codigo", flat=True))
    assert camino["actual"] == 1 and len(camino["niveles"]) == 77
    assert list(dict.fromkeys(n["desempeno"]["codigo"] for n in camino["niveles"] if n["desempeno"]))[: len(ruta)] == ruta
    assert c.post("/api/mi/juego/2", {}, format="json").json()["codigo"] == "nivel_bloqueado"

    for nivel in (1, 2, 3, 4):
        t = c.post(f"/api/mi/juego/{nivel}", {}, format="json").json()
        assert c.post(f"/api/mi/juego/{nivel}", {}, format="json").json()["id"] == t["id"], "al volver sigue el mismo tablero"
        bien = solucion(ana, nivel)
        assert all(t["casillas"][int(i)]["valor"] is None for i in bien), "las casillas vacías llegan sin su número"
        if nivel < 4:
            assert c.post(f"/api/mi/juego/{nivel}/comprobar", {"tablero": t["id"], "colocadas": bien}, format="json").json()["estrellas"] == 3
    assert t["desempeno"]["codigo"] == ruta[0]
    assert not {"valor", "procedimiento", "explicacion"} & set(t["preguntas"][0]) and t["preguntas"][0]["leccion"]

    # Mover la ruta no cambia el tema de un nivel ya empezado.
    ana.ruta.filter(desempeno__codigo=ruta[0]).update(orden=99)
    assert c.get("/api/mi/juego").json()["niveles"][3]["desempeno"]["codigo"] == ruta[0]

    url, datos = "/api/mi/juego/4", {"tablero": t["id"], "colocadas": {}}
    assert c.post(f"{url}/comprobar", datos, format="json").status_code == 400
    assert c.post(f"{url}/comprobar", {**datos, "colocadas": {**bien, "999": "1"}}, format="json").status_code == 400
    assert c.post(f"{url}/comprobar", {**datos, "tablero": 1}, format="json").json()["codigo"] == "tablero_cerrado"
    puestas = {}
    for _ in bien:
        puestas = c.post(f"{url}/pista", {**datos, "colocadas": puestas}, format="json").json()["colocadas"]
    assert puestas == bien
    assert c.post(f"{url}/pista", {**datos, "colocadas": puestas}, format="json").json()["codigo"] == "sin_pistas"
    r = c.post(f"{url}/comprobar", {**datos, "colocadas": bien}, format="json").json()
    assert (r["correcto"], r["estrellas"], r["xp"]) == (True, 2 if len(bien) <= 2 else 1, 10) and r["soluciones"][0]["procedimiento"]
    assert ana.actividades.filter(tipo=Actividad.Tipo.JUEGO).count() == 4 and not ana.practicas.exists()

    # Repetir mejora las estrellas, sin volver a premiar.
    t = c.post(url, {}, format="json").json()
    r = c.post(f"{url}/comprobar", {"tablero": t["id"], "colocadas": solucion(ana, 4)}, format="json").json()
    assert (r["estrellas"], r["xp"]) == (3, 0) and c.get("/api/mi/juego").json()["estrellas"] == 12


def test_pista_recupera_una_ficha_mal_puesta(ana):
    j = NivelJuego.objects.create(estudiante=ana, nivel=1, tablero={
        "id": 7, "fichas": ["2", "3"], "ecuaciones": [[0, "-", 1, 2]], "preguntas": [],
        "casillas": [{"valor": v, "fija": f, "pregunta": None} for v, f in (("3", False), ("2", False), ("1", True))],
    })
    r = juego.comprobar(ana, 1, 7, {"0": "2", "1": "3"})
    assert (r["correcto"], r["mal"]) == (False, [0, 1])
    assert juego.pista(ana, 1, 7, {"1": "3"}, 0)["colocadas"] == {0: "3"}
    j.refresh_from_db()
    assert (j.pistas, j.errores) == (1, 1)


def test_otro_tablero_deja_menos_vacias(ana):
    juego.abrir(ana, 1)
    for n in (1, 2, 3):
        juego.comprobar(ana, n, juego.abrir(ana, n)["id"], solucion(ana, n))
    antes = juego.abrir(ana, 4)
    despues = juego.abrir(ana, 4, otro=True)
    vacias = lambda t: sum(c["valor"] is None for c in t["casillas"])  # noqa: E731
    assert antes["id"] != despues["id"] and vacias(despues) < vacias(antes)


def test_el_juego_espera_al_diagnostico(colegio, api):
    assert api(colegio.luis.usuario).get("/api/mi/juego").status_code == 403
    assert api(colegio.docente).get("/api/mi/juego").status_code == 403
