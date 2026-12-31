"""Clase en vivo: equipos, asistencia, notas de 0 a 20, pausa, pregunta de salida y «¿qué crees que hiciste?»."""
import io
from datetime import timedelta
from fractions import Fraction

import pytest
from django.utils import timezone
from openpyxl import load_workbook

from aprendizaje.models import IntentoPractica
from clases.models import ClaseVivo, EjercicioEquipo
from contenidos.generadores import plantillas_de
from contenidos.generadores.base import Opcion
from contenidos.reflexion import error_exacto

from .conftest import correcta, incorrecta, rendir


@pytest.fixture
def salon(colegio, api):
    for e in (colegio.ana, colegio.luis):
        rendir(e, colegio.aplicacion("pretest"), 10)
    colegio.api = api(colegio.docente)
    colegio.api_ana, colegio.api_luis = api(colegio.ana.usuario), api(colegio.luis.usuario)
    return colegio


def iniciar(salon, modo="equipos", **datos):
    cuerpo = {"seccion": salon.seccion.pk, "desempeno": "C1.1", "modo": modo, "cantidad": 5, **datos}
    if modo == "equipos":
        cuerpo.setdefault("equipos", [[salon.ana.pk, salon.luis.pk]])
    r = salon.api.post("/api/clases", cuerpo, format="json")
    assert r.status_code == 201, r.json()
    return r.json()["id"]


def responder(cliente, bien):
    e = next(x for x in cliente.get("/api/mi/clase").json()["clase"]["equipo"]["ejercicios"] if x["estado"] == "pendiente")
    version = EjercicioEquipo.objects.get(pk=e["id"]).version
    dato = correcta(version) if bien else incorrecta(version)
    return cliente.post(f"/api/mi/clase/ejercicios/{e['id']}/responder", {**dato, "vistos": len(e["intentos"])}, format="json")


def test_la_nota_del_equipo_es_de_todos_y_no_cambia_el_dominio(salon):
    antes = salon.ana.dominios.get(desempeno__codigo="C1.1")
    clase = iniciar(salon)
    r = responder(salon.api_ana, True).json()
    assert r["correcta"] and "solucion" in r["ejercicio"]
    fallo = responder(salon.api_luis, False).json()
    assert not fallo["correcta"] and "solucion" not in fallo["ejercicio"] and fallo["reflexion"]["opciones"]
    responder(salon.api_ana, True)  # corregido: resuelto, pero no cuenta como acierto
    responder(salon.api_luis, True)
    vivo = salon.api.get(f"/api/clases/{clase}").json()
    assert vivo["tarjetas"][0]["marcador"]["hechos"] == 3
    final = salon.api.post(f"/api/clases/{clase}/cerrar").json()
    assert [p["nota"] for p in final["participantes"]] == [8.0, 8.0]  # 2 aciertos de 5
    for c in (salon.api_ana, salon.api_luis):
        assert c.get("/api/mi/notas").json()[0]["nota"] == 8.0
        assert c.get("/api/mi/clase").json()["clase"] is None
    despues = salon.ana.dominios.get(desempeno__codigo="C1.1")
    assert (antes.dominio, antes.evidencias) == (despues.dominio, despues.evidencias)
    assert salon.ana.movimientos_xp.filter(clave=f"clase:{clase}").count() == 1


def test_quien_falta_queda_sin_nota_y_el_docente_corrige(salon):
    clase = iniciar(salon, "individual", ausentes=[salon.luis.pk])
    assert salon.api_luis.get("/api/mi/clase").json()["clase"]["presente"] is False
    assert salon.api_luis.post("/api/mi/clase/practica").status_code == 409
    salon.api.post(f"/api/clases/{clase}/cerrar")
    ruta = f"/api/clases/{clase}/participantes"
    assert salon.api.patch(f"{ruta}/{salon.luis.pk}", {"nota": 15}, format="json").status_code == 400
    assert salon.api.patch(f"{ruta}/{salon.ana.pk}", {"nota": 21}, format="json").status_code == 400
    assert salon.api.patch(f"{ruta}/{salon.ana.pk}", {"nota": 17.5}, format="json").status_code == 200
    assert salon.api_ana.get("/api/mi/notas").json()[0]["nota"] == 17.5
    assert salon.api_luis.get("/api/mi/notas").json()[0]["nota"] is None
    hoja = load_workbook(io.BytesIO(salon.api.get(f"/api/clases/notas?seccion={salon.seccion.pk}").content)).active
    assert {f[1]: f[2] for f in hoja.iter_rows(min_row=2, values_only=True)} == {str(salon.ana): 17.5, str(salon.luis): "Faltó"}


def test_individual_pausa_salida_y_cierre_sin_castigar_lo_no_visto(salon):
    clase = iniciar(salon, "individual")
    practica = salon.api_ana.post("/api/mi/clase/practica").json()["practica"]
    ejercicios = list(salon.ana.practicas.get(pk=practica).ejercicios.select_related("version"))
    assert len(ejercicios) == 5
    ruta = f"/api/mi/ejercicios/{ejercicios[0].pk}/responder"
    salon.api.patch(f"/api/clases/{clase}", {"pausada": True}, format="json")
    assert salon.api_ana.post(ruta, correcta(ejercicios[0].version), format="json").status_code == 409
    salon.api.patch(f"/api/clases/{clase}", {"pausada": False, "con_salida": True}, format="json")
    assert salon.api_ana.post(ruta, correcta(ejercicios[0].version), format="json").status_code == 200
    salida = salon.ana.practicas.get(pk=salon.api_ana.post("/api/mi/clase/practica").json()["practica"])
    assert (salida.tipo, salida.ejercicios.count()) == ("salida", 3)
    final = salon.api.post(f"/api/clases/{clase}/cerrar").json()
    notas = {p["id"]: p["nota"] for p in final["participantes"]}
    assert notas == {salon.ana.pk: 4.0, salon.luis.pk: None}  # quien no trabajó queda vacío, no en cero
    hecha = salon.ana.practicas.get(pk=practica)
    assert hecha.fin and hecha.porcentaje == 100 and hecha.ejercicios.count() == 1
    assert not salon.ana.practicas.filter(pk=salida.pk).exists()  # no llegó a responderla


def test_dos_celulares_no_gastan_los_dos_intentos(salon):
    iniciar(salon)
    e = salon.api_ana.get("/api/mi/clase").json()["clase"]["equipo"]["ejercicios"][0]
    malo = {**incorrecta(EjercicioEquipo.objects.get(pk=e["id"]).version), "vistos": 0}
    ruta = f"/api/mi/clase/ejercicios/{e['id']}/responder"
    assert salon.api_ana.post(ruta, malo, format="json").status_code == 200
    assert salon.api_luis.post(ruta, malo, format="json").status_code == 409


def test_alcance_y_una_sola_clase_por_seccion(salon, otro, api):
    clase = iniciar(salon)
    ajeno = api(otro.docente)
    for r in (
        ajeno.get(f"/api/clases/{clase}"), ajeno.post(f"/api/clases/{clase}/cerrar"), ajeno.get(f"/api/clases/{clase}/errores"),
        ajeno.get(f"/api/clases/preparar?seccion={salon.seccion.pk}"), ajeno.get(f"/api/clases/notas?seccion={salon.seccion.pk}"),
        ajeno.patch(f"/api/clases/{clase}/participantes/{salon.ana.pk}", {"nota": 1}, format="json"),
    ):
        assert r.status_code == 404
    assert salon.api_ana.get(f"/api/clases/{clase}").status_code == 403
    cuerpo = {"seccion": salon.seccion.pk, "desempeno": "C1.1", "modo": "individual"}
    assert salon.api.post("/api/clases", cuerpo, format="json").status_code == 409
    e = EjercicioEquipo.objects.first()
    assert api(otro.ana.usuario).post(f"/api/mi/clase/ejercicios/{e.pk}/responder", {"valor": "1", "vistos": 0}, format="json").status_code in (403, 409)


def test_equipos_invalidos(salon):
    for equipos in ([], [[salon.ana.pk]], [[salon.ana.pk, salon.ana.pk]], [[salon.ana.pk, 999999]]):
        cuerpo = {"seccion": salon.seccion.pk, "desempeno": "C1.1", "modo": "equipos", "equipos": equipos}
        assert salon.api.post("/api/clases", cuerpo, format="json").status_code == 400
    assert not ClaseVivo.objects.exists()


def test_una_clase_olvidada_se_cierra_sola(salon):
    clase = iniciar(salon)
    ClaseVivo.objects.filter(pk=clase).update(inicio=timezone.now() - timedelta(hours=7))
    assert salon.api_ana.get("/api/mi/clase").json()["clase"] is None
    assert ClaseVivo.objects.get(pk=clase).fin


def test_preparar_sugiere_tema_y_recuerda_equipos(salon):
    salon.api.post(f"/api/clases/{iniciar(salon)}/cerrar")
    d = salon.api.get(f"/api/clases/preparar?seccion={salon.seccion.pk}").json()
    assert d["tema"] == salon.ana.ruta.first().desempeno.codigo
    assert [sorted(e) for e in d["equipos_anteriores"]] == [sorted([salon.ana.pk, salon.luis.pk])]
    assert all(e["diagnostico"] for e in d["estudiantes"])


def test_error_de_hoy_sin_nombres(salon):
    clase = iniciar(salon)
    responder(salon.api_ana, False)
    texto = salon.api.get(f"/api/clases/{clase}/errores")
    assert texto.json()[0]["veces"] == 1 and "Ana" not in texto.content.decode() and salon.ana.usuario.username not in texto.content.decode()


def test_reflexion_se_guarda_y_la_ve_el_docente(salon):
    iniciar(salon, "individual")
    practica = salon.ana.practicas.get(pk=salon.api_ana.post("/api/mi/clase/practica").json()["practica"])
    e = practica.ejercicios.first()
    r = salon.api_ana.post(f"/api/mi/ejercicios/{e.pk}/responder", incorrecta(e.version), format="json").json()
    assert r["reflexion"]["opciones"][-1] == "No sé qué hice."
    ruta = f"/api/mi/ejercicios/{e.pk}/reflexion"
    assert salon.api_ana.post(ruta, {"texto": "otra cosa"}, format="json").status_code == 400
    assert salon.api_luis.post(ruta, {"texto": "Me apuré."}, format="json").status_code == 400
    assert salon.api_ana.post(ruta, {"texto": "Me apuré."}, format="json").status_code == 204
    assert IntentoPractica.objects.get(ejercicio=e).reflexion == "Me apuré."


def test_cada_error_previsto_de_c1_1_tiene_su_explicacion():
    for plantilla in plantillas_de("C1.1"):
        for semilla in range(80):
            e = plantilla.generar(semilla)
            previstos = [d.valor for d in e.distractores] if isinstance(e.respuesta, Opcion) else list(e.errores)
            faltan = [v for v in previstos if v not in e.hizo]
            assert not faltan, (plantilla.familia, semilla, faltan)
            assert all(not any(c.isdigit() for c in hizo.replace("100 %", "").replace("10.", "")) for hizo, _ in e.hizo.values())


def test_reconoce_el_error_exacto_en_preguntas_guardadas(colegio):
    from contenidos.models import VersionPregunta

    pintada = VersionPregunta.objects.filter(pregunta__familia="C1.1-fraccion_pintada").first()
    n, den = pintada.visual["num"], pintada.visual["den"]
    mala = next(a for a in pintada.alternativas.all() if a.texto == rf"$\frac{{{den - n}}}{{{den}}}$")
    assert error_exacto(pintada, mala, "")[0] == "Conté las partes sin pintar."
    numerica = VersionPregunta.objects.filter(pregunta__familia="C1.1-cantidad_a_porcentaje").first()
    resto = 100 - Fraction(numerica.respuesta)
    assert error_exacto(numerica, None, str(resto))[0] == "Calculé el porcentaje de los demás."
    assert error_exacto(numerica, None, "-77") is None
