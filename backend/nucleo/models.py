from django.conf import settings
from django.db import models


class Parametro(models.Model):
    """Valor configurable desde administración. Los valores por defecto están en `nucleo.parametros`."""

    clave = models.CharField(max_length=60, primary_key=True)
    valor = models.JSONField()
    actualizado = models.DateTimeField(auto_now=True)
    actualizado_por = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return self.clave


class Auditoria(models.Model):
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, models.SET_NULL, null=True, blank=True)
    institucion = models.ForeignKey("cuentas.Institucion", models.SET_NULL, null=True, blank=True)
    accion = models.CharField(max_length=60, db_index=True)
    objeto = models.CharField(max_length=200, blank=True)
    detalle = models.JSONField(default=dict, blank=True)
    ip = models.GenericIPAddressField(null=True, blank=True)
    fecha = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-fecha", "-id"]
