"""Estadística contra valores conocidos, reportes y exportación anonimizada."""
import csv
import re
import zipfile
from datetime import date, timedelta
from io import BytesIO, StringIO

import pytest
from django.utils import timezone
from openpyxl import load_workbook
from pypdf import PdfReader

from analitica import estadistica as est
from analitica.exportaciones import diccionario
from analitica.pdf import _semana
from aprendizaje import servicios
from aprendizaje.models import Alerta, DominioDesempeno, MensajeTutor
from contenidos.models import Desempeno
from contenidos.pasos import dividir
from cuentas.models import Usuario
from nucleo.models import Auditoria

from .conftest import crear_estudiante, practicar, rendir


def test_descriptivos_con_valores_conocidos():
    """Conjunto clásico: media 5, varianza muestral 32/7."""
    d = est.describir([2, 4, 4, 4, 5, 5, 7, 9])
    assert (d["n"], d["media"], d["mediana"], d["moda"], d["minimo"], d["maximo"]) == (8, 5, 4.5, [4], 2, 9)
    assert d["varianza"] == pytest.approx(32 / 7, abs=1e-3) and d["desviacion"] == pytest.approx((32 / 7) ** 0.5, abs=1e-3)


def test_ausentes_no_son_cero_y_casos_limite():
    assert est.describir([10, None, 20])["media"] == 15
    vacio = est.describir([None])
    assert vacio["n"] == 0 and vacio["media"] is None and vacio["moda"] == []
    uno = est.describir([12])
    assert uno["media"] == 12 and uno["desviacion"] is None
    assert est.describir([1, 2, 3])["moda"] == [], "sin repeticiones no hay moda"
    assert est.describir([1, 1, 2, 2])["moda"] == [1, 2]


def test_frecuencias_incluyen_el_maximo():
    f = est.frecuencias([0, 1.5, 2, 19, 20, None])
    assert [x["frecuencia"] for x in f] == [2, 1, 0, 0, 0, 0, 0, 0, 0, 2] and f[-1]["acumulada"] == 5


def test_correlacion():
    assert est.correlacion([1, 2, 3, 4], [2, 4, 6, 8]) == {"r": 1.0, "n": 4}
    assert est.correlacion([1, 2, 3], [3, 2, 1])["r"] == -1
    assert est.correlacion([1, 2, 3, 4, 5], [2, 1, 4, 3, 5])["r"] == 0.8
    assert est.correlacion([1, None, 3], [1, 2, 3]) == {"r": None, "n": 2}
    assert est.correlacion([5, 5, 5], [1, 2, 3])["r"] is None


@pytest.fixture
def con_datos(colegio):
    """Ana: 10 → 15. Luis: solo pretest con 5."""
    rendir(colegio.ana, colegio.aplicacion("pretest"), 20)
    rendir(colegio.luis, colegio.aplicacion("pretest"), 10)
    colegio.seccion.aplicaciones.update(habilitada=True)
    practicar(colegio.ana, "C1.1", 8)
    rendir(colegio.ana, colegio.aplicacion("postest"), 30)
    type(colegio.ana).objects.filter(pk=colegio.ana.pk).update(grupo="experimental")
    return colegio


def test_panel_coincide_con_los_datos(con_datos, api, django_assert_max_num_queries):
    c = api(con_datos.docente)
    c.get("/api/panel")
    with django_assert_max_num_queries(45):
        p = c.get("/api/panel").json()
    i = p["indicadores"]
    assert (i["estudiantes"], i["pretest"], i["postest"], i["mejora"], i["con_ambos"]) == (2, 7.5, 15, 5, 1)
    assert len(p["radar"]) == 4 and len(p["desempenos"]) == 20 and sum(p["niveles"].values()) == 2
    assert (p["secciones"][0]["pre"], p["secciones"][0]["pos"]) == (37.5, 75), "en porcentaje, como el dominio"
    ana = next(e for e in p["estudiantes"] if e["id"] == con_datos.ana.pk)
    assert (ana["ejercicios"], ana["porcentaje_aciertos"]) == (10, 80)
    assert sum(s["ejercicios"] for s in p["semanas"]) == 10


def test_panel_dice_que_hacer_hoy_y_cada_tarea_se_va_al_atenderla(con_datos, api):
    for persona, tipo, prioridad, estado in [
        (con_datos.ana, "caida", 2, "pendiente"), (con_datos.luis, "errores", 1, "pendiente"), (con_datos.ana, "bajo_progreso", 1, "resuelta"),
    ]:
        Alerta.objects.create(estudiante=persona, tipo=tipo, referencia="prueba", motivo="m", recomendacion="r", prioridad=prioridad, estado=estado)
    c = api(con_datos.docente)
    p = c.get("/api/panel").json()
    pendientes = Alerta.objects.filter(estudiante__in=[con_datos.ana, con_datos.luis], estado="pendiente")
    assert p["indicadores"]["alertas"] == pendientes.count() and p["indicadores"]["alertas_altas"] == pendientes.filter(prioridad=1).count()
    hoy = lambda **q: {t["accion"]: t for t in c.get("/api/panel", q).json()["hoy"]}  # noqa: E731
    assert len(hoy()) <= 3 and hoy()["Ver su ficha"]["a"] == f"/estudiantes/{con_datos.ana.pk}", "la caída de Ana; lo resuelto no cuenta"
    assert "Ver su ficha" not in hoy(estudiante=con_datos.luis.pk)
    Alerta.objects.create(estudiante=con_datos.luis, tipo="inactividad", referencia="ingreso", motivo="m", recomendacion="r", prioridad=1)
    assert p["hoy"] != c.get("/api/panel").json()["hoy"] and next(iter(hoy().values()))["titulo"] == f"Comunícate con {con_datos.luis}"
    grupo = hoy()["Formar el grupo"]
    codigo = grupo["a"][-4:]
    c.post("/api/asignaciones", {"desempeno": codigo, "tipo": "recuperacion", "dificultad": 1, "vence": "2090-01-01T00:00:00Z", "seccion": con_datos.seccion.pk}, format="json")
    assert codigo not in hoy().get("Formar el grupo", {"a": ""})["a"], "ya tienen una actividad de ese desempeño"
    Alerta.objects.update(estado="revisada")
    assert set(hoy()) <= {"Formar el grupo"}
    assert p["umbrales"] == {"en_proceso": 50, "logrado": 70, "destacado": 85}


def test_alertas_agrupadas_por_estudiante(con_datos, otro, api):
    Alerta.objects.all().delete()
    crear = lambda e, ref, prioridad: Alerta.objects.create(estudiante=e, tipo="errores", referencia=ref, motivo=ref, recomendacion="r", prioridad=prioridad)  # noqa: E731
    crear(con_datos.ana, "a1", 2), crear(con_datos.ana, "a2", 2), crear(con_datos.luis, "l1", 1), crear(otro.ana, "x", 1)
    ver = lambda c, **q: c.get("/api/alertas/por-estudiante", {"tipo": "errores", **q}).json()  # noqa: E731
    r = ver(api(con_datos.docente))
    assert [(g["estudiante"], len(g["alertas"])) for g in r["results"]] == [(con_datos.luis.pk, 1), (con_datos.ana.pk, 2)]
    assert (r["count"], r["alertas"]) == (2, 3), "pagina estudiantes, no alertas, y sin los de otro colegio"
    assert [g["estudiante"] for g in ver(api(con_datos.docente), tamano=1, pagina=2)["results"]] == [con_datos.ana.pk]


def test_filtros_del_panel(con_datos, api):
    c = api(con_datos.docente)
    total = lambda **q: len(c.get("/api/panel", q).json()["estudiantes"])  # noqa: E731
    assert total(grupo="experimental") == 1 and total(seccion=con_datos.seccion.pk) == 2 and total(estudiante=con_datos.luis.pk) == 1
    p = c.get("/api/panel", {"competencia": "C2"}).json()
    assert [r["codigo"] for r in p["radar"]] == ["C2"] and len(p["desempenos"]) == 5
    assert all(e["ejercicios"] == 0 for e in p["estudiantes"]), "la práctica fue de C1"
    futuro = c.get("/api/panel", {"desde": "2090-01-01", "hasta": "2090-02-01"}).json()
    assert all(e["ejercicios"] == 0 for e in futuro["estudiantes"])
    assert c.get("/api/panel", {"desde": "ayer"}).status_code == 400 and c.get("/api/panel", {"seccion": "x' OR 1=1"}).status_code == 400


def test_investigacion_separa_completos_e_incompletos(con_datos, api):
    r = api(con_datos.docente).get("/api/investigacion").json()
    assert (r["total"], r["completos"], r["incompletos"]) == (2, 1, 1)
    assert r["descriptivos"]["pos_nota"]["n"] == 1 and r["descriptivos"]["pre_nota"]["media"] == 7.5
    assert r["pareados"]["pre_nota"]["media"] == 10, "la comparación usa solo a quien rindió ambas pruebas"
    assert r["mejora"]["incremento_relativo"] == 50 and len(r["correlaciones"]["valores"]) == 8
    assert {g["grupo"] for g in r["grupos"]} == {"experimental", "sin_asignar"}


def test_exportacion_anonima(con_datos, api):
    c, variables = api(con_datos.docente), [v for v, *_ in diccionario()]
    assert len(variables) == len(set(variables)) and all(len(v) <= 64 for v in variables)
    contenido = c.get("/api/investigacion/exportar/csv").content
    filas = list(csv.DictReader(StringIO(contenido.decode("utf-8-sig"))))
    assert len(filas) == 2 and list(filas[0]) == variables
    por_codigo = {f["codigo"]: f for f in filas}
    ana, luis = por_codigo[con_datos.ana.codigo_anonimo], por_codigo[con_datos.luis.codigo_anonimo]
    assert (ana["completo"], float(ana["dif_nota"]), float(ana["dif_pp"])) == ("1", 5, 25)
    assert luis["completo"] == "0" and luis["pos_nota"] == "" and luis["pos_c1_1"] == "", "ausente queda vacío"
    libro = load_workbook(BytesIO(c.get("/api/investigacion/exportar/xlsx").content))
    assert libro.sheetnames == ["Datos", "Descriptivos", "Comparación", "Correlaciones", "Diccionario", "Notas"]
    assert libro["Datos"].max_row == 3 and libro["Diccionario"].max_row == len(variables) + 1
    paquete = zipfile.ZipFile(BytesIO(c.get("/api/investigacion/exportar/spss").content))
    sintaxis = paquete.read("importar_en_spss.sps").decode("utf-8-sig")
    assert all(f"  {v} " in sintaxis for v in variables)
    texto = contenido.decode() + sintaxis + str([list(h.values) for h in libro])
    for e in (con_datos.ana, con_datos.luis):
        assert e.usuario.username not in texto and e.usuario.last_name not in texto


def test_reportes(con_datos, api):
    c = api(con_datos.docente)
    r = c.get(f"/api/reportes/individual/{con_datos.ana.pk}")
    assert r["Content-Type"] == "application/pdf"
    texto = "".join(p.extract_text() for p in PdfReader(BytesIO(r.content)).pages)
    assert str(con_datos.ana) in texto and "+5" in texto and all(f"C{i}.{j}" in texto for i in range(1, 5) for j in range(1, 6))
    texto = "".join(p.extract_text() for p in PdfReader(BytesIO(c.get("/api/reportes/grupal/pdf").content)).pages)
    assert "7.5" in texto and str(con_datos.luis) in texto and "Sin dato" in texto
    libro = load_workbook(BytesIO(c.get("/api/reportes/grupal/xlsx").content))
    assert libro["Estudiantes"].max_row == 3 and libro["Competencias"]._charts
    solo_ana = load_workbook(BytesIO(c.get("/api/reportes/grupal/xlsx", {"grupo": "experimental"}).content))
    assert solo_ana["Estudiantes"].max_row == 2, "el reporte respeta los filtros"
    assert c.get("/api/reportes/grupal/pdf", {"grupo": "control"}).status_code == 400


def test_informe_para_la_familia(con_datos, api):
    """Una hoja, sin datos internos, y también para quien todavía no empieza."""
    c = api(con_datos.docente)
    con_datos.ana.observaciones.create(docente=con_datos.docente, texto="Nota interna")
    con_datos.ana.whatsapp_apoderado = "987654321"
    con_datos.ana.save()
    for e in (con_datos.ana, con_datos.luis):
        r = c.get(f"/api/reportes/familia/{e.pk}")
        assert r["Content-Type"] == "application/pdf"
        paginas = PdfReader(BytesIO(r.content)).pages
        texto = " ".join(paginas[0].extract_text().split())
        assert len(paginas) == 1 and str(e) in texto and "Cómo ayudar en casa" in texto and str(con_datos.docente) in texto
        assert "Nota interna" not in texto and "987654321" not in texto and "Uso interno" not in texto and "C1.1" not in texto


def test_ficha_y_acciones_del_docente(con_datos, api):
    c, pk = api(con_datos.docente), con_datos.ana.pk
    f = c.get(f"/api/estudiantes/{pk}/ficha").json()
    assert f["comparacion"]["diferencia"] == 5 and len(f["matriz"]) == 20 and f["resumen"]["ejercicios"] == 10 and f["resumen"]["correctos"] == 8
    assert len(c.get(f"/api/estudiantes/{pk}/errores").json()) == 2
    r = c.put(f"/api/estudiantes/{pk}/ruta", {"orden": ["C4.5", "C3.2"], "motivo": "Lo veremos en clase"}, format="json").json()
    pendientes = [p for p in r if p["estado"] != "completado"]
    assert [p["codigo"] for p in pendientes[:2]] == ["C4.5", "C3.2"] and pendientes[0]["fijado"] and pendientes[0]["motivo"] == "Lo veremos en clase"
    assert not any(p["fijado"] for p in c.delete(f"/api/estudiantes/{pk}/ruta").json())
    assert c.post(f"/api/estudiantes/{pk}/recomendaciones", {"desempeno": "C1.1", "mensaje": "Repasa con la regla graduada"}, format="json").status_code == 201
    vigente = [x for x in c.get(f"/api/estudiantes/{pk}/ficha").json()["recomendaciones"] if x["vigente"] and x["desempeno"] == "C1.1"]
    assert len(vigente) == 1 and vigente[0]["accion"] == "docente"
    alerta = c.get("/api/alertas").json()["results"]
    assert all(a["estado"] == "pendiente" for a in alerta)


def test_asignacion_se_completa_al_practicar(con_datos, api):
    c = api(con_datos.docente)
    a = c.post("/api/asignaciones", {"desempeno": "C1.2", "tipo": "recuperacion", "dificultad": 1, "vence": "2090-01-01T00:00:00Z", "estudiantes": [con_datos.ana.pk]}, format="json").json()
    e = api(con_datos.ana.usuario)
    mia = e.get("/api/mi/inicio").json()["asignaciones"][0]
    p = e.post("/api/mi/practicas", {"asignacion": mia["id"]}, format="json").json()
    assert p["tipo"] == "recuperacion"
    practicar(con_datos.ana, "C1.2", 10, "recuperacion")
    assert c.get(f"/api/asignaciones/{a['id']}").json()["completadas"] == 1


def test_reporte_de_una_evaluacion(con_datos, otro, api):
    """Las cifras y filas son las de la página de resultados; quien no rindió sale sin nota."""
    aplicacion, c = con_datos.aplicacion("postest"), api(con_datos.docente)
    aplicacion.evaluacion.titulo = "=Examen"
    aplicacion.evaluacion.save()
    base = f"/api/aplicaciones/{aplicacion.pk}"
    pagina = {e["codigo"]: e["intentos"] for e in c.get(f"{base}/resultados").json()}
    libro = load_workbook(BytesIO(c.get(f"{base}/reporte/xlsx").content))
    filas = {f[1]: f for f in libro["Resultados"].iter_rows(min_row=2, values_only=True)}
    ana, luis = con_datos.ana.usuario.username, con_datos.luis.usuario.username
    assert filas.keys() == pagina.keys() and pagina[luis] == []
    assert (filas[ana][3], filas[ana][4]) == (pagina[ana][0]["nota"], pagina[ana][0]["porcentaje"])
    assert filas[luis][3:6] == (None, None, "Sin rendir")
    resumen = dict(libro["Resumen"].iter_rows(min_row=2, values_only=True))
    assert resumen["Rindieron"] == "1 de 2" and resumen["Promedio de 20"] == pagina[ana][0]["nota"] and resumen["Evaluación"] == "'=Examen"
    assert sum(v for k, v in resumen.items() if k.startswith("Estudiantes con nota")) == 1
    texto = "".join(p.extract_text() for p in PdfReader(BytesIO(c.get(f"{base}/reporte/pdf").content)).pages)
    assert "1 de 2" in texto and "Sin rendir" in texto and str(con_datos.ana) in texto
    assert Auditoria.objects.filter(accion="reporte.evaluacion", usuario=con_datos.docente).count() == 2
    assert c.get(f"{base}/reporte/doc").status_code == 400
    assert api(otro.docente).get(f"{base}/reporte/pdf").status_code == 404 and api(con_datos.ana.usuario).get(f"{base}/reporte/pdf").status_code == 403


def test_reporte_de_una_evaluacion_que_nadie_rindio(colegio, api):
    base = f"/api/aplicaciones/{colegio.aplicacion('retencion').pk}/reporte"
    resumen = dict(load_workbook(BytesIO(api(colegio.docente).get(f"{base}/xlsx").content))["Resumen"].iter_rows(min_row=2, values_only=True))
    assert resumen["Rindieron"] == "0 de 2" and resumen["Promedio de 20"] is None and resumen["Nota más baja"] is None
    assert api(colegio.docente).get(f"{base}/pdf").status_code == 200


def test_resumen_semanal_cabe_en_una_hoja_y_usa_hechos_reales(con_datos, otro, api):
    c, url = api(con_datos.docente), "/api/reportes/resumen-semanal"
    hoja = lambda **q: PdfReader(BytesIO(c.get(url, q).content)).pages  # noqa: E731
    texto = " ".join(hoja(seccion=con_datos.seccion.pk)[0].extract_text().split())
    assert "Acciones para esta semana" in texto or "Tres acciones para esta semana" in texto
    assert "Es el desempeño más difícil de la sección: 0 de 20 de dominio." in texto and "Uso exclusivo del docente" in texto
    for q, estado in [({}, 400), ({"seccion": "²"}, 400), ({"seccion": "9" * 30}, 404), ({"seccion": otro.seccion.pk}, 404)]:
        assert c.get(url, q).status_code == estado, q
    assert api(con_datos.ana.usuario).get(url, {"seccion": con_datos.seccion.pk}).status_code == 403
    vacia = con_datos.crear_seccion("B")
    vacia.docentes.add(con_datos.docente)
    assert c.get(url, {"seccion": vacia.pk}).status_code == 400

    desempenos = list(Desempeno.objects.all())
    personas = [crear_estudiante(f"rev{i:02}", vacia) for i in range(35)]
    DominioDesempeno.objects.bulk_create(DominioDesempeno(estudiante=e, desempeno=d, dominio=20, evidencias=9) for e in personas for d in desempenos)
    Alerta.objects.create(estudiante=personas[7], tipo="inactividad", referencia="ingreso", motivo="No ingresa desde hace 9 días.", recomendacion="Contactar a su familia.", prioridad=1)
    paginas = hoja(seccion=vacia.pk)
    texto = " ".join(paginas[0].extract_text().split())
    assert len(paginas) == 1 and "Trabaja C1.1 con 35 estudiantes." in texto
    faltan = int(re.search(r"Faltan (\d+) estudiantes que no caben", texto)[1])
    assert len(set(re.findall(r"Rev\d\d Prueba", texto.split("Quiénes necesitan apoyo")[1]))) == 35 - faltan
    assert "9 días" not in texto, "los días sin ingresar se cuentan hoy, no cuando se creó la alerta"

    otra = con_datos.crear_seccion("C")
    otra.docentes.add(con_datos.docente)
    eva = crear_estudiante("eva", otra)
    Usuario.objects.filter(pk=eva.usuario_id).update(date_joined=timezone.now() - timedelta(days=60))
    assert "Contacta a Eva Prueba." in hoja(seccion=otra.pk)[0].extract_text()
    Usuario.objects.filter(pk=eva.usuario_id).update(last_login=timezone.now())
    assert "Contacta a Eva" not in hoja(seccion=otra.pk)[0].extract_text(), "ya volvió a ingresar, aunque su alerta siga abierta"


def test_semana_de_lunes_a_viernes():
    semana = lambda *f: _semana(date(*f))  # noqa: E731
    assert semana(2026, 12, 20) == "Del 14 al 18 de diciembre de 2026", "el domingo aún es de la semana que termina"
    assert semana(2026, 7, 1) == "Del 29 de junio al 3 de julio de 2026"
    assert semana(2026, 12, 30) == "Del 28 de diciembre de 2026 al 1 de enero de 2027"


def test_como_resolvio_cada_ejercicio(colegio, otro, api):
    """El docente ve lo escrito en cada paso, las respuestas y la revisión de la foto, pero no el chat con el tutor."""
    ana, c = colegio.ana, api(colegio.docente)
    rendir(ana, colegio.aplicacion("pretest"))
    url = f"/api/estudiantes/{ana.pk}/ejercicios"
    d = Desempeno.objects.get(codigo="C1.2")
    guiado, viejo, sin_tocar = servicios.crear_practica(ana, d, "guiada").ejercicios.select_related("version")
    assert c.get(url, {"ver": "todos"}).json()["count"] == 0, "sin empezar no hay nada que mostrar"

    esperados = [p["esperado"] for p in dividir(guiado.version.procedimiento) if "esperado" in p]
    for valor in ("999", "888", "777", esperados[1]):  # falla el primero; el segundo le sale al segundo intento
        servicios.responder_paso(ana, guiado.pk, valor)
    viejo.pasos = [{"intentos": 2, "acerto": False}]
    viejo.save()
    MensajeTutor.objects.create(estudiante=ana, desempeno=d, ejercicio=guiado, pregunta="foto", respuesta="Revisa la línea 2.", modo="ia")
    MensajeTutor.objects.create(estudiante=ana, desempeno=d, pregunta="Es un secreto", respuesta="Privado", modo="reglas")

    r = c.get(url)
    filas = {f["id"]: f for f in r.json()["results"]}
    assert filas.keys() == {guiado.pk, viejo.pk} and b"secreto" not in r.content and b"Privado" not in r.content
    pedidos = [p for p in filas[guiado.pk]["pasos"] if p["pide"]]
    assert [(p["respuestas"], p["acerto"]) for p in pedidos[:2]] == [(["999", "888"], False), (["777", esperados[1]], True)]
    assert filas[guiado.pk]["revisiones"][0]["texto"] == "Revisa la línea 2." and filas[guiado.pk]["respuestas"] == []
    antiguo = next(p for p in filas[viejo.pk]["pasos"] if p["pide"])
    assert (antiguo["intentos"], antiguo["respuestas"]) == (2, [])
    assert "999" not in str(servicios.ejercicio_para_estudiante(guiado)["pasos"])

    practicar(ana, "C1.4", 8)
    con_error = c.get(url, {"desempeno": "C1.4"}).json()
    assert (con_error["count"], c.get(url, {"desempeno": "C1.4", "ver": "todos"}).json()["count"]) == (2, 10)
    assert con_error["results"][0]["respuestas"][0]["es_correcta"] is False and con_error["results"][0]["pasos"] == []
    assert c.get(url, {"desempeno": "X"}).status_code == 404
    assert api(otro.docente).get(url).status_code == 404 and api(ana.usuario).get(url).status_code == 403


def test_la_unidad_no_se_repite():
    casos = [("35", "%", "35 %"), ("35 %", "%", "35 %"), ("12.50", "soles", "S/ 12.50"), ("S/ 12.50", "soles", "S/ 12.50"), ("-7/2", "", "-7/2")]
    assert all(servicios._con_unidad(valor, unidad) == texto for valor, unidad, texto in casos)
