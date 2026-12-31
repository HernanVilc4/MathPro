"""Práctica, memoria de errores, repasos, gamificación, alertas, lecciones y tutor."""
import base64
import io
import json
import urllib.error
from datetime import timedelta
from unittest import mock

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from PIL import Image

from aprendizaje import alertas, gamificacion, servicios, tiempo, tutor
from aprendizaje.models import Alerta, ErrorAprendizaje, Practica, SesionAprendizaje
from contenidos.models import Desempeno, Leccion
from contenidos.pasos import dividir, pide
from nucleo.models import Parametro

from .conftest import correcta, incorrecta, practicar, rendir


@pytest.fixture
def ana(colegio):
    rendir(colegio.ana, colegio.aplicacion("pretest"), 20)
    return colegio.ana


def en(dias):
    """Viaja `dias` hacia adelante."""
    destino = timezone.now() + timedelta(days=dias)
    return mock.patch("django.utils.timezone.now", lambda: destino)


def test_flujo_de_respuesta_incorrecta(ana, colegio, api):
    """Primer fallo: mensaje y pista sin revelar la respuesta. Segundo: procedimiento completo."""
    c = api(ana.usuario)
    p = c.post("/api/mi/practicas", {"desempeno": "C1.2", "dificultad": 1}, format="json").json()
    assert len(p["ejercicios"]) == 10 and all("solucion" not in e for e in p["ejercicios"])
    e = servicios.EjercicioPractica.objects.get(pk=p["ejercicios"][0]["id"])
    r = c.post(f"/api/mi/ejercicios/{e.pk}/responder", incorrecta(e.version), format="json").json()
    assert r["correcta"] is False and r["ejercicio"]["pistas"] and "solucion" not in r["ejercicio"]
    r = c.post(f"/api/mi/ejercicios/{e.pk}/responder", incorrecta(e.version), format="json").json()
    assert r["ejercicio"]["estado"] == "no_resuelto" and r["ejercicio"]["solucion"]["procedimiento"]
    assert c.post(f"/api/mi/ejercicios/{e.pk}/responder", correcta(e.version), format="json").status_code == 409
    error = ana.errores.get()
    assert (error.intentos, error.estado, error.programados.get().fecha) == (2, "pendiente", timezone.localdate() + timedelta(days=1))


def test_resultados_separados_y_pistas_sin_castigo(ana):
    d = Desempeno.objects.get(codigo="C1.1")
    p = servicios.crear_practica(ana, d, "independiente", 3)  # lo básico no premia si ya domina el tema
    solo, con_pista, corregido = p.ejercicios.select_related("version")[:3]
    r = servicios.responder(ana, solo.pk, **correcta(solo.version))
    assert r["ejercicio"]["estado"] == "primer_intento" and r["xp"] > 0
    servicios.pedir_pista(ana, con_pista.pk)
    r = servicios.responder(ana, con_pista.pk, **correcta(con_pista.version))
    con_pista.refresh_from_db()
    assert r["ejercicio"]["estado"] == "con_ayuda" and con_pista.acerto_primera, "pedir pista no cuenta como error"
    servicios.responder(ana, corregido.pk, **incorrecta(corregido.version))
    r = servicios.responder(ana, corregido.pk, **correcta(corregido.version))
    corregido.refresh_from_db()
    assert r["ejercicio"]["estado"] == "con_ayuda" and corregido.acerto_primera is False


def test_practica_abierta_se_continua(ana):
    d = Desempeno.objects.get(codigo="C3.1")
    assert servicios.crear_practica(ana, d, "independiente") == servicios.crear_practica(ana, d, "independiente")


@pytest.mark.parametrize("aciertos, accion", [(3, "refuerzo"), (6, "practica"), (9, "avanzar"), (10, "reto")])
def test_decisiones_del_motor_quedan_registradas(ana, aciertos, accion):
    r = practicar(ana, "C1.3", aciertos, dificultad=1)
    assert r["decision"]["accion"] == accion
    guardada = ana.recomendaciones.filter(vigente=True, desempeno__codigo="C1.3").get()
    assert guardada.accion == accion and guardada.motivo and guardada.datos["aciertos"] == aciertos
    assert ana.repasos.filter(desempeno__codigo="C1.3", error=None).exists() == (accion in ("avanzar", "reto"))


def test_tres_desaprobadas_alertan_sin_bloquear(ana):
    practicar(ana, "C2.1", 2)
    practicar(ana, "C2.1", 2)
    assert not ana.alertas.filter(tipo="desaprobadas").exists()
    assert not servicios.lecciones_visibles(ana).filter(es_alternativa=True, unidad__desempeno__codigo="C2.2").exists()
    r = practicar(ana, "C2.1", 2)
    assert r["decision"]["accion"] == "alternativa"
    alerta = ana.alertas.get(tipo="desaprobadas")
    assert alerta.prioridad == Alerta.Prioridad.ALTA and alerta.desempeno.codigo == "C2.1" and alerta.recomendacion
    assert servicios.lecciones_visibles(ana).filter(es_alternativa=True, unidad__desempeno__codigo="C2.1").exists()
    practicar(ana, "C2.1", 2)
    assert ana.alertas.filter(tipo="desaprobadas").count() == 1, "no se duplica"
    practicar(ana, "C2.1", 10)
    alerta.refresh_from_db()
    assert alerta.estado == "resuelta", "se cierra al superar la dificultad"
    assert practicar(ana, "C4.1", 10)["decision"], "puede seguir con otros temas"


def test_error_superado_requiere_dias_distintos(ana):
    practicar(ana, "C1.4", 9, dificultad=1)
    error = ana.errores.get()
    practicar(ana, "C1.4", 10, "repaso")
    error.refresh_from_db()
    assert error.estado == "pendiente", "repasar el mismo día no basta"
    with en(1):
        assert servicios.repasos_para_hoy(ana)
        practicar(ana, "C1.4", 10, "repaso")
    error.refresh_from_db()
    assert (error.estado, error.repasos_correctos) == ("en_repaso", 1)
    with en(5):
        practicar(ana, "C1.4", 10, "repaso")
    error.refresh_from_db()
    assert error.estado == "superado"
    repaso = error.programados.get(realizado=None)
    assert repaso.etapa == 2, "sigue el calendario 1, 3, 7, 14 y 30 días"
    with en(30):
        practicar(ana, "C1.4", 0, "repaso")
    error.refresh_from_db()
    assert error.estado == "pendiente" and error.programados.get(realizado=None).etapa == 0, "fallar reinicia el ciclo"


def test_repaso_usa_un_ejercicio_equivalente_distinto(ana):
    practicar(ana, "C1.2", 9, dificultad=1)
    error = ana.errores.select_related("pregunta").get()
    with en(2):
        p = servicios.crear_practica(ana, error.desempeno, "repaso")
    ejercicio = p.ejercicios.select_related("version__pregunta").get(error=error)
    assert ejercicio.version.pregunta != error.pregunta and ejercicio.version.pregunta.familia == error.pregunta.familia


def test_puntos_finitos_por_pregunta_y_por_dia(colegio):
    ana = colegio.ana
    rendir(ana, colegio.aplicacion("pretest"), 0)  # con un pretest alto en C4.3, lo básico ya no premiaría
    practicar(ana, "C4.3", 10, dificultad=1)
    movimientos = ana.movimientos_xp.filter(clave__startswith="preg:")
    assert movimientos.count() == 10
    assert gamificacion.otorgar(ana, 5, "Repetido", movimientos.first().clave) == 0
    for codigo in ("C3.1", "C3.2", "C3.3", "C3.4", "C3.5"):
        practicar(ana, codigo, 10, dificultad=3)
    total = sum(ana.movimientos_xp.filter(clave__startswith="preg:").values_list("puntos", flat=True))
    assert total <= 250


def test_inicio_con_ruta_en_orden_y_dias_de_la_semana(ana, api):
    ana.actividades.update(fecha=timezone.now() - timedelta(days=7))
    c = api(ana.usuario)
    assert c.get("/api/mi/inicio").json()["dias_semana"] == [False] * 7
    practicar(ana, "C1.1", 10)
    datos = c.get("/api/mi/inicio").json()
    assert datos["dias_semana"] == [i == timezone.localdate().weekday() for i in range(7)]
    assert [p["codigo"] for p in datos["ruta"]] == list(ana.ruta.order_by("orden").values_list("desempeno__codigo", flat=True))
    assert len(datos["ruta"]) == 20


@pytest.mark.parametrize("xp, nivel", [(0, 1), (99, 1), (100, 2), (299, 2), (300, 3), (600, 4), (1000, 5)])
def test_niveles_de_experiencia(xp, nivel):
    assert gamificacion.nivel_de(xp)["nivel"] == nivel


def test_avatar_solo_con_piezas_desbloqueadas(ana, api):
    c = api(ana.usuario)
    assert c.patch("/api/mi/perfil", {"avatar": {"figura": "circulo", "color": "verde", "accesorio": "ninguno"}}, format="json").status_code == 200
    assert c.patch("/api/mi/perfil", {"avatar": {"figura": "circulo", "color": "verde", "accesorio": "corona"}}, format="json").status_code == 400


def test_leccion_guarda_avance_y_solo_el_servidor_marca_practicas(ana, api):
    c = api(ana.usuario)
    le = Leccion.objects.get(unidad__desempeno__codigo="C2.4", es_alternativa=False)
    datos = c.get(f"/api/mi/lecciones/{le.pk}").json()
    assert datos["explicacion"] and len(datos["ejemplos"]) == 3 and datos["simulador"] == "balanza" and datos["validada"] is False
    assert c.post(f"/api/mi/lecciones/{le.pk}/paso", {"paso": "guiada"}, format="json").status_code == 400
    for paso in servicios.PASOS_LECTURA:
        c.post(f"/api/mi/lecciones/{le.pk}/paso", {"paso": paso}, format="json")
    c.post("/api/mi/laboratorio", {"simulador": "balanza", "reto": "reto-1", "desempeno": "C2.4"}, format="json")
    for tipo in ("guiada", "independiente", "corta"):
        practicar(ana, "C2.4", 10, tipo)
    datos = c.get(f"/api/mi/lecciones/{le.pk}").json()
    assert datos["porcentaje"] == 100 and len(datos["hechos"]) == 9


def test_laboratorio_premia_una_vez_y_rechaza_datos_inventados(ana, api):
    c = api(ana.usuario)
    datos = {"simulador": "balanza", "reto": "reto-1", "desempeno": "C2.4"}
    assert c.post("/api/mi/laboratorio", datos, format="json").json()["xp"] == 10
    assert c.post("/api/mi/laboratorio", datos, format="json").json()["xp"] == 0
    assert c.get("/api/mi/laboratorio").json() == {"balanza": ["reto-1"]}
    assert c.post("/api/mi/laboratorio", {**datos, "simulador": "inventado"}, format="json").status_code == 400


def test_tiempo_activo_se_limita_al_transcurrido(ana, api):
    c = api(ana.usuario)
    c.post("/api/mi/latido", {"segundos": 5000, "contexto": "practica"}, format="json")
    c.post("/api/mi/latido", {"segundos": 5000, "contexto": "practica"}, format="json")
    assert SesionAprendizaje.objects.get(estudiante=ana).segundos <= tiempo.MAXIMO_POR_LATIDO + 3
    assert c.post("/api/mi/latido", {"segundos": -5}, format="json").status_code == 400
    with en(1):
        tiempo.registrar(ana, 30, "leccion")
    assert ana.sesiones.count() == 2 and ana.sesiones.filter(cerrada=True).count() == 1


def test_alertas_de_calendario_sin_duplicar_y_con_cierre(colegio):
    luis = colegio.luis
    type(luis.usuario).objects.filter(pk=luis.usuario_id).update(last_login=timezone.now() - timedelta(days=8))
    luis.usuario.refresh_from_db()
    from cuentas.models import Estudiante

    todos = Estudiante.objects.filter(pk=luis.pk)
    alertas.evaluar(todos, forzar=True)
    alertas.evaluar(todos, forzar=True)
    assert sorted(luis.alertas.values_list("tipo", flat=True)) == ["evaluacion", "inactividad"]
    type(luis.usuario).objects.filter(pk=luis.usuario_id).update(last_login=timezone.now())
    rendir(luis, colegio.aplicacion("pretest"))
    alertas.evaluar(todos, forzar=True)
    assert set(luis.alertas.values_list("estado", flat=True)) == {"resuelta"}


def test_alerta_si_ingresa_pero_no_practica(ana):
    from cuentas.models import Estudiante

    todos = Estudiante.objects.filter(pk=ana.pk)

    def abiertas(dias):
        with en(dias):
            type(ana.usuario).objects.filter(pk=ana.usuario_id).update(last_login=timezone.now())
            alertas.evaluar(todos, forzar=True)
        return list(ana.alertas.filter(tipo="inactividad").exclude(estado="resuelta").values_list("referencia", "motivo"))

    assert abiertas(6) == []
    assert abiertas(8) == [("practica", "Ingresa, pero aún no ha practicado.")]
    practicar(ana, "C1.1", 8)
    assert abiertas(1) == [], "se cierra al practicar"
    [(referencia, motivo)] = abiertas(20)
    assert referencia == "practica" and motivo.startswith("Ingresa, pero no practica desde el ")


def test_tutor_por_reglas(ana, api):
    c = api(ana.usuario)
    for texto in [*tutor.SUGERENCIAS, "hola", "no entiendo nada"]:
        r = c.post("/api/mi/tutor/preguntar", {"desempeno": "C2.4", "texto": texto}, format="json")
        assert r.status_code == 200 and r.json()["texto"] and r.json()["modo"] == "reglas", texto
    p = servicios.crear_practica(ana, Desempeno.objects.get(codigo="C2.4"), "independiente")
    e = p.ejercicios.select_related("version").first()
    r = c.post("/api/mi/tutor/preguntar", {"desempeno": "C2.4", "texto": "dame una pista", "ejercicio": e.pk}, format="json").json()
    assert e.version.pistas[0] in r["texto"]
    e.refresh_from_db()
    assert e.pistas_usadas == 1, "la pista del tutor se registra igual que en el ejercicio"


def test_tutor_con_ia_no_envia_datos_personales_y_se_recupera_de_fallas(ana, settings):
    settings.TUTOR_PROVEEDOR, settings.TUTOR_API_KEY = "anthropic", "clave-falsa"
    enviado = {}

    def proveedor(sistema, mensajes, esquema=None):
        enviado.update(sistema=sistema, mensajes=mensajes)
        return "Pensemos juntos."

    d, u = Desempeno.objects.get(codigo="C1.1"), ana.usuario
    with mock.patch.dict(tutor.proveedores.PROVEEDORES, anthropic=proveedor):
        r = tutor.responder(ana, d, f"Soy {u.first_name}, mi correo es ana@correo.pe y mi DNI 71234567. ¿Qué es 3/4?")
    assert r["modo"] == "ia"
    cuerpo = str(enviado).lower()
    assert not [x for x in (u.first_name.lower(), u.username, "ana@correo.pe", "71234567") if x in cuerpo] and "3/4" in cuerpo

    def caido(sistema, mensajes, esquema=None):
        raise tutor.proveedores.ProveedorNoDisponible("sin red")

    with mock.patch.dict(tutor.proveedores.PROVEEDORES, anthropic=caido):
        r = tutor.responder(ana, d, "Explícame el tema")
    assert r["modo"] == "reglas" and r["aviso"] and r["texto"]


def test_proveedor_de_respaldo(settings):
    p = tutor.proveedores
    settings.TUTOR_PROVEEDOR, settings.TUTOR_API_KEY, settings.TUTOR_URL, settings.TUTOR_MODELO = "openai", "clave-1", "https://uno.test/v1", "m1"
    settings.TUTOR_RESPALDO_URL, settings.TUTOR_RESPALDO_MODELO, settings.TUTOR_RESPALDO_MODELO_FOTO = "https://dos.test/v1", "texto", "foto"
    pedidos = []

    def abrir(solicitud, timeout):
        pedidos.append((solicitud.host, json.loads(solicitud.data)["model"], solicitud.get_header("Authorization")))
        if solicitud.host == "uno.test":
            raise urllib.error.HTTPError(solicitud.full_url, 429, "sin cupo", {}, None)
        return io.BytesIO(json.dumps({"choices": [{"message": {"content": "<think>mmm</think>Hola"}}]}).encode())

    mensajes = [{"role": "user", "content": "Hola"}]
    foto = [{"role": "user", "content": [{"type": "image", "source": {"media_type": "image/jpeg", "data": "x"}}, {"type": "text", "text": "a"}]}]
    with mock.patch("urllib.request.urlopen", abrir):
        with pytest.raises(p.ProveedorNoDisponible, match="429"):
            p.consultar("s", mensajes)
        assert len(pedidos) == 1, "sin clave de respaldo no se intenta"
        settings.TUTOR_RESPALDO_API_KEY = "clave-2"
        assert p.consultar("s", mensajes) == p.consultar("s", foto, espera=30) == "Hola"
        assert pedidos[2] == ("dos.test", "texto", "Bearer clave-2") and pedidos[4][:2] == ("dos.test", "foto")
        with pytest.raises(p.ProveedorNoDisponible):
            p.consultar("s", mensajes, espera=3)
        assert len(pedidos) == 6, "sin tiempo no se intenta"


def test_limite_diario_de_la_ia(ana, api, settings):
    settings.TUTOR_PROVEEDOR, settings.TUTOR_API_KEY = "anthropic", "clave-falsa"
    Parametro.objects.create(clave="tutor_mensajes_diarios", valor=2)
    Parametro.objects.create(clave="tutor_fotos_diarias", valor=1)
    d, c, archivo = Desempeno.objects.get(codigo="C1.2"), api(ana.usuario), io.BytesIO()
    e = servicios.crear_practica(ana, d, "independiente").ejercicios.first()
    Image.new("RGB", (40, 40), "white").save(archivo, "JPEG")
    proveedor = mock.Mock(return_value="Pensemos juntos.")

    def preguntar(codigo="C1.2"):
        return c.post("/api/mi/tutor/preguntar", {"desempeno": codigo, "texto": "Explícame el tema"}, format="json").json()

    def foto():
        return c.post(f"/api/mi/ejercicios/{e.pk}/foto", {"foto": SimpleUploadedFile("f.jpg", archivo.getvalue())})

    with mock.patch.dict(tutor.proveedores.PROVEEDORES, anthropic=proveedor):
        assert foto().status_code == 200
        assert (foto().status_code, foto().json()["codigo"]) == (409, "limite_diario")
        assert [preguntar(t)["modo"] for t in ("C1.2", "C1.1")] == ["ia", "ia"], "las fotos no gastan mensajes"
        r = preguntar()
        assert r["modo"] == "reglas" and "2 respuestas" in r["aviso"] and r["texto"] and proveedor.call_count == 3
        ana.mensajes_tutor.update(fecha=timezone.now() - timedelta(days=1))
        assert preguntar()["modo"] == "ia" and foto().status_code == 200, "cada día empieza de nuevo"
    assert c.get("/api/auth/yo").json()["usuario"]["tutor_ia"] is True
    Parametro.objects.filter(clave="tutor_fotos_diarias").update(valor=0)
    assert c.get("/api/auth/yo").json()["usuario"]["tutor_ia"] is False


def test_foto_del_procedimiento(ana, colegio, api, settings):
    def subir(quien, e, contenido=None):
        if contenido is None:
            exif, salida = Image.Exif(), io.BytesIO()
            exif[0x010F] = "MarcaSecreta"
            Image.new("RGB", (3000, 1500), "white").save(salida, "JPEG", exif=exif)
            contenido = salida.getvalue()
        return api(quien.usuario).post(f"/api/mi/ejercicios/{e.pk}/foto", {"foto": SimpleUploadedFile("f.jpg", contenido)})

    d = Desempeno.objects.get(codigo="C1.2")
    e = servicios.crear_practica(ana, d, "independiente").ejercicios.select_related("version").first()
    corta = servicios.crear_practica(ana, d, "corta").ejercicios.first()
    assert subir(ana, e).json()["codigo"] == "ia_no_configurada"

    settings.TUTOR_PROVEEDOR, settings.TUTOR_API_KEY = "anthropic", "clave-falsa"
    enviado = {}

    def proveedor(sistema, mensajes, esquema=None):
        enviado.update(sistema=sistema, mensajes=mensajes)
        return "**Dónde está el error**: revisa la línea 2."

    with mock.patch.dict(tutor.proveedores.PROVEEDORES, anthropic=proveedor):
        assert "línea 2" in subir(ana, e).json()["texto"]
        assert e.version.explicacion not in enviado["sistema"] and '"solucion"' not in enviado["sistema"], "aún no está cerrado"
        foto = base64.b64decode(enviado["mensajes"][0]["content"][0]["source"]["data"])
        assert b"MarcaSecreta" not in foto and max(Image.open(io.BytesIO(foto)).size) == tutor.LADO_FOTO
        assert ana.mensajes_tutor.get().pregunta == tutor.PREGUNTA_FOTO and e.revisiones.count() == 1

        assert subir(ana, corta).status_code == 409, "sin ayudas antes de responder la evaluación corta"
        assert subir(ana, e, b"no es una imagen").status_code == 400
        rendir(colegio.luis, colegio.aplicacion("pretest"))
        assert subir(colegio.luis, e).status_code == 400, "ejercicio de otra persona"

        dato = correcta(e.version)
        servicios.responder(ana, e.pk, dato.get("alternativa"), dato.get("valor", ""))
        assert subir(ana, e).status_code == 200 and '"solucion"' in enviado["sistema"]

    caido = mock.Mock(side_effect=tutor.proveedores.ProveedorNoDisponible("sin red"))
    with mock.patch.dict(tutor.proveedores.PROVEEDORES, anthropic=caido):
        assert subir(ana, e).json()["codigo"] == "ia_no_disponible"

    imagen = tutor.proveedores._para_openai(enviado["mensajes"][0]["content"])[0]
    assert imagen["image_url"]["url"].startswith("data:image/jpeg;base64,")


def test_dominio_exige_evidencia_para_completar_la_ruta(ana):
    paso = lambda: ana.ruta.get(desempeno__codigo="C1.1").estado  # noqa: E731
    practicar(ana, "C1.1", 3, "guiada")
    assert paso() != "completado", "la práctica guiada no demuestra dominio"
    practicar(ana, "C1.1", 10)
    practicar(ana, "C1.1", 10)
    assert paso() == "completado"
    assert Practica.objects.filter(estudiante=ana, fin=None).count() == 0
    assert ErrorAprendizaje.objects.filter(estudiante=ana).count() == 0


def test_practica_guiada_por_pasos(ana, api):
    """Cada valor intermedio se comprueba en el servidor y el navegador solo ve hasta el paso que toca."""
    c = api(ana.usuario)
    p = c.post("/api/mi/practicas", {"desempeno": "C1.2", "tipo": "guiada"}, format="json").json()
    assert all("pasos" in x for x in p["ejercicios"]), "la guiada prefiere ejercicios que se resuelven por pasos"
    e = servicios.EjercicioPractica.objects.get(pk=p["ejercicios"][0]["id"])
    pasos = dividir(e.version.procedimiento)
    esperados = [pasos[i]["esperado"] for i in pide(pasos)]
    visibles = p["ejercicios"][0]["pasos"]
    assert "esperado" not in json.dumps(p) and "antes" in visibles[-1] and len(visibles) == pide(pasos)[0] + 1
    ruta = f"/api/mi/ejercicios/{e.pk}/paso"
    assert c.post(ruta, {"valor": "abc"}, format="json").status_code == 400
    r = c.post(ruta, {"valor": "999999"}, format="json").json()
    assert r["correcta"] is False and r["ejercicio"]["pasos"][-1]["intentos"] == 1
    r = c.post(ruta, {"valor": "999999"}, format="json").json()
    revelado = r["ejercicio"]["pasos"][pide(pasos)[0]]
    assert (revelado["acerto"], revelado["texto"]) == (False, pasos[pide(pasos)[0]]["texto"]), "tras dos intentos se muestra el valor"
    for valor in esperados[1:]:
        r = c.post(ruta, {"valor": valor}, format="json").json()
        assert r["correcta"] is True
    assert "Con eso ya puedes responder" in r["mensaje"]
    assert c.post(ruta, {"valor": "1"}, format="json").status_code == 409
    e.refresh_from_db()
    assert [(x["intentos"], x["acerto"], x["respuestas"]) for x in e.pasos] == [(2, False, ["999999"] * 2), *((1, True, [v]) for v in esperados[1:])]
    r = c.post(f"/api/mi/ejercicios/{e.pk}/responder", correcta(e.version), format="json").json()
    assert all("texto" in x for x in r["ejercicio"]["pasos"]) and len(r["ejercicio"]["pasos"]) == len(pasos)
    otra = servicios.crear_practica(ana, Desempeno.objects.get(codigo="C1.2"), "independiente").ejercicios.first()
    assert "pasos" not in servicios.ejercicio_para_estudiante(otra)
    assert c.post(f"/api/mi/ejercicios/{otra.pk}/paso", {"valor": "1"}, format="json").status_code == 409


def test_insignias_con_avance_y_sin_terminos_del_personal(ana, api):
    c = api(ana.usuario)
    gamificacion.Insignia.objects.filter(codigo="maestro-algebra").update(descripcion="Logra los cinco desempeños de Regularidad y cambio.")
    c.post("/api/mi/laboratorio", {"simulador": "balanza", "reto": "reto-1", "desempeno": "C2.4"}, format="json")
    datos = c.get("/api/mi/logros").json()
    filas = {i["codigo"]: i for i in datos["insignias"]}
    assert len(datos["dias_semana"]) == 7 and "desempeño" not in json.dumps(datos, ensure_ascii=False)
    assert filas["explorador-matematico"]["avance"] == {"lleva": 1, "meta": 5, "unidad": "simuladores"}
    assert filas["constancia-semanal"]["avance"] == {"lleva": 1, "meta": 7, "unidad": "días"}
    assert filas["medalla-bronce"]["avance"] == {"lleva": datos["xp"], "meta": 1000, "unidad": "puntos"}
    assert filas["primer-paso"]["avance"] is None and filas["mejora-notable"]["avance"] is None
    faltan = 1000 - datos["xp"]
    gamificacion.otorgar(ana, faltan - 1, "Prueba", "prueba:1")
    assert "medalla-bronce" not in {i["codigo"] for i in gamificacion.actualizar(ana)}
    gamificacion.otorgar(ana, 1, "Prueba", "prueba:2")
    assert "medalla-bronce" in {i["codigo"] for i in gamificacion.actualizar(ana)}
    bronce = next(i for i in c.get("/api/mi/logros").json()["insignias"] if i["codigo"] == "medalla-bronce")
    assert bronce["fecha"] and bronce["avance"] is None


def test_minutos_y_lugar_de_la_leccion(ana, api, django_assert_max_num_queries):
    c = api(ana.usuario)
    le = Leccion.objects.get(unidad__desempeno__codigo="C1.3", es_alternativa=False)
    antes = c.get(f"/api/mi/lecciones/{le.pk}").json()
    assert antes["lugar"] == {"orden": 3, "total": 5} and antes["minutos"] >= 41  # 18 ejercicios y el laboratorio, sin contar la lectura
    despues = c.post(f"/api/mi/lecciones/{le.pk}/paso", {"paso": "ejemplos"}, format="json").json()
    assert 0 < despues["minutos"] <= antes["minutos"]
    assert servicios.minutos_leccion(le, servicios.PASOS_LECCION, servicios.todos()) == 0
    with django_assert_max_num_queries(16):
        lista = c.get("/api/mi/lecciones").json()
    assert next(x for x in lista if x["id"] == le.pk)["minutos"] == despues["minutos"]
    siguiente = c.get("/api/mi/inicio").json()["siguiente"]
    assert (siguiente["id"], siguiente["lugar"], siguiente["minutos"]) == (le.pk, {"orden": 3, "total": 5}, despues["minutos"])
    p = servicios.crear_practica(ana, le.unidad.desempeno, "corta")
    servicios.responder(ana, p.ejercicios.first().pk, **{"valor": "1", **correcta(p.ejercicios.first().version)})
    servicios.crear_practica(ana, le.unidad.desempeno, "guiada")
    reciente, fila = c.get("/api/mi/practicas").json()
    assert reciente["tipo_texto"] == "Práctica guiada", "la más reciente va primero"
    assert (fila["hechos"], fila["total"], fila["minutos"]) == (1, 5, 8)


def test_foto_con_apartados_y_zonas(ana, api, settings):
    """Las zonas llegan en milésimas de la foto ya girada; lo que no encaja se descarta y sin JSON queda el texto simple."""
    settings.TUTOR_PROVEEDOR, settings.TUTOR_API_KEY, settings.TUTOR_MODELO = "anthropic", "clave-falsa", ""
    Parametro.objects.create(clave="tutor_fotos_diarias", valor=99)
    e = servicios.crear_practica(ana, Desempeno.objects.get(codigo="C1.2"), "independiente").ejercicios.first()
    exif, archivo = Image.Exif(), io.BytesIO()
    exif[0x0112] = 6  # tomada con el teléfono vertical: 400 × 200 se ve como 200 × 400
    Image.new("RGB", (400, 200), "white").save(archivo, "JPEG", exif=exif)

    def subir(respuesta):
        proveedor = mock.Mock(return_value=respuesta if isinstance(respuesta, str) else json.dumps(respuesta))
        with mock.patch.dict(tutor.proveedores.PROVEEDORES, anthropic=proveedor):
            r = api(ana.usuario).post(f"/api/mi/ejercicios/{e.pk}/foto", {"foto": SimpleUploadedFile("f.jpg", archivo.getvalue())})
        return r, proveedor

    def zona(tipo, *esquinas):
        return {"tipo": tipo, **dict(zip(("x1", "y1", "x2", "y2"), esquinas, strict=True))}

    buena = {"aviso": "", "bien": "Planteaste bien.", "error": "Escribiste $9 \\times 5 = 40$.", "mejora": "Vuelve a multiplicar.", "zonas": [
        zona("error", 20, 200, 120, 240), zona("bien", 20, 100, 120, 140), zona("bien", 20, 100, 120, 140), zona("bien", 0, 0, 201, 40),
        zona("bien", -1, 0, 20, 40), zona("error", 50, 50, 50, 90), zona("otro", 1, 1, 9, 9), zona("bien", "1", 2, 30, 40), "x",
    ]}
    r, proveedor = subir(buena)
    datos = r.json()
    assert datos["zonas"] == [{"tipo": "bien", "x": 100, "y": 250, "ancho": 500, "alto": 100}, {"tipo": "error", "x": 100, "y": 500, "ancho": 500, "alto": 100}]
    assert datos["apartados"] == {c: buena[c] for c in ("bien", "error", "mejora")} and datos["proporcion"] == 0.5
    assert "200 × 400" in proveedor.call_args.args[0] and proveedor.call_args.args[2] == tutor.ESQUEMA_FOTO
    guardado = ana.mensajes_tutor.first().respuesta
    assert guardado == datos["texto"] and "**Dónde está el error**" in guardado and "zonas" not in guardado and "{" not in guardado

    muchas = {**buena, "error": "", "zonas": [zona("error", 1, 1, 9, 9), *(zona("bien", 0, i, 90, 100 + i) for i in range(20))]}
    zonas = subir(muchas)[0].json()["zonas"]
    assert len(zonas) == tutor.MAXIMO_ZONAS and {z["tipo"] for z in zonas} == {"bien"}, "sin apartado de error no hay zona de error"
    assert subir(f"Aquí va:\n```json\n{json.dumps(buena)}\n```")[0].json()["apartados"], "un servidor compatible puede rodear el JSON"
    una_barra = json.dumps(buena).replace(r"\\times", r"\times")
    assert subir(una_barra)[0].json()["apartados"]["error"] == buena["error"], "con una sola barra no debe quedar una tabulación"
    for modelo, admite in [("claude-opus-4-6", False), ("claude-sonnet-4-20250514", False), ("claude-3-7-sonnet-latest", False), ("claude-opus-4-7", True), ("claude-opus-5-5", True)]:
        settings.TUTOR_MODELO = modelo
        assert bool(subir(buena)[0].json()["zonas"]) == admite, "los modelos anteriores reducen la foto y sus coordenadas no coinciden"

    for texto in ("Revisa $\\frac{9}{20}$ en la línea 2.", {**buena, "aviso": "No se lee bien: toma otra foto."}):
        datos = subir(texto)[0].json()
        assert datos["texto"] == (texto if isinstance(texto, str) else texto["aviso"]) and (datos["apartados"], datos["zonas"]) == (None, [])
    previos = ana.mensajes_tutor.count()
    for rota in ("{}", json.dumps(buena)[:90], {**buena, "bien": "", "error": None, "mejora": 3}):
        assert subir(rota)[0].json()["codigo"] == "ia_no_disponible"
    assert ana.mensajes_tutor.count() == previos

    respuesta = mock.Mock(stop_reason="end_turn", content=[mock.Mock(type="text", text="{}")])
    with mock.patch("anthropic.resources.messages.Messages.create", return_value=respuesta) as crear:
        tutor.proveedores.anthropic("s", [], tutor.ESQUEMA_FOTO)
        assert crear.call_args.kwargs["output_config"]["format"] == {"type": "json_schema", "schema": tutor.ESQUEMA_FOTO}
        tutor.proveedores.anthropic("s", [])
        assert "format" not in crear.call_args.kwargs["output_config"]


def test_evaluaciones_dicen_cuando_las_rindio(colegio, api):
    c, pretest = api(colegio.ana.usuario), colegio.aplicacion("pretest")
    fila = lambda: next(e for e in c.get("/api/mi/evaluaciones").json() if e["id"] == pretest.pk)  # noqa: E731
    assert fila()["rendida"] is None
    rendir(colegio.ana, pretest)
    assert parse_datetime(fila()["rendida"]) == colegio.ana.intentos.get().fin


def test_avatar_completa_partes_y_rechaza_piezas_desconocidas(ana, api):
    c = api(ana.usuario)
    r = c.patch("/api/mi/perfil", {"avatar": {"figura": "trapecio", "rostro": "risa"}}, format="json")
    assert r.status_code == 200 and r.json()["avatar"]["fondo"] == "liso" and r.json()["avatar"]["rostro"] == "risa"
    for avatar in ({}, {"rostro": "asombro"}, {"figura": ["circulo"]}, {"sombra": "x"}):
        assert c.patch("/api/mi/perfil", {"avatar": avatar}, format="json").status_code == 400


def test_cada_pieza_del_avatar_tiene_dibujo():
    """Las piezas y sus niveles viven en el servidor; sus dibujos, en la interfaz."""
    import re
    from pathlib import Path

    fuente = (Path(__file__).resolve().parents[2] / "frontend/src/comun/avatarPiezas.tsx").read_text(encoding="utf-8")
    nombres = {"figura": "FIGURAS", "color": "COLORES_AVATAR", "rostro": "ROSTROS", "accesorio": "ACCESORIOS", "companero": "COMPANEROS", "fondo": "FONDOS"}
    for parte, constante in nombres.items():
        bloque = re.search(rf"export const {constante}\b.*?\n\}}\n", fuente, re.S).group()
        dibujos = {a or b for a, b in re.findall(r"^  (\w+): |, (\w+): '#", bloque, re.M)}
        assert dibujos == set(gamificacion.AVATAR[parte]), parte
