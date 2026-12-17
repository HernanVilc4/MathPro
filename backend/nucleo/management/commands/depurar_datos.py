from datetime import timedelta

from django.contrib.sessions.models import Session
from django.core.management.base import BaseCommand
from django.utils import timezone

from aprendizaje.models import MensajeTutor, SesionAprendizaje
from nucleo.models import Auditoria
from nucleo.parametros import parametro


class Command(BaseCommand):
    help = "Elimina sesiones, mensajes del tutor y auditoría más antiguos que el plazo de conservación."

    def add_arguments(self, parser):
        parser.add_argument("--simular", action="store_true", help="Solo muestra cuántos registros se eliminarían.")

    def handle(self, *args, simular=False, **opciones):
        limite = timezone.now() - timedelta(days=30 * int(parametro("conservacion_meses")))
        for nombre, consulta in {
            "sesiones de aprendizaje": SesionAprendizaje.objects.filter(inicio__lt=limite),
            "mensajes del tutor": MensajeTutor.objects.filter(fecha__lt=limite),
            "registros de auditoría": Auditoria.objects.filter(fecha__lt=limite),
            "sesiones web vencidas": Session.objects.filter(expire_date__lt=timezone.now()),
        }.items():
            cantidad = consulta.count() if simular else consulta.delete()[0]
            self.stdout.write(f"{nombre}: {cantidad}")
