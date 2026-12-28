const root = document.documentElement;
const themeSwitch = document.querySelector(".theme-switch");
themeSwitch.hidden = false;
themeSwitch.setAttribute("aria-pressed", root.classList.contains("dark"));
themeSwitch.addEventListener("click", () => {
  const dark = root.classList.toggle("dark");
  root.classList.toggle("light", !dark);
  themeSwitch.setAttribute("aria-pressed", dark);
  try { localStorage.setItem("album-theme", dark ? "dark" : "light"); } catch {}
});

// Pick uniformly across photos, even when album sizes differ. Let PhotoSwipe
// replace the temporary index with its normal shareable hash on open.
const shuffle = document.querySelector("[data-shuffle]");
const items = document.querySelectorAll(".gallery-item");
const pick = location.hash.match(/^#pick-(\d+)$/);
function openPhoto(item) {
  if (!item) return;
  item.scrollIntoView({ block: "center" });
  item.click();
}
if (pick) openPhoto(items[Number(pick[1])]);
else if (location.hash && items.length) {
  // PhotoSwipe opens bookmarked photos. Keep the corresponding print in view on close.
  const target = [...items].find(item => item.dataset.pswpTarget === location.hash.slice(1));
  target?.scrollIntoView({ block: "center" });
}
// PhotoSwipe binds its keyboard controls after the opening zoom finishes.
// Remember an early dismissal so a fast Escape or close tap is not lost.
if (items.length) {
  function closeAfterZoom() {
    const viewer = window.pswp;
    if (viewer?.opener.isOpening) {
      viewer.on("openingAnimationEnd", () => viewer.close());
    }
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.repeat) closeAfterZoom();
  });
  document.addEventListener("click", event => {
    if (event.target.closest(".pswp__button--close")) closeAfterZoom();
  });
}

if (shuffle) {
  shuffle.hidden = false;
  const albums = JSON.parse(shuffle.dataset.shuffle);
  const total = albums.reduce((sum, album) => sum + album.count, 0);
  shuffle.addEventListener("click", () => {
    let index = Math.floor(Math.random() * total);
    for (const album of albums) {
      if (index < album.count) {
        if (location.pathname === new URL(album.url, location.href).pathname) openPhoto(items[index]);
        else location.assign(album.url + "#pick-" + index);
        return;
      }
      index -= album.count;
    }
  });
}

const counter = document.querySelector("[data-since]");
if (counter) {
  const start = Date.parse(counter.dataset.since + "T00:00:00+08:00");
  const elapsed = counter.querySelector(".elapsed");
  const days = elapsed.querySelector("strong");
  const clock = elapsed.querySelector(".clock");
  function tick() {
    const seconds = Math.floor((Date.now() - start) / 1000);
    if (seconds < 0 || !Number.isFinite(seconds)) return;
    days.textContent = Math.floor(seconds / 86400).toLocaleString("zh-CN");
    clock.textContent = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
      .map(value => String(value).padStart(2, "0")).join(" : ");
    counter.querySelector("time").hidden = true;
    elapsed.hidden = false;
  }
  tick();
  setInterval(tick, 1000);
}
