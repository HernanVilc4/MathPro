from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as ErrorDeDjango
from django.db import transaction
from django.db.models import Count, Prefetch, Q
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from django.utils import timezone
from openpyxl import Workbook
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from aprendizaje import proveedores
from aprendizaje.models import Actividad
from aprendizaje.tiempo import registrar
from nucleo.api import endpoint
from nucleo.auditoria import AuditoriaMixin, auditar, ip_de
from nucleo.autenticacion import SesionConClaveVigente
from nucleo.excel import a_bytes, agregar_hoja, descarga
from nucleo.models import Auditoria
from nucleo.parametros import parametro, todos
from nucleo.permisos import (
    EsAdmin, EsAdminOPersonalLee, EsPersonal, de_institucion, estudiantes_visibles, secciones_visibles,
)

from .importacion import importar, plantilla
from .models import Grado, Institucion, Matricula, PeriodoAcademico, Rol, SolicitudAcceso, Usuario
from .serializadores import (
    GradoSerializer, InstitucionSerializer, PeriodoSerializer, SeccionSerializer, SolicitudSerializer, UsuarioSerializer,
)
from .servicios import anotar_fallo, clave_temporal, exigir_intentos_disponibles, limpiar_fallos, restablecer_clave


# --- Acceso ---------------------------------------------------------------------------------------------------------

def perfil(usuario):
    p = todos()
    datos = {
        "id": usuario.id,
        "usuario": usuario.username,
        "nombre": str(usuario),
        "nombres": usuario.first_name,
        "rol": usuario.rol,
        "institucion": usuario.institucion_id,
        "institucion_nombre": usuario.institucion.nombre if usuario.institucion else "Todas las instituciones",
        "es_demo": bool(usuario.institucion and usuario.institucion.es_demo),
        "debe_cambiar_clave": usuario.debe_cambiar_clave,
        "tema": usuario.tema,
        "umbrales": {c: p[f"umbral_{c}"] for c in ("en_proceso", "logrado", "destacado")},
        "evidencia_minima": p["evidencia_minima"],
        "segundos_inactividad": p["segundos_inactividad"],
        "tutor_activo": p["tutor_activo"],
        # Al personal le sirve para generar preguntas, aunque los estudiantes no tengan tutor.
        "tutor_ia": proveedores.configurado() and (usuario.rol != Rol.ESTUDIANTE or (p["tutor_activo"] and p["tutor_fotos_diarias"] > 0)),
    }
    if usuario.rol == Rol.ESTUDIANTE:
        matricula = usuario.estudiante.matricula
        datos["seccion"] = str(matricula.seccion) if matricula else None
    return datos


@endpoint(["GET"], AllowAny, resumen="Usuario de la sesión (o nulo) y cookie CSRF", etiqueta="Acceso")
def yo(request):
    get_token(request._request)
    return Response({"usuario": perfil(request.user) if request.user.is_authenticated else None})


@endpoint(["POST"], AllowAny, resumen="Iniciar sesión con usuario o código y contraseña", etiqueta="Acceso")
def ingresar(request):
    SesionConClaveVigente().enforce_csrf(request)
    nombre, ip = str(request.data.get("usuario", "")).strip(), ip_de(request)
    exigir_intentos_disponibles(nombre, ip)
    usuario = authenticate(request, username=nombre, password=str(request.data.get("clave", "")))
    if usuario is None or (usuario.institucion and not usuario.institucion.activa):
        anotar_fallo(nombre, ip)
        auditar(request, "acceso.fallido", nombre)
        raise AuthenticationFailed("Usuario o contraseña incorrectos.", code="credenciales")
    es_estudiante = usuario.rol == Rol.ESTUDIANTE
    if es_estudiante and parametro("exigir_autorizacion_familiar") and not usuario.estudiante.autorizacion_familiar:
        raise PermissionDenied(
            "Falta registrar la autorización de tu familia. Consulta con tu institución.", code="sin_autorizacion"
        )
    limpiar_fallos(nombre, ip)
    login(request._request, usuario)
    request.user = usuario
    auditar(request, "acceso.ingreso", nombre)
    if es_estudiante:
        Actividad.objects.create(
            estudiante=usuario.estudiante, tipo=Actividad.Tipo.INGRESO, descripcion="Ingresó a la plataforma"
        )
    return Response({"usuario": perfil(usuario)})


@endpoint(["POST"], resumen="Cerrar sesión", etiqueta="Acceso")
def salir(request):
    if request.user.rol == Rol.ESTUDIANTE:
        estudiante = request.user.estudiante
        if estudiante.sesiones.filter(cerrada=False).exists():
            registrar(estudiante, 0, "otro", cerrar=True)
        Actividad.objects.create(estudiante=estudiante, tipo=Actividad.Tipo.SALIDA, descripcion="Cerró sesión")
    auditar(request, "acceso.salida", request.user.username)
    logout(request._request)
    return Response({"ok": True})


@endpoint(["POST"], resumen="Cambiar la contraseña propia", etiqueta="Acceso")
def cambiar_clave(request):
    actual, nueva = str(request.data.get("actual", "")), str(request.data.get("nueva", ""))
    if not request.user.check_password(actual):
        raise ValidationError({"actual": "La contraseña actual no es correcta."})
    if nueva == actual:
        raise ValidationError({"nueva": "Elige una contraseña distinta de la actual."})
    try:
        validate_password(nueva, request.user)
    except ErrorDeDjango as e:
        raise ValidationError({"nueva": e.messages})
    request.user.set_password(nueva)
    request.user.debe_cambiar_clave = False
    request.user.save(update_fields=["password", "debe_cambiar_clave"])
    update_session_auth_hash(request._request, request.user)
    auditar(request, "acceso.cambio_clave", request.user.username)
    return Response({"usuario": perfil(request.user)})


@endpoint(["POST"], AllowAny, resumen="Pedir recuperación de acceso (no revela si el usuario existe)", etiqueta="Acceso")
def recuperar(request):
    SesionConClaveVigente().enforce_csrf(request)
    nombre, ip = str(request.data.get("usuario", "")).strip(), ip_de(request)
    exigir_intentos_disponibles(f"recuperar:{nombre}", ip)
    anotar_fallo(f"recuperar:{nombre}", ip)
    usuario = Usuario.objects.filter(username=nombre, is_active=True).first()
    if usuario:
        SolicitudAcceso.objects.get_or_create(usuario=usuario, atendida=None)
    return Response({
        "mensaje": "Si el usuario existe, tu docente o la administración verá el pedido y te dará una clave temporal."
    })


@endpoint(["PATCH"], resumen="Guardar la preferencia de tema", etiqueta="Acceso")
def preferencias(request):
    tema = request.data.get("tema")
    if tema not in ("sistema", "claro", "oscuro"):
        raise ValidationError({"tema": "Opción no válida."})
    request.user.tema = tema
    request.user.save(update_fields=["tema"])
    return Response({"tema": tema})


# --- Organización ---------------------------------------------------------------------------------------------------

class InstitucionViewSet(AuditoriaMixin, viewsets.ModelViewSet):
    serializer_class = InstitucionSerializer
    permission_classes = [EsAdminOPersonalLee]

    def get_queryset(self):
        return de_institucion(Institucion.objects.all(), self.request.user, "pk")

    def create(self, request, *args, **kwargs):
        if request.user.institucion_id:
            raise PermissionDenied("Solo la administración general crea instituciones.")
        return super().create(request, *args, **kwargs)


class PeriodoViewSet(AuditoriaMixin, viewsets.ModelViewSet):
    serializer_class = PeriodoSerializer
    permission_classes = [EsAdminOPersonalLee]

    def get_queryset(self):
        return de_institucion(PeriodoAcademico.objects.all(), self.request.user)


class GradoViewSet(AuditoriaMixin, viewsets.ModelViewSet):
    serializer_class = GradoSerializer
    permission_classes = [EsAdminOPersonalLee]

    def get_queryset(self):
        return de_institucion(Grado.objects.all(), self.request.user)


class SeccionViewSet(AuditoriaMixin, viewsets.ModelViewSet):
    serializer_class = SeccionSerializer
    permission_classes = [EsAdminOPersonalLee]

    def get_queryset(self):
        return (
            secciones_visibles(self.request.user)
            .prefetch_related("docentes")
            .annotate(estudiantes=Count("matriculas", filter=Q(matriculas__activa=True), distinct=True))
            .order_by("grado__institucion", "grado__orden", "nombre")
        )

    @transaction.atomic
    def perform_create(self, serializer):
        from evaluaciones.servicios import asegurar_aplicaciones

        super().perform_create(serializer)
        asegurar_aplicaciones(serializer.instance)


# --- Usuarios -------------------------------------------------------------------------------------------------------

SITUACIONES = {
    "activa": Q(is_active=True), "inactiva": Q(is_active=False), "sin_autorizacion": Q(estudiante__autorizacion_familiar=False),
}


class UsuarioViewSet(AuditoriaMixin, viewsets.ModelViewSet):
    """Administración de cuentas. El personal docente registra estudiantes en sus secciones y les restablece la clave."""

    serializer_class = UsuarioSerializer
    permission_classes = [EsAdmin]
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        consulta = de_institucion(Usuario.objects.all(), self.request.user).select_related("institucion", "estudiante")
        consulta = consulta.prefetch_related(
            Prefetch("estudiante__matriculas", Matricula.objects.select_related("seccion__grado", "seccion__periodo"))
        )
        f = self.request.query_params
        if f.get("rol"):
            consulta = consulta.filter(rol=f["rol"])
        if f.get("seccion", "").isdecimal():
            consulta = consulta.filter(
                estudiante__matriculas__seccion=f["seccion"], estudiante__matriculas__activa=True
            )
        if f.get("institucion", "").isdecimal():
            consulta = consulta.filter(institucion=f["institucion"])
        if f.get("situacion"):
            if f["situacion"] not in SITUACIONES:
                raise ValidationError({"situacion": "Elige activa, inactiva o sin autorización."})
            consulta = consulta.filter(SITUACIONES[f["situacion"]])
        for palabra in f.get("buscar", "").split():
            consulta = consulta.filter(
                Q(first_name__icontains=palabra) | Q(last_name__icontains=palabra) | Q(username__icontains=palabra)
            )
        return consulta

    def get_permissions(self):
        return [EsPersonal()] if self.action == "create" else super().get_permissions()

    def _seccion(self):
        pk = str(self.request.data.get("seccion") or "")
        if not pk.isdecimal():
            raise ValidationError({"seccion": "Elige la sección."})
        return get_object_or_404(secciones_visibles(self.request.user), pk=pk)

    def _datos_del_docente(self):
        """Lo único que un docente decide al registrar: a quién y en cuál de sus secciones."""
        datos = self.request.data
        if datos.get("rol", Rol.ESTUDIANTE) != Rol.ESTUDIANTE:
            raise PermissionDenied("Solo puedes registrar estudiantes.")
        return {
            **{c: datos[c] for c in ("first_name", "last_name", "autorizacion_familiar") if c in datos},
            "rol": Rol.ESTUDIANTE, "institucion": self.request.user.institucion_id, "seccion": self._seccion().pk,
        }

    def create(self, request, *args, **kwargs):
        clave = clave_temporal()
        contexto = {**self.get_serializer_context(), "clave": clave}
        datos = self._datos_del_docente() if request.user.rol == Rol.DOCENTE else request.data
        serializer = self.serializer_class(data=datos, context=contexto)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({**serializer.data, "clave_temporal": clave}, status=201)

    def perform_update(self, serializer):
        if serializer.instance == self.request.user and serializer.validated_data.get("is_active") is False:
            raise ValidationError({"is_active": "No puedes desactivar tu propia cuenta."})
        super().perform_update(serializer)

    @action(detail=True, methods=["post"], url_path="restablecer-clave", permission_classes=[EsPersonal])
    def restablecer(self, request, pk=None):
        if request.user.rol == Rol.DOCENTE:
            usuario = get_object_or_404(estudiantes_visibles(request.user), usuario=pk).usuario
        else:
            usuario = self.get_object()
        clave = restablecer_clave(usuario, request.user)
        auditar(request, "usuario.restablecer_clave", usuario.username)
        return Response({"usuario": usuario.username, "nombre": str(usuario), "clave_temporal": clave})

    @action(detail=True, methods=["post"])
    def anonimizar(self, request, pk=None):
        """Retira los datos personales y conserva los resultados para estadística. No se puede deshacer."""
        usuario = self.get_object()
        if usuario.rol != Rol.ESTUDIANTE:
            raise ValidationError("Solo se anonimizan cuentas de estudiantes.")
        with transaction.atomic():
            e = usuario.estudiante
            Auditoria.objects.filter(Q(objeto=usuario.username) | Q(objeto__startswith=f"#{usuario.pk} ", accion__startswith="usuario.")).update(
                objeto=e.codigo_anonimo
            )
            auditar(request, "usuario.anonimizar", e.codigo_anonimo)
            usuario.username, usuario.first_name, usuario.last_name = e.codigo_anonimo, "Estudiante", e.codigo_anonimo
            usuario.email, usuario.is_active = "", False
            usuario.set_unusable_password()
            usuario.save()
            usuario.solicitudes.all().delete()
            e.whatsapp_apoderado = ""
            e.save(update_fields=["whatsapp_apoderado"])
            e.observaciones.all().delete()
            e.mensajes_tutor.all().delete()
        return Response(self.get_serializer(usuario).data)

    @action(detail=False, methods=["get"], permission_classes=[EsPersonal])
    def plantilla(self, request):
        return descarga(plantilla(), "plantilla_estudiantes.xlsx")

    @action(detail=False, methods=["post"], permission_classes=[EsPersonal])
    def importar(self, request):
        archivo = request.FILES.get("archivo")
        if not archivo:
            raise ValidationError({"archivo": "Selecciona un archivo .xlsx."})
        seccion = self._seccion()
        salida = importar(archivo, seccion)
        auditar(request, "usuario.importar", seccion, creados=len(salida["creados"]), errores=len(salida["errores"]))
        return Response(salida)

    @action(detail=False, methods=["get"])
    def exportar(self, request):
        def fila(u):
            matricula = u.estudiante.matricula if u.rol == Rol.ESTUDIANTE else None
            return [
                u.username, u.first_name, u.last_name, u.get_rol_display(), str(u.institucion or ""),
                str(matricula.seccion) if matricula else "", "Sí" if u.is_active else "No",
                f"{timezone.localtime(u.last_login):%d/%m/%Y %H:%M}" if u.last_login else "",
            ]

        libro = Workbook()
        columnas = ["Código", "Nombres", "Apellidos", "Rol", "Institución", "Sección", "Activo", "Último ingreso"]
        agregar_hoja(libro, "Usuarios", columnas, [fila(u) for u in self.get_queryset()])
        auditar(request, "usuario.exportar")
        return descarga(a_bytes(libro), "usuarios.xlsx")


@endpoint(["GET"], EsPersonal, resumen="Pedidos de recuperación de acceso sin atender", etiqueta="Acceso")
def solicitudes(request):
    consulta = SolicitudAcceso.objects.filter(atendida=None).select_related("usuario")
    if request.user.rol == Rol.DOCENTE:
        consulta = consulta.filter(usuario__estudiante__in=estudiantes_visibles(request.user))
    else:
        consulta = de_institucion(consulta, request.user, "usuario__institucion")
    return Response(SolicitudSerializer(consulta, many=True).data)
