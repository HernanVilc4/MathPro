# Despliegue

Para un servidor de la institución o contratado. No publiques el sistema con datos de menores sin la autorización institucional y familiar.

## Servidor

Linux con Docker Engine y Compose, 2 núcleos, 4 GB de RAM y 20 GB de disco como punto de partida para una institución. Prueba de carga del 30/12/2026, simulada en un equipo local con 30 estudiantes que rinden a la vez el pretest de 40 preguntas: con 1 núcleo, entrar todos juntos tarda unos 19 s y entregar juntos hasta 14 s; con 2 núcleos, 8 s y 6 s. Si entran a lo largo de un minuto, 1 núcleo basta (5 s). Nadie perdió respuestas y la memoria no pasó de 0.5 GB. Un servidor contratado puede ser más lento: con un núcleo a poco más de la mitad de esa velocidad, entrar juntos tardó 50 s.

## Pasos

1. Copia el proyecto y crea `.env`:
   ```
   ENTORNO=produccion
   DJANGO_DEBUG=0
   DJANGO_SECRET_KEY=<aleatoria>
   DJANGO_ALLOWED_HOSTS=mathpro.tucolegio.edu.pe
   DJANGO_CSRF_TRUSTED_ORIGINS=https://mathpro.tucolegio.edu.pe
   HTTPS=1
   PROXIES_CONFIABLES=2
   PUERTO_WEB=127.0.0.1:8080
   POSTGRES_PASSWORD=<aleatoria>
   CARGAR_DEMO=0
   DEMO_CLAVE=
   ```
2. `docker compose up -d --build`
3. Crea al administrador general: `docker compose exec backend python manage.py createsuperuser`
4. Coloca delante un proxy con certificado. Con [Caddy](https://caddyserver.com/) basta este `Caddyfile`, que obtiene y renueva el certificado solo:
   ```
   mathpro.tucolegio.edu.pe {
       reverse_proxy 127.0.0.1:8080
   }
   ```
5. Programa las tareas de la sección siguiente.

```mermaid
flowchart LR
    I((Internet)) -->|443| C[Proxy con certificado]
    subgraph Servidor
        C -->|127.0.0.1:8080| W[web] --> B[backend] --> D[(db)]
        T[Tareas programadas] --> B
        T --> R[[Respaldos]]
    end
    R -->|copia cifrada| E[(Otro lugar)]
```

## Tareas programadas

El respaldo diario y las alertas (al iniciar y cada 6 horas) funcionan solos: [mantenimiento](mantenimiento.md#respaldos). Solo falta programar la depuración mensual, que borra datos antiguos según *Meses que se conservan*. `crontab -e` en el servidor:

```cron
0 3 1 * *  cd /srv/mathpro && docker compose exec -T backend python manage.py depurar_datos
```

En Windows, créala en el Programador de tareas.

## Lista de comprobación

- [ ] `ENTORNO=produccion` y claves nuevas, distintas de las del ejemplo
- [ ] Se entra por HTTPS y HTTP redirige
- [ ] `docker compose exec backend python manage.py check --deploy`: solo son esperables los avisos `drf_spectacular.W001` (documentación de la API) y `security.W005`, `W008` y `W021` (la redirección la hace el proxy; subdominios y lista de precarga de HSTS dependen de tu dominio)
- [ ] No existen cuentas `*.demo`
- [ ] Puertos 5433 y 8080 inaccesibles desde fuera
- [ ] Respaldo creado **y restaurado** en otro equipo
- [ ] Preguntas y lecciones aprobadas por docentes, y *Impedir evaluaciones con preguntas sin aprobar* activado
- [ ] Autorizaciones reunidas y plazo de conservación acordado
- [ ] Si se activa la IA del tutor: informada a la institución y a las familias

## Tutor con IA (opcional)

Define `TUTOR_PROVEEDOR` y `TUTOR_API_KEY` y reinicia con `docker compose up -d`. Se envían el tema, el nivel y la consulta después de quitar nombre, usuario, correo y números largos. Esa limpieza reduce el riesgo, pero no puede reconocer todo lo que alguien escriba. Si el proveedor falla, responde el tutor por reglas. Tiene costo según el proveedor.

La IA también permite que el estudiante envíe una **foto de su procedimiento**. El modelo elegido debe aceptar imágenes. La foto se reduce, pierde sus metadatos (ubicación, equipo) y se envía junto con el ejercicio; MathPro no la guarda, solo la respuesta. No se puede borrar automáticamente un nombre o un rostro que aparezca en la imagen: inclúyelo en la información a las familias. Cada estudiante tiene un límite diario (10 respuestas y 3 fotos, editable en Parámetros); fija además un límite de gasto en el proveedor.
