"""Convierte el procedimiento de un ejercicio en pasos para resolver: cada paso que termina en «= número» pide ese número."""
import re

from .numeros import leer

_FINAL = re.compile(
    r"^(?P<antes>.*=)\s*(?P<moneda>S/\s*)?"
    r"(?P<valor>[-−]?\d{1,3}(?:\\,\d{3})+(?:\.\d+)?|[-−]?\d+(?:\.\d+)?|\\frac\{\d+\}\{\d+\})"
    r"(?P<cierre>\s*\$)?(?P<despues>[^=$\d]{0,24})$"
)
_FRACCION = re.compile(r"\\frac\{(\d+)\}\{(\d+)\}")


def dividir(procedimiento):
    """Lista de pasos: {"texto"} se muestra tal cual; si además trae "antes", "despues" y "esperado", pide un número.

    La comprobación final no se pide: repite valores que el estudiante ya calculó.
    """
    pasos = []
    for texto in procedimiento:
        m = None if texto.lstrip().lower().startswith("comprueba") else _FINAL.match(texto.strip())
        esperado = m and _FRACCION.sub(r"\1/\2", m["valor"]).replace("\\,", "").replace("−", "-")
        if not m or not leer(esperado):
            pasos.append({"texto": texto})
            continue
        antes = m["antes"] + ("$" if m["antes"].count("$") % 2 else "")  # cierra la fórmula que contenía el valor
        if m["moneda"]:
            antes += " S/"
        pasos.append({"texto": texto, "antes": antes, "despues": m["despues"].strip().removesuffix(".").strip(), "esperado": esperado})
    return pasos


def pide(pasos):
    return [i for i, p in enumerate(pasos) if "esperado" in p]


def por_pasos(procedimiento):
    """Solo vale la pena resolver por pasos si hay al menos dos valores que calcular."""
    return len(pide(dividir(procedimiento))) >= 2
