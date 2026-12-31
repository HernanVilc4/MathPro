"""Configuración de MathPro. Todo valor sensible llega por variables de entorno (ver .env.example)."""
import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def _leer_env_local():
    """Carga ../.env al ejecutar sin Docker; las variables ya definidas tienen prioridad."""
    archivo = BASE_DIR.parent / ".env"
    if archivo.exists():
        for linea in archivo.read_text(encoding="utf-8").splitlines():
            if "=" in linea and not linea.lstrip().startswith("#"):
                clave, valor = linea.split("=", 1)
                os.environ.setdefault(clave.strip(), valor.strip())


def env_bool(nombre, defecto=False):
    return os.environ.get(nombre, str(defecto)).strip().lower() in ("1", "true", "si", "sí", "yes")


def env_lista(nombre, defecto=""):
    return [v.strip() for v in os.environ.get(nombre, defecto).split(",") if v.strip()]


_leer_env_local()

ENTORNO = os.environ.get("ENTORNO", "desarrollo")
PRODUCCION = ENTORNO == "produccion"
DEBUG = env_bool("DJANGO_DEBUG", False) and not PRODUCCION

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "")
if not SECRET_KEY or (PRODUCCION and SECRET_KEY.startswith("cambiar")):
    raise ImproperlyConfigured("Define DJANGO_SECRET_KEY con un valor aleatorio propio (ver .env.example).")

# localhost: la comprobación de salud de Docker se hace desde dentro del contenedor.
ALLOWED_HOSTS = [*env_lista("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1"), "localhost"]
CSRF_TRUSTED_ORIGINS = env_lista("DJANGO_CSRF_TRUSTED_ORIGINS", "http://localhost:8080,http://localhost:5173")

INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.staticfiles",
    "rest_framework",
    "drf_spectacular",
    "drf_spectacular_sidecar",
    "nucleo",
    "cuentas",
    "contenidos",
    "evaluaciones",
    "aprendizaje",
    "clases",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates", "APP_DIRS": True}]

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ.get("POSTGRES_DB", "mathpro"),
        "USER": os.environ.get("POSTGRES_USER", "mathpro"),
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD", ""),
        "HOST": os.environ.get("POSTGRES_HOST", "127.0.0.1"),
        "PORT": os.environ.get("POSTGRES_PORT", "5432"),
        "CONN_MAX_AGE": 60,
    }
}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Caché compartida entre procesos: la usan los límites de intentos de acceso.
CACHES = {"default": {"BACKEND": "django.core.cache.backends.db.DatabaseCache", "LOCATION": "cache_django"}}

AUTH_USER_MODEL = "cuentas.Usuario"
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "es-pe"
TIME_ZONE = "America/Lima"
USE_TZ = True

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_ROOT = BASE_DIR / "media"
# Con Nginx delante, Django autoriza la descarga y Nginx envía el archivo.
USAR_X_ACCEL = env_bool("USAR_X_ACCEL")
TAMANO_MAXIMO_RECURSO_MB = int(os.environ.get("TAMANO_MAXIMO_RECURSO_MB", "200"))
DATA_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024

# Sesiones y cabeceras
HTTPS = env_bool("HTTPS", PRODUCCION)
SESSION_COOKIE_AGE = int(os.environ.get("SESION_MINUTOS", "240")) * 60
SESSION_SAVE_EVERY_REQUEST = True
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_SECURE = HTTPS
CSRF_COOKIE_SECURE = HTTPS
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "DENY"
if HTTPS:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_HSTS_SECONDS = 31536000

# Proxies de confianza delante de Django; Nginx agrega la IP real al final de X-Forwarded-For.
PROXIES_CONFIABLES = int(os.environ.get("PROXIES_CONFIABLES", "0"))

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["nucleo.autenticacion.SesionConClaveVigente"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "nucleo.paginacion.Paginacion",
    "EXCEPTION_HANDLER": "nucleo.errores.manejar_error",
    "NUM_PROXIES": PROXIES_CONFIABLES or None,
}
SPECTACULAR_SETTINGS = {
    "TITLE": "API de MathPro",
    "DESCRIPTION": "Aprendizaje adaptativo y seguimiento de competencias matemáticas.",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "SERVE_PERMISSIONS": ["nucleo.permisos.EsPersonal"],
    "SWAGGER_UI_DIST": "SIDECAR",
    "SWAGGER_UI_FAVICON_HREF": "SIDECAR",
    "REDOC_DIST": "SIDECAR",
}

# Tutor virtual: sin proveedor configurado funciona el modo por reglas.
DEMO_CLAVE = os.environ.get("DEMO_CLAVE", "").strip()
TUTOR_PROVEEDOR = os.environ.get("TUTOR_PROVEEDOR", "").strip().lower()
TUTOR_API_KEY = os.environ.get("TUTOR_API_KEY", "").strip()
TUTOR_MODELO = os.environ.get("TUTOR_MODELO", "").strip()
TUTOR_URL = os.environ.get("TUTOR_URL", "").strip()
# Segundo proveedor, con la API de chat de OpenAI: responde cuando el primero falla o agota su cupo.
TUTOR_RESPALDO_API_KEY = os.environ.get("TUTOR_RESPALDO_API_KEY", "").strip()
TUTOR_RESPALDO_URL = os.environ.get("TUTOR_RESPALDO_URL", "").strip()
TUTOR_RESPALDO_MODELO = os.environ.get("TUTOR_RESPALDO_MODELO", "").strip()
TUTOR_RESPALDO_MODELO_FOTO = os.environ.get("TUTOR_RESPALDO_MODELO_FOTO", "").strip()

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"simple": {"format": "{asctime} {levelname} {name}: {message}", "style": "{"}},
    "handlers": {"consola": {"class": "logging.StreamHandler", "formatter": "simple"}},
    "root": {"handlers": ["consola"], "level": "INFO"},
}
