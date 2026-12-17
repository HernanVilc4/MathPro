"""Estadística descriptiva y correlación. Los datos ausentes se excluyen: nunca se toman como cero."""
import statistics as st

VARIABLES_CORRELACION = [
    ("pre_nota", "Pretest"), ("pos_nota", "Postest"), ("dif_nota", "Mejora"), ("minutos", "Tiempo activo"),
    ("practicas", "Prácticas"), ("ejercicios", "Ejercicios"), ("errores", "Errores"), ("dias_activos", "Días activos"),
]


def _redondear(valor, n=3):
    return None if valor is None else round(valor, n)


def describir(valores):
    """n, media, mediana, moda, desviación y varianza muestrales, mínimo, máximo y cuartiles."""
    datos = sorted(float(v) for v in valores if v is not None)
    n = len(datos)
    if not n:
        return {"n": 0, **dict.fromkeys(("media", "mediana", "desviacion", "varianza", "minimo", "maximo", "q1", "q3")), "moda": []}
    modas = st.multimode(datos)
    q1, _, q3 = st.quantiles(datos, n=4, method="inclusive") if n > 1 else (datos[0],) * 3
    return {
        "n": n,
        "media": _redondear(st.fmean(datos)),
        "mediana": _redondear(st.median(datos)),
        "moda": [] if len(modas) == n and n > 1 else modas,  # si nadie se repite, no hay moda
        "desviacion": _redondear(st.stdev(datos)) if n > 1 else None,
        "varianza": _redondear(st.variance(datos)) if n > 1 else None,
        "minimo": datos[0],
        "maximo": datos[-1],
        "q1": _redondear(q1),
        "q3": _redondear(q3),
    }


def frecuencias(valores, maximo=20, ancho=2):
    """Distribución en intervalos [a, b); el último incluye el máximo."""
    datos = [float(v) for v in valores if v is not None]
    filas, acumulada = [], 0
    for a in range(0, maximo, ancho):
        b = a + ancho
        cantidad = sum(a <= v < b or (b == maximo and v == maximo) for v in datos)
        acumulada += cantidad
        filas.append({
            "intervalo": f"{a}-{b}", "frecuencia": cantidad, "acumulada": acumulada,
            "porcentaje": round(100 * cantidad / len(datos), 1) if datos else 0,
        })
    return filas


def correlacion(xs, ys):
    """Pearson sobre los pares completos. Vacío con menos de tres pares o si una variable es constante."""
    pares = [(float(x), float(y)) for x, y in zip(xs, ys) if x is not None and y is not None]
    if len(pares) < 3 or len({x for x, _ in pares}) == 1 or len({y for _, y in pares}) == 1:
        return {"r": None, "n": len(pares)}
    return {"r": round(st.correlation(*zip(*pares)), 3), "n": len(pares)}


def matriz_correlaciones(filas):
    columnas = {clave: [f[clave] for f in filas] for clave, _ in VARIABLES_CORRELACION}
    return {
        "variables": [{"clave": c, "nombre": n} for c, n in VARIABLES_CORRELACION],
        "valores": [[correlacion(columnas[a], columnas[b]) for b, _ in VARIABLES_CORRELACION] for a, _ in VARIABLES_CORRELACION],
    }


def analizar(filas):
    """Análisis completo de una lista de filas de `consultas.filas_estudiantes`."""
    columna = lambda clave: [f[clave] for f in filas]  # noqa: E731
    completas = [f for f in filas if f["completo"]]
    mejoras = [f["dif_nota"] for f in completas]
    relativas = [100 * f["dif_nota"] / f["pre_nota"] for f in completas if f["pre_nota"]]
    return {
        "total": len(filas),
        "completos": len(completas),
        "incompletos": len(filas) - len(completas),
        "descriptivos": {c: describir(columna(c)) for c in ("pre_nota", "pos_nota", "ret_nota", "dif_nota", "dif_pp", "minutos", "ejercicios")},
        # Entrada y salida de las mismas personas: es la comparación válida.
        "pareados": {c: describir([f[c] for f in completas]) for c in ("pre_nota", "pos_nota")},
        "frecuencias": {c: frecuencias(columna(c)) for c in ("pre_nota", "pos_nota")},
        "mejora": {
            "mejoraron": sum(m > 0 for m in mejoras), "igual": sum(m == 0 for m in mejoras), "bajaron": sum(m < 0 for m in mejoras),
            "porcentaje_mejoraron": round(100 * sum(m > 0 for m in mejoras) / len(mejoras), 1) if mejoras else None,
            "incremento_relativo": describir(relativas)["media"],
        },
    }


def comparar_grupos(filas, claves):
    """Promedio de entrada, salida y diferencia para cada competencia o desempeño, con personas que tienen ambos datos."""
    salida = []
    for clave in claves:
        pares = [(f["pre"][clave], f["pos"][clave]) for f in filas if f["pre"].get(clave) is not None and f["pos"].get(clave) is not None]
        pre, pos = describir(p for p, _ in pares), describir(p for _, p in pares)
        salida.append({
            "codigo": clave, "n": len(pares), "pre": pre["media"], "pos": pos["media"],
            "diferencia": round(pos["media"] - pre["media"], 2) if pares else None,
            "desviacion_pre": pre["desviacion"], "desviacion_pos": pos["desviacion"],
        })
    return salida
