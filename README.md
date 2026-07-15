# FotoCinema 404 · Memories Studio Web

**Versión:** 1.9.1-premium-ii  
**Tipo:** app web estática para GitHub Pages  
**Autor:** I. Roig

FotoCinema 404 es un estudio web offline para crear pases de recuerdos con fotos, vídeos, títulos, música, transiciones, skins visuales y exportaciones portables. Esta versión Premium incorpora un rediseño visual completo con lenguaje de cine: tipografía display serif en títulos y marca, línea de tiempo con estética de tira de película, escenario con bisel de pantalla y luz de proyector, y contraste WCAG AA verificado en los 12 skins. Mantiene la zona central de importación, el overlay global de arrastre, la guía rápida y la exportación organizada.

## Flujo de uso

1. Arrastra fotos o vídeos sobre la tarjeta central, el panel lateral o cualquier zona de la app.
2. Ordena las escenas en la línea de tiempo.
3. Personaliza título, subtítulo, duración, encuadre y transición.
4. Elige una skin y añade música.
5. Presenta o exporta.

## Funciones principales

- Drag & drop global para importar fotos y vídeos desde cualquier zona de la app.
- Tarjeta central explícita: “Arrastra aquí tus fotos y vídeos”.
- Overlay visual al arrastrar archivos, con contador aproximado de archivos.
- Drag & drop para ordenar escenas en escritorio.
- Botones de orden para móvil/tablet.
- Reproductor integrado.
- Modo presentación a pantalla completa.
- Guardado local con IndexedDB.
- Música de fondo con volumen.
- Optimización de fotos grandes al importar.
- Limpieza de archivos no usados.
- 12 skins premium con fondos, brillos, tarjetas y atmósfera visual.
- Guía rápida inicial en 5 pasos.
- Exportación organizada en recomendado y avanzado.

## Skins incluidas

Nocturne 404, VHS 1987, Cinema Gold, Atlántico, Bosque analógico, Lavanda nocturna, Brasa 404, Minimal Dark, Cyber Neon, Arctic Noir, Rose Noir y Sepia Classic.

## Exportaciones

### Recomendadas

- `.html` autónomo: presentación portable para compartir.
- `.zip`: paquete completo con proyecto, assets, storyboard e informe.
- `.f404.json`: proyecto editable con medios incluidos.
- Vídeo automático: intenta MP4 si el navegador puede; si no, WebM.

### Avanzadas

- `.json` ligero
- `.csv`
- `.txt`
- `.md`
- `.srt`
- `.vtt`
- `.png`
- `.jpg`
- `.webp`
- `.svg`
- `.webm`
- `.mp4` experimental

## Subir a GitHub Pages

1. Crea un repositorio nuevo.
2. Sube todos los archivos de esta carpeta.
3. En GitHub: **Settings → Pages**.
4. Source: **Deploy from a branch**.
5. Branch: **main** y carpeta **/** root.
6. Guarda y espera a que GitHub publique la web.

El archivo `.nojekyll` ya está incluido.

## Límites conocidos

- MP4 perfecto requiere una futura versión Desktop/Electron + FFmpeg.
- Los formatos de vídeo raros dependen del navegador.
- La música en exportación de vídeo puede depender del soporte del navegador.
- No hay nube ni colaboración en directo. La colaboración actual se hace exportando `.f404.json`, `.html` o `.zip`.

## Privacidad

La app funciona en el navegador. No usa backend, no usa API keys y no envía tus fotos o vídeos a servidores externos.

## Licencia

MIT.
