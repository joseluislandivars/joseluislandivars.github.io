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
const stage = walkthrough.querySelector(".video-stage");
const closeButton = walkthrough.querySelector("button");
const fallbackLink = walkthrough.querySelector(".video-fallback a");
let player = null;
let lastFocus = null;
function mediaUrl(link) {
  return new URL(link.getAttribute("href"), location.href).href;
}
function destroyPlayer() {
  if (!player) return;
  player.pause();
  player.removeAttribute("src");
  player.load();
  player.remove();
  player = null;
  stage.replaceChildren();
}
function closeWalkthrough() {
  if (walkthrough.hidden) return;
  destroyPlayer();
  walkthrough.hidden = true;
  document.body.classList.remove("walkthrough-open");
  if (location.hash.startsWith("#watch-")) history.replaceState(null, "", location.pathname + location.search);
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  lastFocus = null;
}
function openVideo(link, play) {
  const article = link.closest("article");
  const poster = article.querySelector(".view img");
  document.querySelector("#video-title").textContent = article.querySelector("h2").textContent;
  fallbackLink.href = link.href;
  destroyPlayer();
  player = document.createElement("video");
  player.controls = true;
  player.playsInline = true;
  player.setAttribute("playsinline", "");
  player.setAttribute("webkit-playsinline", "");
  player.preload = "auto";
  player.setAttribute("aria-labelledby", "video-title");
  if (poster) player.poster = poster.currentSrc || poster.src;
  if (link.dataset.captions) {
    const track = document.createElement("track");
    track.kind = "captions";
    track.label = "English";
    track.srclang = "en";
    track.src = link.dataset.captions;
    player.appendChild(track);
  }
  player.src = mediaUrl(link);
  player.addEventListener("error", () => { fallbackLink.hidden = false; });
  stage.appendChild(player);
  if (walkthrough.hidden) {
    lastFocus = document.activeElement;
    walkthrough.hidden = false;
    document.body.classList.add("walkthrough-open");
  }
  if (play) player.play().catch(() => { /* Native controls remain available. */ });
  if (document.activeElement !== closeButton) closeButton.focus();
}
document.querySelectorAll(".watch").forEach(link => link.addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  openVideo(link, true);
}));
closeButton.addEventListener("click", closeWalkthrough);
walkthrough.addEventListener("click", event => {
  if (event.target === walkthrough) closeWalkthrough();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !walkthrough.hidden) {
    event.preventDefault();
    closeWalkthrough();
  }
});
function openLinkedVideo() {
  const link = document.getElementById(location.hash.slice(1));
  if (link?.matches(".watch")) openVideo(link, false);
}
window.addEventListener("hashchange", openLinkedVideo);
openLinkedVideo();
