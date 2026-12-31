"""Acceso, roles, aislamiento entre estudiantes, secciones e instituciones."""
import json
import re
from datetime import UTC, datetime
from io import BytesIO
from unittest import mock

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import get_resolver
from django.utils import timezone
from openpyxl import Workbook, load_workbook
from PIL import Image
from rest_framework.test import APIClient

from aprendizaje import proveedores
from aprendizaje.models import Alerta
from contenidos.generar import REDACTAR
from contenidos.models import Pregunta, TipoError
from cuentas.models import SolicitudAcceso, Usuario
from nucleo.models import Auditoria

from .conftest import CLAVE, practicar, rendir

DEL_PERSONAL = [
    "/api/panel", "/api/investigacion", "/api/investigacion/diccionario", "/api/investigacion/exportar/csv", "/api/reportes/grupal/pdf",
    "/api/alertas", "/api/asignaciones", "/api/preguntas", "/api/lecciones", "/api/evaluaciones", "/api/aplicaciones", "/api/secciones",
    "/api/solicitudes-acceso", "/api/esquema", "/api/alertas/por-estudiante", "/api/usuarios/plantilla",
]
DE_ADMIN = ["/api/usuarios", "/api/parametros", "/api/auditoria", "/api/usuarios/exportar"]
DEL_ESTUDIANTE = ["/api/mi/inicio", "/api/mi/progreso", "/api/mi/logros", "/api/mi/perfil", "/api/mi/evaluaciones", "/api/mi/comparacion"]


def ingresar(cliente, usuario, clave):
    return cliente.post("/api/auth/ingresar", {"usuario": usuario, "clave": clave}, format="json")


def test_cada_rol_accede_solo_a_lo_suyo(colegio, api):
    clientes = {"anonimo": api(), "estudiante": api(colegio.ana.usuario), "docente": api(colegio.docente), "admin": api(colegio.admin)}
    permitido = {"docente": DEL_PERSONAL, "admin": DEL_PERSONAL + DE_ADMIN, "estudiante": DEL_ESTUDIANTE, "anonimo": []}
    for rol, cliente in clientes.items():
        for ruta in DEL_PERSONAL + DE_ADMIN + DEL_ESTUDIANTE:
            codigo = cliente.get(ruta).status_code
            esperado = {200} if ruta in permitido[rol] else {401, 403}
            assert codigo in esperado, f"{rol} {ruta}: {codigo}"


def test_todas_las_rutas_exigen_sesion(db):
    """Recorre las URL registradas: ninguna responde datos sin sesión salvo las de acceso y salud."""
    publicas = {"api/salud", "api/auth/yo", "api/auth/ingresar", "api/auth/recuperar"}

    def recorrer(patrones, prefijo=""):
        for p in patrones:
            if hasattr(p, "url_patterns"):
                yield from recorrer(p.url_patterns, prefijo + str(p.pattern))
            else:
                yield prefijo + str(p.pattern)

    c = APIClient()
    rutas = set(recorrer(get_resolver().url_patterns))
    assert len(rutas) > 60
    for ruta in rutas:
        url = "/" + ruta.replace("^", "").replace("$", "").replace(r"\Z", "")
        for variable in ("<int:pk>", "<int:nivel>", "<int:estudiante>", "(?P<pk>[^/.]+)"):
            url = url.replace(variable, "1")
        url = url.replace("<str:formato>", "pdf")
        if url.strip("/") not in publicas:
            assert {c.get(url).status_code, c.post(url).status_code} <= {401, 403, 405}, url


def test_un_estudiante_no_ve_datos_de_otro(colegio, api):
    intento = rendir(colegio.luis, colegio.aplicacion("pretest"))
    rendir(colegio.ana, colegio.aplicacion("pretest"))
    practicar(colegio.luis, "C1.1", 9)
    practica = colegio.luis.practicas.get()
    ejercicio = practica.ejercicios.first()
    c = api(colegio.ana.usuario)
    for ruta in (
        f"/api/mi/intentos/{intento.pk}", f"/api/mi/practicas/{practica.pk}", f"/api/estudiantes/{colegio.luis.pk}/ficha",
        f"/api/reportes/individual/{colegio.luis.pk}", f"/api/reportes/familia/{colegio.luis.pk}", f"/api/intentos/{intento.pk}/detalle",
    ):
        assert c.get(ruta).status_code in (403, 404), ruta
    assert c.post(f"/api/mi/ejercicios/{ejercicio.pk}/responder", {"valor": "1"}, format="json").status_code == 400
    for ruta in DEL_ESTUDIANTE + ["/api/mi/errores", "/api/mi/ruta"]:
        assert "luis" not in c.get(ruta).content.decode().lower()


def test_docente_solo_ve_sus_secciones(colegio, otro, api):
    from .conftest import crear_estudiante

    ajena = colegio.crear_seccion("B")
    pedro = crear_estudiante("andes.pedro", ajena)
    c = api(colegio.docente)
    assert {e["id"] for e in c.get("/api/panel").json()["estudiantes"]} == {colegio.ana.pk, colegio.luis.pk}
    for e in (pedro, otro.ana):
        assert c.get(f"/api/estudiantes/{e.pk}/ficha").status_code == 404
        assert c.post("/api/observaciones", {"estudiante": e.pk, "texto": "Hola"}, format="json").status_code == 400
        assert c.post(f"/api/usuarios/{e.usuario_id}/restablecer-clave").status_code == 404
        assert c.get("/api/panel", {"estudiante": e.pk}).json()["estudiantes"] == []
    datos = {"desempeno": "C1.1", "tipo": "practica", "vence": "2090-01-01T00:00:00Z"}
    assert c.post("/api/asignaciones", {**datos, "seccion": ajena.pk}, format="json").status_code == 400
    assert c.post("/api/asignaciones", {**datos, "estudiantes": [colegio.ana.pk, pedro.pk]}, format="json").status_code == 400
    assert c.post("/api/asignaciones", {**datos, "seccion": colegio.seccion.pk}, format="json").json()["destinatarios"].__len__() == 2


def test_administrador_de_institucion_no_sale_de_la_suya(colegio, otro, api):
    c = api(colegio.admin)
    usuarios = {u["username"] for u in c.get("/api/usuarios").json()["results"]}
    assert usuarios and all(u.startswith("andes.") for u in usuarios)
    assert c.patch(f"/api/usuarios/{otro.docente.pk}", {"first_name": "X"}, format="json").status_code == 404
    assert c.post("/api/grados", {"institucion": otro.institucion.pk, "nombre": "Tercero", "orden": 3}, format="json").status_code == 400
    assert c.patch("/api/parametros", {"umbral_logrado": 75}, format="json").status_code == 403
    nuevo = {"username": "nuevo", "first_name": "N", "last_name": "U", "rol": "administrador"}
    assert c.post("/api/usuarios", {**nuevo, "institucion": None}, format="json").status_code == 400, "no puede crear un administrador general"
    assert c.get("/api/investigacion").json()["total"] == 2


def test_ingreso_con_clave_temporal_y_cambio_obligatorio(colegio, api):
    r = api(colegio.admin).post("/api/usuarios", {
        "username": "nuevo01", "first_name": "Nuevo", "last_name": "Alumno", "rol": "estudiante",
        "institucion": colegio.institucion.pk, "seccion": colegio.seccion.pk,
    }, format="json")
    assert r.status_code == 201, r.content
    clave, c = r.json()["clave_temporal"], APIClient()
    assert ingresar(c, "nuevo01", "incorrecta").json()["codigo"] == "credenciales"
    r = ingresar(c, "nuevo01", clave)
    assert r.status_code == 200 and r.json()["usuario"]["debe_cambiar_clave"] and "clave" not in r.json()["usuario"]
    assert c.get("/api/mi/inicio").json()["codigo"] == "clave_temporal"
    assert c.post("/api/auth/cambiar-clave", {"actual": clave, "nueva": "12345"}, format="json").status_code == 400
    assert c.post("/api/auth/cambiar-clave", {"actual": clave, "nueva": "Montaña-azul-27"}, format="json").status_code == 200
    assert c.get("/api/mi/inicio").status_code == 200
    u = Usuario.objects.get(username="nuevo01")
    assert u.password.startswith("pbkdf2_sha256$") and "Montaña" not in u.password
    assert c.post("/api/auth/salir").status_code == 200
    assert c.get("/api/mi/inicio").status_code in (401, 403)


def test_bloqueo_por_intentos_fallidos(colegio):
    c = APIClient()
    for _ in range(5):
        assert ingresar(c, "andes.ana", "mala").status_code in (401, 403)
    assert ingresar(c, "andes.ana", CLAVE).status_code == 429
    assert ingresar(c, "andes.luis", CLAVE).status_code == 200, "no bloquea a los demás"


def test_csrf_obligatorio(colegio):
    c = APIClient(enforce_csrf_checks=True)
    assert ingresar(c, "andes.ana", CLAVE).status_code == 403
    c.get("/api/auth/yo")
    r = c.post("/api/auth/ingresar", {"usuario": "andes.ana", "clave": CLAVE}, format="json", HTTP_X_CSRFTOKEN=c.cookies["csrftoken"].value)
    assert r.status_code == 200
    assert c.post("/api/mi/latido", {"segundos": 5}, format="json").status_code == 403


def test_recuperacion_no_revela_usuarios(colegio, api):
    c = APIClient()
    a, b = (c.post("/api/auth/recuperar", {"usuario": u}, format="json") for u in ("andes.ana", "no-existe"))
    assert a.status_code == b.status_code == 200 and a.json() == b.json()
    assert SolicitudAcceso.objects.count() == 1
    pedidos = api(colegio.docente).get("/api/solicitudes-acceso").json()
    clave = api(colegio.docente).post(f"/api/usuarios/{pedidos[0]['usuario']}/restablecer-clave").json()["clave_temporal"]
    assert ingresar(APIClient(), "andes.ana", clave).status_code == 200
    assert api(colegio.docente).get("/api/solicitudes-acceso").json() == []
    assert clave not in str(list(Auditoria.objects.values_list("detalle", "objeto")))


def excel(filas):
    libro, salida = Workbook(), BytesIO()
    for f in filas:
        libro.active.append(f)
    libro.save(salida)
    return SimpleUploadedFile("alumnos.xlsx", salida.getvalue())


def test_importacion_desde_excel(colegio, api):
    c = api(colegio.admin)
    archivo = excel([
        ["codigo", "nombres", "apellidos", "grupo"], ["EST-01", "María", "Soto", "experimental"], ["EST-02", "José", "Ruiz", ""],
        ["EST-01", "Otra", "Persona", ""], ["¿?", "Mal", "Código", ""], ["EST-03", "Rita", "", "control"], ["EST-04", "Leo", "Paz", "otro"],
        ["andes.ana", "Ana", "Repetida", ""],
    ])
    r = c.post("/api/usuarios/importar", {"archivo": archivo, "seccion": colegio.seccion.pk}).json()
    assert [x["codigo"] for x in r["creados"]] == ["EST-01", "EST-02"] and [e["fila"] for e in r["errores"]] == [4, 5, 6, 7, 8]
    assert ingresar(APIClient(), "EST-01", r["creados"][0]["clave_temporal"]).status_code == 200
    assert Usuario.objects.get(username="EST-01").estudiante.grupo == "experimental"
    malo = SimpleUploadedFile("alumnos.xlsx", b"no es un excel")
    assert c.post("/api/usuarios/importar", {"archivo": malo, "seccion": colegio.seccion.pk}).status_code == 400
    plantilla = load_workbook(BytesIO(c.get("/api/usuarios/plantilla").content))
    assert [x.value for x in plantilla.worksheets[0][1]] == ["nombres", "apellidos", "grupo"]


def test_codigo_automatico_del_estudiante(colegio, api):
    c, anio = api(colegio.admin), timezone.localdate().year
    datos = {"first_name": "Nuevo", "last_name": "Alumno", "rol": "estudiante", "institucion": colegio.institucion.pk}
    crear = lambda **d: c.post("/api/usuarios", {**datos, **d}, format="json")  # noqa: E731
    Usuario.objects.create(username=f"{anio - 1}0009", rol="docente", institucion=colegio.institucion)
    primero = crear().json()
    assert primero["username"] == f"{anio}0001", "cada año empieza de nuevo"
    assert ingresar(APIClient(), primero["username"], primero["clave_temporal"]).status_code == 200
    assert crear(username="").json()["username"] == f"{anio}0002"
    assert crear(rol="docente").status_code == 400, "el usuario del docente se escribe"
    assert c.patch(f"/api/usuarios/{primero['id']}", {"username": ""}, format="json").status_code == 400

    lista = lambda: excel([["nombres", "apellidos", "grupo"], ["Luz", "Vega", ""], ["Iván", "Rojas", "control"], ["LUZ ", "Vega", ""]])  # noqa: E731
    subir = lambda: c.post("/api/usuarios/importar", {"archivo": lista(), "seccion": colegio.seccion.pk}).json()  # noqa: E731
    r = subir()
    assert [x["codigo"] for x in r["creados"]] == [f"{anio}0003", f"{anio}0004"] and [e["fila"] for e in r["errores"]] == [4]
    r = subir()
    assert not r["creados"] and len(r["errores"]) == 3, "subir dos veces el archivo no duplica cuentas"


def test_docente_registra_estudiantes_solo_en_sus_secciones(colegio, otro, api):
    c = api(colegio.docente)
    datos = {"first_name": "Sol", "last_name": "Ríos", "seccion": colegio.seccion.pk}
    crear = lambda **d: c.post("/api/usuarios", {**datos, **d}, format="json")  # noqa: E731
    r = crear(username="elegido", institucion=otro.institucion.pk, is_active=False, grupo="control")
    assert r.status_code == 201, r.content
    sol = Usuario.objects.get(pk=r.json()["id"])
    assert sol.username.isdecimal() and sol.is_active and sol.institucion == colegio.institucion and sol.estudiante.grupo == "sin_asignar"
    assert ingresar(APIClient(), sol.username, r.json()["clave_temporal"]).status_code == 200
    assert sol.estudiante.pk in {e["id"] for e in c.get("/api/panel").json()["estudiantes"]}
    assert crear(seccion=otro.seccion.pk).status_code == 404 and crear(seccion=None).status_code == 400 and crear(seccion="x").status_code == 400
    assert crear(rol="docente").status_code == 403 and crear(rol="administrador").status_code == 403
    assert api(colegio.ana.usuario).post("/api/usuarios", datos, format="json").status_code == 403
    assert c.get("/api/usuarios").status_code == 403 and c.patch(f"/api/usuarios/{sol.pk}", {"first_name": "X"}, format="json").status_code == 403
    subir = lambda s: c.post("/api/usuarios/importar", {"archivo": excel([["nombres", "apellidos"], ["Paz", "León"]]), "seccion": s})  # noqa: E731
    assert len(subir(colegio.seccion.pk).json()["creados"]) == 1 and subir(otro.seccion.pk).status_code == 404


def test_whatsapp_del_apoderado_se_registra_una_vez_y_lo_cambia_el_docente(colegio, otro, api):
    ana, docente = api(colegio.ana.usuario), api(colegio.docente)
    mio = lambda n: ana.patch("/api/mi/perfil", {"whatsapp_apoderado": n}, format="json")  # noqa: E731
    for malo in ["", "12345678", "887654321", "9876543210", "98765432a", "９87654321", None]:
        assert mio(malo).status_code == 400, malo
    assert mio("+51 987 654-321").json()["whatsapp_apoderado"] == "987654321"
    assert mio("912345678").status_code == 409

    url = f"/api/estudiantes/{colegio.ana.pk}/apoderado"
    cambiar = lambda c, n: c.post(url, {"whatsapp_apoderado": n}, format="json")  # noqa: E731
    assert cambiar(ana, "912345678").status_code == 403 and cambiar(api(otro.docente), "912345678").status_code == 404
    assert cambiar(docente, "123").status_code == 400 and docente.post(url, {}, format="json").status_code == 400
    assert cambiar(docente, "912345678").json()["whatsapp_apoderado"] == "912345678"
    Alerta.objects.create(estudiante=colegio.ana, tipo="inactividad", referencia="ingreso", motivo="m", recomendacion="r", prioridad=1)
    assert "912345678" in {a["whatsapp_apoderado"] for a in docente.get("/api/alertas?tipo=inactividad").json()["results"]}
    assert docente.get(f"/api/estudiantes/{colegio.ana.pk}/ficha").json()["estudiante"]["whatsapp_apoderado"] == "912345678"
    assert cambiar(docente, "").status_code == 200 and mio("987654321").status_code == 200, "borrarlo autoriza otro registro"
    assert "987654321" not in str(list(Auditoria.objects.values())), "la auditoría no guarda el número"


def test_anonimizar_retira_los_datos_personales(colegio, api):
    type(colegio.ana).objects.filter(pk=colegio.ana.pk).update(whatsapp_apoderado="987654321")
    rendir(colegio.ana, colegio.aplicacion("pretest"))
    api(colegio.docente).post("/api/observaciones", {"estudiante": colegio.ana.pk, "texto": "Observación privada"}, format="json")
    ingresar(APIClient(), "andes.ana", CLAVE)
    c = api(colegio.admin)
    assert c.post(f"/api/usuarios/{colegio.ana.usuario_id}/anonimizar").status_code == 200
    volcado = str(list(Usuario.objects.values())) + str(list(Auditoria.objects.values()))
    colegio.ana.refresh_from_db()
    assert colegio.ana.whatsapp_apoderado == ""
    assert "andes.ana" not in volcado and colegio.ana.observaciones.count() == 0
    assert colegio.ana.intentos.count() == 1, "los resultados se conservan para estadística"


@pytest.mark.parametrize("nombre, contenido, ok", [
    ("guia.pdf", b"%PDF-1.4 contenido", True), ("guia.pdf", b"<html><script>alert(1)</script>", False), ("virus.exe", b"MZ", False), ("pagina.html", b"<html>", False),
])
def test_archivos_se_validan_por_contenido(colegio, api, settings, tmp_path, nombre, contenido, ok):
    settings.MEDIA_ROOT = tmp_path
    r = api(colegio.docente).post("/api/recursos", {
        "desempeno": "C1.1", "tipo": "documento", "titulo": "Guía", "archivo": SimpleUploadedFile(nombre, contenido),
    })
    assert r.status_code == (201 if ok else 400), r.content
    if ok:
        assert nombre not in str(list(tmp_path.rglob("*"))), "el nombre original no se usa en disco"


def test_video_solo_de_dominios_autorizados(colegio, otro, api):
    c, base = api(colegio.docente), {"desempeno": "C1.1", "tipo": "video_enlace", "titulo": "Fracciones"}
    for url, codigo in [
        ("https://www.youtube.com/watch?v=abc", 201), ("https://youtube.com.malo.pe/x", 400), ("javascript:alert(1)", 400), ("http://otro-sitio.pe/v", 400),
    ]:
        assert c.post("/api/recursos", {**base, "url": url}, format="json").status_code == codigo, url
    assert len(api(colegio.ana.usuario).get("/api/recursos").json()) == 1
    assert api(otro.ana.usuario).get("/api/recursos").json() == []


def test_docente_crea_pregunta_propia_y_no_edita_la_comun(colegio, api):
    c, comun = api(colegio.docente), Pregunta.objects.filter(banco="practica").first()
    assert c.patch(f"/api/preguntas/{comun.pk}", {"dificultad": 3}, format="json").status_code == 403
    assert c.post(f"/api/preguntas/{comun.pk}/revisar", {"estado": "observado"}, format="json").status_code == 400
    assert c.post(f"/api/preguntas/{comun.pk}/revisar", {"estado": "aprobado"}, format="json").json()["estado_revision"] == "aprobado"
    contenido = {
        "enunciado": "¿Cuánto es $1/2$ de 10?", "respuesta": "", "procedimiento": ["Divide 10 entre 2."], "explicacion": "La mitad de 10 es 5.",
        "alternativas": [{"texto": "5", "es_correcta": True}, {"texto": "2", "es_correcta": False, "tipo_error": "conceptual"}],
    }
    datos = {"desempeno": "C1.1", "banco": "practica", "tipo": "opcion", "dificultad": 1, "contenido": contenido}
    r = c.post("/api/preguntas", datos, format="json")
    assert r.status_code == 201 and r.json()["propia"] and r.json()["contenido"]["numero"] == 1, r.content
    sin_correcta = {**contenido, "alternativas": [{**a, "es_correcta": False} for a in contenido["alternativas"]]}
    assert c.post("/api/preguntas", {**datos, "contenido": sin_correcta}, format="json").status_code == 400
    editada = c.patch(f"/api/preguntas/{r.json()['id']}", {"contenido": {**contenido, "enunciado": "¿Cuánto es la mitad de 10?"}}, format="json").json()
    assert editada["contenido"]["numero"] == 2 and len(c.get(f"/api/preguntas/{r.json()['id']}/versiones").json()) == 2


def test_auditoria_registra_sin_claves(colegio, api):
    ingresar(APIClient(), "andes.ana", "clave-equivocada")
    filas = api(colegio.admin).get("/api/auditoria").json()["results"]
    assert filas == [] or all("clave-equivocada" not in str(f) for f in filas)
    assert Auditoria.objects.filter(accion="acceso.fallido", objeto="andes.ana").exists()


def test_usuarios_por_situacion(colegio, api):
    c = api(colegio.admin)
    Usuario.objects.filter(pk=colegio.luis.usuario_id).update(is_active=False)
    colegio.luis.autorizacion_familiar = True
    colegio.luis.save()
    nombres = lambda **q: {u["username"] for u in c.get("/api/usuarios", q).json()["results"]}  # noqa: E731
    assert nombres(situacion="inactiva") == {"andes.luis"} and nombres(situacion="sin_autorizacion") == {"andes.ana"}
    assert nombres(situacion="activa", rol="docente") == {"andes.docente"} and nombres(situacion="inactiva", rol="docente") == set()
    assert c.get("/api/usuarios", {"situacion": "otra"}).status_code == 400
    hoja = load_workbook(BytesIO(c.get("/api/usuarios/exportar", {"situacion": "inactiva"}).content)).active
    assert [f[0] for f in hoja.iter_rows(min_row=2, values_only=True)] == ["andes.luis"], "la exportación respeta el filtro"


def test_auditoria_por_fechas_y_exportacion(colegio, otro, api, monkeypatch):
    def registrar(objeto, *instante, institucion=colegio.institucion):
        a = Auditoria.objects.create(accion="acceso.fallido", objeto=objeto, institucion=institucion)
        Auditoria.objects.filter(pk=a.pk).update(fecha=datetime(*instante, tzinfo=UTC))

    # En Lima (UTC-5) el 10 de marzo va de las 05:00 del 10 a las 05:00 del 11.
    registrar("antes", 2026, 3, 10, 4, 59)
    registrar("=inicio\x01", 2026, 3, 10, 5, 0)
    registrar("fin", 2026, 3, 11, 4, 59)
    registrar("después", 2026, 3, 11, 5, 0)
    registrar("ajeno", 2026, 3, 10, 12, 0, institucion=otro.institucion)
    c, dia = api(colegio.admin), {"desde": "2026-03-10", "hasta": "2026-03-10"}
    assert [a["objeto"] for a in c.get("/api/auditoria", dia).json()["results"]] == ["fin", "=inicio\x01"]
    for malo in ({"desde": "2026-03-11", "hasta": "2026-03-10"}, {"desde": "ayer"}, {"hasta": "2026-02-31"}, {"hasta": "9999-12-31"}, {"buscar": "\0"}):
        assert c.get("/api/auditoria", malo).status_code == 400, malo

    libro = load_workbook(BytesIO(c.get("/api/auditoria/exportar", dia).content))
    filas = list(libro["Auditoría"].iter_rows(min_row=2, values_only=True))
    assert libro.sheetnames == ["Auditoría"] and [f[3] for f in filas] == ["fin", "'=inicio"] and filas[0][0] == datetime(2026, 3, 10, 23, 59)
    assert Auditoria.objects.get(accion="auditoria.exportar").detalle == {"filas": 2, "filtros": dia}
    monkeypatch.setattr("analitica.vistas.LIMITE_AUDITORIA", 1)
    libro = load_workbook(BytesIO(c.get("/api/auditoria/exportar", dia).content))
    assert libro.sheetnames == ["Aviso", "Auditoría"] and libro["Auditoría"].max_row == 2
    assert api(colegio.docente).get("/api/auditoria/exportar").status_code == 403


def test_filtros_extranos_en_la_direccion_no_rompen(colegio, api):
    """«²» es un dígito para `isdigit`, pero `int` no lo entiende; el año 9999 no admite un día más."""
    c = api(colegio.admin)
    for ruta in ("panel", "investigacion", "reportes/grupal/pdf"):
        for q in ({"seccion": "²"}, {"hasta": "9999-12-31"}, {"desde": "2026-03-11", "hasta": "2026-03-10"}, {"grupo": "\0"}):
            assert c.get(f"/api/{ruta}", q).status_code == 400, (ruta, q)
    for ruta, campo in [("usuarios", "seccion"), ("usuarios", "institucion"), ("alertas", "estudiante"), ("aplicaciones", "seccion"), ("preguntas", "dificultad")]:
        assert c.get(f"/api/{ruta}", {campo: "²"}).status_code == 200, (ruta, campo)


def test_generar_preguntas_con_plantillas(colegio, otro, api):
    c, pedido = api(colegio.docente), {"desempeno": "C4.4", "dificultad": 2, "modo": "plantillas", "cantidad": 6}
    assert c.post("/api/preguntas/generar", pedido, format="json").json() == {"creadas": 6, "pedidas": 6, "desempeno": "C4.4"}
    nuevas = Pregunta.objects.filter(creada_por=colegio.docente)
    assert {(p.banco, p.origen, p.estado_revision, p.institucion_id, p.dificultad) for p in nuevas} == {
        ("evaluacion", "generada", "pendiente", colegio.institucion.pk, 2)
    }
    filtro = {"origen": "generada", "banco": "evaluacion"}
    assert c.get("/api/preguntas", filtro).json()["count"] == 6 and api(otro.docente).get("/api/preguntas", filtro).json()["count"] == 0
    ids = [p.pk for p in nuevas]
    assert c.post("/api/preguntas/revisar-lote", {"ids": ids}, format="json").json() == {"aprobadas": 6}
    for malo in ({"cantidad": 21}, {"cantidad": 0}, {"modo": "ia", "cantidad": 6}, {"modo": "otro"}, {"desempeno": "C9.9"}, {"dificultad": 4}):
        assert c.post("/api/preguntas/generar", {**pedido, **malo}, format="json").status_code == 400, malo
    assert api(colegio.ana.usuario).post("/api/preguntas/generar", pedido, format="json").status_code == 403


def test_buscar_en_el_banco(colegio, api):
    c = api(colegio.docente)

    def temas(buscar):
        return {p["desempeno"] for p in c.get("/api/preguntas", {"buscar": buscar, "tamano": 500}).json()["results"]}

    assert temas("c4.4") == {"C4.4"} and "C4.4" in temas("LINEAS grafico") and temas("LINEAS grafico") == temas("gráficos líneas")
    assert temas("c4.4 zzz") == set() and "C4.4" in temas("  ") and temas("(") is not None and temas("[a\\") == set()


def test_generar_preguntas_con_ia_descarta_lo_que_no_coincide(colegio, api, settings):
    c, pedido = api(colegio.docente), {"desempeno": "C4.4", "dificultad": 1, "modo": "ia", "cantidad": 5}
    settings.TUTOR_PROVEEDOR = ""
    assert c.post("/api/preguntas/generar", pedido, format="json").json()["codigo"] == "ia_no_configurada"
    settings.TUTOR_PROVEEDOR, settings.TUTOR_API_KEY = "anthropic", "clave-falsa"
    assert c.get("/api/auth/yo").json()["usuario"]["tutor_ia"] is True

    def cruda(enunciado, respuesta, distractores=(), datos=None, **cambio):
        return {
            "enunciado": enunciado, "datos": datos, "respuesta": respuesta, "unidad": "" if distractores else "soles",
            "distractores": [{"texto": t, "tipo_error": "calculo"} for t in distractores],
            "procedimiento": ["$2\\times 3=6$", f"Suma: {respuesta}."], "explicacion": "Idea.", "pistas": ["Mira."], **cambio,
        }

    barras = {"tipo": "barras", "titulo": "Ventas", "columnas": ["Día", "Unidades"], "filas": [["Lunes", "4"], ["Martes", "7.5"]]}
    preguntas = [
        cruda("Con gráfico", "11.5", datos=barras), cruda("Con alternativas", "seis", ["siete", "ocho", "nueve"]),
        cruda("Mal resuelta", "10"), cruda("Fórmula abierta $x", "3"), cruda("Con gráfico", "11.5", datos=barras),
    ]
    vistos = []
    assert all(t in REDACTAR for t in TipoError.values) and "TIPOS_ERROR" not in REDACTAR, "hay proveedores que no reciben el esquema"

    def proveedor(sistema, mensajes, esquema, espera):
        texto = mensajes[0]["content"]
        vistos.append(sistema + texto)
        if len(vistos) == 1:
            return json.dumps({"preguntas": preguntas})
        problemas = json.loads(texto)
        assert [p["numero"] for p in problemas] == [1, 2, 3, 4] and "Idea." not in texto and "es_correcta" not in texto
        letra = next(k for k, v in problemas[1]["alternativas"].items() if v == "seis")
        return json.dumps({"respuestas": [{"numero": n, "respuesta": r} for n, r in enumerate(["23/2", f"{letra})", "9", "11.5"], 1)]})

    with mock.patch.dict(proveedores.PROVEEDORES, anthropic=proveedor):
        assert c.post("/api/preguntas/generar", pedido, format="json").json() == {"creadas": 2, "pedidas": 5, "desempeno": "C4.4"}
    grafico, opcion = Pregunta.objects.filter(creada_por=colegio.docente).order_by("pk")
    assert {(p.origen, p.estado_revision, p.banco) for p in (grafico, opcion)} == {("generada", "pendiente", "evaluacion")}
    assert (grafico.tipo, opcion.tipo) == ("grafico", "opcion") and grafico.version_actual.visual["series"][0]["valores"] == [4, 7.5]
    assert opcion.version_actual.alternativas.get(es_correcta=True).texto == "seis"
    enviado = " ".join(vistos)
    assert not any(dato in enviado for dato in (colegio.docente.username, colegio.docente.first_name, colegio.institucion.nombre, "clave-falsa"))

    for respuesta in ("Lo siento, no puedo.", '{"preguntas": [{"enunciado": 3}, "x"]}', '{"preguntas": [{"enun', "[]"):
        with mock.patch.dict(proveedores.PROVEEDORES, anthropic=mock.Mock(return_value=respuesta)):
            r = c.post("/api/preguntas/generar", pedido, format="json")
        assert (r.status_code, r.json()["codigo"]) == (409, "ia_no_disponible"), respuesta
    assert Pregunta.objects.filter(creada_por=colegio.docente).count() == 2


@pytest.fixture
def ia(settings):
    """Proveedor simulado: `ia.respuestas` se entregan en orden y `ia.enviado` guarda lo que recibió."""
    settings.TUTOR_PROVEEDOR, settings.TUTOR_API_KEY = "anthropic", "clave-falsa"
    simulada = mock.Mock(respuestas=[], enviado=[])

    def proveedor(sistema, mensajes, esquema=None, espera=None):
        simulada.enviado.append(sistema + json.dumps(mensajes, ensure_ascii=False))
        return simulada.respuestas.pop(0)

    with mock.patch.dict(proveedores.PROVEEDORES, anthropic=proveedor):
        yield simulada


def test_leer_json_con_formulas_mal_escapadas():
    assert proveedores.leer_json(r'{"a": "$15\%$, $6 \div 2$, $\\frac{1}{2}$, \"hola\", \u00e1"}') == {"a": r'$15\%$, $6 \div 2$, $\frac{1}{2}$, "hola", á'}


def test_variante_y_foto_crean_preguntas_pendientes(colegio, api, ia):
    c = api(colegio.docente)
    base = {"datos": None, "unidad": "", "procedimiento": ["$2+3=5$", "Listo."], "explicacion": "Idea.", "pistas": ["Mira."]}
    original = Pregunta.objects.filter(desempeno__codigo="C1.2", dificultad=3, banco="practica").first()
    ruta = f"/api/preguntas/{original.pk}/variante"
    assert c.post(ruta, {"cambio": "otra"}, format="json").status_code == c.post(ruta, {"cambio": ["facil"]}, format="json").status_code == 400
    ia.respuestas = [json.dumps({"preguntas": [{**base, "enunciado": "Clave mal puesta", "respuesta": "S/ 1.75", "distractores": []}]})]
    assert c.post(ruta, {"cambio": "facil"}, format="json").json()["codigo"] == "ia_no_disponible", "su procedimiento da 5"
    ia.respuestas = [
        json.dumps({"preguntas": [{**base, "enunciado": "Variante de prueba", "respuesta": "5", "distractores": []}]}),
        json.dumps({"respuestas": [{"numero": 1, "respuesta": "5"}]}),
    ]
    r = c.post(ruta, {"cambio": "facil"}, format="json")
    nueva = Pregunta.objects.get(pk=r.json()["id"])
    assert (nueva.dificultad, nueva.banco, nueva.estado_revision, nueva.desempeno) == (2, "evaluacion", "pendiente", original.desempeno)
    assert "más fácil" in ia.enviado[0] and "Idea." not in ia.enviado[-1]

    def subir(datos):
        return c.post("/api/preguntas/desde-foto", {"foto": SimpleUploadedFile("f.png", datos, "image/png")})

    imagen = BytesIO()
    Image.new("RGB", (40, 30), "white").save(imagen, "PNG")
    assert subir(b"no es una foto").status_code == c.post("/api/preguntas/desde-foto").status_code == 400
    ia.respuestas = ['{"preguntas": []}']
    assert "foto" in subir(imagen.getvalue()).json()
    otras = [{"texto": t, "tipo_error": "calculo"} for t in ("uno", "dos", "tres", "cuatro")]
    ia.respuestas = [
        json.dumps({"preguntas": [
            {**base, "enunciado": "Del libro", "respuesta": "cinco", "distractores": otras, "desempeno": "C3.1", "dificultad": 2},
            {**base, "enunciado": "Sin tema", "respuesta": "5", "distractores": [], "desempeno": None, "dificultad": 2},
        ]}),
        json.dumps({"respuestas": [{"numero": 1, "respuesta": "A"}]}),
    ]
    with mock.patch("contenidos.generar.random.shuffle", lambda x: x.reverse()):  # la correcta queda primera
        assert subir(imagen.getvalue()).json() == {"creadas": 1, "leidas": 2}
    copiada = Pregunta.objects.get(desempeno__codigo="C3.1", creada_por=colegio.docente)
    assert copiada.version_actual.alternativas.count() == 5 and copiada.estado_revision == "pendiente"


def test_asistente_del_docente_no_envia_nombres(colegio, otro, api, ia, settings):
    c, ana = api(colegio.docente), colegio.ana
    rutas = [f"/api/estudiantes/{ana.pk}/resumen-ia", f"/api/estudiantes/{ana.pk}/mensaje-ia", "/api/panel/resumen-ia"]
    assert [c.post(r).json()["codigo"] for r in rutas] == ["sin_datos"] * 3 and not ia.enviado, "sin datos no se gasta una consulta"
    rendir(ana, colegio.aplicacion("pretest"), 10)
    practicar(ana, "C1.2", 2)
    ia.respuestas = ["## Cómo va\n**Bien**", "Soy [DOCENTE]. [ESTUDIANTE] no ingresa.", "Salón", "Clase"]
    assert c.post(rutas[0]).json() == {"texto": "**Cómo va**\n**Bien**"}
    alerta = Alerta.objects.create(estudiante=ana, tipo="inactividad", motivo="No ingresa desde hace 9 días. Falta C2.4 y C1.2 (Otro).", recomendacion="Escribe.", prioridad=1)
    texto = c.post(rutas[1], {"alerta": alerta.pk}, format="json").json()["texto"]
    assert texto == f"Soy {colegio.docente}. {ana.usuario.first_name} no ingresa." and "9 días" in ia.enviado[1]
    assert not re.search(r"C\d\.\d|Otro", ia.enviado[1]), "el apoderado no conoce los códigos"
    assert c.post(rutas[2] + f"?seccion={colegio.seccion.pk}").json()["texto"] == "Salón"
    pedido = {"desempeno": "C1.2", "estudiantes": [ana.pk, colegio.luis.pk]}
    r = c.post("/api/grupos/clase-ia", pedido, format="json").json()
    assert r["texto"] == "Clase" and len(r["ejercicios"]) == 5 and all(e["respuesta"] and e["enunciado"] for e in r["ejercicios"])
    enviado = " ".join(ia.enviado)
    personas = (ana.usuario, colegio.luis.usuario, colegio.docente)
    assert not any(dato in enviado for u in personas for dato in (u.username, str(u))) and colegio.institucion.nombre not in enviado

    ajeno = otro.ana.pk
    assert {c.post(f"/api/estudiantes/{ajeno}/{r}").status_code for r in ("resumen-ia", "mensaje-ia")} == {404}
    assert c.post("/api/grupos/clase-ia", {**pedido, "estudiantes": [ajeno]}, format="json").status_code == 400
    assert c.post(rutas[1], {"alerta": 0}, format="json").status_code == 400
    assert {api(ana.usuario).post(r).status_code for r in (*rutas, "/api/grupos/clase-ia")} == {403}
    settings.TUTOR_PROVEEDOR = ""
    assert c.post(rutas[0]).json()["codigo"] == "ia_no_configurada" and len(ia.enviado) == 4


def test_ficha_de_refuerzo_en_los_veinte_desempenos(colegio):
    from analitica.asistente import _ejercicios
    from contenidos.models import Desempeno

    assert all(len(_ejercicios(d)) == 5 for d in Desempeno.objects.all())
