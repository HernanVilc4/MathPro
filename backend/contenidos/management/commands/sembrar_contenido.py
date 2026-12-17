from django.core.management.base import BaseCommand
from django.db import transaction

from aprendizaje.gamificacion import INSIGNIAS
from aprendizaje.models import Insignia
from contenidos.catalogo import COMPETENCIAS, DESEMPENOS
from contenidos.generadores import plantillas_de, producir
from contenidos.lecciones import c1, c2, c3, c4
from contenidos.models import Competencia, Desempeno, EjemploResuelto, Leccion, Pregunta, Unidad
from contenidos.servicios import guardar_ejercicio
from evaluaciones.models import Evaluacion
from evaluaciones.servicios import asegurar_aplicaciones
from evaluaciones.vistas import versionar

POR_DIFICULTAD = 5
OFICIALES = [
    ("pretest", "Examen diagnóstico (pretest)", "Responde con calma y sin ayuda. El resultado sirve para armar tu ruta de aprendizaje."),
    ("postest", "Examen final (postest)", "Demuestra lo que aprendiste. No se permiten pistas ni ayuda del tutor."),
    ("retencion", "Examen de retención", "Comprueba qué recuerdas después de unas semanas. No se permiten pistas ni ayuda del tutor."),
]


class Command(BaseCommand):
    help = "Carga competencias, desempeños, lecciones, banco de preguntas y exámenes oficiales. Se puede repetir sin duplicar."

    @transaction.atomic
    def handle(self, *args, **opciones):
        for orden, (codigo, nombre, corto) in enumerate(COMPETENCIAS, 1):
            Competencia.objects.get_or_create(codigo=codigo, defaults={"nombre": nombre, "nombre_corto": corto, "orden": orden})
        for orden, (codigo, (descripcion, corto, nota)) in enumerate(DESEMPENOS.items(), 1):
            Desempeno.objects.get_or_create(codigo=codigo, defaults={
                "competencia": Competencia.objects.get(codigo=codigo[:2]), "descripcion": descripcion, "nombre_corto": corto,
                "orden": orden, "requiere_aclaracion": bool(nota), "nota_pedagogica": nota,
            })
        for orden, (codigo, nombre, descripcion, categoria, icono) in enumerate(INSIGNIAS, 1):
            Insignia.objects.update_or_create(codigo=codigo, defaults={
                "nombre": nombre, "descripcion": descripcion, "categoria": categoria, "icono": icono, "orden": orden,
            })
        for unidad in [*c1.UNIDADES, *c2.UNIDADES, *c3.UNIDADES, *c4.UNIDADES]:
            self.sembrar_unidad(unidad)
        for d in Desempeno.objects.all():
            self.sembrar_preguntas(d)
        self.sembrar_evaluaciones()
        self.stdout.write(self.style.SUCCESS(
            f"Contenido listo: {Leccion.objects.count()} lecciones, {EjemploResuelto.objects.count()} ejemplos, "
            f"{Pregunta.objects.filter(banco='practica', origen='inicial').count()} ejercicios y "
            f"{Pregunta.objects.filter(banco__in=['pretest', 'postest', 'retencion']).count()} preguntas de evaluación."
        ))

    def sembrar_unidad(self, u):
        unidad, creada = Unidad.objects.get_or_create(
            desempeno=Desempeno.objects.get(codigo=u["desempeno"]),
            defaults={"titulo": u["titulo"], "objetivo": u["objetivo"], "conocimientos_previos": u["previos"]},
        )
        if not creada:
            return
        for orden, (datos, es_alternativa) in enumerate([(u["leccion"], False), (u["alternativa"], True)], 1):
            leccion = Leccion.objects.create(
                unidad=unidad, orden=orden, es_alternativa=es_alternativa, titulo=datos["titulo"], explicacion=datos["explicacion"],
                ejemplos_cotidianos=datos.get("cotidianos", ""), visuales=datos["visuales"], simulador=datos.get("simulador", ""),
                resumen=datos["resumen"], repaso=datos.get("repaso", ""),
            )
            EjemploResuelto.objects.bulk_create(
                EjemploResuelto(leccion=leccion, orden=i, **e) for i, e in enumerate(datos["ejemplos"], 1)
            )

    def sembrar_preguntas(self, desempeno):
        if desempeno.preguntas.filter(origen=Pregunta.Origen.INICIAL).exists():
            return
        usadas = set()
        for dificultad in (1, 2, 3):
            for p, semilla, e in producir(plantillas_de(desempeno.codigo, dificultad), POR_DIFICULTAD, usadas):
                guardar_ejercicio(p, semilla, e, desempeno, Pregunta.Banco.PRACTICA, Pregunta.Origen.INICIAL)
        # Cada plantilla de examen da una pregunta a cada forma: misma habilidad y dificultad, distinto enunciado.
        for p in plantillas_de(desempeno.codigo, examen=True):
            for banco, (_, semilla, e) in zip(("pretest", "postest", "retencion"), producir([p], 3, usadas)):
                guardar_ejercicio(p, semilla, e, desempeno, banco, Pregunta.Origen.INICIAL)

    def sembrar_evaluaciones(self):
        from cuentas.models import Seccion

        for tipo, titulo, instrucciones in OFICIALES:
            evaluacion, creada = Evaluacion.objects.get_or_create(
                tipo=tipo, institucion=None, defaults={"titulo": titulo, "instrucciones": instrucciones}
            )
            if creada:
                versionar(evaluacion, list(
                    Pregunta.objects.filter(banco=tipo, institucion=None).select_related("version_actual").order_by("desempeno__orden", "id")
                ))
        for seccion in Seccion.objects.select_related("grado"):
            asegurar_aplicaciones(seccion)
