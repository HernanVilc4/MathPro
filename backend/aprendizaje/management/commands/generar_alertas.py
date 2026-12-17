from django.core.management.base import BaseCommand

from aprendizaje.alertas import evaluar
from cuentas.models import Estudiante


class Command(BaseCommand):
    help = "Evalúa las alertas de calendario de todos los estudiantes activos. Prográmalo una vez al día."

    def handle(self, *args, **opciones):
        evaluar(Estudiante.objects.filter(usuario__is_active=True, matriculas__activa=True).distinct(), forzar=True)
        self.stdout.write(self.style.SUCCESS("Alertas actualizadas."))
