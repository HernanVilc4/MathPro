"""Institución ficticia con ocho semanas de actividad generada por los mismos servicios que usa la plataforma."""
import random
from datetime import timedelta
from unittest import mock

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from aprendizaje import alertas, servicios
from aprendizaje.models import Actividad, Asignacion, AsignacionEstudiante, EjercicioPractica, ObservacionDocente, SesionAprendizaje
from contenidos.models import Desempeno
from cuentas.models import Estudiante, Grado, Institucion, PeriodoAcademico, Rol, Seccion, Usuario
from cuentas.servicios import matricular
from evaluaciones import servicios as evaluaciones
from evaluaciones.models import AplicacionEvaluacion, Evaluacion, RespuestaEvaluacion

NOMBRE = "I.E. Los Andes (demostración)"
DIAS = 56
NOMBRES = [
    "Valeria Quispe Rojas", "Mateo Huamán Torres", "Camila Flores Ríos", "Diego Mamani Soto", "Luciana Vargas Peña", "Sebastián Condori Luna",
    "Ariana Castillo Vega", "Thiago Ramos Cruz", "Daniela Paredes Solís", "Joaquín Salazar Ortiz", "Micaela Chávez León", "Adrián Poma Reyes",
    "Fernanda Aguilar Díaz", "Gabriel Cárdenas Mejía", "Ximena Espinoza Lara", "Rodrigo Palomino Gil", "Antonella Núñez Campos", "Bruno Villanueva Roca",
    "Renata Ccori Medina", "Nicolás Tapia Bravo", "Abril Zevallos Prado", "Emilio Lozano Rivas", "Isabella Tello Guerra", "Leonardo Arias Molina",
    "Zoe Inga Valdez", "Samuel Cabrera Navarro", "Kiara Benites Ochoa", "Álvaro Montes Silva", "Nayeli Rentería Cano", "Patricio Olivares Maza",
]
# Perfiles poco comunes, para que las alertas y los casos especiales tengan datos que mostrar.
SIN_PRETEST, SIN_POSTEST, INACTIVOS, CON_DIFICULTAD = {29}, {7, 13, 22}, {7, 22}, {4, 13, 20}


class Reloj:
    """Hora simulada: reemplaza `timezone.now` mientras se genera el historial."""

    def __init__(self):
        self.ahora = timezone.now()

    def __call__(self):
        return self.ahora

    def avanzar(self, **tiempo):
        self.ahora += timedelta(**tiempo)


class Command(BaseCommand):
    help = "Crea la institución ficticia con cuentas de demostración. No funciona en producción."

    def handle(self, *args, **opciones):
        if settings.PRODUCCION:
            raise CommandError("Las cuentas de demostración no se cargan en producción.")
        if len(settings.DEMO_CLAVE) < 10:
            raise CommandError("Define DEMO_CLAVE con al menos 10 caracteres en el archivo .env.")
        if Institucion.objects.filter(nombre=NOMBRE).exists():
            self.stdout.write("Los datos de demostración ya existen.")
            return
        if not Evaluacion.objects.filter(tipo="pretest").exists():
            raise CommandError("Primero ejecuta: python manage.py sembrar_contenido")
        self.azar = random.Random(2026)
        self.hoy = timezone.now()
        self.reloj = Reloj()
        with transaction.atomic():
            self.crear_organizacion()
            with mock.patch("django.utils.timezone.now", self.reloj):
                for i, estudiante in enumerate(self.estudiantes):
                    self.simular(i, estudiante)
                    self.stdout.write(f"  {i + 1}/{len(self.estudiantes)}", ending="\r")
                    self.stdout.flush()
            self.actividad_docente()
            alertas.evaluar(Estudiante.objects.filter(usuario__institucion=self.institucion), forzar=True)
        self.stdout.write(self.style.SUCCESS("Demostración lista: admin.demo, docente.demo, docente2.demo, estudiante.demo y estudiante.nuevo."))

    # --- Organización -----------------------------------------------------------------------------------------------

    def usuario(self, nombre, rol, completo):
        nombres, apellidos = completo.split(" ", 1)
        # La administración de demostración es general: también puede cambiar los parámetros.
        institucion = None if rol == Rol.ADMINISTRADOR else self.institucion
        u = Usuario(username=nombre, rol=rol, institucion=institucion, first_name=nombres, last_name=apellidos)
        u.date_joined = self.hoy - timedelta(days=DIAS + 1)
        u.set_password(settings.DEMO_CLAVE)
        u.save()
        return u

    def crear_organizacion(self):
        self.institucion = Institucion.objects.create(nombre=NOMBRE, ciudad="Huancayo", es_demo=True)
        fecha = timezone.localdate()
        periodo = PeriodoAcademico.objects.create(
            institucion=self.institucion, nombre=f"Demostración {fecha.year}", inicio=fecha - timedelta(days=90), fin=fecha + timedelta(days=120)
        )
        grado = Grado.objects.create(institucion=self.institucion, nombre="2.º de secundaria", orden=2)
        self.usuario("admin.demo", Rol.ADMINISTRADOR, "Rosa Administradora Demo")
        self.docente = self.usuario("docente.demo", Rol.DOCENTE, "Carlos Docente Demo")
        segundo = self.usuario("docente2.demo", Rol.DOCENTE, "Elena Docente Demo")
        self.secciones = [Seccion.objects.create(grado=grado, periodo=periodo, nombre=n) for n in "AB"]
        self.secciones[0].docentes.set([self.docente])
        self.secciones[1].docentes.set([self.docente, segundo])
        for s in self.secciones:
            evaluaciones.asegurar_aplicaciones(s)
        AplicacionEvaluacion.objects.filter(seccion__in=self.secciones).update(habilitada=True)
        self.estudiantes = []
        for i, completo in enumerate(NOMBRES):
            nombre = {0: "estudiante.demo", 29: "estudiante.nuevo"}.get(i, f"demo{i + 1:02d}")
            seccion, grupo = (self.secciones[0], "experimental") if i < 15 else (self.secciones[1], "control")
            e = Estudiante.objects.create(
                usuario=self.usuario(nombre, Rol.ESTUDIANTE, completo), grupo=grupo, autorizacion_familiar=True, fecha_autorizacion=fecha - timedelta(days=DIAS + 1)
            )
            matricular(e, seccion)
            self.estudiantes.append(e)

    # --- Historial de un estudiante ---------------------------------------------------------------------------------

    def simular(self, i, e):
        azar = self.azar
        if i in SIN_PRETEST:
            return
        base = {"C1": 0.4, "C2": 0.3, "C3": 0.42, "C4": 0.45}
        talento = azar.uniform(-0.12, 0.36) if i not in CON_DIFICULTAD else -0.15
        self.habilidad = {d.codigo: min(0.8, max(0.1, base[d.codigo[:2]] + talento + azar.uniform(-0.15, 0.15))) for d in Desempeno.objects.all()}
        self.ritmo = 0.03 if i in CON_DIFICULTAD else azar.uniform(0.15, 0.24)
        frecuencia = {True: 0.3 if i == 0 else azar.uniform(0.08, 0.15), False: azar.uniform(0.02, 0.06)}[e.grupo == "experimental"]
        ultimo = DIAS - 12 if i in INACTIVOS else DIAS - 1

        self.ir_a(DIAS, 9)
        self.examen(e, "pretest")
        for dia in range(1, ultimo):
            final_activo = i == 0 and dia >= ultimo - 4  # la cuenta principal muestra una racha en curso
            if final_activo or azar.random() < frecuencia:
                self.ir_a(DIAS - dia, azar.randint(15, 19))
                self.sesion(e)
        for codigo in self.habilidad:  # avance por las clases habituales, igual para ambos grupos
            self.habilidad[codigo] = min(0.95, self.habilidad[codigo] + azar.uniform(0.02, 0.1))
        if i not in SIN_POSTEST:
            self.ir_a(1, 9)
            self.examen(e, "postest")

    def ir_a(self, dias_atras, hora):
        local = timezone.localtime(self.hoy).replace(hour=hora, minute=self.azar.randint(0, 50), second=0, microsecond=0)
        self.reloj.ahora = local - timedelta(days=dias_atras)

    def ingresar(self, e):
        Usuario.objects.filter(pk=e.usuario_id).update(last_login=self.reloj.ahora)
        Actividad.objects.create(estudiante=e, tipo=Actividad.Tipo.INGRESO, descripcion="Ingresó a la plataforma")

    def acierta(self, pregunta, ayuda=0.0):
        return self.azar.random() < self.habilidad[pregunta.desempeno.codigo] - 0.1 * (pregunta.dificultad - 2) + ayuda

    def respuesta(self, version, acierta):
        """(alternativa, valor) correcta o equivocada."""
        opciones = list(version.alternativas.all())
        if opciones:
            return self.azar.choice([o for o in opciones if o.es_correcta == acierta]).pk, ""
        if acierta:
            return None, version.respuesta
        return None, self.azar.choice([v for v in version.errores_numericos if v != version.respuesta] or ["9999"])

    def examen(self, e, tipo):
        self.ingresar(e)
        inicio = self.reloj.ahora
        aplicacion = AplicacionEvaluacion.objects.get(evaluacion__tipo=tipo, seccion=e.matriculas.get().seccion_id)
        intento = evaluaciones.iniciar(e, aplicacion)
        respuestas = list(intento.respuestas.select_related("pregunta__version_pregunta__pregunta__desempeno").prefetch_related("pregunta__version_pregunta__alternativas"))
        for r in respuestas:
            if self.azar.random() > 0.04:
                version = r.pregunta.version_pregunta
                r.alternativa_id, r.valor = self.respuesta(version, self.acierta(version.pregunta))
        RespuestaEvaluacion.objects.bulk_update(respuestas, ["alternativa", "valor"])
        self.reloj.avanzar(minutes=self.azar.randint(38, 70))
        evaluaciones.entregar(intento.pk)
        self.anotar_tiempo(e, inicio, "evaluacion")

    def anotar_tiempo(self, e, inicio, contexto):
        segundos = int((self.reloj.ahora - inicio).total_seconds() * self.azar.uniform(0.75, 0.95))
        SesionAprendizaje.objects.create(
            estudiante=e, inicio=inicio, ultimo_latido=self.reloj.ahora, segundos=segundos, por_contexto={contexto: segundos}, cerrada=True
        )

    def practicar(self, e, desempeno, tipo, asignacion=None):
        practica = servicios.crear_practica(e, desempeno, tipo, asignacion=asignacion)
        for ejercicio in practica.ejercicios.select_related("version__pregunta__desempeno").prefetch_related("version__alternativas"):
            for intento in range(servicios.intentos_permitidos(practica)):
                self.reloj.avanzar(seconds=self.azar.randint(35, 95))
                servicios.responder(e, ejercicio.pk, *self.respuesta(ejercicio.version, self.acierta(ejercicio.version.pregunta, 0.3 * intento)))
                ejercicio.refresh_from_db(fields=["estado"])
                if ejercicio.estado != EjercicioPractica.Estado.PENDIENTE:
                    break
        self.habilidad[desempeno.codigo] = min(0.95, self.habilidad[desempeno.codigo] + self.ritmo)

    def sesion(self, e):
        self.ingresar(e)
        inicio = self.reloj.ahora
        paso = e.ruta.exclude(estado="completado").select_related("desempeno__unidad").first()
        for repaso in servicios.repasos_para_hoy(e)[:1]:
            self.practicar(e, repaso["desempeno"], "repaso")
        if paso:
            leccion = paso.desempeno.unidad.lecciones.get(es_alternativa=False)
            if not e.lecciones.filter(leccion=leccion).exists():
                for nombre in servicios.PASOS_LECTURA:
                    self.reloj.avanzar(seconds=self.azar.randint(60, 150))
                    servicios.marcar_paso(e, leccion, nombre)
                if self.azar.random() < 0.8:
                    self.reloj.avanzar(minutes=4)
                    servicios.registrar_actividad_laboratorio(e, leccion.simulador, "reto-1", paso.desempeno)
                self.practicar(e, paso.desempeno, "guiada")
            self.practicar(e, paso.desempeno, "independiente")
            if self.azar.random() < 0.6:
                self.practicar(e, paso.desempeno, "corta")
        self.anotar_tiempo(e, inicio, "practica")

    # --- Acciones del docente ---------------------------------------------------------------------------------------

    def actividad_docente(self):
        con_ruta = [e for e in self.estudiantes[:15] if e.ruta.exists()]
        for codigo, tipo, texto, creada, vence, hechas in [
            ("C1.2", "practica", "Practica descuentos antes de la clase del lunes.", 20, -12, 12),
            ("C2.4", "recuperacion", "Refuerza ecuaciones con apoyo de la balanza.", 3, 5, 0),
        ]:
            a = Asignacion.objects.create(
                docente=self.docente, desempeno=Desempeno.objects.get(codigo=codigo), tipo=tipo, instrucciones=texto, vence=self.hoy + timedelta(days=vence)
            )
            Asignacion.objects.filter(pk=a.pk).update(creada=self.hoy - timedelta(days=creada))
            AsignacionEstudiante.objects.bulk_create(
                AsignacionEstudiante(asignacion=a, estudiante=e, completada=self.hoy + timedelta(days=vence - 2) if n < hechas else None) for n, e in enumerate(con_ruta)
            )
        for i, texto in [
            (0, "Participa con constancia. Conviene proponerle retos de geometría."),
            (4, "Necesita apoyo con los conocimientos previos de fracciones. Coordinar una sesión de refuerzo."),
            (13, "Conversé con el estudiante sobre su asistencia a la plataforma."),
        ]:
            ObservacionDocente.objects.create(docente=self.docente, estudiante=self.estudiantes[i], texto=texto)
