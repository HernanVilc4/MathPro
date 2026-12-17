from fractions import Fraction

import pytest

from contenidos.numeros import coincide, leer, num, soles


@pytest.mark.parametrize(
    "texto, esperado",
    [
        ("3.5", Fraction(7, 2)), ("3,5", Fraction(7, 2)), ("7/2", Fraction(7, 2)), ("3 1/2", Fraction(7, 2)),
        ("-3 1/2", Fraction(-7, 2)), ("S/ 12.50", Fraction(25, 2)), ("35 %", 35), ("35%", 35), ("1 200", 1200),
        ("20 cm²", 20), ("−4", -4), (".5", Fraction(1, 2)), ("12 soles", 12), ("1 250.5", Fraction(2501, 2)),
    ],
)
def test_leer(texto, esperado):
    assert leer(texto) == [esperado]


def test_coma_ambigua_acepta_ambas_lecturas():
    assert coincide("1,200", "1200") and coincide("1,200", "1.2")


@pytest.mark.parametrize("texto", ["", "abc", "1/0", "3..5", "2 3", "--4", "1e5", "x=3"])
def test_texto_no_numerico_no_coincide(texto):
    assert not coincide(texto, "3")


def test_tolerancia():
    assert coincide("78.5", "78.54", 0.1) and not coincide("78.3", "78.54", 0.1)


def test_formato():
    assert (num(1234567), num(Fraction(5, 4)), num(-3), num(Fraction(1, 3), 2)) == ("1 234 567", "1.25", "-3", "0.33")
    assert (soles(12), soles(Fraction(25, 2))) == ("S/ 12", "S/ 12.50")


def test_num_acepta_flotantes():
    assert num(39.3) == "39.3" and num(-2.58) == "-2.58" and num(50487.49) == "50 487.49"
