# Mantenimiento

## Respaldos

**Se hacen solos.** El servicio `respaldos` crea uno al día (`auto-AAAAMMDD-HHMMSS`) en `database/respaldos` y borra los automáticos con más de 30 días. Si el equipo estuvo apagado, lo hace al encenderlo. Si uno falla, no borra los anteriores; lo ves con `docker compose logs respaldos`.

Por defecto quedan en el mismo equipo: si se malogra, se pierden. Pon en `RESPALDOS_DIR` (`.env`) una carpeta de otro disco y ejecuta `docker compose up -d`. Una carpeta sincronizada con la nube también sirve, pero contiene datos de menores: cífrala.

Para hacer uno en cualquier momento, por ejemplo antes de actualizar:

```powershell
.\scripts\respaldar.ps1                                                      # Windows
.\scripts\restaurar.ps1 database\respaldos\mathpro-AAAAMMDD-HHMMSS.dump
```
```sh
sh scripts/respaldar.sh                                                      # Linux
sh scripts/restaurar.sh database/respaldos/mathpro-AAAAMMDD-HHMMSS.dump
```

Cada respaldo son dos archivos con el mismo nombre: `.dump` (base de datos) y `.tgz` (materiales subidos). Guárdalos juntos.

- **Restaurar reemplaza todo lo actual.** Pide escribir `RESTAURAR` y comprueba que el archivo sea legible antes de borrar nada.
- Contienen datos personales y contraseñas cifradas: guárdalos cifrados y fuera del servidor.
- Conserva, por ejemplo, 7 diarios y 4 semanales. Los hechos a mano no se eliminan solos.
- Prueba una restauración cada cierto tiempo. Un respaldo que nunca se restauró no es seguro.
- El `.env` no se incluye: guárdalo aparte en un lugar seguro.

## Actualizar

```powershell
.\scripts\respaldar.ps1
git pull
docker compose up -d --build
```

Las migraciones se aplican solas. Para volver atrás: recupera el código anterior y restaura el respaldo.

Dependencias: revisa las actualizaciones de seguridad de Django 5.2 (versión con soporte extendido), PostgreSQL 17 y Node. Sube la versión en `requirements.txt` o `package.json`, ejecuta las [pruebas](plan-pruebas.md) y despliega.

## Órdenes de administración

| Orden | Para qué |
|---|---|
| `sembrar_contenido` | Carga lo que falte del contenido inicial. Corre en cada arranque. |
| `generar_alertas` | Alertas de calendario. El servidor la repite solo cada 6 horas. |
| `depurar_datos [--simular]` | Elimina sesiones, mensajes del tutor y auditoría que superan el plazo. |
| `cargar_demo` | Demostración. No funciona en producción. |
| `createsuperuser` | Administrador general. |
| `changepassword <usuario>` | Recupera el acceso del administrador. |

Se ejecutan con `docker compose exec backend python manage.py <orden>`.

## Documentación de la base

Después de cambiar un modelo:

```powershell
cd backend
.venv\Scripts\python manage.py makemigrations
.venv\Scripts\python ..\scripts\documentar_bd.py
```

## Diagnóstico

| Comprobación | Orden |
|---|---|
| Estado | `docker compose ps` |
| Salud de la API y la base | abrir `/api/salud` |
| Errores | `docker compose logs --since 1h backend` |
| Espacio | `docker system df` |

## Baja de datos

- De una persona: **Usuarios → Retirar datos personales**.
- Por antigüedad: parámetro *Meses que se conservan…* y `depurar_datos`.
- De toda la instalación: `docker compose down -v`, y elimina también los respaldos. No se puede deshacer.

Los respaldos anteriores siguen conteniendo a quien fue anonimizado después: aplícales un plazo de eliminación.
