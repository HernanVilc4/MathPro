"""Proveedores opcionales de IA para el tutor, elegidos por variables de entorno. La clave nunca sale del servidor."""
import json
import logging
import urllib.error
import urllib.request

from django.conf import settings

registro = logging.getLogger("mathpro.tutor")
MAX_TOKENS = 4000
ESPERA = 45


class ProveedorNoDisponible(Exception):
    """El tutor responde con el modo por reglas cuando se lanza."""


def anthropic(sistema, mensajes, esquema=None):
    import anthropic as sdk

    cliente = sdk.Anthropic(api_key=settings.TUTOR_API_KEY, timeout=ESPERA, max_retries=1)
    try:
        respuesta = cliente.messages.create(
            model=settings.TUTOR_MODELO or "claude-opus-5-5", max_tokens=MAX_TOKENS, system=sistema, messages=mensajes,
            output_config={"effort": "low", **({"format": {"type": "json_schema", "schema": esquema}} if esquema else {})},
        )
    except sdk.APIError as e:
        raise ProveedorNoDisponible(type(e).__name__) from e
    if respuesta.stop_reason not in ("end_turn", "max_tokens"):
        raise ProveedorNoDisponible(respuesta.stop_reason)
    return "".join(b.text for b in respuesta.content if b.type == "text")


def _para_openai(contenido):
    """Los mensajes se arman con el formato de Anthropic; aquí las imágenes pasan al de OpenAI."""
    if isinstance(contenido, str):
        return contenido
    return [
        {"type": "image_url", "image_url": {"url": f"data:{b['source']['media_type']};base64,{b['source']['data']}"}}
        if b["type"] == "image" else b
        for b in contenido
    ]


def openai(sistema, mensajes, esquema=None):
    """Cualquier servidor con la API de chat de OpenAI, incluidos los que se ejecutan en la red del colegio.

    No todos admiten esquemas y algunos rechazan la solicitud: el formato se pide en `sistema` y quien llama lo valida."""
    if not settings.TUTOR_URL.startswith(("https://", "http://")) or not settings.TUTOR_MODELO:
        raise ProveedorNoDisponible("Faltan TUTOR_URL o TUTOR_MODELO")
    mensajes = [{**m, "content": _para_openai(m["content"])} for m in mensajes]
    cuerpo = {"model": settings.TUTOR_MODELO, "messages": [{"role": "system", "content": sistema}, *mensajes]}
    solicitud = urllib.request.Request(
        settings.TUTOR_URL.rstrip("/") + "/chat/completions", json.dumps(cuerpo).encode(),
        {"Content-Type": "application/json", "Authorization": f"Bearer {settings.TUTOR_API_KEY}"},
    )
    try:
        with urllib.request.urlopen(solicitud, timeout=ESPERA) as r:
            return json.load(r)["choices"][0]["message"]["content"] or ""
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, IndexError) as e:
        raise ProveedorNoDisponible(type(e).__name__) from e


PROVEEDORES = {"anthropic": anthropic, "openai": openai}


def configurado():
    return settings.TUTOR_PROVEEDOR in PROVEEDORES and bool(settings.TUTOR_API_KEY or settings.TUTOR_PROVEEDOR == "openai")


def consultar(sistema, mensajes, esquema=None):
    try:
        texto = PROVEEDORES[settings.TUTOR_PROVEEDOR](sistema, mensajes, esquema).strip()
    except ProveedorNoDisponible as e:
        registro.warning("Proveedor %s no disponible: %s", settings.TUTOR_PROVEEDOR, e)
        raise
    if not texto:
        raise ProveedorNoDisponible("respuesta vacía")
    return texto
