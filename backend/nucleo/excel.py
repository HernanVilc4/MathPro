"""Utilidades para libros de Excel y descargas."""
from io import BytesIO

from django.http import HttpResponse
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

EXCEL = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


def texto_seguro(valor):
    """Evita que una hoja de cálculo ejecute como fórmula un texto escrito por un usuario, y quita lo que Excel no admite."""
    if not isinstance(valor, str):
        return valor
    valor = ILLEGAL_CHARACTERS_RE.sub("", valor)
    return f"'{valor}" if valor[:1] in ("=", "+", "-", "@", "\t", "\r") else valor


def agregar_hoja(libro, titulo, columnas, filas):
    """Agrega una hoja con encabezado fijo, filtros y ancho ajustado. La primera reutiliza la hoja vacía del libro."""
    hoja = libro.active if libro.sheetnames == ["Sheet"] else libro.create_sheet()
    hoja.title = titulo[:31]
    hoja.append(columnas)
    for fila in filas:
        hoja.append([texto_seguro(v) for v in fila])
    for celda in hoja[1]:
        celda.font = Font(bold=True, color="FFFFFF")
        celda.fill = PatternFill("solid", fgColor="07424D")
        celda.alignment = Alignment(wrap_text=True, vertical="center")
    for i in range(1, len(columnas) + 1):
        largo = max(len(str(c.value)) if c.value is not None else 0 for c in hoja[get_column_letter(i)][:200])
        hoja.column_dimensions[get_column_letter(i)].width = min(60, max(10, largo + 2))
    hoja.freeze_panes = "A2"
    hoja.auto_filter.ref = hoja.dimensions
    return hoja


def a_bytes(libro):
    salida = BytesIO()
    libro.save(salida)
    return salida.getvalue()


def descarga(contenido, nombre, tipo=EXCEL):
    return HttpResponse(
        contenido, content_type=tipo, headers={"Content-Disposition": f'attachment; filename="{nombre}"'}
    )
