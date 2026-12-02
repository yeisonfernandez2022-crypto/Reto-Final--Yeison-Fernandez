# Reto Final — Operación Go-Live

**Dominio:** Centro de spa → Servicios de masajes y estética, terapeutas, reservas, membresías

**Resultado:** 9/9 misiones · 1100 XP · nivel **Guardián del Go-Live** · RTO del jefe final **0 min 13 s**

**Informe sellado:** [`informe-centro-de-spa-servic.md`](informe-centro-de-spa-servic.md)

**Sello:** `a823372be40f6da1698a2c40e31dc250`

## Contenido

Este repositorio contiene el contenido completo de `bootcamp/reto-final` una vez jugado:

- `README.md`: instrucciones originales del reto.
- `misiones/`: enunciados de las 9 misiones.
- `plantilla/`: plantilla base de la partida.
- `presentacion.html` y `rubrica-evaluacion.md`: material de arranque y evaluación.
- `marcador/index.html`: marcador web del reto.
- `reto`: CLI del reto.
- `informe-centro-de-spa-servic.md`: entrega final generada con `./reto informe`.
- `partida/`: partida resuelta:
  - `bitacora.md`: bitácora de las 9 misiones con datos del dominio.
  - `runbook.md`: runbook del incidente 503 en `/api/health`.
  - `migraciones/002_reservas.sql`: tabla principal del dominio, `reservas`, con 6 filas sintéticas.
  - `evidencias/`: requisitos, prueba de humo y auditoría de dependencias.
  - `entrega-1.0.1/003_mejora.sql`: migración defectuosa usada para el rollback.
  - `compose.yaml`, `Dockerfile`, `caddy/Caddyfile`: configuración corregida.
  - `.reto/` y `marcador/`: estado saneado de las misiones.
- `partida/.env.example`: variables necesarias con valores de ejemplo.

## App adaptada al dominio

La app de referencia vive ahora en `referencia/` y está adaptada al centro de spa:

- El frontend muestra la agenda de **reservas**, con cliente, servicio, terapeuta, fecha, hora y estado.
- La API expone `GET/POST /api/reservas`.
- Se mantiene `GET/POST /api/libros` por compatibilidad con las pruebas históricas del bootcamp.
- La migración `referencia/api/migrations/002_reservas.sql` crea la tabla del dominio; en `partida/` también está la migración del reto.

Para reconstruir la app desde la raíz del repositorio:

```bash
docker build -t reto-base:1 referencia
cd partida
docker compose build app
docker compose up -d app
```

La app queda en `http://centro-de-spa-servic.localhost:8896`.

## Cómo validar

Desde la raíz del repositorio:

```bash
bash ./reto sello informe-centro-de-spa-servic.md
bash ./reto verificar
bash ./reto estado
```

Debe mostrar el sello válido, las 9 misiones superadas, 1100 XP y todas las insignias. Las misiones ya están marcadas, así que `verificar` y `estado` no necesitan Docker; `sello` solo comprueba la integridad del informe.

## Nota sobre secretos y app de referencia

La carpeta `partida/` se publica **saneada**: no se incluyen `.env`, el repositorio de respaldos `partida/respaldos/` (restic) ni el directorio vacío `partida/respaldos;R`. `partida/.reto/config` conserva el estado del reto, pero con `CLAVE=` vacío. El archivo `partida/.env.example` muestra las variables necesarias con valores de ejemplo.

El `.gitignore` raíz se adaptó para no ocultar el informe ni la partida; el `.gitignore` original de `reto-final` excluía precisamente esos dos elementos.

La interfaz que aparece al desplegar ya está adaptada al dominio del centro de spa: muestra la agenda de reservas y permite crear nuevas reservas. La tabla `libros` y sus endpoints se conservan solo para no romper las pruebas de humo históricas del bootcamp.

El informe no debe editarse después de la entrega: cualquier cambio invalida el sello.
