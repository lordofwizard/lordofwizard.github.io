// The scrapbook. Cuttings live in localStorage; nothing is sent anywhere.
(() => {
  const book = document.querySelector("[data-scrapbook]");
  const empty = document.querySelector("[data-scrapbook-empty]");
  const tools = document.querySelector("[data-scrapbook-tools]");
  const read = () => { try { return JSON.parse(localStorage.getItem("clippings")) || []; } catch { return []; } };
  const write = (list) => { try { localStorage.setItem("clippings", JSON.stringify(list)); } catch {} };

  // The same title always tears the same way.
  const seeded = (text) => {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 1) >>> 0) / 2 ** 32;
  };
  const snipped = (rnd) => {
    const pts = [], n = 7;
    for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${rnd() * 5}px`);
    for (let i = 1; i <= n; i++) pts.push(`calc(100% - ${rnd() * 5}px) ${(i / n) * 100}%`);
    for (let i = n - 1; i >= 0; i--) pts.push(`${(i / n) * 100}% calc(100% - ${rnd() * 5}px)`);
    for (let i = n - 1; i > 0; i--) pts.push(`${rnd() * 5}px ${(i / n) * 100}%`);
    return `polygon(${pts.join(",")})`;
  };

  function draw() {
    const list = read().filter((c) => c && typeof c.path === "string" && c.path.startsWith("/") && !c.path.startsWith("//"));
    book.replaceChildren(...list.map((c) => {
      const rnd = seeded(c.title + c.path), tilt = (rnd() - 0.5) * 5;
      const el = document.createElement("article");
      el.className = "cutting";
      const place = () => { el.style.transform = `translate(${c.x || 0}px, ${c.y || 0}px) rotate(${tilt}deg)`; };
      place();
      const paper = document.createElement("div");
      paper.className = "cutting-paper";
      paper.style.clipPath = snipped(rnd);
      if (["salmon", "green", "blue"].includes(c.stock)) paper.style.setProperty("--stock", `var(--${c.stock})`);
      const kind = Object.assign(document.createElement("p"), { className: "cutting-kind", textContent: c.kind || "" });
      const h = document.createElement("h2");
      const a = Object.assign(document.createElement("a"), { href: c.path, textContent: c.title, draggable: false });
      h.append(a);
      const text = Object.assign(document.createElement("p"), { textContent: c.text || "" });
      const bin = Object.assign(document.createElement("button"), { type: "button", textContent: "Throw away" });
      bin.setAttribute("aria-label", `Throw away ${c.title}`);
      bin.addEventListener("click", () => {
        write(read().filter((o) => o.path !== c.path));
        draw();
        const badge = document.querySelector("[data-clip-count]"), n = read().length;
        if (badge) { badge.textContent = n; badge.hidden = !n; }
        (book.querySelector("button") || document.querySelector("[data-clip-tray]"))?.focus();
      });
      paper.append(kind, h, text, bin);
      el.append(paper);

      // Mouse and pen only: a finger needs to scroll the page.
      el.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "touch" || e.button || e.target.closest("a, button")) return;
        const sx = e.clientX - (c.x || 0), sy = e.clientY - (c.y || 0);
        el.setPointerCapture(e.pointerId);
        el.classList.add("is-held");
        e.preventDefault();
        const move = (m) => { c.x = Math.round(m.clientX - sx); c.y = Math.round(m.clientY - sy); place(); };
        const drop = () => {
          el.removeEventListener("pointermove", move);
          el.classList.remove("is-held");
          write(read().map((o) => (o.path === c.path ? { ...o, x: c.x, y: c.y } : o)));
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", drop, { once: true });
        el.addEventListener("pointercancel", drop, { once: true });
      });
      return el;
    }));
    empty.hidden = list.length > 0;
    tools.hidden = !list.length;
  }
  draw();
  addEventListener("pageshow", (e) => { if (e.persisted) draw(); });
})();
