// Language handling and the parts all Feedr pages share.
//
// English is written in the HTML itself. Every other language is in texts/<page>.js as
// TEXTS[language][key], and texts/common.js has what all pages use. An element with
// data-t="key" gets that text. No cookies and no storage: a chosen language travels in
// the address as ?lang=de, so a link can also be shared in one language.

const LANGUAGES = [
  { code: "en", shots: "en-US", name: "English" },
  { code: "de", shots: "de-DE", name: "Deutsch" },
  { code: "es", shots: "es-ES", name: "Español" },
  { code: "fr", shots: "fr-FR", name: "Français" },
  { code: "pt-BR", shots: "pt-BR", name: "Português (Brasil)" },
  { code: "pl", shots: "pl", name: "Polski" },
  { code: "ja", shots: "ja", name: "日本語" },
  { code: "zh-Hans", shots: "zh-Hans", name: "简体中文" },
];
const MAIL = "michael.bischof.dev@icloud.com";
const GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" aria-hidden="true"><circle cx="12" cy="12" r="9.500"/><path d="M2.500 12h19M12 2.500c3.300 3 4.300 6 4.300 9.500s-1 6.500-4.300 9.500c-3.300-3-4.300-6-4.300-9.500s1-6.500 4.300-9.500Z"/></svg>';

// The page's language: ?lang= if there is one, else the first of the browser's
// languages that Feedr has, in any region (pt-PT gets pt-BR, de-AT gets de).
function match(tag) {
  const wanted = String(tag).toLowerCase();
  const base = wanted.split("-")[0];
  return LANGUAGES.find(l => l.code.toLowerCase() === wanted || l.shots.toLowerCase() === wanted)
      || LANGUAGES.find(l => l.code.toLowerCase().split("-")[0] === base);
}
const asked = new URLSearchParams(location.search).get("lang");
let language = (asked && match(asked)) || (navigator.languages || [navigator.language]).map(match).find(Boolean) || LANGUAGES[0];

const onLanguage = [];
const english = {};
document.querySelectorAll("[data-t]").forEach(el => { english[el.dataset.t] = el.innerHTML; });

function text(key) {
  return TEXTS[language.code]?.[key] ?? COMMON[language.code]?.[key] ?? english[key] ?? COMMON.en[key] ?? "";
}

function fill(html) {
  return html
    .replaceAll("{mail}", `<a href="mailto:${MAIL}">${MAIL}</a>`)
    .replace(/\{date:([\d-]+)\}/g, (_, day) =>
      new Intl.DateTimeFormat(language.shots, { dateStyle: "long", timeZone: "UTC" }).format(new Date(day)));
}

function show() {
  document.documentElement.lang = language.code;
  document.querySelectorAll("[data-t]").forEach(el => { el.innerHTML = fill(text(el.dataset.t)); });
  document.querySelectorAll("[data-label]").forEach(el => el.setAttribute("aria-label", text(el.dataset.label)));
  document.querySelectorAll(".lang select").forEach(s => { s.value = language.code; });
  // Links between the pages keep a language chosen by hand.
  document.querySelectorAll("a[data-page]").forEach(a => {
    a.href = a.dataset.page + (new URLSearchParams(location.search).has("lang") ? `?lang=${language.code}` : "");
  });
  onLanguage.forEach(f => f());
}

function choose(code) {
  language = LANGUAGES.find(l => l.code === code);
  const url = new URL(location.href);
  url.searchParams.set("lang", code);
  // Pages opened as a local file can't change their address in every browser.
  try { history.replaceState(null, "", url); } catch {}
  show();
}

document.querySelectorAll(".lang").forEach(label => {
  label.innerHTML = GLOBE + `<select data-label="language">${LANGUAGES.map(l => `<option value="${l.code}" lang="${l.code}">${l.name}</option>`).join("")}</select>`;
  label.firstElementChild.nextElementSibling.addEventListener("change", e => choose(e.target.value));
});

// <img data-screen="FrameHome"> shows that screenshot of the app in the page's language.
onLanguage.push(() => document.querySelectorAll("[data-screen]").forEach(img => {
  img.src = `${document.body.dataset.assets}/shots/${language.shots}/${img.dataset.screen}.webp`;
  img.alt = CAPTIONS[language.shots][{ FrameBottle: 4, FrameLock: 1, FrameWatch: 1, HeroLock: 1, HeroWatch: 1, WatchZoom: 1 }[img.dataset.screen] ?? 0];
}));

// Apple's App Store badge in the page's language, see assets/badges.
onLanguage.push(() => document.querySelectorAll("[data-badge]").forEach(img => {
  img.src = `${document.body.dataset.assets}/badges/${language.code}.svg`;
  img.alt = text("store");
}));

// <div class="shots" data-shots="iPhone" data-numbers="2,3"> shows those screenshots in
// the page's language, or in data-lang (a screenshot folder) if that is set.
const SIZES = { iPhone: [760, 1652], "iPhone-Duo-closed": [760, 1106], AppleWatch: [416, 496] };
function drawShots(box) {
  const lang = box.dataset.lang || language.shots;
  const { shots: device, numbers } = box.dataset;
  const [width, height] = SIZES[device];
  box.classList.toggle("watch", device === "AppleWatch");
  box.lang = lang;
  box.replaceChildren(...numbers.split(",").map(n => {
    const img = new Image(width, height);
    img.loading = "lazy";
    img.alt = device === "AppleWatch" ? `Apple Watch ${n}` : CAPTIONS[lang][n - 1];
    img.src = `${document.body.dataset.assets}/shots/${lang}/${device}_0${n}.webp`;
    return img;
  }));
}
onLanguage.push(() => document.querySelectorAll("[data-shots]").forEach(drawShots));

// Looping videos stay on their still image for people who prefer less motion.
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll("video[autoplay]").forEach(v => { v.autoplay = false; v.pause(); });
}
