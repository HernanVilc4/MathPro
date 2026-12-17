"""Alta masiva de estudiantes desde Excel. No solicita DNI ni otros datos personales."""
import re
from zipfile import BadZipFile

from django.db import transaction
from openpyxl import Workbook, load_workbook
from openpyxl.utils.exceptions import InvalidFileException
from rest_framework.exceptions import ValidationError

from nucleo.excel import a_bytes, agregar_hoja

from .models import Estudiante, Rol, Usuario
from .servicios import clave_temporal, matricular

COLUMNAS = ["codigo", "nombres", "apellidos", "grupo"]
MAX_FILAS = 200  # se importa por sección; cifrar cada clave toma ~0.3 s
MAX_BYTES = 2 * 1024 * 1024


def plantilla():
    libro = Workbook()
    agregar_hoja(libro, "Estudiantes", COLUMNAS, [["EST-001", "Nombre Ejemplo", "Apellido Ejemplo", "experimental"]])
    agregar_hoja(libro, "Instrucciones", ["Cómo completar la plantilla"], [
        ["Borra la fila de ejemplo antes de importar."],
        ["codigo: identificador con el que ingresará el estudiante (letras, números, punto o guion). No uses el DNI."],
        ["grupo: experimental, control o vacío."],
        ["La sección se elige en la plataforma al importar."],
    ])
    return a_bytes(libro)


def leer_filas(archivo):
    if archivo.size > MAX_BYTES:
        raise ValidationError({"archivo": "El archivo supera 2 MB."})
    try:
        hoja = load_workbook(archivo, read_only=True, data_only=True).worksheets[0]
    except (BadZipFile, InvalidFileException, KeyError, OSError, ValueError, IndexError):
        raise ValidationError({"archivo": "No se pudo leer. Usa la plantilla en formato .xlsx."})
    filas = hoja.iter_rows(values_only=True)
    encabezado = [str(c or "").strip().lower() for c in next(filas, [])]
    if not {"codigo", "nombres", "apellidos"} <= set(encabezado):
        raise ValidationError(
            {"archivo": "Faltan columnas. La primera fila debe tener: codigo, nombres, apellidos, grupo."}
        )
    for numero, fila in enumerate(filas, 2):
        datos = {c: str(v).strip() if v is not None else "" for c, v in zip(encabezado, fila) if c in COLUMNAS}
        if any(datos.values()):
            if numero > MAX_FILAS + 1:
                raise ValidationError({"archivo": f"El máximo es {MAX_FILAS} estudiantes por archivo."})
            yield numero, datos


def _problema(datos, grupo, vistos):
    codigo = datos.get("codigo", "")
    if not re.fullmatch(r"[\w.@+-]{3,30}", codigo):
        return "Código vacío o con caracteres no permitidos (3 a 30 letras, números, punto o guion)."
    if not datos.get("nombres") or not datos.get("apellidos"):
        return "Faltan nombres o apellidos."
    if len(datos["nombres"]) > 150 or len(datos["apellidos"]) > 150:
        return "Nombres o apellidos demasiado largos."
    if grupo not in Estudiante.Grupo.values:
        return "Grupo no válido: usa experimental, control o déjalo vacío."
    if codigo.lower() in vistos:
        return "Código repetido en el archivo."
    if Usuario.objects.filter(username__iexact=codigo).exists():
        return "Ya existe un usuario con ese código."
    return None


def importar(archivo, seccion):
    """Crea las filas válidas e informa las que tienen errores. Las claves se muestran una única vez."""
    creados, errores, vistos = [], [], set()
    for numero, datos in list(leer_filas(archivo)):
        codigo, grupo = datos.get("codigo", ""), datos.get("grupo", "").lower() or Estudiante.Grupo.SIN_ASIGNAR
        problema = _problema(datos, grupo, vistos)
        if problema:
            errores.append({"fila": numero, "codigo": codigo, "error": problema})
            continue
        vistos.add(codigo.lower())
        clave = clave_temporal()
        with transaction.atomic():
            usuario = Usuario(
                username=codigo, first_name=datos["nombres"], last_name=datos["apellidos"], rol=Rol.ESTUDIANTE,
                institucion=seccion.grado.institucion, debe_cambiar_clave=True,
            )
            usuario.set_password(clave)
            usuario.save()
            matricular(Estudiante.objects.create(usuario=usuario, grupo=grupo), seccion)
        creados.append({"codigo": codigo, "nombre": str(usuario), "clave_temporal": clave})
    return {"creados": creados, "errores": errores}
