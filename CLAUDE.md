# Resúmenes y enlaces de clase (UNIR) · creado el 5-dic-2026

Una página por asignatura (CCD; después DPG1 y DPG2) con una sección por clase: lo que vimos y los enlaces que se compartieron.
La lee el alumnado: se difunde una vez (mensaje fijo en el foro y QR en la última diapositiva) y tras cada clase se avisa con un
anuncio de una línea que enlaza a la sección (`…/ccd/#clase-AAAA-MM-DD`).

## Reglas
- **Las clases son por Zoom** y Norberto **no puede añadir recursos en Moodle**: la página se difunde con un anuncio o mensaje fijo en el foro, nunca como recurso del aula.
- Cada clase enlaza su **presentación pública de STARGATE** (`presentacion` en el JSON): `https://stargate.mistercuarter.es/sesion.html?embed=1&diferido=1&per=<per>&sem=<N>` (semanas de CCD desde el 5-oct; tabla en `~/Claude/vibewebs/stargate/mando/BIBLIA_STARGATE.md`).
- 🔴 **Solo lo que se comparte con el alumnado**: nada de nombres, voces, transcripciones, notas ni datos de nadie. Las grabaciones
  y transcripciones viven en `~/Claude/reuniones` y no salen de allí (su `CLAUDE.md`).
- Solo enlaces públicos de ver (`generar.mjs` rechaza enlaces de edición y los que no son https). Personajes con derechos, con nota.
- Una sección nueva o un cambio se publica con el OK de Norberto.
- Las páginas llevan `noindex`: no salen en buscadores.

## Cómo se actualiza
1. Editar `datos/<asignatura>.json` (una entrada en `clases` por clase: `fecha`, `titulo`, `tema`, `resumen`, `enlaces`, `relacionados`).
2. `node generar.mjs` → `public/<asignatura>/index.html`.
3. Ver en local: servidor `clases-unir` (puerto **8827**, `launch.json` de `~/Trabajo/UNIR/DPG/.claude`).
4. Publicar. **CCD vive en STARGATE** (5-dic, Norberto: «todo quedaría en casa»): `publicar` en `datos/ccd.json` hace que
   `generar.mjs` escriba la página en `../stargate/web-stargate/PER16450/index.html` → https://stargate.mistercuarter.es/PER16450/.
   Se publica con commit y push de `web-stargate` (Hostinger despliega solo); antes, `git fetch`/`pull` y sus baterías
   (`node pruebas/run.js`). Ese repo es de STARGATE y lo tocan otras sesiones: solo `git add PER16450`.
   Este repo (MrCuarter/clases-unir, GitHub Pages) se sigue publicando con push a `main`: para CCD solo deja una redirección
   (https://mrcuarter.github.io/clases-unir/ccd/ → la de STARGATE). Una asignatura sin `publicar` se publica aquí.
   **DPG1 y DPG2 viven en La Fortaleza** (5-dic): `../dpg/web-camino/DPG1_PER16292/` y `DPG2_PER14765/` →
   https://lafortaleza.mistercuarter.es/DPG1_PER16292/ y …/DPG2_PER14765/. Ese repo es de DPG y lo comparten Norberto y Alfons:
   `python3 turno.py ver` antes de tocar; commit solo de esas carpetas; publica Norberto (o su guardia) con `_publicar_git.py`,
   que las incluye desde el 5-dic. Sus pruebas: `node pruebas/prueba_puras.cjs` y `python3 pruebas/prueba_publicar.py`.
   **Presentación de cada clase** (`presentacion`): CCD → la sesión pública de STARGATE (`sesion.html?embed=1&diferido=1&per=…&sem=N`);
   DPG → el genially de la clase en `https://view.genially.com/<id>` (espacio «6 Diseño II» o «4 Diseño I» del equipo MUGE).
   Los enlaces que van dentro de un genially se sacan de `https://view.genially.com/api/view/<id>` (público; `curl -L`):
   fuera los de edición, los formularios de la clase (ticket de salida), los embebidos de GamificaPro y cualquiera con `token=`.
   **TIC II (Grado en Infantil, PER 17316)** vive aquí, en GitHub Pages (10-dic): https://mrcuarter.github.io/clases-unir/tic2/.
   Es una sustitución hasta el 17-dic: presentación = genially de la clase (cuenta n.cuartero.10, carpeta «TIC 2»); el ejemplo
   resuelto de la Actividad 2 va como PDF en `public/tic2/`. La clase de las 17:00 del 9-dic (tanda B) no se grabó en local.
   **TIC II va por temas, no por clases** (17-dic, lo dijo Norberto en clase: con dos grupos, por fechas se lían): `temas` en `datos/tic2.json`, cada uno con su
   presentación, su actividad, sus recursos y lo visto. Lo de una clase nueva se añade dentro de su tema; los anclas antiguos `#clase-…` siguen en `anclas`.
   ⚠️ `node generar.mjs` reescribe también las páginas de CCD y DPG (cambia la fecha de «actualizada»): si no se publican, `git checkout` en esos repos.
   ⚠️ El disco del Mac no distingue mayúsculas: no crear un alias `per16450` (pisaría `PER16450`).
   Después, comprobar que la web publicada sirve la sección nueva.

## Aspecto de cada web (14-dic)
- **DPG1 y DPG2 llevan el tema «La Fortaleza»** (Norberto: «el aspecto visual de la fortaleza es el de stargate… ¿No puedes meter a algún
  personaje?»): `"tema": {"nombre": "fortaleza", "personaje": {…}}` en `datos/dpg*.json` añade `public/tema-fortaleza.css` detrás de
  `estilo.css` (siempre oscuro: Cinzel, piedra y oro; DPG2 con el estandarte granate de su piel bárbara) y un personaje con bocadillo
  en la cabecera: **Correo** (`correo_escribe_hd`) en DPG1 y **Thrainne** (`thrainne_bienvenida_hd`) en DPG2. Fuentes, textura y
  personajes se cargan de `../assets/` de La Fortaleza (no se copian): por eso se ven en local con el servidor `fortaleza-web`
  (8793, `/DPG1_PER16292/`), no con el 8827. TIC II, sin tema (aspecto de siempre).
- **CCD lleva el tema «STARGATE»** (14-dic, «haz lo mismo en stargate»): `public/tema-stargate.css` (Unbounded y DMSans, azul noche,
  turquesa y ámbar, estrellas) y **el Capitán** con su tableta (`../assets/img/capitan/tablet.png`, 478×640: `ancho`/`alto` en el JSON)
  en un bocadillo «◉ BITÁCORA» que llama «Comandante» al alumnado, como la web. Se ve en local con `stargate-web` (8791, `/PER16450/`).
  Comprobado en los 10 tamaños; publicado en web-stargate b0452aae.
- Para cambiar el personaje: otra imagen de `assets/img/personajes/` o `assets/img/capitan/` de su web (la validación solo admite esas carpetas).
- Comprobado: 10 tamaños × 2 páginas sin desbordes, zonas de pulsar ≥ 40 px y el personaje cargando. Publicado en web-camino aa32e166.
- Para deshacerlo: quitar la clave `tema` del JSON de la asignatura y `node generar.mjs`.

## Pódcast «La clase en seis minutos» (14-dic)
Norberto: «¿Y si preparamos un resumen rollo podcast de la clase? Desde el prisma del estudiante, lo más útil, a recordar». Piloto
aprobado («Sí, todas») y publicado en las 9 clases (CCD 3, DPG1 2, DPG2 4), de 2 a 5,5 minutos cada uno.
- **Guion**: `podcast/<clave>-<fecha>.guion.txt`, una intervención por línea, `A:` (voz `inventada-a`) y `B:` (`narrador` desde el 17-dic; antes `andres`). Se escribe desde
  la página (`datos/*.json`, manda) y el `resumen.md` de la grabación en `~/Claude/reuniones/resultados/` (nunca la transcripción).
  🔴 Sin nombres de nadie ni frases del alumnado, nada de promesas ni problemas de la clase, nada que no esté en las fuentes.
  Para la voz sintética: sin dos puntos, números en letra, sin símbolos ni URLs, y ojo a lo que suena ambiguo («sin cuenta» = «cincuenta»).
- **Grabar**: `podcast/grabar_cola.sh '<patrón>'` (de uno en uno; ~12 min de cálculo por pódcast, gratis, con `voz`). `grabar.py`
  comprueba cada intervención con Whisper y la repite hasta 4 veces; las que pasan se reutilizan (`podcast/_trozos/`, fuera de git).
  🔴 No juzgar el audio entero con Whisper: en audios largos se inventa huecos y repeticiones. Se comprueba frase a frase.
  Pronunciación de nombres ingleses: `~/Herramientas/AI-Lab/refs/es-ES/pronunciacion.json` (ampliado hoy; vale también para el pódcast diario).
- **Publicar**: el MP3 va en `public/podcast/` → GitHub Pages de este repo (`PODCAST_URL`); `generar.mjs` pone el reproductor en la clase
  si existe `public/podcast/<clave>-<fecha>.json`. Después, publicar la página de cada web como siempre.
- **Clase nueva**: guion → `grabar_cola.sh` → push aquí → `node generar.mjs` → publicar la web. Commits del 14-dic: 6211ef1, de1c1c1,
  8db9ecd, 01228e3 (aquí), 243bddec (STARGATE), 5da1b48c y f590084b (La Fortaleza).
- Errores hallados y arreglados: el motor se saltaba texto tras dos puntos y entraba en bucle («poco a poco» ×7) → segunda comprobación
  con Whisper; la comprobación marcaba fallo en «treinta» porque Whisper escribe «30» → normaliza cifras.

## Comprobado (5-dic)
- CCD con la clase del 25-nov: sin desbordes ni zonas de pulsar de menos de 40 px en 320×640, 360×740, 375×667, 390×844, 412×915,
  430×932, 740×360, 768×1024, 1024×768 y 1366×768; claro y oscuro; buscador probado.

## Errores y arreglos
- 11-dic-2026 · La publicación en GitHub Pages fallaba a ratos con «No artifacts named github-pages»: el 7, el 9 y el 11-dic.
  Lo del 9-dic (subir de versión las acciones) no lo arregló. La causa real era una carrera: el paquete se subía bien y
  `deploy-pages` lo buscaba 0,3 s después, antes de que GitHub lo registrara. Arreglo (1d38ddd): espera de 15 s y un reintento
  tras 30 s más. Comprobado en verde (ejecución 48769415905). Para deshacerlo, revertir 1d38ddd. Si vuelve a fallar, relanzar
  con `gh run rerun <id>`.

- **14-dic-2026 · Anuncio anclado en las 3 aulas.** «Resumen clases + enlaces», fijado arriba en el foro Anuncios de CCD (f=53998),
  DPG1 (f=51190) y DPG2 (f=54004). Norberto pidió embeber la página: **Moodle de la UNIR quita los `<iframe>` de los mensajes de
  foro al guardar** (probado en DPG2), así que va como enlace. Las páginas sí se dejan embeber (no envían X-Frame-Options).

## Criterios decididos por Nor
- **17-dic-2026 · Segunda voz del pódcast: `narrador`** (hombre, voz inventada con la IA de Genially y clonada en local; referencia en
  `~/Herramientas/AI-Lab/refs/es-ES/voces/narrador.wav`). Por qué: `andres` le sonaba mal y la inventada en local con VoiceDesign, latina aunque se
  le pida acento de España. Regrabado el de TIC II; el mismo día pidió regrabar también los 9 de CCD, DPG1 y DPG2, así que los 10 y los nuevos van con `narrador`.
