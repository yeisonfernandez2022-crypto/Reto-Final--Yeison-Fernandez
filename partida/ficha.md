# Ficha de misión — Centro de spa -> Servicios de masajes y estética, terapeutas, reservas, membresías

| Dato | Valor |
|---|---|
| Dominio | Centro de spa -> Servicios de masajes y estética, terapeutas, reservas, membresías |
| Identificador (slug) | `centro-de-spa-servic` |
| Base de datos | `centro_de_spa_servic` |
| Usuario dueño de la base | `centro_de_spa_servic_app` |
| Contraseña de la base | está en `compose.yaml` (misión 6: sácala de ahí) |
| Tu app a través del proxy | http://centro-de-spa-servic.localhost:8896 |
| Marcador web | http://marcador.localhost:8896 |
| Registro de imágenes | `localhost:9896` |
| Rol de respaldo (misión 6) | `respaldo_centro_de_spa_servic` |
| Repositorio restic (misión 6) | `respaldos/restic` (contraseña: `RESTIC_PASSWORD` en `.env`) |
| Rotación de logs (misión 8) | `max-size: 10m`, `max-file: 3` |
| Incidente del runbook (misión 8) | la app responde 503 en /api/health |
