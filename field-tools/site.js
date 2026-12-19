const labels = document.querySelectorAll("[data-es]");
const languages = document.querySelectorAll("nav button");
for (const el of labels) el.dataset.en = el.alt || el.getAttribute("aria-label") || el.textContent;
function translate(lang) {
  document.documentElement.lang = lang;
  for (const button of languages) button.setAttribute("aria-pressed", String(button.lang === lang));
  for (const el of labels) {
    if (el.tagName === "IMG") el.alt = el.dataset[lang];
    else if (el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.dataset[lang]);
    else el.textContent = el.dataset[lang];
  }
  document.title = document.querySelector(".brand").textContent + " · Jose L. Landivar Scott";
}
languages.forEach(button => button.addEventListener("click", () => {
  translate(button.lang);
  try { localStorage.setItem("field-tools-lang", button.lang); } catch {}
}));
try {
  const saved = localStorage.getItem("field-tools-lang");
  if (["es", "pt"].includes(saved)) translate(saved);
} catch {}
const viewer = document.querySelector("#screenshot");
document.querySelectorAll(".view").forEach(link => link.addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || !viewer.showModal) return;
  event.preventDefault();
  const image = viewer.querySelector("img");
  image.src = link.href;
  image.alt = link.querySelector("img").alt;
  viewer.showModal();
}));
viewer.addEventListener("click", () => viewer.close());

const walkthrough = document.querySelector("#walkthrough");
const player = walkthrough.querySelector("video");
const captions = player.querySelector("track");
function openVideo(link, play) {
  document.querySelector("#video-title").textContent = link.closest("article").querySelector("h2").textContent;
  captions.src = link.href.replace(/\.mp4$/, ".vtt");
  player.src = link.href;
  walkthrough.showModal();
  if (play) player.play().catch(() => { /* Native controls remain available. */ });
  else player.preload = "metadata";
}
document.querySelectorAll(".watch").forEach(link => link.addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || !walkthrough.showModal) return;
  event.preventDefault();
  openVideo(link, true);
}));
walkthrough.querySelector("button").addEventListener("click", () => walkthrough.close());
walkthrough.addEventListener("click", event => {
  if (event.target === walkthrough) walkthrough.close();
});
walkthrough.addEventListener("close", () => {
  player.pause();
  player.removeAttribute("src");
  captions.removeAttribute("src");
  player.load();
  if (location.hash.startsWith("#watch-")) history.replaceState(null, "", location.pathname + location.search);
});
function openLinkedVideo() {
  const link = document.getElementById(location.hash.slice(1));
  if (link?.matches(".watch") && walkthrough.showModal) openVideo(link, false);
}
window.addEventListener("hashchange", openLinkedVideo);
openLinkedVideo();
