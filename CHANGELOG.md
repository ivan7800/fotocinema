# Changelog

## 1.9.1-premium-ii

- Corregido: el nombre del archivo ya no se usa como título de escena al importar (aparecía sobre la foto y en el vídeo/exportaciones).
- Migración automática: los proyectos guardados con títulos tipo UUID / IMG_1234 / *.jpg se limpian al cargar.
- El render de canvas omite el bloque de título si está vacío.
- Duplicar escena ya no arrastra el nombre del archivo.
- El nombre del archivo sigue visible sólo en la tarjeta de la línea de tiempo (identificación interna).

## 1.9.0-premium-ii

- Corregido (crítico): el texto del estado vacío quedaba visible encima de las escenas; `.empty-state { display:grid }` anulaba el atributo `hidden`. Añadida regla global `[hidden] { display:none !important; }`. Verificado en Chromium real.
- Corregido (crítico): overflow horizontal de 252 px en móvil (390 px) con escenas cargadas; los hijos de `.stage-column` conservaban `min-width:auto` y la línea de tiempo forzaba 630 px. Añadido `.stage-column > * { min-width: 0; }`. Verificado: scrollWidth = clientWidth en 390 px.
- Rediseño Premium II: escenario con marco metálico degradado por skin (`--stage-frame` aplicado como anillo real en tarjeta y modal) y grano de película sutil (SVG feTurbulence, opacidad 5%).
- Estado vacío: marca de tira de película con perforaciones en CSS sustituye al emoji 🎞️.
- Botón primario con doble gradiente, luz interior y estados hover/active; botones ghost con vidrio y borde de acento al pasar.
- Topbar con subrayado hairline degradado en el color de la skin.
- Elevación coherente al pasar el cursor en escenas, exportaciones y chips de skin; escena seleccionada con anillo de luz.
- Scrollbars finos del color de la skin, `::selection` y `:focus-visible` coherentes en las 12 skins.
- Guía rápida más compacta para que la pantalla sea la protagonista.
- Modal con anillo degradado y fondo más profundo; toast con hairline de acento.
- `prefers-reduced-motion` respetado también en las nuevas transiciones.
- Versionado actualizado en app.js, Service Worker, package.json, comprobaciones y documentación.

## 1.8.0-premium

- Rediseño visual premium anclado en lenguaje de cine: tipografía display serif (Didot/Bodoni con fallbacks del sistema, sin CDN) en marca, títulos de escena, guía, overlay y modales.
- Nueva firma visual: línea de tiempo con estética de tira de película (perforaciones de fotograma, acento en la escena activa).
- Escenario con bisel de pantalla, luz de proyector y viñeta interior.
- Sistema de superficies refinado: hairlines con luz interior superior, sombras en capas, radios más tensos, inputs con profundidad.
- Botón primario con gradiente vertical y brillo interior; contraste WCAG AA verificado empíricamente en los 12 skins (peor caso 5.47:1).
- Barra superior más esbelta con subtítulo en versalitas espaciadas; eyebrows en mayúsculas para títulos de sección.
- Animación de brillo reducida a la marca (más lenta y sutil).
- Corregido: eliminada regla `.primary` duplicada al final del CSS que anulaba el gradiente definido al inicio.
- Corregido: retirada la directiva `frame-ancestors` de la CSP en `<meta>` (ignorada por especificación; generaba error de consola en cada arranque).
- Corregido: `aria-hidden` del overlay de arrastre ahora se sincroniza con su visibilidad.
- Mejora a11y: el modal de exportación mueve el foco al botón de cierre al abrirse y lo devuelve a Exportar al cerrarse.
- Versionado actualizado en app.js, Service Worker, package.json, comprobaciones y documentación.
- Verificación: 26/26 pruebas E2E reales en Chromium (importación, edición, reordenado, persistencia IndexedDB, 8 formatos de exportación validados byte a byte, WebM real con MediaRecorder, móvil sin overflow).

## 1.7.0-dnd-final

- Añadida zona central explícita “Arrastra aquí tus fotos y vídeos”.
- Mejorado panel lateral de importación con etiquetas de formatos y texto más directo.
- Mejorado overlay global de drag & drop con icono, copy dinámico y contador aproximado de archivos.
- Añadido acceso por teclado/clic a la zona central de importación.
- Actualizados README, FINAL_REPORT, manifest, Service Worker y comprobaciones.

## 1.6.0-ux-final

- Añadida guía rápida inicial de 5 pasos.
- Añadida opción para ocultar la guía y recordar la preferencia en el navegador.
- Exportación reorganizada en **Recomendado** y **Avanzado**.
- Añadida CSP real en `index.html`.
- Añadido favicon SVG en el HTML.
- Actualizados Service Worker, manifest, README y comprobaciones.
- Corregida duplicación interna de `dragId` en estado JS.

## 1.5.0-premium-final

- Selector de skins premium con tarjetas visuales.
- Skins con más atmósfera: fondo, brillos, escenario, timeline y tarjetas.
- Pulidos visuales para GitHub Pages.

## 1.4.0-final

- Estructura final para GitHub.
- Archivos de repo: README, DEPLOY, SECURITY, CHANGELOG, 404, manifest, iconos y pruebas.

## 1.3.0

- Más formatos de exportación.
- Paquete ZIP, Markdown, subtítulos, WebP y SVG.

## 1.2.0

- Exportación de vídeo automática/experimental.
- Optimización de fotos grandes.

## 1.1.0

- Skins reales.
- Drag & drop global.

## 1.0.0

- Primera versión GitHub Pages.
