// The TechBuzz bench: a coil that throws sparks, and Turing's first machine printing 0 and 1.
(() => {
  const bench = document.querySelector("[data-bench]");
  if (!bench) return;
  const $ = (s) => bench.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let on = !calm, seen = false, timers = [];

  // ----- Fig. 1 -----
  const coil = $("[data-coil]"), svg = $(".coil"), arcs = $("[data-arcs]");
  const make = (cls) => arcs.appendChild(Object.assign(document.createElementNS("http://www.w3.org/2000/svg", "path"), {})).setAttribute("class", cls);
  for (let i = 0; i < 3; i++) { make("arc-glow"); make("arc"); }
  const paths = [...arcs.children];
  // split a line in half again and again, nudging each middle point sideways
  const bolt = (a, b, spread) => {
    let pts = [a, b];
    for (; spread > 3; spread /= 2) pts = pts.flatMap((p, i) => {
      if (!i) return [p];
      const q = pts[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], len = Math.hypot(dx, dy) || 1, off = (Math.random() - 0.5) * spread;
      return [[(p[0] + q[0]) / 2 - dy / len * off, (p[1] + q[1]) / 2 + dx / len * off], p];
    });
    return "M" + pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L");
  };
  let hand = null, ends = [], frame = 0;
  const strike = () => {
    if (frame++ % 5 === 0) ends = [0, 1, 2].map(() => { const t = -Math.PI * Math.random(), r = 110 + Math.random() * 100; return [260 + Math.cos(t) * r * 1.2, 112 + Math.sin(t) * r * 0.5 + 24]; });
    ends.forEach((far, i) => {
      const end = hand ? [hand[0] + (i - 1) * 7, hand[1]] : far, t = Math.atan2((end[1] - 118) / 30, (end[0] - 260) / 96) + (i - 1) * 0.12;
      const d = bolt([260 + 96 * Math.cos(t), 118 + 30 * Math.sin(t)], end, Math.min(60, Math.hypot(end[0] - 260, end[1] - 118) / 3));
      paths[i * 2].setAttribute("d", d); paths[i * 2 + 1].setAttribute("d", d);
    });
  };
  const live = (yes) => arcs.classList.toggle("is-live", yes);
  let burst = 0;
  const coilTick = () => {
    if (hand || burst > 0) { burst--; strike(); live(true); timers[0] = setTimeout(coilTick, 110); return; }
    live(false); burst = 9;
    timers[0] = setTimeout(coilTick, 2200 + Math.random() * 1800);
  };
  const reach = (e) => {
    const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    const near = on && Math.hypot(p.x - 260, p.y - 118) < 270 && p.y < 330;
    const was = hand;
    hand = near ? [p.x, p.y] : null;
    if (hand && !was) { clearTimeout(timers[0]); coilTick(); }
  };
  coil.addEventListener("pointermove", reach);
  coil.addEventListener("pointerdown", reach);
  ["pointerleave", "pointercancel"].forEach((t) => coil.addEventListener(t, () => { hand = null; }));

  // ----- Fig. 2 -----
  const strip = $("[data-strip]"), stateBox = $("[data-state]"), rows = [...bench.querySelectorAll("[data-row]")];
  const table = { b: ["0", "c"], c: ["", "e"], e: ["1", "k"], k: ["", "b"] };
  let state = "b", at = 0;
  const show = () => {
    stateBox.textContent = state;
    rows.forEach((r) => r.classList.toggle("is-on", r.dataset.row === state));
    strip.style.transform = `translateX(calc(var(--cell) * ${-at - 0.5}))`;
  };
  const wipe = () => { state = "b"; at = 0; strip.replaceChildren(...Array.from({ length: 80 }, () => document.createElement("i"))); };
  const step = () => {
    if (at > 64) { strip.style.transition = "none"; wipe(); show(); void strip.offsetWidth; strip.style.transition = ""; return; }
    const [mark, next] = table[state];
    if (mark) strip.children[at].textContent = mark;
    at++; state = next; show();
  };
  const machineTick = () => { step(); timers[1] = setTimeout(machineTick, 900); };
  wipe(); strip.style.transition = "none"; for (let i = 0; i < 8; i++) step(); void strip.offsetWidth; strip.style.transition = "";

  // ----- Power: only while on, in view, and not in the middle of a page turn -----
  const run = () => {
    timers.forEach(clearTimeout);
    if (on && seen && !document.hidden) { timers[0] = setTimeout(coilTick, 300); timers[1] = setTimeout(machineTick, 900); } else live(false);
  };
  const power = $("[data-power]"), hint = $("[data-hint]");
  const label = () => { power.textContent = on ? "Stop the machines" : "Start the machines"; hint.hidden = !on; };
  power.hidden = false; label();
  power.addEventListener("click", () => { on = !on; hand = null; label(); run(); });
  document.addEventListener("visibilitychange", run);
  const watch = () => new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(bench);
  const begin = () => setTimeout(watch, 900);
  if (document.prerendering) document.addEventListener("prerenderingchange", begin, { once: true }); else begin();
})();
