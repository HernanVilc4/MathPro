import hashlib
import json

from django.db import migrations, models

# Huella de los ejemplos sembrados antes de este cambio: si una lección ya no coincide, alguien la editó y no se toca.
ANTERIORES = set("""
    2fa08a5f03155ba1 811c029b3acc8735 4c942505d378725b 7cd10fc52f15a432 70343c8cdff06060 fbbea44a8c516545
    46d4eafc7dfb9d87 0372e3451099c511 31abed1c8155d52b da95efd85ef12935 fa5504e4601c194d fd29c2cc479ab0ca
    48683d87f143bc14 15c7559b230d3137 e8008605eb7f7747 b1e2df78bebab259 5a9fbab305bd28b3 e0d699dd9fc7e4d6
    4b572a253e59fd97 5aaf36d2dc4308c3 4b48010fb0857c58 d1ef2f96971f11ad 543bab4e9ca1e4ac f9b16f80e3f4ab09
    965e28d9a3b82d38 7387d89b1c224c03 1184305529b7ce64 d1d80899c6bfacdc 579a2d18da0cc916 19a51291c95f5790
    10a2b9baf12c3ee0 d629f00c29d26299 8afb1dd0a33ea42c 51351cfdec0cfe9d d6e9a2f5366d6644 56660c6455283ead
    3cc0763f4c881691 42732f4c51aac40e d9980907e2125ec7 7263e2139d805925
""".split())


def explicar(apps, schema_editor):
    """La siembra no actualiza lecciones existentes; aquí se cambian los ejemplos que nadie editó ni revisó."""
    from contenidos.lecciones import c1, c2, c3, c4

    Leccion, Ejemplo = apps.get_model("contenidos", "Leccion"), apps.get_model("contenidos", "EjemploResuelto")
    nuevos = {
        (u["desempeno"], clave == "alternativa"): u[clave]["ejemplos"]
        for m in (c1, c2, c3, c4) for u in m.UNIDADES for clave in ("leccion", "alternativa")
    }
    for leccion in Leccion.objects.filter(estado_revision="pendiente").select_related("unidad__desempeno"):
        actuales = [[e.enunciado, e.pasos, e.respuesta] for e in leccion.ejemplos.order_by("orden")]
        if hashlib.sha256(json.dumps(actuales).encode()).hexdigest()[:16] not in ANTERIORES:
            continue
        leccion.ejemplos.all().delete()
        Ejemplo.objects.bulk_create(
            Ejemplo(leccion=leccion, orden=i, **e)
            for i, e in enumerate(nuevos[leccion.unidad.desempeno.codigo, leccion.es_alternativa], 1)
        )


class Migration(migrations.Migration):

    dependencies = [("contenidos", "0002_initial")]

    operations = [
        migrations.AddField("ejemploresuelto", "visual", models.JSONField(blank=True, null=True)),
        migrations.RunPython(explicar, migrations.RunPython.noop),
    ]
