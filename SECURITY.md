# Seguridad

FotoCinema 404 es una app web estática.

## Privacidad

- No usa backend.
- No usa claves API.
- No envía fotos, vídeos ni música a servidores externos.
- Guarda proyectos localmente con IndexedDB.

## Medidas incluidas

- CSP en `index.html`.
- Sanitizado de HTML en exportaciones.
- Neutralización básica de fórmulas peligrosas en CSV.
- Sin dependencias externas obligatorias.

## Límites

Los archivos importados quedan en el navegador del usuario. Si comparte un `.f404.json`, `.html` o `.zip`, ese archivo puede contener sus medios.
