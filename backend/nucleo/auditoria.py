import logging

from django.conf import settings

from .models import Auditoria

registro = logging.getLogger("mathpro.auditoria")


def ip_de(request):
    """IP del cliente. X-Forwarded-For solo se usa si hay proxies de confianza declarados."""
    reenviadas = [p.strip() for p in request.META.get("HTTP_X_FORWARDED_FOR", "").split(",") if p.strip()]
    proxies = settings.PROXIES_CONFIABLES
    if proxies and len(reenviadas) >= proxies:
        return reenviadas[-proxies]
    return request.META.get("REMOTE_ADDR") or None


def auditar(request, accion, objeto="", **detalle):
    usuario = request.user if request.user.is_authenticated else None
    Auditoria.objects.create(
        usuario=usuario,
        institucion_id=getattr(usuario, "institucion_id", None),
        accion=accion,
        objeto=str(objeto)[:200],
        detalle=detalle,
        ip=ip_de(request),
    )
    registro.info("%s usuario=%s objeto=%s", accion, getattr(usuario, "pk", None), objeto)


class AuditoriaMixin:
    """Registra altas, cambios y bajas hechas con un ViewSet."""

    def _auditar(self, verbo, instancia, **detalle):
        auditar(self.request, f"{instancia._meta.model_name}.{verbo}", f"#{instancia.pk} {instancia}", **detalle)

    def perform_create(self, serializer):
        self._auditar("crear", serializer.save())

    def perform_update(self, serializer):
        self._auditar("modificar", serializer.save(), campos=sorted(serializer.validated_data))

    def perform_destroy(self, instance):
        self._auditar("eliminar", instance)
        instance.delete()
