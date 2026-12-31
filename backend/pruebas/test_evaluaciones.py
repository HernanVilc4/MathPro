"""Exámenes: autoguardado, recuperación, calificación, privacidad de soluciones y comparación."""
import json
from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from contenidos.models import Pregunta
from evaluaciones.models import Evaluacion, IntentoEvaluacion, RespuestaEvaluacion
from evaluaciones.servicios import comparar

from .conftest import correcta, rendir

SECRETOS = ("es_correcta", "solucion", "procedimiento", "explicacion", "pistas", "dificultad", "tolerancia", "errores_numericos", "tipo_error", "familia")


def iniciar(cliente, aplicacion):
    r = cliente.post(f"/api/mi/evaluaciones/{aplicacion.pk}/iniciar")
    assert r.status_code == 200, r.content
    return r.json()


def test_pretest_completo_por_la_api(colegio, api):
    """Autoguarda, se recupera tras recargar, califica en el servidor y abre la ruta."""
    c = api(colegio.ana.usuario)
    assert c.get("/api/mi/inicio").json()["diagnostico_pendiente"] is True
    assert c.get("/api/mi/ruta").json()["codigo"] == "diagnostico_pendiente"
    examen = iniciar(c, colegio.aplicacion("pretest"))
    assert len(examen["preguntas"]) == 40
    intento = IntentoEvaluacion.objects.get(pk=examen["id"])
    por_id = {r.pk: r.pregunta.version_pregunta for r in intento.respuestas.select_related("pregunta__version_pregunta")}
    for q in examen["preguntas"][:30]:
        r = c.post(f"/api/mi/intentos/{examen['id']}/responder", {"respuesta": q["id"], "marcada": q["orden"] == 3, **correcta(por_id[q["id"]])}, format="json")
        assert r.status_code == 200 and r.json()["guardado"], r.content
    recuperado = api(colegio.ana.usuario).get(f"/api/mi/intentos/{examen['id']}").json()
    assert recuperado["en_curso"] and [q["id"] for q in recuperado["preguntas"]] == [q["id"] for q in examen["preguntas"]]
    assert sum(q["alternativa"] is not None or q["valor"] != "" for q in recuperado["preguntas"]) == 30
    assert recuperado["preguntas"][2]["marcada"]
    assert c.post(f"/api/mi/intentos/{examen['id']}/entregar").status_code == 200
    resultado = c.get(f"/api/mi/intentos/{examen['id']}").json()
    assert (resultado["nota"], resultado["porcentaje"]) == (15, 75)
    assert (resultado["total"]["correctas"], resultado["total"]["incorrectas"], resultado["total"]["omitidas"]) == (30, 0, 10)
    assert len(resultado["desempenos"]) == 20 and len(resultado["competencias"]) == 4
    ruta = c.get("/api/mi/ruta").json()["pasos"]
    assert len(ruta) == 20 and all(p["motivo"] for p in ruta)
    assert ruta[0]["dominio"] <= ruta[-1]["dominio"]


@pytest.mark.parametrize("tipo", ["pretest", "postest"])
def test_el_navegador_nunca_recibe_soluciones(colegio, api, tipo):
    if tipo == "postest":
        rendir(colegio.ana, colegio.aplicacion("pretest"))
        colegio.seccion.aplicaciones.update(habilitada=True)
    c = api(colegio.ana.usuario)
    examen = iniciar(c, colegio.aplicacion(tipo))
    cuerpo = json.dumps(examen) + c.get(f"/api/mi/intentos/{examen['id']}").content.decode()
    assert not [s for s in SECRETOS if f'"{s}"' in cuerpo]
    q = examen["preguntas"][0]
    guardado = c.post(f"/api/mi/intentos/{examen['id']}/responder", {"respuesta": q["id"], "valor": "1"}, format="json")
    assert set(guardado.json()) == {"guardado", "segundos_restantes"}
    c.post(f"/api/mi/intentos/{examen['id']}/entregar")
    assert "respuestas" not in c.get(f"/api/mi/intentos/{examen['id']}").json(), "el instrumento oficial no se publica al estudiante"


def test_durante_el_examen_no_hay_practica_ni_tutor(colegio, api):
    rendir(colegio.ana, colegio.aplicacion("pretest"))
    colegio.seccion.aplicaciones.update(habilitada=True)
    c = api(colegio.ana.usuario)
    iniciar(c, colegio.aplicacion("postest"))
    for metodo, ruta, datos in [
        ("post", "/api/mi/tutor/preguntar", {"desempeno": "C1.1", "texto": "ayuda"}), ("post", "/api/mi/practicas", {"desempeno": "C1.1"}),
        ("get", "/api/mi/lecciones", None), ("get", "/api/mi/errores", None),
    ]:
        r = getattr(c, metodo)(ruta, datos, format="json")
        assert (r.status_code, r.json()["codigo"]) == (409, "examen_en_curso"), ruta


def test_un_solo_intento_y_no_se_responde_despues_de_entregar(colegio, api):
    c = api(colegio.ana.usuario)
    examen = iniciar(c, colegio.aplicacion("pretest"))
    assert iniciar(c, colegio.aplicacion("pretest"))["id"] == examen["id"], "reabrir continúa el mismo intento"
    c.post(f"/api/mi/intentos/{examen['id']}/entregar")
    r = c.post(f"/api/mi/intentos/{examen['id']}/responder", {"respuesta": examen["preguntas"][0]["id"], "valor": "1"}, format="json")
    assert r.status_code == 409
    assert c.post(f"/api/mi/evaluaciones/{colegio.aplicacion('pretest').pk}/iniciar").status_code == 409


def test_el_tiempo_vencido_entrega_lo_guardado(colegio, api):
    c = api(colegio.ana.usuario)
    examen = iniciar(c, colegio.aplicacion("pretest"))
    intento = IntentoEvaluacion.objects.get(pk=examen["id"])
    r = intento.respuestas.select_related("pregunta__version_pregunta").first()
    c.post(f"/api/mi/intentos/{intento.pk}/responder", {"respuesta": r.pk, **correcta(r.pregunta.version_pregunta)}, format="json")
    IntentoEvaluacion.objects.filter(pk=intento.pk).update(limite=timezone.now() - timedelta(minutes=1))
    assert c.post(f"/api/mi/intentos/{intento.pk}/responder", {"respuesta": r.pk, "valor": "2"}, format="json").status_code == 409
    resultado = c.get(f"/api/mi/intentos/{intento.pk}").json()
    assert resultado["estado"] == "vencido" and resultado["nota"] == 0.5


def test_no_acepta_alternativas_ni_preguntas_ajenas(colegio, api):
    c = api(colegio.ana.usuario)
    examen = iniciar(c, colegio.aplicacion("pretest"))
    con_opciones = [q for q in examen["preguntas"] if q["alternativas"]]
    r = c.post(
        f"/api/mi/intentos/{examen['id']}/responder",
        {"respuesta": con_opciones[0]["id"], "alternativa": con_opciones[1]["alternativas"][0]["id"]}, format="json",
    )
    assert r.status_code == 400
    otro = api(colegio.luis.usuario)
    assert otro.get(f"/api/mi/intentos/{examen['id']}").status_code == 404
    assert otro.post(f"/api/mi/intentos/{examen['id']}/entregar").status_code == 404


def test_comparacion_pretest_postest(colegio):
    """De 10/20 (50 %) a 15/20 (75 %): 25 puntos porcentuales y 50 % de incremento relativo."""
    rendir(colegio.ana, colegio.aplicacion("pretest"), 20)
    colegio.seccion.aplicaciones.update(habilitada=True)
    rendir(colegio.ana, colegio.aplicacion("postest"), 30)
    r = comparar(colegio.ana)
    assert (r["pretest"], r["postest"], r["diferencia"], r["puntos_porcentuales"], r["incremento_relativo"]) == (10, 15, 5, 25, 50)
    assert len(r["competencias"]) == 4 and len(r["desempenos"]) == 20
    sin_postest = comparar(colegio.luis)
    assert sin_postest["pretest"] is None and sin_postest["diferencia"] is None, "un dato ausente no es cero"


def test_postest_y_retencion_respetan_el_orden_y_la_espera(colegio, api):
    colegio.seccion.aplicaciones.update(habilitada=True)
    c = api(colegio.ana.usuario)
    estados = lambda: {e["tipo"]: e["estado"] for e in c.get("/api/mi/evaluaciones").json()}  # noqa: E731
    assert estados() == {"pretest": "disponible", "postest": "bloqueada", "retencion": "bloqueada"}
    rendir(colegio.ana, colegio.aplicacion("pretest"))
    assert estados()["postest"] == "disponible"
    post = rendir(colegio.ana, colegio.aplicacion("postest"))
    assert estados()["retencion"] == "programada"
    IntentoEvaluacion.objects.filter(pk=post.pk).update(inicio=timezone.now() - timedelta(days=17), fin=timezone.now() - timedelta(days=16))
    assert estados()["retencion"] == "disponible"


def test_formas_equivalentes_sin_preguntas_repetidas(colegio):
    """Pretest, postest y retención: 40 preguntas, 2 por desempeño, sin compartir enunciados ni con la práctica."""
    huellas = {}
    for banco in ("pretest", "postest", "retencion"):
        preguntas = Pregunta.objects.filter(banco=banco).select_related("version_actual", "desempeno")
        assert preguntas.count() == 40
        por_desempeno = {}
        for q in preguntas:
            por_desempeno.setdefault(q.desempeno.codigo, []).append(q)
        assert len(por_desempeno) == 20 and all(len(v) == 2 for v in por_desempeno.values())
        huellas[banco] = {q.huella for q in preguntas}
        puntajes = colegio.aplicacion(banco).evaluacion.versiones.first().preguntas.values_list("puntaje", flat=True)
        assert len(puntajes) == 40 and sum(puntajes) == Decimal(20) and set(puntajes) == {Decimal("0.50")}
    huellas["practica"] = set(Pregunta.objects.filter(banco="practica").values_list("huella", flat=True))
    assert len(huellas["practica"]) == 300
    assert sum(map(len, huellas.values())) == len(set().union(*huellas.values())) == 420


def test_editar_una_pregunta_no_cambia_examenes_rendidos(colegio, api):
    intento = rendir(colegio.ana, colegio.aplicacion("pretest"))
    antes = api(colegio.docente).get(f"/api/intentos/{intento.pk}/detalle").json()
    q = Pregunta.objects.get(pk=antes["respuestas"][0]["pregunta"])
    from contenidos.servicios import crear_version

    version = q.version_actual
    datos = {c: getattr(version, c) for c in ("enunciado", "visual", "respuesta", "tolerancia", "unidad", "procedimiento", "pistas", "explicacion", "errores_numericos")}
    alternativas = [{c: getattr(a, c) for c in ("texto", "visual", "es_correcta", "tipo_error")} for a in version.alternativas.all()]
    crear_version(q, {**datos, "enunciado": "Enunciado corregido por el docente"}, alternativas)
    q.refresh_from_db()
    assert q.version_actual.enunciado == "Enunciado corregido por el docente"
    assert api(colegio.docente).get(f"/api/intentos/{intento.pk}/detalle").json() == antes


def test_evaluacion_del_docente_usa_practica_y_no_los_instrumentos(colegio, api):
    c = api(colegio.docente)
    del_banco = lambda banco: list(Pregunta.objects.filter(banco=banco).values_list("pk", flat=True)[:3])  # noqa: E731
    datos = {"tipo": "docente", "titulo": "Control de fracciones", "instrucciones": "", "duracion_minutos": 20}
    r = c.post("/api/evaluaciones", {**datos, "preguntas": del_banco("practica")}, format="json")
    assert r.status_code == 201 and r.json()["total_preguntas"] == 3, r.content
    for banco in ("pretest", "postest", "retencion"):
        assert c.post("/api/evaluaciones", {**datos, "preguntas": del_banco(banco)}, format="json").status_code == 400
    assert c.post("/api/evaluaciones", {**datos, "tipo": "pretest", "preguntas": del_banco("pretest")}, format="json").status_code == 400


def test_propone_preguntas_repartidas_y_aprobadas_primero(colegio, otro, api):
    c = api(colegio.docente)
    pedir = lambda **d: c.post("/api/evaluaciones/proponer", d, format="json")  # noqa: E731
    base = Pregunta.objects.filter(banco="practica", activa=True, desempeno__codigo="C1.1")
    aprobada, observada = base.order_by("pk")[:2]
    Pregunta.objects.filter(pk=aprobada.pk).update(estado_revision="aprobado")
    Pregunta.objects.filter(pk=observada.pk).update(estado_revision="observado")
    r = pedir(desempenos=["C1.1", "C2.4"], cantidad=5).json()
    assert [p["desempeno"] for p in r].count("C1.1") == 3 and [p["desempeno"] for p in r].count("C2.4") == 2
    ids = [p["pregunta"] for p in r]
    assert aprobada.pk in ids and all(p["solucion"] for p in r)
    bancos = set(Pregunta.objects.filter(pk__in=ids).values_list("banco", flat=True))
    assert bancos <= {"practica", "evaluacion"}, "nunca salen de los exámenes oficiales"
    otra = pedir(desempenos=["C1.1"], cantidad=40, excluir=ids).json()
    nuevas = {p["pregunta"] for p in otra}
    assert nuevas and not nuevas & {*ids, observada.pk}
    assert Pregunta.objects.filter(pk__in=[p["pregunta"] for p in pedir(desempenos=["C1.1"], cantidad=4, dificultad=3).json()]).exclude(dificultad=3).count() == 0
    # Las preguntas propias de otra institución no se ofrecen.
    Pregunta.objects.filter(pk=aprobada.pk).update(institucion=otro.institucion)
    assert aprobada.pk not in {p["pregunta"] for p in pedir(desempenos=["C1.1"], cantidad=40).json()}
    for malo in ({"desempenos": []}, {"desempenos": ["C9.9"]}, {"desempenos": ["C1.1"], "cantidad": 41}):
        assert pedir(**{"cantidad": 5, **malo}).status_code == 400
    assert api(colegio.ana.usuario).post("/api/evaluaciones/proponer", {}, format="json").status_code == 403


def test_crea_y_programa_en_un_paso_o_no_guarda_nada(colegio, otro, api):
    c = api(colegio.docente)
    ids = list(Pregunta.objects.filter(banco="practica", activa=True).values_list("pk", flat=True)[:3])
    datos = {"tipo": "docente", "titulo": "Control rápido", "instrucciones": "", "preguntas": ids, "duracion_min": 15, "intentos_maximos": 1, "habilitada": True}
    assert c.post("/api/evaluaciones", {**datos, "seccion": otro.seccion.pk}, format="json").json()["seccion"]
    r = c.post("/api/evaluaciones", {**datos, "seccion": colegio.seccion.pk, "desde": "2026-05-02T10:00:00Z", "hasta": "2026-05-01T10:00:00Z"}, format="json")
    assert r.status_code == 400 and "hasta" in r.json()
    assert not Evaluacion.objects.filter(titulo="Control rápido").exists(), "un error al programar no deja la evaluación a medias"
    assert c.post("/api/evaluaciones", {**datos, "seccion": colegio.seccion.pk}, format="json").status_code == 201
    suyas = api(colegio.ana.usuario).get("/api/mi/evaluaciones").json()
    assert next(e for e in suyas if e["titulo"] == "Control rápido")["preguntas"] == 3


def test_cada_estudiante_recibe_otro_orden(colegio, api):
    ap = colegio.aplicacion("pretest")

    def examen(estudiante):
        c = api(estudiante.usuario)
        e = iniciar(c, ap)
        assert c.get(f"/api/mi/intentos/{e['id']}").json()["preguntas"] == e["preguntas"]  # recargar no cambia el orden
        ids = {r.id: r.pregunta_id for r in RespuestaEvaluacion.objects.filter(intento=e["id"])}
        return [(ids[q["id"]], [a["id"] for a in q["alternativas"]]) for q in e["preguntas"]]

    uno, dos = examen(colegio.ana), examen(colegio.luis)
    assert [p for p, _ in uno] != [p for p, _ in dos]
    uno, dos = dict(uno), dict(dos)
    assert {p: sorted(a) for p, a in uno.items()} == {p: sorted(a) for p, a in dos.items()}  # mismas preguntas y alternativas
    con_alternativas = [p for p, a in uno.items() if a]
    assert sum(uno[p] != dos[p] for p in con_alternativas) > len(con_alternativas) / 2
