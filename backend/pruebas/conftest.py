"""Base de datos de prueba con el contenido real sembrado una sola vez."""
import io
from datetime import timedelta

import pytest
from django.contrib.auth.hashers import make_password
from django.core.management import call_command
from django.utils import timezone
from rest_framework.test import APIClient

from aprendizaje import servicios as aprendizaje
from contenidos.models import Desempeno
from cuentas.models import Estudiante, Grado, Institucion, PeriodoAcademico, Rol, Seccion, Usuario
from cuentas.servicios import matricular
from evaluaciones import servicios as evaluaciones
from evaluaciones.models import AplicacionEvaluacion

CLAVE = "Clave-de-prueba-9"
CIFRADA = make_password(CLAVE)  # una sola vez: cifrar toma ~0.3 s


@pytest.fixture(scope="session")
def django_db_setup(django_db_setup, django_db_blocker):
    with django_db_blocker.unblock():
        call_command("createcachetable")
        call_command("sembrar_contenido", verbosity=0, stdout=io.StringIO())


@pytest.fixture(autouse=True)
def sin_ia_real(settings):
    """Aunque `.env` tenga una clave, ninguna prueba consulta a un proveedor de verdad."""
    settings.TUTOR_PROVEEDOR = settings.TUTOR_API_KEY = settings.TUTOR_RESPALDO_API_KEY = ""


def crear_usuario(nombre, rol, institucion, **datos):
    u = Usuario(username=nombre, rol=rol, institucion=institucion, first_name=datos.get("nombres", nombre.title()), last_name="Prueba")
    u.password = CIFRADA
    u.save()
    return u


def crear_estudiante(nombre, seccion, **datos):
    e = Estudiante.objects.create(usuario=crear_usuario(nombre, Rol.ESTUDIANTE, seccion.grado.institucion), **datos)
    matricular(e, seccion)
    return e


class Colegio:
    """Institución mínima: una sección, un docente, un administrador y dos estudiantes."""

    def __init__(self, nombre):
        hoy = timezone.localdate()
        self.institucion = Institucion.objects.create(nombre=nombre)
        self.periodo = PeriodoAcademico.objects.create(
            institucion=self.institucion, nombre="2026", inicio=hoy - timedelta(days=60), fin=hoy + timedelta(days=60)
        )
        self.grado = Grado.objects.create(institucion=self.institucion, nombre="Grado", orden=1)
        self.seccion = self.crear_seccion("A")
        p = nombre.lower()
        self.admin = crear_usuario(f"{p}.admin", Rol.ADMINISTRADOR, self.institucion)
        self.docente = crear_usuario(f"{p}.docente", Rol.DOCENTE, self.institucion)
        self.seccion.docentes.add(self.docente)
        self.ana, self.luis = crear_estudiante(f"{p}.ana", self.seccion), crear_estudiante(f"{p}.luis", self.seccion)

    def crear_seccion(self, nombre):
        s = Seccion.objects.create(grado=self.grado, periodo=self.periodo, nombre=nombre)
        evaluaciones.asegurar_aplicaciones(s)
        return s

    def aplicacion(self, tipo):
        return AplicacionEvaluacion.objects.get(seccion=self.seccion, evaluacion__tipo=tipo)


@pytest.fixture
def colegio(db):
    return Colegio("Andes")


@pytest.fixture
def otro(db):
    return Colegio("Costa")


@pytest.fixture
def api():
    """api(usuario) → cliente autenticado."""

    def crear(usuario=None):
        c = APIClient()
        if usuario:
            c.force_login(usuario)
        return c

    return crear


def correcta(version):
    a = version.alternativas.filter(es_correcta=True).first()
    return {"alternativa": a.pk} if a else {"valor": version.respuesta}


def incorrecta(version):
    a = version.alternativas.filter(es_correcta=False).first()
    return {"alternativa": a.pk} if a else {"valor": "-98765"}


def rendir(estudiante, aplicacion, aciertos=40):
    """Rinde completo el examen con los primeros `aciertos` correctos. Devuelve el intento entregado."""
    intento = evaluaciones.iniciar(estudiante, aplicacion)
    for i, r in enumerate(intento.respuestas.select_related("pregunta__version_pregunta").order_by("pregunta__orden")):
        version = r.pregunta.version_pregunta
        dato = correcta(version) if i < aciertos else incorrecta(version)
        r.alternativa_id, r.valor = dato.get("alternativa"), dato.get("valor", "")
        r.save()
    return evaluaciones.entregar(intento.pk)


def practicar(estudiante, codigo, aciertos, tipo="independiente", dificultad=None):
    """Completa una práctica con `aciertos` correctos al inicio. Devuelve el resumen final."""
    practica = aprendizaje.crear_practica(estudiante, Desempeno.objects.get(codigo=codigo), tipo, dificultad)
    final = None
    for i, e in enumerate(practica.ejercicios.select_related("version")):
        while True:
            dato = correcta(e.version) if i < aciertos else incorrecta(e.version)
            r = aprendizaje.responder(estudiante, e.pk, dato.get("alternativa"), dato.get("valor", ""))
            if r["ejercicio"]["estado"] != "pendiente":
                final = r["practica"]
                break
    return final
