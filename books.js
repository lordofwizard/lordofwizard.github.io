// The ornament at the end of each book does something. What it does depends on the book.
// To give a new book a secret, add a function to `eggs` and name it in the page: egg = "name".
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 60) : ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const read = () => { try { return JSON.parse(localStorage.getItem("eggs")) || []; } catch { return []; } };

  // ----- The shelves: how many have been found -----
  const tally = document.querySelector("[data-egg-count]");
  if (tally) {
    const count = () => {
      const got = new Set(read()), all = [...document.querySelectorAll("[data-egg-of]")].filter((li) => li.dataset.eggOf);
      const n = all.filter((li) => { const has = got.has(li.dataset.eggOf); li.classList.toggle("is-found", has); return has; }).length;
      tally.hidden = !n;
      tally.textContent = n === all.length ? `You have found all ${n}. The library is yours.` : `Found ${n} of ${all.length}.`;
    };
    count();
    addEventListener("pageshow", count);
    document.addEventListener("prerenderingchange", count);
    return;
  }

  const tome = document.querySelector(".tome[data-egg]"), body = tome?.querySelector("[data-tome-body]");
  if (!body) return;

  // ----- Drawings, all on a 24 by 24 square -----
  const ink = {
    feather: '<path d="M20 4C12 4 6 9 5 17l-1 3M5 17c8 1 14-4 15-13M8 15l5-5M11 16l5-5"/>',
    arrow: '<path d="M12 22V3M8 7l4-5 4 5M9 22l3-3 3 3"/>',
    hood: '<path d="M12 2C7 5 6 9 7 13l-3 9h16l-3-9c1-4 0-8-5-11ZM12 6c-2 2-3 5-2 8h4c1-3 0-6-2-8Z"/>',
    disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
    cross: '<path d="M9 2h6l-1 8 8-1v6l-8-1 1 8H9l1-8-8 1V9l8 1Z"/>',
    ship: '<path d="M2 17h20l-3 5H5ZM12 17V2M12 3c5 2 6 6 6 11h-6M11 5C7 7 5 10 5 14h6"/>',
    grin: '<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M4 14c4 7 12 7 16 0ZM8 15v3M12 15v4M16 15v3"/>',
    tube: '<circle cx="12" cy="12" r="8"/><path d="M1 10h22v4H1Z"/>',
    lys: '<path d="M12 2c4 5 4 8 0 14C8 10 8 7 12 2ZM10 14C3 15 1 9 5 7c3 0 3 3 2 4M14 14c7 1 9-5 5-7-3 0-3 3-2 4M6 16h12M12 16v6M9 16l-1 4M15 16l1 4"/>',
    shard: '<path d="M12 2 4 9l4 12 9-2 4-11ZM12 2l1 10-5 9M4 9l9 3 8-4M13 12l4 7"/>',
    eye: '<path d="M2 12c6-9 14-9 20 0-6 9-14 9-20 0Z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    rune: '<path d="M7 2v20M7 4l10 6-10 6M17 2v20"/>',
    flake: '<path d="M12 2v20M3 7l18 10M21 7 3 17M9 3l3 3 3-3M9 21l3-3 3 3"/>',
    comet: '<circle cx="6" cy="18" r="4"/><path d="M8 13 21 2M11 16 22 8M6 12 14 3"/>',
    lute: '<path d="M14 10 21 3M19 2l3 3M13 9c-4-2-10 2-10 7 0 4 4 6 7 5 4-1 6-6 4-9Z"/><circle cx="10" cy="14" r="2"/>',
    crow: '<path fill="currentColor" d="M2 9l5-2c1-3 5-4 7-1 2 4 4 6 8 11l-8-2c-5 1-8-1-8-6ZM10 15v6M13 15v6"/>',
    dragon: '<path fill="currentColor" stroke="none" d="M12 3l1 4c3-4 7-4 11-2-3 1-4 3-4 6-2-1-4 0-5 2l-2 2 1 7-2-2-2 2 1-7-2-2c-1-2-3-3-5-2 0-3-1-5-4-6 4-2 8-2 11 2Z"/>',
    elm: '<path d="M12 22v-9M12 17l-4-4M12 16l4-4M12 2c-4 0-5 2-5 4-3 0-4 5-1 7h12c3-2 2-7-1-7 0-2-1-4-5-4Z"/>',
    hand: '<path d="M7 21c-2-3-4-6-4-9l3 2V5M6 5c0-2 3-2 3 0v6M9 5c0-3 3-3 3 0v6M12 6c0-2 3-2 3 1v5M15 12h2c2 0 3 2 2 5l-2 4H7"/>',
    cane: '<path d="M10 22V7c0-6 8-6 8-1v2"/>',
    skull: '<path d="M6 15c-4-6 0-12 6-12s10 6 6 12v3h-3v3H9v-3H6ZM11 15l1-2 1 2"/><circle cx="9" cy="10" r="1.6"/><circle cx="15" cy="10" r="1.6"/>',
    earth: '<path d="M12 21 3 6h18ZM6 13h12"/>', air: '<path d="M12 3 3 18h18ZM6 11h12"/>', fire: '<path d="M12 3 3 19h18Z"/>', water: '<path d="M12 21 3 5h18Z"/>',
    paw: '<ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="5" cy="11" r="2"/><circle cx="9.500" cy="6" r="2"/><circle cx="14.500" cy="6" r="2"/><circle cx="19" cy="11" r="2"/>',
    bomb: '<circle cx="10" cy="15" r="7"/><path d="M15 10l2-2c1-3 3-3 4-1M20 3v1M23 5l-1 .5M7 13c.5-1 1.500-2 3-2"/>',
    rose: '<circle cx="12" cy="8" r="6"/><path d="M12 8c2-2 3 1 1 2s-5 0-4-3 6-3 7 1M12 14v8M12 19c3 0 5-1 6-4-3 0-5 1-6 4Z"/>',
    marrow: '<path fill="currentColor" d="M4 19c-3-4 2-6 6-9s7-6 10-3 0 7-4 10-9 6-12 2ZM20 7l2-4"/>',
    train: '<path d="M3 17V8h8v-4h9v13ZM5 8V4h3v4M14 7h3v4h-3Z"/><circle cx="7" cy="19" r="2.4"/><circle cx="16" cy="19" r="2.4"/>',
    soldier: '<path fill="currentColor" d="M9 2h6v4H9ZM10 7h4v2l3 2v6h-2v5H9v-5H7v-6l3-2Z"/>',
    pig: '<circle cx="12" cy="13" r="8"/><path d="M5 9 4 3l5 3M19 9l1-6-5 3"/><ellipse cx="12" cy="15" rx="4" ry="3"/><path d="M10.700 15h.1M13.200 15h.1M9 10h.1M15 10h.1"/>',
    beetle: '<ellipse cx="12" cy="14" rx="5" ry="7"/><path d="M12 8v13M9 7c0-4 6-4 6 0M10 4 8 1M14 4l2-3"/><path class="legs" d="M7 11 2 8M7 14H1M7 17l-5 4M17 11l5-3M17 14h6M17 17l5 4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path data-hour d="M12 12V6"/><path data-min d="M12 12V4"/>',
    fox: '<path d="M3 3l5 5h8l5-5v9l-9 9-9-9ZM8 13h.1M16 13h.1M12 20v-2"/>',
    brush: '<path d="M21 2 10 13M8 12c-4 0-3 5-6 7 5 3 10 0 9-4Z"/>',
  };
  const svg = (name, size, color) => { const s = el("span", { className: "egg-svg", innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true">${ink[name]}</svg>` }); if (size) Object.assign(s.style, { width: size + "px", height: size + "px" }); if (color) s.style.color = color; return s; };

  // ----- The stage: everything that flies, falls or floods is drawn here and then cleared away -----
  const mark = el("button", { type: "button", className: "egg-mark", ariaLabel: "A small ornament" });
  const note = el("p", { className: "egg-note" });
  note.setAttribute("role", "status");
  let after = note;
  const put = (n) => { after.after(n); after = n; return n; };
  const say = (text) => { note.textContent = text; };
  const h1 = tome.querySelector("h1"), cover = tome.querySelector(".book-cover"), rate = tome.querySelector(".tome-rate");
  const stage = () => { const s = el("div", { className: "egg-stage" }); s.setAttribute("aria-hidden", "true"); document.body.append(s); return s; };
  const add = (s, n, css = {}) => { Object.assign(n.style, css); s.append(n); return n; };
  const shade = (s, background, opacity, ms = 700) => { const d = add(s, el("div", { className: "egg-shade" }), { background, opacity }); if (!calm) d.animate({ opacity: [0, opacity] }, ms); return d; };
  const go = (n, frames, opts) => calm ? Promise.resolve() : n.animate(frames, { fill: "both", ...opts }).finished;
  const clear = async (s, ms = 600) => { if (!calm) await s.animate({ opacity: [1, 0] }, { duration: ms, fill: "forwards" }).finished; s.remove(); };
  const flat = 'position:absolute;inset:0';
  const W = () => innerWidth, H = () => innerHeight;
  const rain = async (s, make, n, ms) => { // a lot of small things coming down
    if (calm) return;
    await Promise.all(Array.from({ length: n }, () => { const x = rand(0, W()), p = make(); add(s, p, { left: x + "px", top: "-60px" });
      return go(p, { transform: ["translate(0,0) rotate(0deg)", `translate(${rand(-90, 90)}px, ${H() + 120}px) rotate(${rand(-240, 240)}deg)`] }, { duration: rand(ms * .55, ms), delay: rand(0, ms * .5) }); }));
  };
  const panel = (...kids) => { const p = put(el("div", { className: "egg-panel" }, ...kids)); p.addEventListener("keydown", (e) => { if (e.key !== "Tab" && e.key !== "Escape") e.stopPropagation(); }); return p; };
  const btn = (textContent, fn) => { const b = el("button", { type: "button", textContent }); b.addEventListener("click", fn); return b; };
  const cycle = (lines) => say(lines[Math.min(presses - 1, lines.length - 1)]);

  let presses = 0, open = null;
  const eggs = {
    // ----- Assassin's Creed -----
    feathers: ["feather", () => {
      if (open) return; open = true;
      let got = 0; const total = 5, box = document.querySelector(".page-content"), all = [];
      box.style.position = "relative";
      say("Five feathers have come loose on this page. Petruccio is collecting them.");
      const r = box.getBoundingClientRect(), t = tome.getBoundingClientRect(), top = t.top - r.top, tall = Math.min(t.height, H() * 1.4);
      for (let i = 0; i < total; i++) {
        const f = el("button", { type: "button", className: "egg-feather", ariaLabel: "A feather" }, svg("feather"));
        Object.assign(f.style, { left: rand(2, 90) + "%", top: top + tall * (i + rand(.1, .8)) / total + "px", rotate: rand(-60, 60) + "deg" });
        f.addEventListener("click", async () => { f.disabled = true; got++; say(got < total ? `Feather ${got} of ${total}.` : "That is all of them. Put them in the box in his room. Requiescat in pace."); if (all[all.indexOf(f) + 1]) all.find((x) => !x.disabled)?.focus({ preventScroll: true }); await go(f, { transform: ["none", "translateY(-90px) rotate(40deg)"], opacity: [1, 0] }, { duration: 600 }); f.remove(); });
        box.append(f); all.push(f);
      }
    }],
    arrows: ["arrow", async () => {
      say("You whistle. Arrow storm. The recruits were on the roof the whole time.");
      const s = stage(); shade(s, "radial-gradient(circle, transparent 35%, #7d0f0f)", .6);
      await Promise.all(Array.from({ length: calm ? 8 : 26 }, () => { const a = add(s, svg("arrow", 88, "#1d1b17"), { left: rand(2, 94) + "%", top: rand(8, 82) + "%", rotate: "200deg" }); return go(a, { transform: [`translateY(${H()}px)`, "none"] }, { duration: 260, delay: rand(200, 1100), easing: "cubic-bezier(.3,0,1,1)" }); }));
      await wait(1500); await clear(s);
    }],
    leap: ["hood", async () => {
      say("A leap of faith. In all these books nobody ever explains who keeps leaving the hay there.");
      h1.scrollIntoView({ block: "center", behavior: "instant" });
      const s = stage(), r = h1.getBoundingClientRect(), x = Math.min(r.left + 170, W() - 90);
      const hay = add(s, el("div", { innerHTML: '<svg viewBox="0 0 200 80" width="200" height="80"><path fill="#c9a24a" d="M8 80C4 40 40 34 60 22s50-20 76 2 58 18 56 56Z"/><path stroke="#8a6a24" stroke-width="2" fill="none" d="M30 70l20-30M60 72l-6-40M90 70l14-46M120 72l-8-40M150 70l10-34M170 74l-20-26"/></svg>' }), { left: x - 74 + "px", bottom: "0" });
      const man = add(s, svg("hood", 46, "#1d1b17"), { left: x + "px", top: r.top - 46 + "px" }); man.querySelector("svg").style.fill = "#fdfcfa";
      const down = H() - r.top - 14;
      await wait(700);
      await go(man, [{ transform: "none" }, { transform: "translate(10px,-46px) rotate(60deg)", offset: .25, easing: "cubic-bezier(.5,0,1,.7)" }, { transform: `translate(4px,${down}px) rotate(180deg)` }], { duration: 1500 });
      man.remove(); go(hay, { transform: ["none", "scale(1.12,.8)", "none"] }, { duration: 350 }); if (!calm) await rain(s, () => el("i", { style: "width:3px;height:22px;background:#c9a24a" }), 14, 900);
      await wait(500); await clear(s); mark.scrollIntoView({ block: "center", behavior: "instant" });
    }],
    keys: ["disc", async () => {
      open ??= put(el("div", { className: "egg-row" }, ...Array.from({ length: 5 }, () => { const k = svg("disc"); k.className = "is-dim"; return k; })));
      const n = Math.min(presses, 5); [...open.children].forEach((k, i) => { k.classList.toggle("is-dim", i >= n); k.style.color = i < n ? "var(--accent)" : ""; });
      if (presses < 5) return say(["The first of the five Masyaf keys. There are four more under Constantinople.", "Two. Each one holds a memory of Altaïr's.", "Three. Sofia found this one on a map.", "Four. One more."][n - 1]);
      say("Five keys, one door. What is behind it is in the last chapter.");
      if (presses > 5) return;
      const s = stage(); shade(s, "#0d1712", .93);
      const l = add(s, el("div"), { left: "50%", top: "0", width: "4px", height: "100%", background: "#ffe7a6", boxShadow: "0 0 90px 40px rgb(255 214 120 / 60%)" });
      await go(l, { transform: ["scaleX(0)", "scaleX(1)", "scaleX(70)"], opacity: [0, 1, .85] }, { duration: 2600, easing: "ease-in" }); await wait(400); await clear(s, 900);
    }],
    father: ["cross", async () => {
      const templar = !open; open = templar;
      const s = stage(); shade(s, templar ? "#8f1414" : "#fdfcfa", .94, 500); add(s, svg(templar ? "cross" : "hood", 240, templar ? "#fff" : "#1d1b17"), { left: "calc(50% - 120px)", top: "calc(50% - 120px)" });
      await wait(1100); tome.style.setProperty("--accent", templar ? "#8f1414" : ""); if (!templar) tome.style.removeProperty("--accent");
      h1.textContent = templar ? "Haytham's Journal" : "Forsaken";
      say(templar ? "May the Father of Understanding guide us. (Press again to change sides. He never managed it.)" : "Nothing is true. Everything is permitted.");
      await clear(s);
    }],
    sea: ["ship", async () => {
      cycle(["What will we do with a drunken sailor, early in the morning?", "Put him in the longboat till he's sober, early in the morning.", "Way, hay, and up she rises. That is the Jackdaw, and she is not stopping for you."]);
      const s = stage(), w = (o, c, y) => add(s, el("div", { innerHTML: `<svg width="${W() + 400}" height="${H()}" preserveAspectRatio="none"><defs><pattern id="w${o}" width="200" height="${H()}" patternUnits="userSpaceOnUse"><path fill="${c}" d="M0 20Q50 -8 100 20T200 20V${H()}H0Z"/></pattern></defs><rect width="100%" height="100%" fill="url(#w${o})"/></svg>` }), { left: "-200px", top: y + "px", opacity: o / 10 });
      const y = H() * .62, back = w(8, "#2d6a73", y), ship = add(s, svg("ship", 130, "#1d1b17"), { left: "0", top: y - 104 + "px" }), front = w(9, "#184750", y + 34); ship.querySelector("svg").style.fill = "#f4ead2";
      const rise = { duration: 5600, easing: "ease-in-out" };
      go(back, { transform: ["translate(0,60vh)", "translate(100px,0)", "translate(-100px,0)", "translate(0,60vh)"] }, rise); go(front, { transform: ["translate(0,60vh)", "translate(-120px,0)", "translate(120px,0)", "translate(0,60vh)"] }, rise);
      await go(ship, [{ transform: "translate(-160px,60vh) rotate(-4deg)" }, { transform: `translate(${W() * .3}px,0) rotate(5deg)`, offset: .33 }, { transform: `translate(${W() * .6}px,6px) rotate(-5deg)`, offset: .66 }, { transform: `translate(${W() + 40}px,60vh) rotate(4deg)` }], { duration: 5600 });
      if (calm) await new Promise((r) => setTimeout(r, 1500)); await clear(s);
    }],
    glitch: ["grin", async () => {
      if (open) return; open = true;
      say("You have the launch-day edition. Please wait while the first patch is installed.");
      cover.scrollIntoView({ block: "center", behavior: "instant" });
      const was = h1.textContent, r = cover.getBoundingClientRect(), s = stage();
      cover.setAttribute("aria-pressed", "true");
      h1.replaceChildren(...[...was].map((c) => el("span", { className: "is-glitched", textContent: c, style: `transform:translate(${rand(-24, 24)}px,${rand(-30, 50)}px) rotate(${rand(-70, 70)}deg)` })));
      // the famous missing face: only the eyes and the teeth were loaded
      const f = add(s, el("div"), { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", background: "#d8d3c6" });
      const g = svg("grin", r.width * .6, "#1d1b17"); Object.assign(g.style, { position: "absolute", left: "20%", top: "28%" }); g.querySelector("svg").style.fill = "#fff"; f.append(g);
      if (!calm) f.animate({ transform: ["none", "translate(7px,-3px) skewX(4deg)", "translate(-6px,4px)", "none"] }, { duration: 260, iterations: 14 });
      await new Promise((r2) => setTimeout(r2, 3800)); s.remove(); h1.textContent = was; cover.setAttribute("aria-pressed", "false"); say("Patch installed. Everyone has a face again."); open = null;
    }],
    tube: ["tube", async () => {
      say("The Metropolitan Railway opened in January 1863. Somebody had to be down there first.");
      const s = stage(); shade(s, "#14110d", .82);
      add(s, el("div"), { left: 0, right: 0, bottom: "22%", height: "6px", background: "#8b8069" });
      const t = add(s, el("div", { style: "display:flex;color:#e9dcc0" }, ...["train", "tube", "tube", "tube"].map((n, i) => { const c = svg(i ? "tube" : "train", 150); if (i) c.innerHTML = '<svg viewBox="0 0 24 24"><path d="M1 6h22v12H1ZM4 9h4v4H4ZM10 9h4v4h-4ZM16 9h4v4h-4Z"/><circle cx="6" cy="20" r="2"/><circle cx="18" cy="20" r="2"/></svg>'; return c; })), { left: 0, bottom: "calc(22% - 12px)" }); t.firstChild.style.transform = "scaleX(-1)"; t.style.flexDirection = "row-reverse"; t.lastChild.style.marginLeft = "0";
      await go(t, { transform: ["translateX(-700px)", `translateX(${W() + 60}px)`] }, { duration: 3600, easing: "linear" }); if (calm) await new Promise((r) => setTimeout(r, 1200)); await clear(s);
    }],
    lys: ["lys", async () => { say("Her banner read Jhesus Maria. She told the court that she liked it forty times better than her sword."); const s = stage(); shade(s, "#1e3a78", .5); await rain(s, () => svg("lys", rand(26, 60), "#f0d27a"), 34, 4200); await wait(400); await clear(s); }],
    desync: ["shard", async () => {
      say("You cannot remember a book you have not read. Try again later.");
      const s = stage(); shade(s, "#eef3f6", .96, 260); add(s, el("div", { className: "egg-big", textContent: "Desynchronised" }), { color: "#9c2519" });
      for (let i = 0; i < (calm ? 0 : 16); i++) { const b = add(s, el("div"), { left: 0, right: 0, top: rand(0, 98) + "%", height: rand(2, 34) + "px", background: i % 3 ? "#1d1b17" : "#9c2519", opacity: .5 }); b.animate({ transform: ["translateX(-100%)", "translateX(100%)"] }, { duration: rand(200, 700), iterations: 6, direction: "alternate" }); }
      await new Promise((r) => setTimeout(r, 2000)); await clear(s);
    }],
    sand: ["eye", () => {
      if (open) return; say("Siwa. Sand gets into everything. Brush it off the page.");
      const s = open = stage(), c = add(s, el("canvas", { className: "egg-sand", width: W(), height: H() })), g = c.getContext("2d");
      g.fillStyle = "#d9b36c"; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 9000; i++) { g.fillStyle = ["#c79c52", "#e8c988", "#b98b42"][i % 3]; g.fillRect(rand(0, c.width), rand(0, c.height), 2, 2); }
      g.globalCompositeOperation = "destination-out"; let area = 0, last = null;
      const done = () => { if (open !== s) return; open = null; removeEventListener("keydown", esc); clear(s, 1200); say("There it is. Next time, send Senu to look first."); };
      const esc = (e) => { if (e.key === "Escape") done(); };
      c.addEventListener("pointermove", (e) => { if (last) { g.lineWidth = 130; g.lineCap = "round"; g.beginPath(); g.moveTo(...last); g.lineTo(e.clientX, e.clientY); g.stroke(); area += Math.hypot(e.clientX - last[0], e.clientY - last[1]) * 130; } last = [e.clientX, e.clientY]; if (area > W() * H() * 1.1) done(); });
      c.addEventListener("pointerup", () => { last = null; }); addEventListener("keydown", esc); setTimeout(done, 14000);
    }],
    runes: ["rune", () => {
      const map = { a: "ᛅ", b: "ᛒ", c: "ᚴ", d: "ᛏ", e: "ᛁ", f: "ᚠ", g: "ᚴ", h: "ᚼ", i: "ᛁ", j: "ᛁ", k: "ᚴ", l: "ᛚ", m: "ᛘ", n: "ᚾ", o: "ᚢ", p: "ᛒ", q: "ᚴ", r: "ᚱ", s: "ᛋ", t: "ᛏ", u: "ᚢ", v: "ᚢ", w: "ᚢ", x: "ᛋ", y: "ᚢ", z: "ᛋ", þ: "ᚦ" };
      if (open) { open.forEach(([n, t]) => { n.data = t; }); open = null; return say("And back again. The Vikings managed with sixteen letters, which explains the short sagas."); }
      open = []; const w = document.createTreeWalker(tome.querySelector(".tome-copy"), NodeFilter.SHOW_TEXT, (n) => n.parentElement.closest(".egg-note, .egg-mark, .tome-rate") ? 2 : 1);
      while (w.nextNode()) open.push([w.currentNode, w.currentNode.data]);
      open.forEach(([n, t]) => { n.data = t.toLowerCase().normalize("NFD").replace(/th/g, "þ").replace(/[a-zþ]/g, (c) => map[c]); });
      say("Geirmund would read it like this. Press again for the English.");
    }],

    // ----- A Song of Ice and Fire -----
    snow: ["flake", async () => { cycle(["Winter is coming.", "It is getting closer.", "You were told. The first chapter told you."]); const s = stage(); shade(s, "#b9cfdf", Math.min(.2 + presses * .15, .6)); await rain(s, () => svg("flake", rand(10, 34), "#fff"), Math.min(50 * presses, 130), 5200); await clear(s, 1200); }],
    comet: ["comet", async () => {
      say("Everyone who sees the comet is quite sure that it is about them.");
      const s = stage(); shade(s, "linear-gradient(#070a1c, #2b1220)", .88);
      const c = add(s, el("div"), { left: 0, top: "14%", width: "520px", height: "10px", borderRadius: "9px", background: "linear-gradient(90deg, transparent, #c21d12 60%, #ffd9a8)", boxShadow: "0 0 40px 8px rgb(220 40 20 / 45%)" });
      await go(c, { transform: ["translate(-560px,0) rotate(9deg)", `translate(${W() + 40}px,${H() * .42}px) rotate(9deg)`] }, { duration: 4200, easing: "linear" }); if (calm) await new Promise((r) => setTimeout(r, 1200)); await clear(s);
    }],
    band: ["lute", async () => {
      cycle(["The band has changed its tune.", "That is the song about the Reynes. Somebody has shut the doors.", "Do not stay for dessert."]);
      const s = stage(), d = add(s, el("div"), { left: 0, top: 0, width: "50%", height: "100%", background: "linear-gradient(90deg,#0f0b08,#2a1c12)" }), e = add(s, el("div"), { right: 0, top: 0, width: "50%", height: "100%", background: "linear-gradient(270deg,#0f0b08,#2a1c12)" });
      go(d, { transform: ["translateX(-101%)", "none"] }, { duration: 1700, easing: "ease-in" }); await go(e, { transform: ["translateX(101%)", "none"] }, { duration: 1700, easing: "ease-in" });
      const bar = add(s, el("div"), { left: "18%", right: "18%", top: "50%", height: "34px", background: "#6b4a2a", border: "2px solid #0a0705" }); await go(bar, { transform: ["translateY(-60vh)", "none"] }, { duration: 340, easing: "ease-in" }); await new Promise((r) => setTimeout(r, 1100)); await clear(s, 900);
    }],
    crows: ["crow", async () => {
      if (open) { say("Gone. They will be back when there is something to eat."); const s = open; open = null; await Promise.all([...s.children].map((c) => go(c, { transform: ["none", `translate(${rand(-400, 400)}px,-90vh)`] }, { duration: rand(700, 1500), easing: "ease-in" }))); return s.remove(); }
      say("They have noticed that you stopped moving. Press again to scare them off.");
      h1.scrollIntoView({ block: "center", behavior: "instant" });
      const s = open = el("div", { style: "position:absolute;left:0;top:0;width:0;height:0;z-index:6;pointer-events:none" }); s.setAttribute("aria-hidden", "true"); document.body.append(s);
      const r = h1.getBoundingClientRect(), n = Math.min(9, Math.floor(r.width / 52));
      for (let i = 0; i < n; i++) { const c = add(s, svg("crow", 44, "#16130f"), { position: "absolute", left: r.left + scrollX + i * (r.width - 46) / n + rand(0, 10) + "px", top: r.top + scrollY - 38 + "px" }); if (i % 2) c.firstChild.style.transform = "scaleX(-1)"; go(c, { transform: [`translate(${rand(-500, 500)}px,-70vh)`, "none"] }, { duration: rand(900, 2000), delay: i * 90, easing: "ease-out" }); }
    }],
    dragons: ["dragon", async () => { say("Three shadows went over. The third was a good deal bigger than the others."); const s = stage(); await Promise.all([[300, 0, 10], [340, 900, 48], [760, 1700, 4]].map(([z, delay, top]) => { const d = add(s, svg("dragon", z, "#120e0a"), { left: 0, top: top + "%", opacity: .5 }); d.firstChild.style.transform = "rotate(90deg)"; return go(d, { transform: [`translateX(-${z + 40}px)`, `translateX(${W() + 60}px)`] }, { duration: 2300, delay }); })); if (calm) await new Promise((r) => setTimeout(r, 1200)); await clear(s); }],
    star: ["elm", async () => {
      say("An elm, a sunset and a falling star. If you see one alone, by the road, the luck is all yours.");
      const s = stage(); shade(s, "linear-gradient(#141a3a 20%, #a5442a 78%, #e59a4a)", .95); add(s, svg("elm", Math.min(H() * .6, 460), "#0d0b10"), { left: "8%", bottom: "0" }).querySelector("svg").style.fill = "#0d0b10";
      const c = add(s, el("div"), { left: 0, top: 0, width: "230px", height: "4px", borderRadius: "4px", background: "linear-gradient(270deg, transparent, #fff)" }); await wait(500);
      await go(c, { transform: [`translate(${W() * .95}px,4vh) rotate(-24deg)`, `translate(${W() * .3}px,${W() * .3}px) rotate(-24deg)`], opacity: [0, 1, 1, 0] }, { duration: 1700, easing: "ease-in" }); await wait(800); if (calm) await new Promise((r) => setTimeout(r, 1200)); await clear(s, 900);
    }],

    // ----- The First Law -----
    nine: ["hand", async () => {
      open ??= put(el("div", { className: "egg-row" })); if (presses <= 9) open.append(el("span", { textContent: "|", style: "width:12px;font-size:30px;line-height:1;transform:rotate(8deg)" }));
      if (presses < 9) return say(["Still alive.", "Still alive.", "Still alive. Say one thing for the Bloody-Nine.", "Still alive.", "Still alive. Your hand is starting to ache.", "Still alive.", "Still alive.", "Still alive. You should stop now."][presses - 1]);
      if (presses > 9) return say("That's all the fingers there are. You have to be realistic about these things.");
      say("Nine. There is no tenth."); const s = stage(); shade(s, "#0a1622", .95, 200); const b = add(s, el("div", { className: "egg-big", textContent: "Cold" }), { color: "#dcebf2" }); await go(b, { opacity: [0, 1], transform: ["scale(1.3)", "none"] }, { duration: 900 }); await new Promise((r) => setTimeout(r, 1100)); await clear(s, 1200);
    }],
    glokta: ["cane", () => {
      const lines = ["Click, tap, pain. Click, tap, pain.", "Why do I do this? Why does anyone read a second book?", "Stairs. Of course the page has stairs.", "How charming of them to press the ornament again.", "One day someone will build a library on the ground floor. I will weep.", "No more teeth to lose, and still they keep pressing."];
      if (presses > lines.length) return say("The Superior has nothing further to say to you. Be grateful.");
      say("You seem to be able to hear what Superior Glokta is thinking."); const l = put(el("p", { className: "egg-side", textContent: lines[presses - 1] })); l.style.paddingLeft = presses * 22 + "px"; go(l, { opacity: [0, 1], transform: ["translateY(-12px)", "none"] }, { duration: 350 });
    }],
    docks: ["skull", async () => { say("Nobody is looking into it."); const s = stage(), c = add(s, el("div", { className: "egg-stop" }, el("b", { textContent: "Stop press" }), el("span", { textContent: "Body found floating by the docks. Badly mutilated. The authorities do not wish to be asked about it." })), { translate: "-50% 0" }); await go(c, [{ transform: "translateY(-110%) rotate(-3deg)" }, { transform: "translateY(16vh) rotate(1.5deg)" }], { duration: 700, easing: "cubic-bezier(.2,.8,.2,1)" }); await new Promise((r) => setTimeout(r, 3200)); await clear(s); }],

    // ----- Dungeon Crawler Carl -----
    achievement: ["paw", async () => {
      const [text, box] = [
        ["You pressed a button without knowing what it does. This is how most crawlers die.", "You have received a Bronze Curiosity Box!"],
        ["You did it again. The audience loves an idiot.", "You have received a Silver Idiot Box!"],
        ["You have reached the end of a page with no shoes on. Do not ask how we know.", "You have received a Gold Foot Box!"],
        ["You have opened every box so far and still have no trousers.", "You have received nothing. Deal with it."],
      ][Math.min(presses - 1, 3)];
      say(["The box contains one pet biscuit. Donut has already eaten it.", "The box contains a second box. That one is empty.", "The box contains a pedicure kit. You will want to look after those.", "Donut would like you to know that her box had a tiara in it."][Math.min(presses - 1, 3)]);
      const s = stage(); shade(s, "#0c0a10", .72, 250); const c = add(s, el("div", { className: "egg-loot" }, el("b", { textContent: "New achievement!" }), el("span", { textContent: text }), el("em", { textContent: box })), { translate: "-50% -50%" });
      await go(c, { transform: ["scale(.2) rotate(-8deg)", "scale(1.08) rotate(1deg)", "none"], opacity: [0, 1, 1] }, { duration: 420, easing: "ease-out" }); await new Promise((r) => setTimeout(r, 3400)); await clear(s, 300);
    }],
    doomsday: ["bomb", async () => {
      say("Something under this page has started to glow. Do not run. There is nowhere to run to.");
      const s = stage(); shade(s, "#0a0a12", .86, 400);
      const orb = add(s, el("div"), { left: "calc(50% - 90px)", top: "calc(50% - 90px)", width: "180px", height: "180px", borderRadius: "50%", background: "radial-gradient(circle, #fff 20%, #ffe23d 45%, #ff1f8f 75%, transparent)" });
      const n = add(s, el("div", { className: "egg-big" }), { color: "#0c0a10" });
      for (let i = 5; i > 0; i--) { n.textContent = i; go(orb, { transform: [`scale(${1 + (5 - i) * .5})`, `scale(${1.7 + (5 - i) * .5})`] }, { duration: 620, easing: "ease-in-out" }); await new Promise((r) => setTimeout(r, 640)); }
      n.remove(); await go(orb, { transform: ["scale(3.7)", "scale(4.6)", "scale(0)"] }, { duration: 750, easing: "ease-in" }); orb.style.opacity = 0;
      const c = add(s, el("div", { className: "egg-loot" }, el("em", { textContent: "Added to your inventory" }), el("b", { textContent: "Carl's Doomsday Scenario" }), el("span", { textContent: "Quantity: 1. Please do not drop it." })), { translate: "-50% -50%" }); await go(c, { transform: ["scale(.3)", "none"] }, { duration: 260 });
      say("Safe in your pocket. Everyone within a few miles would like you to keep it there."); await new Promise((r) => setTimeout(r, 2800)); await clear(s, 400);
    }],

    // ----- Robert Langdon -----
    path: ["fire", async () => {
      if (open) return; say("Four altars, one in each corner. Earth, air, fire, water. Galileo would like them in that order.");
      const s = open = stage(); s.removeAttribute("aria-hidden"); let at = 0; const order = ["earth", "air", "fire", "water"], spots = [{ right: "16px", bottom: "90px" }, { left: "16px", top: "16px" }, { right: "16px", top: "16px" }, { left: "16px", bottom: "90px" }];
      const quit = () => { if (open !== s) return; open = null; removeEventListener("keydown", esc); s.remove(); }, esc = (e) => { if (e.key === "Escape") quit(); }; addEventListener("keydown", esc);
      order.forEach((name, i) => { const b = add(s, el("button", { type: "button", className: "egg-corner", ariaLabel: name, title: name }, svg(name)), spots[i]);
        b.addEventListener("click", async () => {
          if (i !== at) { at = 0; s.querySelectorAll(".is-lit").forEach((x) => x.classList.remove("is-lit")); return say("Wrong altar. The candles go out. Start again from earth."); }
          b.classList.add("is-lit"); if (++at < 4) return say(`${name[0].toUpperCase() + name.slice(1)}. ${4 - at} to go.`);
          quit(); say("The path is lit. A real ambigram would read the same both ways up. This one is trying its best."); h1.scrollIntoView({ block: "center", behavior: "instant" });
          await go(h1, { transform: ["rotate(0)", "rotate(180deg)", "rotate(180deg)", "rotate(360deg)"] }, { duration: 4200, easing: "ease-in-out" }); h1.getAnimations().forEach((a) => a.cancel());
        }); });
    }],
    cryptex: ["rose", () => {
      if (open) return; const word = [..."HELLO"], outs = [];
      say("A cryptex. Force it and the vinegar eats the message.");
      const turn = (i, d) => { word[i] = String.fromCharCode((word[i].charCodeAt(0) - 65 + d + 26) % 26 + 65); outs[i].textContent = word[i]; if (word.join("") === "APPLE") solve(); };
      const dials = el("div", { className: "dials" }, ...word.map((c, i) => { const o = outs[i] = el("output", { textContent: c, tabIndex: 0, ariaLabel: `Letter ${i + 1}` }); const d = el("div", { className: "dial" }, btn("▲", () => turn(i, -1)), o, btn("▼", () => turn(i, 1))); d.firstChild.ariaLabel = `Letter ${i + 1} back`; d.lastChild.ariaLabel = `Letter ${i + 1} forward`;
        o.addEventListener("keydown", (e) => { if (/^[a-z]$/i.test(e.key)) { word[i] = e.key.toUpperCase(); turn(i, 0); outs[i + 1]?.focus(); } else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); turn(i, e.key === "ArrowUp" ? -1 : 1); } }); return d; }));
      const clue = el("p", { textContent: "Five letters. It fell near the knight whom a pope buried in London. Turn the dials, or pick one and type." });
      open = panel(clue, dials);
      const solve = () => { dials.inert = true; say("It opens. Rolled up inside:"); clue.textContent = "O, Draconian devil! Oh, lame saint!"; setTimeout(() => { clue.textContent = "Leonardo da Vinci! The Mona Lisa!"; }, calm ? 900 : 2600); };
    }],

    // ----- Agatha Christie -----
    marrow: ["marrow", async () => { say("That was a vegetable marrow. The gentleman next door has retired, and is throwing them over the wall."); const s = stage(), m = add(s, svg("marrow", 130, "#4d6b2c"), { left: 0, top: 0 }); await go(m, [{ transform: `translate(-140px,${H() * .8}px) rotate(0)` , easing: "cubic-bezier(.2,.7,.5,1)" }, { transform: `translate(${W() * .42}px,${H() * .12}px) rotate(320deg)`, offset: .5, easing: "cubic-bezier(.5,0,.8,.4)" }, { transform: `translate(${W() * .8}px,${H() + 40}px) rotate(700deg)` }], { duration: 2100 }); if (calm) await new Promise((r) => setTimeout(r, 1000)); s.remove(); }],
    train: ["train", async () => {
      say("Half past twelve at night, between Vinkovci and Brod. We have run into a snowdrift. Nobody leaves the train.");
      const s = stage(); shade(s, "#101a2c", .86); const snow = rain(s, () => el("i", { style: `width:${rand(3, 8)}px;aspect-ratio:1;border-radius:50%;background:#fff` }), 90, 5200);
      add(s, el("div", { innerHTML: '<svg width="100%" height="220" viewBox="0 0 1000 220" preserveAspectRatio="none"><path fill="#eef3f8" d="M0 150Q300 140 520 146T700 60Q800 0 1000 20V220H0Z"/></svg>' }), { left: 0, right: 0, bottom: 0 });
      const t = add(s, el("div", { style: "display:flex;flex-direction:row-reverse;color:#d9b25c" }, svg("train", 120), ...[1, 2, 3].map(() => { const c = svg("train", 120); c.innerHTML = '<svg viewBox="0 0 24 24"><path fill="#17233f" d="M0 7h24v11H0Z"/><path fill="#f6d98a" d="M3 9h4v4H3ZM10 9h4v4h-4ZM17 9h4v4h-4Z"/><circle cx="5" cy="20" r="2"/><circle cx="19" cy="20" r="2"/></svg>'; return c; })), { left: "0", bottom: "62px" }); t.firstChild.style.transform = "scaleX(-1)";
      await go(t, { transform: ["translateX(-500px)", `translateX(${W() * .62 - 480}px)`] }, { duration: 3000, easing: "cubic-bezier(.2,.6,.2,1)" }); await snow; if (calm) await new Promise((r) => setTimeout(r, 1200)); await clear(s);
    }],
    soldiers: ["soldier", () => {
      open ??= put(el("div", { className: "egg-row" }, ...Array.from({ length: 10 }, () => { const x = svg("soldier"); x.className = ""; return x; })));
      const left = Math.max(0, 11 - presses); [...open.children].forEach((x, i) => x.classList.toggle("is-gone", i >= left));
      say(presses === 1 ? "Ten little figures on the dining table. Do look away for a moment." : left > 1 ? `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][left]}. Did you touch them?` : left ? "One, and it is looking at you." : "And then there were none.");
    }],

    // ----- Standing alone -----
    commandments: ["pig", () => {
      const rules = [["No animal shall sleep in a bed", " with sheets"], ["No animal shall drink alcohol", " to excess"], ["No animal shall kill any other animal", " without cause"], ["All animals are equal", ", but some animals are more equal than others"]];
      if (!open) { open = panel(...rules.map(([r]) => el("p", { textContent: r + "." }))); Object.assign(open.style, { background: "#17150f", color: "#f3efe2", borderColor: "#17150f" }); return say("The rules, painted on the barn. They are permanent."); }
      const i = presses - 2; if (i < rules.length) { open.children[i].textContent = rules[i].join("") + "."; return say("Has something changed? No. It always said that."); }
      say("Squealer has just fallen off a ladder in the dark, next to a pot of white paint. Nobody can think why.");
    }],
    bigbrother: ["eye", () => {
      if (!open) {
        open = true; const r = rate.querySelector(".rate"); r.style.setProperty("--r", 5); r.setAttribute("aria-label", "5 out of 5"); rate.querySelector("b").textContent = "5";
        [...body.querySelectorAll("p")].forEach((p) => { p.innerHTML = p.innerHTML.replace("Three and a half. In the middle", "Five. In the middle"); });
        const pupil = mark.querySelector("circle"); addEventListener("pointermove", (e) => { const b = mark.getBoundingClientRect(), a = Math.atan2(e.clientY - b.top - 22, e.clientX - b.left - 22); pupil.style.transform = `translate(${Math.cos(a) * 3}px,${Math.sin(a) * 1.8}px)`; });
        rate.scrollIntoView({ block: "center", behavior: "instant" });
        note.style.marginBottom = "0"; return say("This paper gives the book five stars. This paper has always given the book five stars.");
      }
      cycle(["", "There was never another rating. You may be tired.", "Two and two make five. Keep looking at the eye."]);
    }],
    beetle: ["beetle", async () => {
      if (open) return; say("Gregor has missed the five o'clock train. Press on him if you must.");
      const s = open = stage(); s.removeAttribute("aria-hidden"); const b = add(s, el("button", { type: "button", ariaLabel: "A very large beetle", style: "width:120px;height:120px;border:0;padding:0;background:none;pointer-events:auto;cursor:pointer" }, svg("beetle", 120, "#3b2413")), { left: 0, top: "44%" }); b.querySelector("svg").style.fill = "#7a4d26"; b.firstChild.style.transform = "rotate(90deg)";
      const legs = b.querySelector(".legs"); if (!calm) legs.animate({ transform: ["translateY(-1px)", "translateY(1px)"] }, { duration: 110, iterations: Infinity, direction: "alternate" });
      const end = () => { if (open === s) { open = null; clear(s); } };
      const walk = calm ? null : b.animate([{ transform: "translate(-130px,0)" }, { transform: `translate(${W() * .35}px,-50px)` }, { transform: `translate(${W() * .6}px,40px)` }, { transform: `translate(${W() + 30}px,-20px)` }], { duration: 11000, fill: "both" }); walk ? walk.finished.then(end, () => {}) : setTimeout(end, 6000);
      b.addEventListener("click", () => { walk?.pause(); b.firstChild.style.transform = "rotate(90deg) scaleX(-1) rotate(180deg)"; b.querySelector("svg").style.fill = "#c79a63"; b.disabled = true; say("Now he is on his back, and cannot turn over. I hope you are pleased. This is why it got two stars."); setTimeout(end, 3500); });
    }],
    clock: ["clock", async () => {
      if (open === true) return; const was = open; open = true;
      const face = was || panel(svg("clock", 150), el("p")); if (!was) face.firstChild.style.marginBottom = "12px"; const line = face.lastChild;
      say("The whole history of the Earth, squeezed into one day.");
      const at = [[0, "Midnight. A hot rock, and nobody on it."], [4, "Four in the morning. The first simple life. Then nothing new for sixteen hours."], [20.5, "Half past eight at night. The first sea plants."], [21.07, "Four minutes past nine. Trilobites swim on."], [22, "Nearly ten. Plants start up on the land."], [23, "Just before eleven. Dinosaurs."], [23.65, "Twenty-one minutes to midnight. No dinosaurs."], [23.98, "One minute and seventeen seconds to midnight. Us."]];
      const set = (h) => { const spin = (q, d) => { const n = face.querySelector(q); n.style.transformOrigin = "12px 12px"; n.style.transform = `rotate(${d}deg)`; }; spin("[data-hour]", h * 30); spin("[data-min]", h * 360); };
      for (let i = 0; i < at.length; i++) { const [h, t] = at[i], from = i ? at[i - 1][0] : 0, ms = calm ? 0 : Math.min(1300, 300 + (h - from) * 120), t0 = performance.now(); if (ms && i) await new Promise((r) => { const f = (now) => { const k = Math.min(1, (now - t0) / ms); set(from + (h - from) * k); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); set(h); line.textContent = t; await new Promise((r) => setTimeout(r, 1300)); }
      say("All of recorded history is a few seconds of that. This paper is not on the clock."); open = face;
    }],
    feared: ["fox", () => {
      if (open) return; let tries = 0;
      const loved = btn("Loved", () => dodge()), feared = btn("Feared", () => { q.textContent = "Much safer. You may keep Florence."; loved.remove(); feared.remove(); say("The prince has made up his mind."); });
      const dodge = () => { tries++; loved.style.transform = `translate(${rand(-30, 150)}px,${rand(30, 90) * (tries % 2 ? 1 : -1)}px)`; loved.style.position = "relative"; q.textContent = ["Love does not hold still. Try the other one.", "It is held by a chain of obligation, he says, and men break it whenever it suits them.", "You would not have lasted a week in Romagna."][Math.min(tries - 1, 2)]; };
      loved.style.transition = "transform 200ms ease"; loved.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(); });
      const q = el("p", { textContent: "Is it better to be loved or to be feared?" }); open = panel(q, el("div", {}, feared, loved)); say("A question for the new prince.");
    }],
    silent: ["brush", () => {
      if (open) return; let asked = 0; const field = el("input", { type: "text", ariaLabel: "Ask Alicia something", placeholder: "Ask her why", maxLength: 90 }), said = el("p", { textContent: "Alicia is sitting opposite you." });
      const form = el("form", { style: "display:flex;flex-wrap:wrap;gap:10px" }, field, el("button", { textContent: "Ask" }));
      form.addEventListener("submit", (e) => { e.preventDefault(); if (!field.value.trim()) return; field.value = ""; asked++;
        if (asked < 4) { said.textContent = ["She does not answer.", "She looks at the window.", "She looks at you, for quite a long time. She does not answer."][asked - 1]; return; }
        said.textContent = "She picks up a brush, and paints one word."; form.remove(); const w = el("p", { textContent: "ALCESTIS", style: "font:400 74px/1 'League Gothic',sans-serif;color:#9c1a12" }); open.append(w); go(w, { clipPath: ["inset(0 100% 0 0)", "inset(0 0 0 0)"] }, { duration: 1900 }); say("That is all you are getting."); });
      open = panel(said, form); say("You have an hour with the patient.");
    }],
  };

  const egg = eggs[tome.dataset.egg];
  if (!egg) return;
  const [glyph, act] = egg;
  mark.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ink[glyph]}</svg>`;
  (body.querySelector(":scope > p:last-of-type") || body).append(" ", mark);
  body.after(note);
  let busy = false;
  const slow = new Set(["arrows", "leap", "father", "sea", "tube", "lys", "desync", "snow", "comet", "band", "dragons", "star", "docks", "marrow", "train", "achievement", "doomsday"]);
  mark.addEventListener("click", async () => {
    if (busy) return;
    const got = read(); if (!got.includes(tome.dataset.egg)) try { localStorage.setItem("eggs", JSON.stringify([...got, tome.dataset.egg])); } catch {}
    presses++; busy = slow.has(tome.dataset.egg);
    try { await act(); } finally { busy = false; }
  });

  // ----- Eagle Vision: hold the cover, or press E, on any Assassin's Creed book -----
  if (tome.dataset.shelf === "assassins-creed") {
    const seen = { feathers: "Something fell out of this book. Look for the feather.", arrows: "Somebody is standing on every roof. They are waiting for a whistle.", leap: "It is a long way down from the title. Trust the hay.", keys: "Five keys. You are holding none of them.", father: "The man who wrote this journal is not one of ours.", sea: "Listen. Someone is singing below deck.", glitch: "Do not look too closely at their faces.", tube: "There is a tunnel under this page.", lys: "She is already on her way to Orléans.", desync: "This memory is locked.", sand: "Something is buried here.", runes: "The letters are older than they look." };
    let view = null, hold = 0, held = false;
    const off = () => { if (!view) return; const v = view; view = null; document.documentElement.classList.remove("is-eagle"); clear(v, 300); };
    const on = () => { if (view) return; view = stage(); view.removeAttribute("aria-hidden"); document.documentElement.classList.add("is-eagle"); const t = add(view, el("div", { className: "egg-eagle" }, el("div", {}, seen[tome.dataset.egg], el("span", { textContent: "Eagle Vision" })))); t.setAttribute("role", "status"); };
    cover.addEventListener("pointerdown", () => { held = false; hold = setTimeout(() => { held = true; on(); }, 550); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => cover.addEventListener(t, () => { clearTimeout(hold); if (held) off(); }));
    cover.addEventListener("click", (e) => { if (held) { e.stopImmediatePropagation(); held = false; } }, true);
    cover.addEventListener("contextmenu", (e) => { if (e.pointerType !== "mouse") e.preventDefault(); });
    cover.addEventListener("dragstart", (e) => e.preventDefault());
    addEventListener("keydown", (e) => { if (e.key === "Escape") return off(); if (e.key.toLowerCase() !== "e" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, dialog, .egg-panel")) return; view ? off() : on(); });
  }
})();
