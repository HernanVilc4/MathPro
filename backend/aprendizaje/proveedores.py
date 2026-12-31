"""Proveedores opcionales de IA para el tutor, elegidos por variables de entorno. La clave nunca sale del servidor."""
import json
import logging
import re
import time
import urllib.error
import urllib.request

from django.conf import settings

registro = logging.getLogger("mathpro.tutor")
MAX_TOKENS = 4000
ESPERA = 45
MINIMO_RESPALDO = 5  # segundos que deben quedar para intentar con el segundo proveedor


class ProveedorNoDisponible(Exception):
    """El tutor responde con el modo por reglas cuando se lanza."""


def anthropic(sistema, mensajes, esquema=None, espera=None):
    """Con `espera` propia no se reintenta y la respuesta puede ser larga: quien llama reparte su tiempo."""
    import anthropic as sdk

    cliente = sdk.Anthropic(api_key=settings.TUTOR_API_KEY, timeout=espera or ESPERA, max_retries=0 if espera else 1)
    try:
        respuesta = cliente.messages.create(
            model=settings.TUTOR_MODELO or "claude-opus-5-5", max_tokens=16000 if espera else MAX_TOKENS, system=sistema, messages=mensajes,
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


def openai(sistema, mensajes, esquema=None, espera=None):
    """Cualquier servidor con la API de chat de OpenAI, incluidos los que se ejecutan en la red del colegio.

    No todos admiten esquemas y algunos rechazan la solicitud: el formato se pide en `sistema` y quien llama lo valida."""
    return _chat(settings.TUTOR_URL, settings.TUTOR_API_KEY, settings.TUTOR_MODELO, sistema, mensajes, espera)


def _chat(url, clave, modelo, sistema, mensajes, espera):
    if not url.startswith(("https://", "http://")) or not modelo:
        raise ProveedorNoDisponible("falta la URL o el modelo")
    mensajes = [{**m, "content": _para_openai(m["content"])} for m in mensajes]
    cuerpo = {"model": modelo, "messages": [{"role": "system", "content": sistema}, *mensajes]}
    solicitud = urllib.request.Request(
        url.rstrip("/") + "/chat/completions", json.dumps(cuerpo).encode(),
        # Algunos servidores rechazan el agente que urllib envía por defecto.
        {"Content-Type": "application/json", "Authorization": f"Bearer {clave}", "User-Agent": "chat-client/1.0"},
    )
    try:
        with urllib.request.urlopen(solicitud, timeout=espera or ESPERA) as r:
            texto = json.load(r)["choices"][0]["message"]["content"] or ""
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, IndexError) as e:
        raise ProveedorNoDisponible(f"{type(e).__name__} {getattr(e, 'code', '')}".strip()) from e
    return re.sub(r"^\s*<think>.*?</think>", "", texto, flags=re.DOTALL)  # el razonamiento de algunos modelos no es la respuesta


PROVEEDORES = {"anthropic": anthropic, "openai": openai}


def configurado():
    return settings.TUTOR_PROVEEDOR in PROVEEDORES and bool(settings.TUTOR_API_KEY or settings.TUTOR_PROVEEDOR == "openai")


def _respaldo(sistema, mensajes, espera):
    con_foto = any(b["type"] == "image" for m in mensajes if isinstance(m["content"], list) for b in m["content"])
    modelo = settings.TUTOR_RESPALDO_MODELO_FOTO if con_foto else settings.TUTOR_RESPALDO_MODELO
    return _chat(settings.TUTOR_RESPALDO_URL, settings.TUTOR_RESPALDO_API_KEY, modelo, sistema, mensajes, espera)


def _intentar(nombre, consulta):
    try:
        texto = consulta().strip()
        if not texto:
            raise ProveedorNoDisponible("respuesta vacía")
    except ProveedorNoDisponible as e:
        registro.warning("Proveedor %s no disponible: %s", nombre, e)
        raise
    return texto


def consultar(sistema, mensajes, esquema=None, **limites):
    """Pregunta al proveedor principal y, si falla, al de respaldo con el tiempo que quede."""
    inicio = time.monotonic()
    try:
        return _intentar(settings.TUTOR_PROVEEDOR, lambda: PROVEEDORES[settings.TUTOR_PROVEEDOR](sistema, mensajes, esquema, **limites))
    except ProveedorNoDisponible:
        queda = limites.get("espera", ESPERA) - (time.monotonic() - inicio)
        if not settings.TUTOR_RESPALDO_API_KEY or queda < MINIMO_RESPALDO:
            raise
    return _intentar("de respaldo", lambda: _respaldo(sistema, mensajes, queda))


def _con_barras(valor):
    """Con una sola barra, «\\times» o «\\frac» se leen como tabulación o salto de página y la fórmula pierde su inicio."""
    if isinstance(valor, str):
        return valor.translate({8: r"\b", 9: r"\t", 12: r"\f", 13: r"\r"})
    if isinstance(valor, list):
        return [_con_barras(v) for v in valor]
    return {c: _con_barras(v) for c, v in valor.items()} if isinstance(valor, dict) else valor


def leer_json(respuesta):
    """El objeto JSON de la respuesta, aunque venga rodeado de texto. None si contestó con texto corriente."""
    escrito = re.search(r'^\{.*|\{\s*".*', respuesta, re.DOTALL)
    if not escrito:
        return None
    # «\%» o «\div» con una sola barra no son JSON válido: se completa la barra que falta.
    texto = re.sub(r'\\(["\\/bfnrt]|u[0-9a-fA-F]{4})?', lambda m: m[0] if m[1] else r"\\", escrito.group())
    try:
        return _con_barras(json.JSONDecoder(strict=False).raw_decode(texto)[0])
    except ValueError as e:
        raise ProveedorNoDisponible("respuesta incompleta") from e
