// Genera las páginas de resúmenes y enlaces de clase (una por asignatura) a partir de datos/<asignatura>.json.
// Uso: node generar.mjs            → public/<clave>/index.html y public/index.html
// Los datos solo llevan lo que se comparte con el alumnado: nada de nombres, voces ni transcripciones.
import fs from "node:fs";
import path from "node:path";

const RAIZ = path.dirname(new URL(import.meta.url).pathname);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const fechaLarga = (iso) => { const d = new Date(iso + "T12:00:00"); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const fechaCorta = (iso) => { const d = new Date(iso + "T12:00:00"); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
const TIPOS = { plantilla: "Plantilla", ejemplo: "Ejemplo", herramienta: "Herramienta", lectura: "Lectura", tutorial: "Tutorial", video: "Vídeo", actividad: "Actividad", perfil: "Perfil", cancion: "Canción", enlace: "Enlace" };
const CSS = fs.readFileSync(path.join(RAIZ, "public", "estilo.css"), "utf8");
// Temas por web (14-dic): "fortaleza" viste las páginas de DPG con el aspecto de La Fortaleza (fuentes y arte de su carpeta assets)
const TEMAS = Object.fromEntries(["fortaleza", "stargate"].map((n) => [n, fs.readFileSync(path.join(RAIZ, "public", `tema-${n}.css`), "utf8")]));
// Pódcast de cada clase (14-dic): public/podcast/<clave>-<fecha>.mp3 (lo graba podcast/grabar.py). Se sirve desde GitHub Pages de este repo
// para no tocar la publicación de STARGATE ni de La Fortaleza.
const PODCAST_URL = "https://mrcuarter.github.io/clases-unir/podcast/";
const podcast = (clave, fecha) => {
  const f = path.join(RAIZ, "public", "podcast", `${clave}-${fecha}.json`);
  return fs.existsSync(f) ? { url: `${PODCAST_URL}${clave}-${fecha}.mp3`, ...JSON.parse(fs.readFileSync(f, "utf8")) } : null;
};
const minutos = (s) => `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}`;
const dominio = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

function validar(a) {
  const err = [];
  for (const c of a.clases || []) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.fecha || "")) err.push(`fecha mal escrita: ${c.fecha}`);
    // Presentación: la sesión de STARGATE (CCD), el genially de la clase (DPG) o la clase en diferido de La Fortaleza (pide la cuenta del alumnado)
    if (c.presentacion && !/^https:\/\/(stargate\.mistercuarter\.es\/sesion\.html\?|view\.genially\.com\/[0-9a-f]{24}$|lafortaleza\.mistercuarter\.es\/clase\.html\?per=[a-z0-9-]+&s=c\d+&diferido=1$)/.test(c.presentacion.url || "")) err.push(`${c.fecha}: presentación que no vale (STARGATE, view.genially.com o clase en diferido de La Fortaleza): ${c.presentacion.url}`);
    for (const e of [...(c.enlaces || []), ...(c.relacionados || [])]) {
      if (!/^https:\/\//.test(e.url || "")) err.push(`${c.fecha}: enlace no https: ${e.url}`);
      if (/\/edit|\/editor\/|app\.genially\.com/.test(e.url)) err.push(`${c.fecha}: enlace de edición: ${e.url}`);
      if (/[?&](token|key|code|sig)=/i.test(e.url)) err.push(`${c.fecha}: enlace con clave: ${e.url}`);
    }
  }
  // Asignaturas ordenadas por temas en vez de por clases (TIC II, 17-dic)
  for (const m of a.temas || []) {
    if (!/^[a-z0-9-]+$/.test(m.id || "")) err.push(`id de tema mal escrito: ${m.id}`);
    if (m.presentacion && !/^https:\/\/view\.genially\.com\/[0-9a-f]{24}$/.test(m.presentacion.url || "")) err.push(`${m.id}: presentación que no vale`);
    for (const e of [...(m.bloques || []).flatMap((b) => b.enlaces), ...(m.relacionados || [])]) {
      if (!/^https:\/\//.test(e.url || "")) err.push(`${m.id}: enlace no https: ${e.url}`);
      if (/\/edit|\/editor\/|app\.genially\.com/.test(e.url)) err.push(`${m.id}: enlace de edición: ${e.url}`);
      if (/[?&](token|key|code|sig)=/i.test(e.url)) err.push(`${m.id}: enlace con clave: ${e.url}`);
    }
  }
  const t = a.tema;
  if (t && !TEMAS[t.nombre]) err.push(`tema desconocido: ${t.nombre}`);
  if (t?.personaje && !/^\.\.\/assets\/img\/(personajes|capitan)\/[a-z_]+\.(webp|png)$/.test(t.personaje.img || "")) err.push(`imagen de personaje que no vale: ${t.personaje.img}`);
  if (err.length) throw new Error(`${a.clave}: ${err.join(" · ")}`);
}

const tarjeta = (e) => `
        <li class="enlace" data-texto="${esc(`${e.titulo} ${e.nota || ""} ${TIPOS[e.tipo] || ""} ${dominio(e.url)}`.toLowerCase())}">
          <a href="${esc(e.url)}" target="_blank" rel="noopener">
            <span class="tipo t-${esc(e.tipo || "enlace")}">${esc(TIPOS[e.tipo] || "Enlace")}</span>
            <span class="titulo">${esc(e.titulo)}</span>
            <span class="dominio">${esc(dominio(e.url))} ↗</span>
          </a>${e.nota ? `\n          <p class="nota">${esc(e.nota)}</p>` : ""}
        </li>`;

const seccionTema = (a, m) => {
  const p = m.podcast ? podcast(a.clave, m.podcast) : null;
  const texto = `${m.etiqueta} ${m.titulo} ${m.presentacion ? `presentación diapositivas ${m.presentacion.titulo || ""}` : ""} ${p ? "podcast pódcast audio" : ""} ${(m.resumen || []).join(" ")}`;
  return `<section class="bloque clase" id="${esc(m.id)}" data-texto="${esc(texto.toLowerCase())}">
    ${(m.anclas || []).map((x) => `<span id="${esc(x)}"></span>`).join("")}
    <p class="fecha">${esc(m.etiqueta)}</p>
    <h2>${esc(m.titulo)}</h2>
    ${m.presentacion ? `<a class="presentacion" href="${esc(m.presentacion.url)}" target="_blank" rel="noopener">
      <span class="tipo">Presentación del tema</span>
      <span class="titulo">${esc(m.presentacion.titulo || "Ver las diapositivas")}</span>
      <span class="dominio">Sin cuenta · ${esc(dominio(m.presentacion.url))} ↗</span>
    </a>` : ""}
    ${p ? `<div class="podcast">
      <p class="podcast-tit"><span aria-hidden="true">🎧</span> La clase en seis minutos <span>· resumen en audio · ${esc(minutos(p.segundos))}</span></p>
      <audio controls preload="none" src="${esc(p.url)}"></audio>
      <p class="podcast-nota">Lo esencial y lo que conviene recordar, para escuchar donde quieras. Voces sintéticas.</p>
    </div>` : ""}
    <button class="copiar" type="button" data-ancla="${esc(m.id)}" data-que="tema">Copiar enlace a este tema</button>
    ${(m.bloques || []).map((b) => `<h3>${esc(b.titulo)}</h3>
    <ul class="enlaces">${b.enlaces.map(tarjeta).join("")}
    </ul>`).join("\n    ")}
    ${(m.resumen || []).length ? `<h3>Lo que vimos</h3>
    <ul class="resumen">
      ${m.resumen.map((r) => `<li>${esc(r)}</li>`).join("\n      ")}
    </ul>` : ""}
    ${(m.relacionados || []).length ? `<details>
      <summary>${esc(m.relacionados_de || "Relacionado")} (${m.relacionados.length})</summary>
      <ul class="enlaces">${m.relacionados.map(tarjeta).join("")}
      </ul>
    </details>` : ""}
  </section>`;
};

function pagina(a) {
  const clases = [...(a.clases || [])].sort((x, y) => y.fecha.localeCompare(x.fecha));
  const hoy = new Date();
  const actualizada = `${hoy.getDate()} de ${MESES[hoy.getMonth()]} de ${hoy.getFullYear()}`;
  const temas = a.temas || [];
  const nEnlaces = temas.reduce((n, m) => n + (m.presentacion ? 1 : 0) + (m.bloques || []).reduce((k, b) => k + b.enlaces.length, 0) + (m.relacionados || []).length, 0) + clases.reduce((n, c) => n + (c.presentacion ? 1 : 0) + (c.enlaces || []).length + (c.relacionados || []).length, 0);
  return `<!doctype html>
<html lang="es"${a.tema ? ` data-tema="${esc(a.tema.nombre)}" data-variante="${esc(a.clave)}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${esc(a.sigla)} · Resúmenes y enlaces de clase</title>
<style>
${CSS}${a.tema ? TEMAS[a.tema.nombre] : ""}</style>
</head>
<body>
<header class="cab">
  <p class="sigla">${esc(a.sigla)}</p>
  <h1>Resúmenes y enlaces de clase</h1>
  <p class="asig">${esc(a.nombre)}<br><span>${esc(a.master)}</span></p>
  <p class="aviso">${esc(a.aviso)}</p>${a.tema?.personaje ? `
  <div class="heraldo">
    <div class="bocadillo">
      <p class="voz">${esc(a.tema.personaje.voz)}</p>
      <p class="firma">${esc(a.tema.personaje.nombre)}</p>
    </div>
    <img src="${esc(a.tema.personaje.img)}" alt="${esc(a.tema.personaje.nombre.split(",")[0])}" width="${a.tema.personaje.ancho || 505}" height="${a.tema.personaje.alto || 1040}" decoding="async">
  </div>` : ""}
</header>
<main>
  <nav class="indice" aria-label="${temas.length ? "Temas" : "Clases"}">
    ${temas.map((m) => `<a href="#${esc(m.id)}">${esc(m.etiqueta)}</a>`).join("\n    ")}${clases.map((c) => `<a href="#clase-${c.fecha}">${esc(fechaCorta(c.fecha))}</a>`).join("\n    ")}
  </nav>

  <label class="buscar">
    <span>Busca un enlace o un tema</span>
    <input type="search" id="buscar" placeholder="Ej.: plantilla, Classroom, paisaje…" autocomplete="off">
  </label>
  <p class="vacio" id="vacio" hidden>No hay nada con esas palabras.</p>

  ${(a.siempre || []).length ? `<section class="bloque siempre" data-texto="">
    <h2>Siempre a mano</h2>
    <ul class="enlaces">${a.siempre.map(tarjeta).join("")}
    </ul>
  </section>` : ""}

  ${temas.map((m) => seccionTema(a, m)).join("\n\n  ")}

  ${clases.length || temas.length ? "" : `<p class="bloque">Todavía no hay ninguna clase resumida. Aparecerán aquí después de cada clase en directo.</p>`}

  ${clases.map((c) => `<section class="bloque clase" id="clase-${c.fecha}" data-texto="${esc(`${c.titulo} ${c.tema || ""} ${c.presentacion ? `presentación diapositivas ${c.presentacion.titulo || ""}` : ""} ${podcast(a.clave, c.fecha) ? "podcast pódcast audio escuchar" : ""} ${(c.resumen || []).join(" ")}`.toLowerCase())}">
    <p class="fecha">${esc(fechaLarga(c.fecha))}${c.tema ? ` · ${esc(c.tema)}` : ""}</p>
    <h2>${esc(c.titulo)}</h2>
    ${c.presentacion ? `<a class="presentacion" href="${esc(c.presentacion.url)}" target="_blank" rel="noopener">
      <span class="tipo">Presentación de la sesión</span>
      <span class="titulo">${esc(c.presentacion.titulo || "Ver las diapositivas de esta clase")}</span>
      <span class="dominio">${dominio(c.presentacion.url) === "lafortaleza.mistercuarter.es" ? "Entra con tu cuenta" : "Sin cuenta"} · ${esc(dominio(c.presentacion.url))} ↗</span>
    </a>` : ""}
    ${(() => { const p = podcast(a.clave, c.fecha); return p ? `<div class="podcast">
      <p class="podcast-tit"><span aria-hidden="true">🎧</span> La clase en seis minutos <span>· resumen en audio · ${esc(minutos(p.segundos))}</span></p>
      <audio controls preload="none" src="${esc(p.url)}"></audio>
      <p class="podcast-nota">Lo esencial y lo que conviene recordar, para escuchar donde quieras. Voces sintéticas.</p>
    </div>` : ""; })()}
    <button class="copiar" type="button" data-ancla="clase-${c.fecha}">Copiar enlace a esta clase</button>
    ${(c.resumen || []).length ? `<h3>Lo que vimos</h3>
    <ul class="resumen">
      ${c.resumen.map((r) => `<li>${esc(r)}</li>`).join("\n      ")}
    </ul>` : ""}
    ${(c.enlaces || []).length ? `<h3>Enlaces de la clase</h3>
    <ul class="enlaces">${c.enlaces.map(tarjeta).join("")}
    </ul>` : ""}
    ${(c.relacionados || []).length ? `<details>
      <summary>${esc(c.relacionados_de || "Relacionado")} (${c.relacionados.length})</summary>
      <ul class="enlaces">${c.relacionados.map(tarjeta).join("")}
      </ul>
    </details>` : ""}
  </section>`).join("\n\n  ")}
</main>
<footer class="pie">
  <p>${temas.length ? `${temas.length} temas` : `${clases.length} ${clases.length === 1 ? "clase" : "clases"}`} · ${nEnlaces} enlaces · actualizada el ${esc(actualizada)}.</p>
  <p>¿Falta algún enlace que viste en clase? Pregúntalo en el foro «Pregúntale a tu profesor».${a.escondido && /^https:\/\//.test(a.escondido) ? ` <a class="escondido" href="${esc(a.escondido)}" title="">✦</a>` : ""}</p>
</footer>
<script>
const q = document.getElementById("buscar"), vacio = document.getElementById("vacio");
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
q.addEventListener("input", () => {
  const t = norm(q.value.trim()); let algo = false;
  document.querySelectorAll(".bloque").forEach((b) => {
    const propio = t && norm(b.dataset.texto || "").includes(t);
    let hijos = 0;
    b.querySelectorAll(".enlace").forEach((e) => { const si = !t || propio || norm(e.dataset.texto).includes(t); e.hidden = !si; if (si) hijos++; });
    const ver = !t || propio || hijos > 0;
    b.hidden = !ver; if (ver) algo = true;
    if (t && hijos) b.querySelectorAll("details").forEach((d) => { if (d.querySelector(".enlace:not([hidden])")) d.open = true; });
  });
  vacio.hidden = algo;
});
document.querySelectorAll(".copiar").forEach((b) => b.addEventListener("click", async () => {
  const url = location.href.split("#")[0] + "#" + b.dataset.ancla;
  try { await navigator.clipboard.writeText(url); b.textContent = "Enlace copiado ✓"; }
  catch { location.hash = b.dataset.ancla; b.textContent = "Copia la dirección de la barra"; }
  setTimeout(() => (b.textContent = "Copiar enlace a " + (b.dataset.que === "tema" ? "este tema" : "esta clase")), 2500);
}));
</script>
</body>
</html>
`;
}

function redireccion(url, sigla) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${esc(sigla)} · Resúmenes de clase</title>
<link rel="canonical" href="${esc(url)}"><meta http-equiv="refresh" content="0; url=${esc(url)}">
<script>location.replace(${JSON.stringify(url)} + location.hash);</script></head>
<body><p>La página se ha mudado a <a href="${esc(url)}">${esc(url)}</a>.</p></body></html>
`;
}

const asignaturas = fs.readdirSync(path.join(RAIZ, "datos")).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(RAIZ, "datos", f), "utf8")));
for (const a of asignaturas) {
  validar(a);
  fs.mkdirSync(path.join(RAIZ, "public", a.clave), { recursive: true });
  if (a.publicar) {
    // La página vive en otra web (CCD → stargate.mistercuarter.es/PER16450/). Aquí, en GitHub Pages, solo queda una redirección.
    fs.writeFileSync(path.join(RAIZ, "public", a.clave, "index.html"), redireccion(a.publicar.url, a.sigla));
    const destino = path.resolve(RAIZ, a.publicar.carpeta);
    if (fs.existsSync(path.dirname(destino))) { // en el Mac sí; en GitHub Actions no está la otra web
      fs.mkdirSync(destino, { recursive: true });
      fs.writeFileSync(path.join(destino, "index.html"), pagina(a));
      console.log(`${destino}/index.html · ${a.clases.length} clases`);
      if (a.publicar.alias) {
        const alias = path.resolve(RAIZ, a.publicar.alias);
        fs.mkdirSync(alias, { recursive: true });
        fs.writeFileSync(path.join(alias, "index.html"), redireccion(a.publicar.url, a.sigla));
      }
    }
    console.log(`public/${a.clave}/index.html → ${a.publicar.url}`);
  } else {
    fs.writeFileSync(path.join(RAIZ, "public", a.clave, "index.html"), pagina(a));
    console.log(`public/${a.clave}/index.html · ${a.temas ? `${a.temas.length} temas` : `${a.clases.length} clases`}`);
  }
}
fs.writeFileSync(path.join(RAIZ, "public", "index.html"), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Resúmenes de clase</title><link rel="stylesheet" href="estilo.css"></head>
<body><header class="cab"><h1>Resúmenes y enlaces de clase</h1></header><main><ul class="enlaces">
${asignaturas.map((a) => `<li class="enlace"><a href="${esc(a.publicar?.url || `${a.clave}/`)}"><span class="tipo">${esc(a.sigla)}</span><span class="titulo">${esc(a.nombre)}</span></a></li>`).join("\n")}
</ul></main></body></html>
`);
