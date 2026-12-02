# Runbook — incidente 503 en el centro de spa `centro-de-spa-servic`

## Síntoma

La aplicación del centro de spa (reservas, terapeutas, servicios y membresías) responde
`503 Service Unavailable` en `http://centro-de-spa-servic.localhost:8896/api/health`.
El proxy sigue en pie, pero la API no puede atender; las reservas del día y las altas de
membresías quedan bloqueadas. El marcador puede mostrar el contenedor como unhealthy.

## Verificación

1. `docker compose ps -a` para ver si `app`, `db` y `proxy` están arriba y si `app` está
   `healthy`; revisar el estado del healthcheck.
2. `docker compose logs --tail=100 app` y `docker compose logs --tail=100 db` buscando
   errores de conexión, `psycopg.OperationalError`, credenciales o falta de espacio.
3. Probar la base: `docker compose exec db pg_isready -U centro_de_spa_servic_app -d centro_de_spa_servic`
   y una consulta `SELECT count(*) FROM reservas;`.
4. Probar la API por dentro (`docker compose exec app python -c ...`) y a través del proxy
   con `curl -i http://centro-de-spa-servic.localhost:8896/api/health`.
5. Revisar `docker system df` y los logs del proxy por si el fallo es de recursos o de red.

## Acciones

- Si la base está caída, levantarla con `docker compose up -d db` y esperar el healthcheck;
  si el volumen está corrupto, restaurar el último respaldo restic en una base limpia.
- Si la app perdió la conexión, recrearla con `docker compose up -d --force-recreate app`
  y confirmar que `DATABASE_URL` apunta a `db`, no a `localhost`.
- Si el fallo coincide con un despliegue, hacer rollback a la imagen y versión anteriores
  (`APP_VERSION=1.0.0`) y retirar la migración problemática antes de reintentar.
- Si el disco está lleno, liberar espacio seguro (imágenes viejas, logs rotados) y ampliar
  el volumen; no borrar el volumen de PostgreSQL.
- Si nada de lo anterior funciona en 15 minutos, escalar al responsable de guardia.

## Escalamiento

Escalar al SRE de guardia y al dueño del servicio de reservas si el 503 dura más de 15
minutos o afecta a clientes en horario de apertura. Aportar hora de inicio, síntomas,
acciones realizadas, logs y el RTO estimado. Si hay pérdida de datos, avisar también al
responsable de privacidad del centro de spa.

## Cierre

Confirmar `200` y `{"status":"ok"}` en `/api/health`, probar una reserva de extremo a
extremo, revisar que no hay errores nuevos en los logs durante 10 minutos y registrar el
incidente en la bitácora con causa raíz, tiempo de detección, tiempo de recuperación (RTO)
y acciones preventivas. Programar una revisión del runbook y una prueba de restauración.
