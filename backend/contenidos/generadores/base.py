"""Marco de las plantillas parametrizadas de preguntas. Guía: docs/guia-contenidos.md"""
import hashlib
import random
import re
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass, field
from fractions import Fraction

from contenidos.models import TipoError
from contenidos.numeros import leer, num

TIPOS_ERROR = set(TipoError.values)
LETRAS = "abcdefghijklmnopqrstuvwxyz"


@dataclass
class Opcion:
    texto: str
    valor: object
    error: str = ""
    visual: dict | None = None


@dataclass
class Ejercicio:
    """Resultado de una plantilla.

    - `respuesta`: número (int/Fraction) si se escribe, u `Opcion` si se elige.
    - `verifica`: comprueba un valor por un camino distinto al que lo calculó (por ejemplo, sustituyéndolo).
    - `distractores`: tres `Opcion` incorrectas, cada una con el tipo de error que la produce.
    - `errores`: en preguntas numéricas, resultado equivocado típico → tipo de error.
    - `hizo`: valor equivocado → (qué hizo, en primera persona y sin números; pregunta que lo ayuda sin dar la respuesta).
    """

    enunciado: str
    respuesta: object
    verifica: Callable[[object], bool]
    procedimiento: list[str]
    explicacion: str
    pistas: list[str]
    tipo: str = "problema"
    tipo_error: str = "no_identificado"
    visual: dict | None = None
    unidad: str = ""
    tolerancia: float = 0
    distractores: list[Opcion] = field(default_factory=list)
    errores: dict = field(default_factory=dict)
    hizo: dict = field(default_factory=dict)

    @property
    def huella(self):
        return huella(self.enunciado, self.visual)

    def opciones(self, semilla):
        """Alternativas en orden estable para la misma semilla."""
        lista = [(self.respuesta, True), *((d, False) for d in self.distractores)]
        random.Random(f"orden-{semilla}").shuffle(lista)
        return lista

    def problemas(self):
        """Defectos que impiden publicar el ejercicio. Vacío si es coherente."""
        fallos = []
        if not self.enunciado.strip() or not self.explicacion.strip():
            fallos.append("falta enunciado o explicación")
        if len(self.procedimiento) < 2:
            fallos.append("el procedimiento necesita al menos dos pasos")
        if not self.pistas:
            fallos.append("faltan pistas")
        if self.tipo_error not in TIPOS_ERROR:
            fallos.append(f"tipo de error desconocido: {self.tipo_error}")
        textos = [self.enunciado, self.explicacion, *self.procedimiento, *self.pistas]
        if isinstance(self.respuesta, Opcion):
            opciones = [self.respuesta, *self.distractores]
            textos += [o.texto for o in opciones]
            if len(self.distractores) != 3:
                fallos.append("se requieren exactamente tres distractores")
            if self.verifica(self.respuesta.valor) is not True:
                fallos.append("la respuesta no supera la verificación")
            for d in self.distractores:
                if self.verifica(d.valor):
                    fallos.append(f"un distractor también es correcto: {d.texto!r}")
                if d.error not in TIPOS_ERROR:
                    fallos.append(f"distractor sin tipo de error válido: {d.texto!r}")
            repetidas = [t for t, n in Counter((o.texto.strip(), repr(o.visual)) for o in opciones).items() if n > 1]
            if repetidas:
                fallos.append(f"alternativas iguales: {repetidas}")
        else:
            valor = Fraction(self.respuesta)
            if self.distractores:
                fallos.append("una pregunta numérica no lleva distractores")
            if self.verifica(valor) is not True:
                fallos.append("la respuesta no supera la verificación")
            if not any(abs(v - valor) <= Fraction(str(self.tolerancia)) for v in leer(self.texto_respuesta)):
                fallos.append("el texto de la respuesta no representa su valor")
            for equivocado, tipo in self.errores.items():
                if tipo not in TIPOS_ERROR:
                    fallos.append(f"tipo de error desconocido: {tipo}")
                if abs(Fraction(equivocado) - valor) <= Fraction(str(self.tolerancia)):
                    fallos.append("un error típico coincide con la respuesta")
        fallos += [f"signo $ sin cerrar: {t[:50]!r}" for t in textos if t.count("$") % 2]
        fallos += [f"valor de Python sin formato: {t[:60]!r}" for t in textos if re.search(r"Fraction\(|\bNone\b|\bnan\b", t)]
        return fallos

    @property
    def texto_respuesta(self):
        """Decimal exacto cuando existe; si no, fracción."""
        valor = Fraction(self.respuesta)
        decimal = num(valor)
        return decimal if leer(decimal) == [valor] else f"{valor.numerator}/{valor.denominator}"


def huella(enunciado, visual=None):
    normal = re.sub(r"\s+", " ", enunciado).strip().lower()
    return hashlib.sha256(f"{normal}|{visual!r}".encode()).hexdigest()


@dataclass
class Plantilla:
    familia: str
    desempeno: str
    dificultad: int
    examen: bool
    crear: Callable[[random.Random], Ejercicio]

    def generar(self, semilla):
        return self.crear(random.Random(f"{self.familia}-{semilla}"))


PLANTILLAS: dict[str, Plantilla] = {}


def plantilla(desempeno, dificultad, examen=False):
    """Registra una función `f(r) -> Ejercicio`. `r` es un `random.Random` con semilla fija."""

    def registrar(funcion):
        familia = f"{desempeno}-{funcion.__name__}"
        if familia in PLANTILLAS:
            raise ValueError(f"Plantilla duplicada: {familia}")
        PLANTILLAS[familia] = Plantilla(familia, desempeno, dificultad, examen, funcion)
        return funcion

    return registrar


def producir(plantillas, cantidad, usadas, desde=0):
    """Genera `cantidad` ejercicios distintos alternando plantillas. `usadas` acumula las huellas."""
    salida, semilla = [], desde
    limite = desde + cantidad * 60
    while len(salida) < cantidad:
        if semilla >= limite:
            familias = ", ".join(p.familia for p in plantillas)
            raise ValueError(f"Las plantillas {familias} no dan {cantidad} ejercicios distintos")
        p = plantillas[semilla % len(plantillas)]
        ejercicio = p.generar(semilla)
        if ejercicio.huella not in usadas:
            fallos = ejercicio.problemas()
            if fallos:
                raise ValueError(f"{p.familia} (semilla {semilla}): {'; '.join(fallos)}")
            usadas.add(ejercicio.huella)
            salida.append((p, semilla, ejercicio))
        semilla += 1
    return salida


def plantillas_de(desempeno, dificultad=None, examen=False):
    return [
        p for p in PLANTILLAS.values()
        if p.desempeno == desempeno and p.examen == examen and dificultad in (None, p.dificultad)
    ]
