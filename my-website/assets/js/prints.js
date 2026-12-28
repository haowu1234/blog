const book = document.querySelector(".scrapbook");
if (book) {
  const prints = book.querySelector(".prints");
  const pairs = [...prints.querySelectorAll("template")];
  const nav = book.querySelector(".print-nav");
  const count = pairs.length;
  const pad = number => String(number).padStart(2, "0");
  let previous = -1;
  try { previous = Number(localStorage.getItem("album-pair") ?? -1); } catch {}
  const excludeLast = count > 1 && Number.isInteger(previous) && previous >= 0 && previous < count;
  let index = excludeLast
    ? (previous + 1 + Math.floor(Math.random() * (count - 1))) % count
    : Math.floor(Math.random() * count);

  let pending;
  async function show(step) {
    index = (index + step + count) % count;
    const pair = document.importNode(pairs[index].content, true);
    pending = pair;
    if (step) {
      // Keep the current prints on the table until the new photos are ready.
      await Promise.allSettled([...pair.querySelectorAll("img")].map(img => img.decode()));
      if (pending !== pair) return;
      prints.dataset.direction = step > 0 ? "next" : "prev";
    }
    const focused = [...prints.children].indexOf(document.activeElement);
    prints.replaceChildren(pair);
    prints.children[focused]?.focus({ preventScroll: true });
    if (nav) nav.querySelector("span").textContent = pad(index + 1) + " / " + pad(count);
    try { localStorage.setItem("album-pair", index); } catch {}
  }
  show(0);
  if (nav) {
    nav.hidden = false;
    const [prev, next] = nav.querySelectorAll("button");
    prev.addEventListener("click", () => show(-1));
    next.addEventListener("click", () => show(1));
    book.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        show(event.key === "ArrowRight" ? 1 : -1);
      }
    });
    let start;
    prints.addEventListener("touchstart", event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    prints.addEventListener("touchend", event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        if (event.cancelable) event.preventDefault();
        show(dx < 0 ? 1 : -1);
      }
    });
  }
}
