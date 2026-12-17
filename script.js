/* ==========================================================================
   World Tour Certification — interações
   ========================================================================== */

/* ── CONFIGURAÇÃO ─────────────────────────────────────────────────────────
   E-mail que recebe as sugestões do botão “SUBMIT A TOUR”.                 */
const SUBMIT_EMAIL = "oi@blablalab.xyz";

/* ── TEXTOS (PT / EN) ─────────────────────────────────────────────────────
   Para corrigir a tradução, edite só as frases entre aspas.              */
const TEXTS = {
  en: {
    am: "AMERICA", eu: "EUROPE", af: "AFRICA", as: "ASIA", oc: "OCEANIA",
    title: "THIS IS NOT A<br><span class=\"nw\">“WORLD TOUR”</span>",
    lead: "If it’s excluding a continent, this term is being used incorrectly. We analyze and certify real world tours.",
    how: "HOW IT WORKS",
    rights: "All Rights Reserved",
    rule: "To receive this certification, you must have performed in at least 10% of the countries on each continent (America, Europe, Africa, Asia and Oceania).",
    label: "Each tour receives a label based on how many continents it has been to.",
    note: "(Although Antarctica has already hosted some concerts, it does not count in this certification)",
    see: "SEE THE ANALYZED TOURS",
    submit: "SUBMIT A TOUR",
    back: "Back",
    badge: (n) => `${n} of 5 continents`,
    mailSubject: "Tour submission",
    docTitle: "World Tour Certification",
    docDesc: "If it’s excluding a continent, this term is being used incorrectly. We analyze and certify real world tours.",
  },
  pt: {
    am: "AMÉRICA", eu: "EUROPA", af: "ÁFRICA", as: "ÁSIA", oc: "OCEANIA",
    title: "ISSO NÃO É UMA<br><span class=\"nw\">“TURNÊ MUNDIAL”</span>",
    lead: "Se exclui um continente, esse termo está sendo usado de forma errada. Nós analisamos e certificamos turnês mundiais de verdade.",
    how: "COMO FUNCIONA",
    rights: "Todos os direitos reservados",
    rule: "Para receber esta certificação, é preciso ter se apresentado em pelo menos 10% dos países de cada continente (América, Europa, África, Ásia e Oceania).",
    label: "Cada turnê recebe um selo de acordo com quantos continentes visitou.",
    note: "(Embora a Antártida já tenha recebido alguns shows, ela não conta nesta certificação)",
    see: "VEJA AS TURNÊS ANALISADAS",
    submit: "ENVIE UMA TURNÊ",
    back: "Voltar",
    badge: (n) => `${n} de 5 continentes`,
    mailSubject: "Sugestão de turnê",
    docTitle: "World Tour Certification",
    docDesc: "Se exclui um continente, esse termo está sendo usado de forma errada. Nós analisamos e certificamos turnês mundiais de verdade.",
  },
};

document.documentElement.classList.add("js");

/* ── Idioma ─────────────────────────────────────────────────────────────── */
const langButtons = document.querySelectorAll("[data-lang]");

function pickInitialLang() {
  const saved = localStorage.getItem("wtc-lang");
  if (saved && TEXTS[saved]) return saved;
  return (navigator.language || "en").toLowerCase().startsWith("pt") ? "pt" : "en";
}

function setLang(lang) {
  const t = TEXTS[lang];
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = t[el.dataset.i18n];
    if (typeof v === "string") el.innerHTML = v;
  });
  document.querySelectorAll(".badge").forEach((el, i) => el.setAttribute("aria-label", t.badge(i)));
  document.getElementById("close-how").setAttribute("aria-label", t.back);
  document.getElementById("submit-tour").href =
    `mailto:${SUBMIT_EMAIL}?subject=${encodeURIComponent(t.mailSubject)}`;
  document.title = t.docTitle;
  document.querySelector('meta[name="description"]').content = t.docDesc;
  langButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  localStorage.setItem("wtc-lang", lang);
}

langButtons.forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
setLang(pickInitialLang());

/* ── Mapa: entrada + ciclo de continentes ──────────────────────────────────
   Mesma sequência do GIF Gif_Continentes_BG: 8 quadros de ~1 s, cada um com
   um continente (ou mais) apagado. Lista = continentes apagados no quadro. */
const map = document.querySelector(".map");
const visual = document.querySelector(".hero__visual");
const FRAMES = [
  ["af", "as", "oc"],   // América + Europa
  ["am", "eu", "oc"],   // África + Ásia
  ["am", "af"],         // Europa + Ásia + Oceania
  ["am"],               // tudo menos América
  ["eu"],               // tudo menos Europa
  ["af"],               // tudo menos África
  ["as"],               // tudo menos Ásia
  ["oc"],               // tudo menos Oceania
];
const FRAME_MS = 1000;

if (map && visual) {
  const width = map.viewBox.baseVal.width;
  map.querySelectorAll("circle").forEach((c) => {
    const x = c.cx.baseVal.value;
    // varre da esquerda pra direita com um pouco de aleatoriedade
    c.style.setProperty("--d", `${(x / width) * 1.1 + Math.random() * 0.25}s`);
  });

  const ALL = ["am", "eu", "af", "as", "oc"];
  const show = (i) => ALL.forEach((c) => visual.classList.toggle(`off-${c}`, FRAMES[i].includes(c)));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce) {
    document.body.classList.add("is-ready");
    show(5);                 // parado: o mundo sem a África
  } else {
    let i = 0;
    setTimeout(() => {
      document.body.classList.add("is-ready");
      show(i);
      setInterval(() => { i = (i + 1) % FRAMES.length; show(i); }, FRAME_MS);
    }, 1900);                // depois que as bolinhas terminam de entrar
  }
}

/* ── Página “How it works” ─────────────────────────────────────────────────
   Camada branca por cima da página azul. Abre/fecha com um fade simples.  */
const how = document.getElementById("how");
const openBtn = document.getElementById("open-how");
const closeBtn = document.getElementById("close-how");
const blueParts = [document.querySelector("body > .top"), document.getElementById("main"), document.querySelector(".foot--blue")];
const themeColor = document.querySelector('meta[name="theme-color"]');
const HASH = "#how-it-works";
let hideTimer;

function setHash(open) {
  try {
    if (open && location.hash !== HASH) history.pushState(null, "", HASH);
    if (!open && location.hash === HASH) history.pushState(null, "", location.pathname + location.search);
  } catch (_) { /* arquivo aberto direto do computador: ignora */ }
}

function openHow() {
  clearTimeout(hideTimer);
  how.hidden = false;
  how.scrollTop = 0;
  void how.offsetWidth;            // garante que o fade aconteça
  how.classList.add("is-open");
  document.body.classList.add("is-locked");
  themeColor.content = "#f7f7f7";
  blueParts.forEach((el) => (el.inert = true));
  openBtn.setAttribute("aria-expanded", "true");
  setHash(true);
  hideTimer = setTimeout(() => document.body.classList.add("is-how"), 300);
}

function closeHow() {
  clearTimeout(hideTimer);
  how.classList.remove("is-open");
  document.body.classList.remove("is-locked", "is-how");
  themeColor.content = "#0049ff";
  blueParts.forEach((el) => (el.inert = false));
  openBtn.setAttribute("aria-expanded", "false");
  setHash(false);
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (how.hidden = true), 300);
}

openBtn.addEventListener("click", (e) => { e.preventDefault(); openHow(); });
closeBtn.addEventListener("click", closeHow);
document.querySelectorAll(".brand").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); if (!how.hidden) closeHow(); }));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !how.hidden) closeHow(); });
// botão “voltar” do navegador/celular
window.addEventListener("popstate", () => {
  if (location.hash === HASH) { if (how.hidden) openHow(); }
  else if (!how.hidden) closeHow();
});

if (location.hash === HASH) openHow();
