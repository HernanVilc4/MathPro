from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from .models import Estudiante, Grado, Institucion, PeriodoAcademico, Rol, Seccion, SolicitudAcceso, Usuario
from .servicios import matricular, siguiente_codigo


class DeInstitucionMixin:
    """Impide que un administrador de institución escriba datos de otra."""

    def validate_institucion(self, institucion):
        propia = self.context["request"].user.institucion_id
        if propia and (institucion is None or institucion.pk != propia):
            raise serializers.ValidationError("Solo puedes gestionar tu institución.")
        return institucion


class InstitucionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Institucion
        fields = ["id", "nombre", "ciudad", "activa", "es_demo"]
        read_only_fields = ["es_demo"]


class PeriodoSerializer(DeInstitucionMixin, serializers.ModelSerializer):
    class Meta:
        model = PeriodoAcademico
        fields = ["id", "institucion", "nombre", "inicio", "fin", "activo"]

    def validate(self, datos):
        inicio = datos.get("inicio", getattr(self.instance, "inicio", None))
        fin = datos.get("fin", getattr(self.instance, "fin", None))
        if inicio and fin and fin <= inicio:
            raise serializers.ValidationError({"fin": "Debe ser posterior al inicio."})
        return datos


class GradoSerializer(DeInstitucionMixin, serializers.ModelSerializer):
    class Meta:
        model = Grado
        fields = ["id", "institucion", "nombre", "orden"]


class SeccionSerializer(serializers.ModelSerializer):
    institucion = serializers.IntegerField(source="grado.institucion_id", read_only=True)
    grado_nombre = serializers.CharField(source="grado.nombre", read_only=True)
    periodo_nombre = serializers.CharField(source="periodo.nombre", read_only=True)
    texto = serializers.CharField(source="__str__", read_only=True)
    estudiantes = serializers.IntegerField(read_only=True)
    docentes = serializers.PrimaryKeyRelatedField(
        many=True, required=False, queryset=Usuario.objects.filter(rol=Rol.DOCENTE)
    )

    class Meta:
        model = Seccion
        fields = [
            "id", "grado", "grado_nombre", "periodo", "periodo_nombre", "nombre", "texto", "docentes", "institucion",
            "estudiantes",
        ]

    def validate(self, datos):
        grado = datos.get("grado", getattr(self.instance, "grado", None))
        periodo = datos.get("periodo", getattr(self.instance, "periodo", None))
        propia = self.context["request"].user.institucion_id
        if propia and grado.institucion_id != propia:
            raise serializers.ValidationError({"grado": "Solo puedes gestionar tu institución."})
        if grado.institucion_id != periodo.institucion_id:
            raise serializers.ValidationError({"periodo": "El periodo y el grado deben ser de la misma institución."})
        if any(d.institucion_id != grado.institucion_id for d in datos.get("docentes", [])):
            raise serializers.ValidationError({"docentes": "Hay docentes de otra institución."})
        return datos


class UsuarioSerializer(DeInstitucionMixin, serializers.ModelSerializer):
    """Usuario con los datos de estudiante incluidos. La clave temporal se entrega una sola vez, al crearlo."""

    nombre = serializers.CharField(source="__str__", read_only=True)
    institucion_nombre = serializers.CharField(source="institucion.nombre", read_only=True, default=None)
    seccion = serializers.PrimaryKeyRelatedField(
        queryset=Seccion.objects.all(), required=False, allow_null=True, write_only=True
    )
    grupo = serializers.ChoiceField(choices=Estudiante.Grupo.choices, required=False, write_only=True)
    autorizacion_familiar = serializers.BooleanField(required=False, write_only=True)

    class Meta:
        model = Usuario
        fields = [
            "id", "username", "first_name", "last_name", "nombre", "rol", "institucion", "institucion_nombre",
            "is_active", "last_login", "date_joined", "debe_cambiar_clave", "seccion", "grupo", "autorizacion_familiar",
        ]
        read_only_fields = ["last_login", "date_joined", "debe_cambiar_clave"]
        extra_kwargs = {
            "username": {"required": False, "allow_blank": True},
            "first_name": {"required": True, "allow_blank": False},
            "last_name": {"required": True, "allow_blank": False},
        }

    def validate(self, datos):
        rol = datos.get("rol", getattr(self.instance, "rol", None))
        institucion = datos.get("institucion", getattr(self.instance, "institucion", None))
        if self.instance and rol != self.instance.rol:
            raise serializers.ValidationError({"rol": "El rol no se cambia; crea otra cuenta."})
        if not datos.get("username", getattr(self.instance, "username", "")) and (self.instance or rol != Rol.ESTUDIANTE):
            raise serializers.ValidationError({"username": "Escribe el usuario."})
        if rol != Rol.ADMINISTRADOR and institucion is None:
            raise serializers.ValidationError({"institucion": "Elige la institución."})
        if rol == Rol.ADMINISTRADOR and institucion is None and self.context["request"].user.institucion_id:
            raise serializers.ValidationError({"institucion": "Solo puedes gestionar tu institución."})
        seccion = datos.get("seccion")
        if seccion and (institucion is None or seccion.grado.institucion_id != institucion.pk):
            raise serializers.ValidationError({"seccion": "La sección es de otra institución."})
        return datos

    def _guardar_estudiante(self, usuario, datos):
        estudiante, _ = Estudiante.objects.get_or_create(usuario=usuario)
        if "grupo" in datos:
            estudiante.grupo = datos["grupo"]
        if datos.get("autorizacion_familiar", estudiante.autorizacion_familiar) != estudiante.autorizacion_familiar:
            estudiante.autorizacion_familiar = datos["autorizacion_familiar"]
            estudiante.fecha_autorizacion = timezone.localdate() if datos["autorizacion_familiar"] else None
        estudiante.save()
        if "seccion" in datos:
            matricular(estudiante, datos["seccion"])

    def _separar(self, datos):
        return {c: datos.pop(c) for c in ("seccion", "grupo", "autorizacion_familiar") if c in datos}

    @transaction.atomic
    def create(self, datos):
        extra = self._separar(datos)
        usuario = Usuario(**datos, debe_cambiar_clave=True)
        usuario.set_password(self.context["clave"])
        usuario.username = usuario.username or siguiente_codigo()
        usuario.save()
        if usuario.rol == Rol.ESTUDIANTE:
            self._guardar_estudiante(usuario, extra)
        return usuario

    @transaction.atomic
    def update(self, usuario, datos):
        extra = self._separar(datos)
        usuario = super().update(usuario, datos)
        if usuario.rol == Rol.ESTUDIANTE:
            self._guardar_estudiante(usuario, extra)
        return usuario

    def to_representation(self, usuario):
        datos = super().to_representation(usuario)
        if usuario.rol == Rol.ESTUDIANTE:
            e = usuario.estudiante
            matricula = e.matricula
            datos.update(
                estudiante=e.pk, grupo=e.grupo, autorizacion_familiar=e.autorizacion_familiar,
                codigo_anonimo=e.codigo_anonimo, seccion=matricula and matricula.seccion_id,
                seccion_texto=str(matricula.seccion) if matricula else None,
            )
        return datos


class SolicitudSerializer(serializers.ModelSerializer):
    nombre = serializers.StringRelatedField(source="usuario")
    username = serializers.CharField(source="usuario.username", read_only=True)
    rol = serializers.CharField(source="usuario.rol", read_only=True)

    class Meta:
        model = SolicitudAcceso
        fields = ["id", "usuario", "nombre", "username", "rol", "fecha"]
