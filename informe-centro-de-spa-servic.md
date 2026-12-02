# Informe Operación Go-Live — Centro de spa -> Servicios de masajes y estética, terapeutas, reservas, membresías

- Slug: `centro-de-spa-servic`
- Inicio: 2026-12-02 12:48 · Informe: 2026-12-02 13:34
- XP: 1100 · Nivel: Guardián del Go-Live
- RTO del jefe: 0 min 13 s
- Huella de la base: 32344e9c906af3c4
- Volumen de datos creado: 2026-12-02T18:22:04Z

| # | Misión | Semana | Superada | Pistas |
|---|---|---|---|---|
| 1 | Reconocimiento | S1 | 2026-12-02 13:22 | 0 |
| 2 | Datos del dominio | S2 | 2026-12-02 13:23 | 0 |
| 3 | Liberación | S4 | 2026-12-02 13:23 | 0 |
| 4 | Dominio y proxy | S3 | 2026-12-02 13:23 | 0 |
| 5 | Configuración y pruebas | S5 | 2026-12-02 13:23 | 0 |
| 6 | Seguridad y respaldo | S6 | 2026-12-02 13:27 | 0 |
| 7 | Despliegue con rollback | S7 | 2026-12-02 13:29 | 0 |
| 8 | Mantenimiento | S8 | 2026-12-02 13:23 | 0 |
| 9 | Jefe final | S1-S8 | 2026-12-02 13:33 | 0 |

## Insignias

- 🛰️ Explorador
- 🧬 Arquitecto de datos
- 📦 Liberador
- 🌐 Domador de DNS
- 🩺 Médico de guardia
- 🔐 Guardián de secretos
- ⏪ Viajero en el tiempo
- 🧰 Mecánico
- 👾 Matajefes
- 🎯 Francotirador (3 misiones sin pistas)
- ⚡ Relámpago (jefe en menos de 10 min)
- 🔎 Auditor (auditoría de dependencias)
- 📓 Cronista (bitácora completa)

## Bitácora — Centro de spa -> Servicios de masajes y estética, terapeutas, reservas, membresías

Escribe en cada sección al menos 15 palabras **tuyas** sobre lo que hiciste, con datos de tu
dominio. Las líneas que empiezan con `>` son la guía y no cuentan. `./reto verificar` no da
por superada una misión con su sección vacía.

### Misión 1 — Reconocimiento

Ejecuté el script de requisitos en mi equipo Windows con Git Bash y Docker Desktop 29.5.2. La salida completa está en `partida/evidencias/requisitos.txt`: 28 procesadores, 32 GB de RAM, 723 GB libres, arquitectura x86_64, Docker y puertos 80/443 libres; el único requisito que no cumple es el sistema operativo Ubuntu, porque Git Bash no tiene `/etc/os-release`. El recurso más justo es el sistema operativo, no el hardware. Con 32 GB de RAM y 723 GB de disco el centro de spa podría atender la temporada alta sin problemas y los contenedores de reservas, terapeutas y membresías tendrían margen; para producción usaría una VM Ubuntu 24.04 y reservaría CPU y RAM para PostgreSQL y la app.

### Misión 2 — Datos del dominio

Creé `reservas` como entidad central del centro de spa porque cada fila une cliente, servicio, terapeuta, fecha, hora y estado; sin reserva no hay agenda ni ingreso. La tabla tiene siete columnas y seis filas sintéticas. Para comprobar que una migración real no pierde filas compararía el `count(*)` y un checksum de cada tabla antes y después, la aplicaría primero en una copia (`reto_prueba`) y revisaría que la app siga leyendo las mismas reservas antes de tocar producción.

### Misión 3 — Liberación

La trampa estaba en `.env`: `POSTGRES_HOST=localhost` hacía que el contenedor de la app buscara PostgreSQL dentro de sí mismo, no en el servicio `db`. Lo diagnostiqué con `docker compose ps -a` y `docker compose logs app`, donde aparecía el fallo de conexión, y lo confirmé comparando la URL con el nombre del servicio. Cambié el valor a `db`, ejecuté `docker compose up -d --build app` y comprobé `/api/version` y que la migración 002 quedara registrada.

### Misión 4 — Dominio y proxy

En el proxy, el `Caddyfile` tenía el host escrito como `centro-de-spa-servic.locahost`, así que el navegador no resolvía el nombre correcto. Lo comparé con la ficha y lo corregí a `centro-de-spa-servic.localhost`, manteniendo `reverse_proxy app:8000`; recargué Caddy y verifiqué `/api/health` con `curl --resolve`. Para producción usaría `reservas.centrospa.example` con un registro DNS `A` (o `CNAME` si uso un balanceador) hacia la IP del proxy.

### Misión 5 — Configuración y pruebas

El contenedor no estaba sano porque el `healthcheck` de `compose.yaml` ejecutaba `curl`, que no existe en la imagen `python:3.13-slim`; Docker lo marcaba unhealthy aunque la app respondiera. Quité ese override para usar el `HEALTHCHECK` de la imagen, que llama a `/api/health` con `urllib`, y esperé a que estuviera healthy. Como prueba de humo de mi dominio agregaría una consulta a `reservas` para confirmar que las seis filas siguen ahí y una reserva sintética con un terapeuta y una fecha futura, además del health, la versión y el alta de un libro de la app de referencia.

### Misión 6 — Seguridad y respaldo

Saqué la contraseña de PostgreSQL de `compose.yaml` y la dejé en `.env` como `POSTGRES_PASSWORD`; Compose la inyecta en la base y en `DATABASE_URL`, y `.env` no se versiona. Creé `respaldo_centro_de_spa_servic` con LOGIN y solo `SELECT` sobre tablas y secuencias, sin INSERT, para que un volcado no pueda modificar reservas ni membresías. Haría un respaldo completo diario, uno antes de cada despliegue y guardaría 30 días; probaría la restauración al menos una vez al mes.

### Misión 7 — Despliegue con rollback

La 1.0.1 falló porque `003_mejora.sql` decía `NOT NUL` en vez de `NOT NULL`; la transacción se revirtió y la app no arrancó. Lo leí en `docker compose logs app`, volví a `APP_VERSION=1.0.0`, quité `003_mejora.sql` de `migraciones/` y levanté de nuevo la imagen publicada en el registro; el rollback me llevó unos minutos. Para la próxima validaría la migración en una base efímera en CI y ensayaría el rollback antes del despliegue.

### Misión 8 — Mantenimiento

Puse `max-size: 10m` y `max-file: 3` al servicio `app` para acotar el disco y conservar tres archivos rotados, suficiente para investigar un incidente sin llenar el servidor. Cada semana programaría una revisión de logs y espacio, `VACUUM (ANALYZE)` en PostgreSQL, una prueba de restauración restic y la actualización controlada de imágenes; el runbook cubre el 503 en `/api/health` con verificación, acciones, escalamiento y cierre.

### Misión 9 — Jefe final

El RTO medido fue de 13 segundos (0 min 13 s): invoqué al jefe una sola vez, detuve la app, restauré el último volcado restic con `pg_restore --clean --if-exists` y la volví a arrancar; la huella coincidió con la de antes del ataque y las seis reservas volvieron. Si el respaldo fuera de ayer habría perdido todas las reservas y membresías del día. Cambiaría el plan para incluir WAL/PITR, respaldos más frecuentes y pruebas de restauración mensuales.

Sello: a823372be40f6da1698a2c40e31dc250
