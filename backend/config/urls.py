from django.db import connection
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerSplitView
from rest_framework.routers import SimpleRouter

from analitica import vistas as personal
from aprendizaje import vistas_estudiante as estudiante
from aprendizaje import vistas_tutor as tutor
from clases import vistas as clases
from contenidos import vistas as contenidos
from cuentas import vistas as cuentas
from evaluaciones import vistas as evaluaciones


def salud(request):
    """Comprobación de vida para Docker: responde si hay conexión con la base de datos."""
    with connection.cursor() as c:
        c.execute("SELECT 1")
    return JsonResponse({"estado": "ok"})


rutas = SimpleRouter(trailing_slash=False)
for prefijo, vista in {
    "instituciones": cuentas.InstitucionViewSet, "periodos": cuentas.PeriodoViewSet, "grados": cuentas.GradoViewSet,
    "secciones": cuentas.SeccionViewSet, "usuarios": cuentas.UsuarioViewSet,
    "competencias": contenidos.CompetenciaViewSet, "desempenos": contenidos.DesempenoViewSet, "lecciones": contenidos.LeccionViewSet,
    "recursos": contenidos.RecursoViewSet, "preguntas": contenidos.PreguntaViewSet,
    "evaluaciones": evaluaciones.EvaluacionViewSet, "aplicaciones": evaluaciones.AplicacionViewSet,
    "alertas": personal.AlertaViewSet, "asignaciones": personal.AsignacionViewSet, "observaciones": personal.ObservacionViewSet,
    "auditoria": personal.AuditoriaViewSet,
}.items():
    rutas.register(prefijo, vista, basename=prefijo)

api = [
    path("salud", salud),
    path("auth/yo", cuentas.yo),
    path("auth/ingresar", cuentas.ingresar),
    path("auth/salir", cuentas.salir),
    path("auth/cambiar-clave", cuentas.cambiar_clave),
    path("auth/recuperar", cuentas.recuperar),
    path("auth/preferencias", cuentas.preferencias),
    path("solicitudes-acceso", cuentas.solicitudes),
    # Personal
    path("panel", personal.ver_panel),
    path("panel/resumen-ia", personal.resumir_salon),
    path("grupos/clase-ia", personal.preparar_clase),
    path("estudiantes/<int:pk>/ficha", personal.ver_ficha),
    path("estudiantes/<int:pk>/apoderado", personal.cambiar_apoderado),
    path("estudiantes/<int:pk>/resumen-ia", personal.resumir_estudiante),
    path("estudiantes/<int:pk>/mensaje-ia", personal.redactar_mensaje),
    path("estudiantes/<int:pk>/errores", personal.ver_errores),
    path("estudiantes/<int:pk>/ejercicios", personal.ver_ejercicios),
    path("estudiantes/<int:pk>/ruta", personal.ver_ruta),
    path("estudiantes/<int:pk>/recomendaciones", personal.recomendar),
    path("clases", clases.clases),
    path("clases/preparar", clases.preparar),
    path("clases/notas", clases.notas_excel),
    path("clases/<int:pk>", clases.clase),
    path("clases/<int:pk>/cerrar", clases.cerrar),
    path("clases/<int:pk>/errores", clases.errores),
    path("clases/<int:pk>/participantes/<int:estudiante>", clases.participante),
    path("intentos/<int:pk>/detalle", evaluaciones.detalle_intento),
    path("investigacion", personal.investigacion),
    path("investigacion/diccionario", personal.ver_diccionario),
    path("investigacion/exportar/<str:formato>", personal.exportar_investigacion),
    path("reportes/grupal/<str:formato>", personal.reporte_grupal),
    path("reportes/resumen-semanal", personal.reporte_semanal),
    path("reportes/individual/<int:pk>", personal.reporte_individual),
    path("reportes/familia/<int:pk>", personal.reporte_familia),
    path("parametros", personal.ver_parametros),
    # Estudiante
    path("mi/inicio", estudiante.inicio),
    path("mi/ruta", estudiante.ruta),
    path("mi/progreso", estudiante.progreso),
    path("mi/lecciones", estudiante.lecciones),
    path("mi/lecciones/<int:pk>", estudiante.leccion),
    path("mi/lecciones/<int:pk>/paso", estudiante.marcar_paso),
    path("mi/practicas", estudiante.practicas),
    path("mi/practicas/<int:pk>", estudiante.practica),
    path("mi/ejercicios/<int:pk>/responder", estudiante.responder),
    path("mi/ejercicios/<int:pk>/pista", estudiante.pista),
    path("mi/ejercicios/<int:pk>/reflexion", estudiante.reflexionar),
    path("mi/clase", clases.mi_clase),
    path("mi/clase/practica", clases.mi_practica),
    path("mi/clase/ayuda", clases.mi_ayuda),
    path("mi/clase/ejercicios/<int:pk>/responder", clases.responder),
    path("mi/notas", clases.mis_notas),
    path("mi/ejercicios/<int:pk>/paso", estudiante.paso),
    path("mi/ejercicios/<int:pk>/foto", tutor.foto),
    path("mi/errores", estudiante.errores),
    path("mi/logros", estudiante.logros),
    path("mi/perfil", estudiante.perfil),
    path("mi/latido", estudiante.latido),
    path("mi/laboratorio", estudiante.laboratorio),
    path("mi/juego", estudiante.camino_juego),
    path("mi/juego/<int:nivel>", estudiante.abrir_nivel),
    path("mi/juego/<int:nivel>/pista", estudiante.pista_nivel),
    path("mi/juego/<int:nivel>/comprobar", estudiante.comprobar_nivel),
    path("mi/tutor", tutor.conversacion),
    path("mi/tutor/preguntar", tutor.preguntar),
    path("mi/evaluaciones", evaluaciones.mis_evaluaciones),
    path("mi/evaluaciones/<int:pk>/iniciar", evaluaciones.iniciar),
    path("mi/intentos/<int:pk>", evaluaciones.intento),
    path("mi/intentos/<int:pk>/responder", evaluaciones.responder),
    path("mi/intentos/<int:pk>/entregar", evaluaciones.entregar),
    path("mi/comparacion", evaluaciones.mi_comparacion),
    # Documentación (solo personal)
    path("esquema", SpectacularAPIView.as_view(), name="esquema"),
    path("docs", SpectacularSwaggerSplitView.as_view(url_name="esquema")),
    path("", include(rutas.urls)),
]
urlpatterns = [path("api/", include(api))]
