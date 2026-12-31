"""Lectura y formato de números. Convención: punto decimal y espacio para los millares."""
import re
from fractions import Fraction

_MIXTO = re.compile(r"^([+-]?\d+)\s+(\d+)\s*/\s*(\d+)$")
_FRACCION = re.compile(r"^([+-]?\d+)\s*/\s*(\d+)$")
_DECIMAL = re.compile(r"^[+-]?(\d+(\.\d*)?|\.\d+)$")


def leer(texto):
    """Interpreta lo que escribe un estudiante y devuelve los valores posibles.

    Acepta «3.5», «3,5», «7/2», «3 1/2», «1 200», «S/ 12.50», «35 %» y «20 cm²». «1,200» es ambiguo
    (1.2 o 1200), por eso se devuelven todas las lecturas.
    """
    limpio = str(texto).strip().lower().replace("−", "-").replace("\u00a0", " ")
    limpio = re.sub(r"^s/\.?\s*", "", limpio)
    limpio = re.sub(r"\s*(%|[a-záéíóúñ°][a-záéíóúñ°/²³]*\.?)\s*$", "", limpio).strip()
    mixto = _MIXTO.match(limpio)
    if mixto and int(mixto[3]):
        entero, parte = Fraction(mixto[1]), Fraction(int(mixto[2]), int(mixto[3]))
        return [entero - parte if limpio.startswith("-") else entero + parte]
    fraccion = _FRACCION.match(limpio)
    if fraccion:
        return [Fraction(int(fraccion[1]), int(fraccion[2]))] if int(fraccion[2]) else []
    compacto = re.sub(r"(?<=\d) (?=\d{3}(\D|$))", "", limpio)
    lecturas = [compacto.replace(",", ".")]
    if re.fullmatch(r"[+-]?\d{1,3}(,\d{3})+(\.\d+)?", compacto):
        lecturas.append(compacto.replace(",", ""))
    return [Fraction(v) for v in dict.fromkeys(lecturas) if _DECIMAL.match(v)]


def coincide(texto, esperado, tolerancia=0):
    objetivos = leer(esperado)
    return bool(objetivos) and any(abs(v - objetivos[0]) <= Fraction(str(tolerancia)) for v in leer(texto))


def num(valor, decimales=None):
    """«1 234.5». Con `decimales` fija la cantidad; sin él, muestra el decimal exacto sin ceros sobrantes."""
    valor = Fraction(str(valor) if isinstance(valor, float) else valor)  # 39.3 como flotante no es exactamente 39.3
    if decimales is None:
        decimales = next((d for d in range(0, 9) if (valor * 10**d).denominator == 1), 4)
    entero = round(abs(valor) * 10**decimales)
    parte, resto = divmod(entero, 10**decimales)
    texto = f"{parte:,}".replace(",", " ")
    if decimales:
        texto += f".{resto:0{decimales}d}"
    return ("-" if valor < 0 and entero else "") + texto


def sobre_20(porcentaje):
    """La nota de 0 a 20 que se muestra. Por dentro, el dominio y los aciertos se guardan de 0 a 100."""
    return num(round(porcentaje / 5, 1))


def soles(valor):
    valor = Fraction(valor)
    return f"S/ {num(valor, 0 if valor.denominator == 1 else 2)}"


def tex(valor):
    """Número o fracción como LaTeX, sin los signos de dólar."""
    valor = Fraction(valor)
    if valor.denominator == 1:
        return num(valor).replace(" ", r"\,")
    signo = "-" if valor < 0 else ""
    return rf"{signo}\frac{{{abs(valor.numerator)}}}{{{valor.denominator}}}"
