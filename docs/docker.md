# Docker

`docker-compose.yml` define cuatro servicios y tres volúmenes.

```mermaid
flowchart LR
    N[Navegador] -->|8080| W[web<br>Nginx + React]
    W -->|/api| B[backend<br>Gunicorn + Django]
    B --> D[(db<br>PostgreSQL 17)]
    B -. escribe .-> A[[archivos]]
    W -. lee .-> A
    B -. escribe .-> S[[estaticos]]
    W -. lee .-> S
    D --- V[[datos_postgres]]
```

| Servicio | Imagen | Puerto en el equipo |
|---|---|---|
| `web` | Se construye con `frontend/Dockerfile` | `PUERTO_WEB`, por defecto `127.0.0.1:8080` |
| `backend` | Se construye con `backend/Dockerfile`, sin usuario root | Ninguno: solo se llega por `web` |
| `db` | `postgres:17-alpine` | `127.0.0.1:5433`, para desarrollo y herramientas |
| `respaldos` | `postgres:17-alpine` | Ninguno: guarda un respaldo diario en `RESPALDOS_DIR` |

Al iniciar, `backend` aplica migraciones, reúne estáticos, carga el contenido inicial y, si corresponde, la demostración. Todos esos pasos se pueden repetir sin duplicar datos.

## Órdenes habituales

```powershell
docker compose up -d --build           # iniciar o actualizar tras cambiar el código
docker compose ps                      # estado
docker compose logs -f backend         # registros
docker compose exec backend python manage.py createsuperuser
docker compose restart backend         # reiniciar un servicio
docker compose down                    # detener y conservar los datos
docker compose down -v                 # BORRA la base y los archivos subidos
```

`down -v` no se puede deshacer. Haz antes un [respaldo](mantenimiento.md#respaldos).

## Recrear la demostración

```powershell
docker compose down -v
docker compose up -d --build
```
