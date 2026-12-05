# Resúmenes y enlaces de clase (UNIR) · creado el 5-dic-2026

Una página por asignatura (CCD; después DPG1 y DPG2) con una sección por clase: lo que vimos y los enlaces que se compartieron.
La lee el alumnado: se difunde una vez (mensaje fijo en el foro y QR en la última diapositiva) y tras cada clase se avisa con un
anuncio de una línea que enlaza a la sección (`…/ccd/#clase-AAAA-MM-DD`).

## Reglas
- 🔴 **Solo lo que se comparte con el alumnado**: nada de nombres, voces, transcripciones, notas ni datos de nadie. Las grabaciones
  y transcripciones viven en `~/Claude/reuniones` y no salen de allí (su `CLAUDE.md`).
- Solo enlaces públicos de ver (`generar.mjs` rechaza enlaces de edición y los que no son https). Personajes con derechos, con nota.
- Una sección nueva o un cambio se publica con el OK de Norberto.
- Las páginas llevan `noindex`: no salen en buscadores.

## Cómo se actualiza
1. Editar `datos/<asignatura>.json` (una entrada en `clases` por clase: `fecha`, `titulo`, `tema`, `resumen`, `enlaces`, `relacionados`).
2. `node generar.mjs` → `public/<asignatura>/index.html`.
3. Ver en local: servidor `clases-unir` (puerto **8827**, `launch.json` de `~/Trabajo/UNIR/DPG/.claude`).
4. Publicar: commit y `push` a `main`. GitHub Actions (`.github/workflows/pages.yml`) genera y publica en GitHub Pages en ~1 min.
   Web: https://mrcuarter.github.io/clases-unir/ · CCD: https://mrcuarter.github.io/clases-unir/ccd/ (repositorio público MrCuarter/clases-unir).
   Después, comprobar que la web publicada sirve la sección nueva.

## Comprobado (5-dic)
- CCD con la clase del 25-nov: sin desbordes ni zonas de pulsar de menos de 40 px en 320×640, 360×740, 375×667, 390×844, 412×915,
  430×932, 740×360, 768×1024, 1024×768 y 1366×768; claro y oscuro; buscador probado.
