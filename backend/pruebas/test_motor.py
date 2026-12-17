"""Reglas puras del motor adaptativo: umbrales, dominio y decisiones."""
import pytest

from aprendizaje import motor
from nucleo.parametros import PARAMETROS

P = {c: v[2] for c, v in PARAMETROS.items()}


@pytest.mark.parametrize("valor, esperado", [
    (0, "inicial"), (49, "inicial"), (49.9, "inicial"), (50, "en_proceso"), (69.9, "en_proceso"), (70, "logrado"), (84.9, "logrado"),
    (85, "destacado"), (100, "destacado"), (None, None),
])
def test_niveles(valor, esperado):
    assert motor.nivel(valor, P) == esperado


@pytest.mark.parametrize("aciertos, accion", [(0, "refuerzo"), (4, "refuerzo"), (5, "practica"), (7, "practica"), (8, "avanzar"), (9, "avanzar"), (10, "reto")])
def test_regla_de_diez_ejercicios(aciertos, accion):
    assert motor.decidir(aciertos * 10, 0, P).accion == accion


def test_tres_desaprobadas_cambian_la_estrategia_y_explican_el_motivo():
    assert motor.decidir(30, 2, P).accion == "refuerzo"
    d = motor.decidir(30, 3, P)
    assert d.accion == "alternativa" and "3" in d.motivo


def test_dominio_pondera_pretest_y_practica():
    E = motor.Evidencia
    assert motor.calcular_dominio([], 50, None, P) == 50
    assert motor.calcular_dominio([], None, None, P) is None
    diez = [E(True, False, True, 2)] * 10
    assert motor.calcular_dominio(diez, 0, None, P) > 60
    ayuda = [E(False, True, True, 2)] * 10
    assert motor.calcular_dominio(ayuda, 0, None, P) < motor.calcular_dominio(diez, 0, None, P)


def test_solo_ejercicios_basicos_no_dan_nivel_destacado():
    basicos = [motor.Evidencia(True, False, True, 1)] * 20
    assert motor.calcular_dominio(basicos, None, None, P) <= P["topes_dificultad"][0]


def test_mezcla_respeta_la_cantidad():
    for dificultad in (1, 2, 3):
        for n in (5, 10, 13):
            assert sum(motor.mezcla(dificultad, n).values()) == n


def test_ruta_prioriza_lo_mas_bajo_y_no_pierde_desempenos():
    libres = {"C1.1": (1, 100), "C1.2": (2, 0), "C2.1": (6, 50), "C3.1": (11, None)}
    orden = [c for c, _ in motor.ordenar_ruta(libres, P)]
    assert sorted(orden) == sorted(libres) and orden.index("C1.2") < orden.index("C2.1") < orden.index("C1.1")
