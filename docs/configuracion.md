# Configuración: PostgreSQL y variables de entorno

## Variables de entorno

Se leen de `.env`, que no se versiona. `.env.example` es la plantilla.

| Variable | Valor del ejemplo | Uso |
|---|---|---|
| `ENTORNO` | `desarrollo` | `produccion` impide cargar la demostración, exige una clave secreta propia y activa HTTPS por defecto. |
| `DJANGO_DEBUG` | `0` | `1` solo al desarrollar: muestra detalles internos ante un error. |
| `DJANGO_SECRET_KEY` | por cambiar | Firma las sesiones. `python -c "import secrets; print(secrets.token_urlsafe(50))"` |
| `DJANGO_ALLOWED_HOSTS` | `localhost,127.0.0.1` | Nombres con los que se accede al sitio. |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | `http://localhost:8080,…` | Orígenes completos, con esquema y puerto. |
| `HTTPS` | `0` | `1`: cookies seguras y HSTS. |
| `SESION_MINUTOS` | `240` | Minutos sin actividad para cerrar la sesión. |
| `PROXIES_CONFIABLES` | 1 en Docker | Cuántos proxies hay delante de Django. Con uno externo delante de `web`, `2`. Influye en el límite de intentos por IP. |
| `PUERTO_WEB` | `127.0.0.1:8080` | Dirección y puerto publicados. |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | `mathpro`, … | Base de datos. |
| `RESPALDOS_DIR` | `./database/respaldos` | Carpeta de los respaldos diarios. Conviene otro disco |
| `POSTGRES_HOST`, `POSTGRES_PORT` | `127.0.0.1`, `5433` | Para ejecutar Django fuera de Docker. `POSTGRES_PORT` también es el puerto que publica `db`. |
| `CARGAR_DEMO`, `DEMO_CLAVE` | `1`, … | Demostración y su contraseña (10 caracteres o más). |
| `TUTOR_PROVEEDOR` | vacío | `anthropic`, `openai` (o cualquier API compatible, incluso local) o vacío para el tutor por reglas. |
| `TUTOR_API_KEY`, `TUTOR_MODELO`, `TUTOR_URL` | vacío | Datos del proveedor. La clave solo existe en el servidor. Sirven para el tutor, la foto del procedimiento, **Generar preguntas** con IA y los botones de IA del docente ([manual](manual-docente.md#ayuda-de-la-inteligencia-artificial)). Con Anthropic, los recuadros sobre la foto del procedimiento necesitan un modelo Claude 4.7 o posterior; con uno anterior solo hay explicación. |
| `TUTOR_RESPALDO_API_KEY`, `TUTOR_RESPALDO_URL`, `TUTOR_RESPALDO_MODELO`, `TUTOR_RESPALDO_MODELO_FOTO` | sin clave, no se usa | Segundo proveedor, con API compatible con OpenAI (en `.env.example`, Groq). Responde cuando el principal falla o agota su cupo, con el tiempo que quede de la consulta; si el principal agotó el tiempo, no se intenta. Recibe lo mismo que el principal. Medido con la cuenta gratuita de Groq (2026-12-31): 100 consultas al día y 8 000 tokens por minuto en el modelo de texto; el de fotos escribe solo 1 000 tokens por minuto, que alcanza para revisar cerca de una foto de procedimiento por minuto, pero no para «Desde una foto». |
| `TAMANO_MAXIMO_RECURSO_MB` | `200` | Tamaño máximo por material. Nginx acepta hasta 210 MB (`client_max_body_size` en `frontend/nginx.conf`). |
| `TRABAJADORES` | 3 | Procesos de Gunicorn. |

Después de cambiar `.env`: `docker compose up -d`.

Los parámetros pedagógicos (umbrales, reglas, alertas, retención) no están aquí: se cambian en la plataforma, en **Parámetros**.

## PostgreSQL

Con Docker no hay que instalar nada. Para entrar a la consola:

```powershell
docker compose exec db sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB'
```

Con pgAdmin o DBeaver: host `127.0.0.1`, puerto `5433` y los datos de `.env`.

### Con un PostgreSQL propio

Versión 15 o superior (probado con la 17):

```sql
CREATE ROLE mathpro LOGIN PASSWORD 'tu-clave';
CREATE DATABASE mathpro OWNER mathpro ENCODING 'UTF8';
```

Para las pruebas automáticas el rol necesita además `ALTER ROLE mathpro CREATEDB;`. Ajusta `POSTGRES_HOST` y `POSTGRES_PORT` y sigue el [modo de desarrollo](instalacion-windows.md#opción-b-modo-de-desarrollo).

### Cambiar la contraseña

`POSTGRES_PASSWORD` solo se aplica al crear la base. Después:

```powershell
docker compose exec db sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB -c "\password"'
```

Escribe la misma clave en `.env` y ejecuta `docker compose up -d`.
