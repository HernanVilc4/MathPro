"""Acceso, roles, aislamiento entre estudiantes, secciones e instituciones."""
from datetime import UTC, datetime
from io import BytesIO

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import get_resolver
from openpyxl import Workbook, load_workbook
from rest_framework.test import APIClient

from contenidos.models import Pregunta
from cuentas.models import SolicitudAcceso, Usuario
from nucleo.models import Auditoria

from .conftest import CLAVE, practicar, rendir

DEL_PERSONAL = [
    "/api/panel", "/api/investigacion", "/api/investigacion/diccionario", "/api/investigacion/exportar/csv", "/api/reportes/grupal/pdf",
    "/api/alertas", "/api/asignaciones", "/api/preguntas", "/api/lecciones", "/api/evaluaciones", "/api/aplicaciones", "/api/secciones",
    "/api/solicitudes-acceso", "/api/esquema",
]
DE_ADMIN = ["/api/usuarios", "/api/parametros", "/api/auditoria", "/api/usuarios/exportar", "/api/usuarios/plantilla"]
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
        for variable in ("<int:pk>", "(?P<pk>[^/.]+)"):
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
        f"/api/reportes/individual/{colegio.luis.pk}", f"/api/intentos/{intento.pk}/detalle",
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
        ["EST-01", "Otra", "Persona", ""], ["", "Sin", "Código", ""], ["EST-03", "Rita", "", "control"], ["EST-04", "Leo", "Paz", "otro"],
        ["andes.ana", "Ana", "Repetida", ""],
    ])
    r = c.post("/api/usuarios/importar", {"archivo": archivo, "seccion": colegio.seccion.pk}).json()
    assert [x["codigo"] for x in r["creados"]] == ["EST-01", "EST-02"] and [e["fila"] for e in r["errores"]] == [4, 5, 6, 7, 8]
    assert ingresar(APIClient(), "EST-01", r["creados"][0]["clave_temporal"]).status_code == 200
    assert Usuario.objects.get(username="EST-01").estudiante.grupo == "experimental"
    malo = SimpleUploadedFile("alumnos.xlsx", b"no es un excel")
    assert c.post("/api/usuarios/importar", {"archivo": malo, "seccion": colegio.seccion.pk}).status_code == 400
    plantilla = load_workbook(BytesIO(c.get("/api/usuarios/plantilla").content))
    assert [x.value for x in plantilla.worksheets[0][1]] == ["codigo", "nombres", "apellidos", "grupo"]


def test_anonimizar_retira_los_datos_personales(colegio, api):
    rendir(colegio.ana, colegio.aplicacion("pretest"))
    api(colegio.docente).post("/api/observaciones", {"estudiante": colegio.ana.pk, "texto": "Observación privada"}, format="json")
    ingresar(APIClient(), "andes.ana", CLAVE)
    c = api(colegio.admin)
    assert c.post(f"/api/usuarios/{colegio.ana.usuario_id}/anonimizar").status_code == 200
    volcado = str(list(Usuario.objects.values())) + str(list(Auditoria.objects.values()))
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
