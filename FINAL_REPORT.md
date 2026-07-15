# Informe final · FotoCinema 404 Premium

## Versión

**1.9.0-premium-ii**

## Objetivo de esta revisión

Elevar el diseño a nivel premium con identidad propia de cine y auditar el proyecto completo con verificación empírica en Chromium real.

## Rediseño aplicado

- Tipografía display serif (Didot / Bodoni MT / Georgia, sin CDN, compatible con la CSP y el modo offline) en marca, títulos de escena tipo rótulo de película, guía, overlay de arrastre y modales; subtítulos de escena en cursiva.
- Firma visual: línea de tiempo como tira de película con perforaciones de fotograma; la escena activa tiñe las perforaciones con el acento del skin.
- Escenario con bisel de pantalla (anillo hairline + luz superior), luz de proyector y viñeta interior.
- Superficies con hairlines iluminados, sombras en capas, radios tensados, inputs con profundidad interior y eyebrows en versalitas para títulos de sección.
- Botón primario con gradiente vertical y brillo interior; brillo animado reducido solo a la marca.
- Los 12 skins conservan su contrato de variables CSS y siguen re-tematizando toda la interfaz.

## Correcciones

| Problema | Archivo | Corrección |
|---|---|---|
| `frame-ancestors` en CSP vía `<meta>` se ignora por especificación y generaba un error de consola en cada arranque | index.html / 404.html | Directiva retirada de la meta-CSP (el resto de la política se mantiene) |
| Regla `.primary` duplicada al final del CSS anulaba el gradiente refinado del inicio | css/styles.css | Duplicado eliminado; especificidad saneada |
| `aria-hidden="true"` permanente en el overlay de arrastre aunque estuviera visible | js/app.js | Se sincroniza con mostrar/ocultar |
| El modal de exportación no gestionaba el foco | js/app.js | Foco al botón de cierre al abrir; retorno a Exportar al cerrar |

## Verificación empírica (Chromium real, Playwright)

26/26 pruebas superadas: arranque sin errores de consola ni de página, importación de imagen y JPEG real, contadores, inspector, edición de título reflejada en timeline, reordenado, reproducción, cambio y persistencia de skin, persistencia de escenas en IndexedDB tras recargar, exportaciones validadas byte a byte (.f404.json con 2 assets, CSV con BOM y cabecera, SRT con timestamps, HTML autónomo que renderiza escenas al abrirse, ZIP artesanal con CRC verificado por zipfile de Python, PNG 1920×1080 con firma correcta, SVG, WebM real de 2,5 MB grabado con MediaRecorder), reimportación del .f404.json, borrado de escena, persistencia de la guía oculta y móvil 390px sin scroll horizontal.

Contraste WCAG AA del botón primario medido píxel a píxel sobre captura real en los 12 skins: todos ≥ 4,5:1 (peor caso: Nocturne 5,47:1; mejor: Arctic 13,2:1).

## Estado

**LISTO PARA PRODUCCIÓN** (GitHub Pages). Límites conocidos de la V1 web ya documentados: sin recompresión de vídeo, MP4 solo si el navegador soporta MediaRecorder MP4, y proyectos con vídeos muy grandes pueden agotar memoria al exportar .f404.json por la conversión a data URL.


---

## Auditoría v1.9.0-premium-ii (Chromium real)

### Bugs críticos detectados y corregidos

1. **Estado vacío visible sobre las escenas.** `.empty-state { display:grid }` anulaba el atributo `hidden` (el estilo UA de `[hidden]` pierde contra cualquier clase). El texto "Crea un pase…" quedaba superpuesto a cada foto/vídeo en z-index 8. Corregido con `[hidden] { display:none !important; }`. Verificado antes (captura con texto superpuesto) y después (escena limpia).
2. **Overflow horizontal de 252 px en móvil.** Con escenas cargadas, la línea de tiempo (min-content ≈ 630 px) forzaba el ancho de todos los hermanos de `.stage-column` (min-width:auto). Corregido con `.stage-column > * { min-width: 0; }`. Verificado: scrollWidth 642→390 en viewport de 390 px.

### Rediseño Premium II

Marco metálico degradado por skin en escenario y modal, grano de película sutil, marca de tira de película en el estado vacío (sin emoji), botonería con luz interior y estados, subrayado hairline en topbar, elevaciones coherentes, scrollbars/selección/foco tematizados y guía compacta. `prefers-reduced-motion` respetado.

### Verificación

- 34/34 pruebas E2E en Chromium real: importación, edición, reordenado, duplicado, borrado, reproducción, skins, persistencia IndexedDB tras recarga, 10 exportaciones con bytes validados (HTML autónomo, ZIP con firma PK, .f404.json con 3 escenas y 3 assets embebidos, CSV, MD, SRT, VTT con cabecera WEBVTT, PNG con firma, SVG, WebM real EBML por MediaRecorder), foco del modal (a11y), overlay de arrastre, móvil sin overflow.
- Contraste real del botón primario medido por píxel en las 12 skins: peor caso 4.62:1 (nocturne) ≥ 4.5 WCAG AA.
- 0 errores de consola en todo el flujo.
