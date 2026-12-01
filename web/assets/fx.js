/* Heartbeat FX: pointer-lit glass, button morphing, sliding spring tab pill. Progressive enhancement only. */
(() => {
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GLASS = ".btn,.box,.card,.metrics,.auth-in";
  let drag = null, last = null;

  const lit = (e, g) => {
    const r = g.getBoundingClientRect();
    g.style.setProperty("--mx", e.clientX - r.left + "px");
    g.style.setProperty("--my", e.clientY - r.top + "px");
  };
  const morph = e => {
    const r = drag.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    drag.style.setProperty("--tx", (dx * 10).toFixed(1) + "px");
    drag.style.setProperty("--ty", (dy * 6).toFixed(1) + "px");
    drag.style.setProperty("--sx", (0.95 + Math.abs(dx) * 0.08).toFixed(3));
  };
  const release = () => {
    if (!drag) return;
    drag.classList.remove("down");
    ["--tx", "--ty", "--sx"].forEach(p => drag.style.removeProperty(p));
    drag = null;
  };

  document.addEventListener("pointermove", e => {
    const g = e.target.closest && e.target.closest(GLASS);
    if (g) lit(e, g);
    if (drag) morph(e);
  }, { passive: true });
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest && e.target.closest(".btn:not(:disabled)");
    if (!b || rm) return;
    drag = b; b.classList.add("down"); morph(e);
  });
  document.addEventListener("pointerup", release);
  document.addEventListener("pointercancel", release);

  // Tab pill: the app re-renders its DOM, so remember the last position and spring from it.
  const setPill = (p, v) => { p.style.transform = `translateX(${v.x}px)`; p.style.width = v.w + "px"; };
  const place = () => {
    const t = document.querySelector(".tabs"), a = t && t.querySelector("[aria-current]");
    if (!a) return;
    let p = t.querySelector(".pill");
    if (!p) { p = document.createElement("i"); p.className = "pill"; p.setAttribute("aria-hidden", "true"); t.prepend(p); }
    const to = { x: a.offsetLeft, w: a.offsetWidth };
    p.style.transition = "none";
    setPill(p, last || to);
    p.getBoundingClientRect();
    p.style.transition = "";
    setPill(p, to);
    last = to;
  };
  const app = document.getElementById("app");
  if (app) new MutationObserver(place).observe(app, { childList: true });
  addEventListener("resize", place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  place();
})();
