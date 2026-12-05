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
const TIPOS = { plantilla: "Plantilla", ejemplo: "Ejemplo", herramienta: "Herramienta", lectura: "Lectura", tutorial: "Tutorial", video: "Vídeo", actividad: "Actividad", perfil: "Perfil", enlace: "Enlace" };
const dominio = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

function validar(a) {
  const err = [];
  for (const c of a.clases || []) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(c.fecha || "")) err.push(`fecha mal escrita: ${c.fecha}`);
    for (const e of [...(c.enlaces || []), ...(c.relacionados || [])]) {
      if (!/^https:\/\//.test(e.url || "")) err.push(`${c.fecha}: enlace no https: ${e.url}`);
      if (/\/edit|\/editor\/|app\.genially\.com/.test(e.url)) err.push(`${c.fecha}: enlace de edición: ${e.url}`);
    }
  }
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

function pagina(a) {
  const clases = [...(a.clases || [])].sort((x, y) => y.fecha.localeCompare(x.fecha));
  const hoy = new Date();
  const actualizada = `${hoy.getDate()} de ${MESES[hoy.getMonth()]} de ${hoy.getFullYear()}`;
  const nEnlaces = clases.reduce((n, c) => n + (c.enlaces || []).length + (c.relacionados || []).length, 0);
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${esc(a.sigla)} · Resúmenes y enlaces de clase</title>
<link rel="stylesheet" href="../estilo.css">
</head>
<body>
<header class="cab">
  <p class="sigla">${esc(a.sigla)}</p>
  <h1>Resúmenes y enlaces de clase</h1>
  <p class="asig">${esc(a.nombre)}<br><span>${esc(a.master)}</span></p>
  <p class="aviso">${esc(a.aviso)}</p>
</header>
<main>
  <nav class="indice" aria-label="Clases">
    ${clases.map((c) => `<a href="#clase-${c.fecha}">${esc(fechaCorta(c.fecha))}</a>`).join("\n    ")}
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

  ${clases.map((c) => `<section class="bloque clase" id="clase-${c.fecha}" data-texto="${esc(`${c.titulo} ${c.tema || ""} ${(c.resumen || []).join(" ")}`.toLowerCase())}">
    <p class="fecha">${esc(fechaLarga(c.fecha))}${c.tema ? ` · ${esc(c.tema)}` : ""}</p>
    <h2>${esc(c.titulo)}</h2>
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
  <p>${clases.length} ${clases.length === 1 ? "clase" : "clases"} · ${nEnlaces} enlaces · actualizada el ${esc(actualizada)}.</p>
  <p>¿Falta algún enlace que viste en clase? Pregúntalo en el foro «Pregúntale a tu profesor».</p>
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
  setTimeout(() => (b.textContent = "Copiar enlace a esta clase"), 2500);
}));
</script>
</body>
</html>
`;
}

const asignaturas = fs.readdirSync(path.join(RAIZ, "datos")).filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(fs.readFileSync(path.join(RAIZ, "datos", f), "utf8")));
for (const a of asignaturas) {
  validar(a);
  fs.mkdirSync(path.join(RAIZ, "public", a.clave), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, "public", a.clave, "index.html"), pagina(a));
  console.log(`public/${a.clave}/index.html · ${a.clases.length} clases`);
}
fs.writeFileSync(path.join(RAIZ, "public", "index.html"), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Resúmenes de clase</title><link rel="stylesheet" href="estilo.css"></head>
<body><header class="cab"><h1>Resúmenes y enlaces de clase</h1></header><main><ul class="enlaces">
${asignaturas.map((a) => `<li class="enlace"><a href="${a.clave}/"><span class="tipo">${esc(a.sigla)}</span><span class="titulo">${esc(a.nombre)}</span></a></li>`).join("\n")}
</ul></main></body></html>
`);
