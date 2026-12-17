# Instalación en Windows

## Opción A: con Docker (recomendada)

1. Instala [Docker Desktop](https://www.docker.com/products/docker-desktop/) y ábrelo. Espera a que indique que está en ejecución.
2. Abre PowerShell en la carpeta del proyecto y crea la configuración:
   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```
   Cambia `DJANGO_SECRET_KEY`, `POSTGRES_PASSWORD` y `DEMO_CLAVE` (mínimo 10 caracteres). Hazlo **antes** del primer arranque: PostgreSQL toma su clave solo al crear la base.
3. Inicia el sistema:
   ```powershell
   docker compose up --build -d
   docker compose ps
   ```
4. Abre http://localhost:8080 e ingresa con una [cuenta de demostración](../README.md#cuentas-de-demostración).

Para ver qué está pasando: `docker compose logs -f backend`. Para detener: `docker compose down`.

### Usarlo desde tabletas y teléfonos de la misma red

1. Averigua la dirección del equipo con `ipconfig` (por ejemplo `192.168.1.20`).
2. En `.env`:
   ```
   PUERTO_WEB=0.0.0.0:8080
   DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,192.168.1.20
   DJANGO_CSRF_TRUSTED_ORIGINS=http://localhost:8080,http://192.168.1.20:8080
   ```
3. Ejecuta `docker compose up -d` y permite el puerto 8080 en el Firewall de Windows solo para redes privadas.

Sin HTTPS, las contraseñas viajan sin cifrar por esa red. Úsalo así solo con datos ficticios.

## Opción B: modo de desarrollo

Requiere Python 3.12, Node.js 24 y Docker para PostgreSQL (o un PostgreSQL 17 propio, ver [configuración](configuracion.md)).

```powershell
docker compose up -d db

cd backend
py -3.12 -m venv .venv
.venv\Scripts\pip install -r requirements-dev.txt
$env:DJANGO_DEBUG = '1'
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py createcachetable
.venv\Scripts\python manage.py sembrar_contenido
.venv\Scripts\python manage.py cargar_demo
.venv\Scripts\python manage.py runserver
```

En otra ventana:

```powershell
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173. Vite envía las peticiones `/api` al puerto 8000.

## Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| `Cannot connect to the Docker daemon` | Docker Desktop está cerrado. Ábrelo y espera. |
| `Copia .env.example como .env…` | Falta el archivo `.env`. |
| `port is already allocated` | Otro programa usa el puerto. Cambia `PUERTO_WEB` (por ejemplo `127.0.0.1:8090`) y agrega ese origen a `DJANGO_CSRF_TRUSTED_ORIGINS`; o `POSTGRES_PORT` si el choque es en 5433. |
| `web` no arranca todavía | Espera a que `backend` termine de crear los datos. Mira `docker compose logs -f backend`. |
| `password authentication failed` | Cambiaste `POSTGRES_PASSWORD` después de crear la base. Vuelve a la anterior o cámbiala también dentro de PostgreSQL ([configuración](configuracion.md#cambiar-la-contraseña)). |
| Al ingresar aparece un error de verificación (CSRF) | La dirección del navegador no está en `DJANGO_CSRF_TRUSTED_ORIGINS`. |
| PowerShell no permite ejecutar los scripts | `powershell -ExecutionPolicy Bypass -File scripts\respaldar.ps1` |
