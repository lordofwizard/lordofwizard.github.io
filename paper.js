// Everything you can do to the paper by hand: unfold it, turn it, light it, cut it up.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const say = (text) => { const el = $("[data-announce]"); if (el) el.textContent = text; };
  const store = {
    get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
  };

  // A page can be prepared before it is shown. What the reader changed meanwhile is read on showing.
  const whenShown = (fn) => { if (document.prerendering) document.addEventListener("prerenderingchange", fn, { once: true }); else fn(); };

  // Today's date, and tonight's real moon.
  const today = new Date();
  const dateline = $("[data-today]");
  if (dateline) {
    dateline.textContent = today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    dateline.dateTime = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  }
  const moonEar = $("[data-moon]");
  if (moonEar) {
    const month = 29.530588853;
    const age = ((((today - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % month) + month) % month;
    const phase = age / month;
    const names = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
    $("[data-moon-name]").textContent = names[Math.round(phase * 8) % 8];
    // half disc plus an ellipse for the terminator
    const x = 50 * Math.abs(Math.cos(2 * Math.PI * phase));
    const waxing = phase < 0.5, crescent = phase < 0.25 || phase > 0.75;
    const lit = `M50 0A50 50 0 0 ${waxing ? 1 : 0} 50 100A${x} 50 0 0 ${waxing === crescent ? 0 : 1} 50 0Z`;
    $(".moon", moonEar).innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%" style="display:block"><circle cx="50" cy="50" r="50" fill="currentColor"/><path d="${lit}" fill="var(--paper)"/></svg>`;
    moonEar.hidden = false;
    const almanac = $("[data-almanac]");
    if (almanac) {
      const year = today.getFullYear(), day = Math.round((Date.UTC(year, today.getMonth(), today.getDate()) - Date.UTC(year, 0, 0)) / 864e5);
      const total = Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 864e5);
      const ahead = (at) => new Date(+today + (((at - age) % month) + month) % month * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      const put = (key, value) => { $(`[data-${key}]`, almanac).textContent = value; };
      put("day", day); put("left", total - day); put("age", `${Math.floor(age)} days`); put("full", ahead(month / 2)); put("new", ahead(0));
      almanac.hidden = false;
    }
  }

  // On narrow screens the section list scrolls; keep the current one in view.
  const nav = $(".site-nav"), current = $(".site-nav [aria-current]");
  if (nav && current && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = current.offsetLeft - nav.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;

  // Reading lamp.
  const lamp = $("[data-lamp]");
  if (lamp) {
    const root = document.documentElement;
    const label = () => {
      const on = root.classList.contains("lamp");
      lamp.setAttribute("aria-pressed", on);
      lamp.textContent = on ? "Lamp off" : "Reading lamp";
    };
    lamp.hidden = false;
    whenShown(() => { window.readLamp(); label(); });
    lamp.addEventListener("click", () => {
      const on = root.classList.toggle("lamp");
      try { localStorage.setItem("lamp", on ? "on" : "off"); } catch {}
      label();
    });
  }

  // Hovering a plate brings its colour back. Where there is no hover, a tap does.
  $$("figure.plate, figure.shot, .show-feel p:has(> img), .film-text p:has(> img)").forEach((p) => p.addEventListener("click", () => { if (!matchMedia("(hover: hover)").matches) p.classList.toggle("is-lit"); }));

  $$("[data-print-page]").forEach((b) => b.addEventListener("click", () => print()));
  $$("[data-cover-toggle]").forEach((b) => b.addEventListener("click", () =>
    b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"))));

  // ----- Finding things -----
  const finder = $("[data-finder]"), list = $("[data-finder-list]"), input = $("[data-finder-input]");
  let stock = null, picked = 0;
  const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const entries = () => stock ??= fetch($("[data-find]").href).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((html) =>
    $$("[data-entry]", new DOMParser().parseFromString(html, "text/html")).map((a) => {
      const e = { href: a.getAttribute("href"), title: $("span", a).textContent, by: $("i", a).textContent, kind: a.dataset.entry };
      return { ...e, hay: plain([e.title, e.by, e.kind, a.dataset.words].join(" ")), head: plain(e.title) };
    })).catch((err) => { stock = null; throw err; });
  const show = async () => {
    const terms = plain(input.value).split(/\s+/).filter(Boolean);
    let all;
    try { all = await entries(); } catch { $("[data-finder-count]").textContent = "The contents page could not be loaded. Check your connection."; return; }
    const hits = all.filter((e) => terms.every((t) => e.hay.includes(t))).sort((a, b) => (terms[0] ? b.head.startsWith(terms[0]) - a.head.startsWith(terms[0]) : 0));
    picked = 0;
    list.replaceChildren(...hits.slice(0, 40).map((e, i) => {
      const li = document.createElement("li"), a = Object.assign(document.createElement("a"), { href: e.href });
      a.append(Object.assign(document.createElement("em"), { textContent: e.kind }), Object.assign(document.createElement("span"), { textContent: e.title }), Object.assign(document.createElement("i"), { textContent: e.by }));
      if (!i && terms.length) a.className = "is-picked";
      li.append(a);
      return li;
    }));
    $("[data-finder-count]").textContent = hits.length ? `${hits.length} of ${all.length}` : "Nothing by that name in this paper.";
  };
  function openFinder() { if (!finder?.showModal) { location.href = $("[data-find]").href; return; } if (!finder.open) finder.showModal(); input.select(); show(); }
  async function randomPage() { try { const all = await entries(), rest = all.filter((e) => new URL(e.href, location).pathname !== location.pathname); location.href = rest[Math.floor(Math.random() * rest.length)].href; } catch { say("Could not pick a page."); } }
  $("[data-find]")?.addEventListener("click", (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); openFinder(); });
  input?.addEventListener("input", show);
  input?.addEventListener("keydown", (e) => {
    const links = $$("a", list);
    if (e.key === "Enter") { e.preventDefault(); links[picked]?.click(); }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || !links.length) return;
    e.preventDefault();
    picked = (picked + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length;
    links.forEach((a, i) => a.classList.toggle("is-picked", i === picked));
    links[picked].scrollIntoView({ block: "nearest" });
    say(links[picked].textContent);
  });
  $("[data-random]")?.addEventListener("click", randomPage);
  const help = $("[data-help]");
  if (help) { help.hidden = false; help.addEventListener("click", () => $("[data-help-card]").showModal()); }
  $$("dialog.card").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) { const b = d.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close(); } }));

  // ----- Reading tools -----
  const copyTo = async (button, text) => {
    const was = button.textContent;
    try { await navigator.clipboard.writeText(text); button.textContent = "Copied"; } catch { button.textContent = "Could not copy"; }
    say(button.textContent);
    setTimeout(() => { button.textContent = was; }, 1600);
  };
  $$("[data-share]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => copyTo(b, location.origin + location.pathname)); });
  $$(".prose pre").forEach((pre) => {
    const wrap = document.createElement("div"), b = Object.assign(document.createElement("button"), { type: "button", textContent: "Copy" });
    wrap.className = "code-wrap";
    pre.replaceWith(wrap);
    wrap.append(pre, b);
    b.addEventListener("click", () => copyTo(b, pre.textContent.replace(/\n$/, "")));
  });
  whenShown(() => {
  const sizes = [0.88, 1, 1.12, 1.25, 1.4];
  let size = store.get("type-size", 1);
  if (!sizes[size]) size = 1;
  const setSize = () => {
    document.documentElement.style.setProperty("--read", sizes[size]);
    $$("[data-type]").forEach((b) => { b.disabled = !sizes[size + Number(b.dataset.type)]; });
  };
  setSize();
  $$("[data-type]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => { size += Number(b.dataset.type); store.set("type-size", size); setSize(); }); });
  });

  // A ribbon shows how far in you are, and keeps your place in longer stories.
  const story = $("[data-story]"), ribbon = $("[data-ribbon]");
  if (story && ribbon && story.offsetHeight > innerHeight * 1.2) {
    const far = () => { const r = story.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * 0.8))); };
    let queued = false, timer;
    const marks = store.get("ribbons", {}), left = marks[location.pathname];
    const pull = () => { queued = false; ribbon.style.transform = `translateY(${(-188 + far() * 170).toFixed(1)}px)`; };
    ribbon.hidden = false;
    pull();
    addEventListener("scroll", () => {
      if (!queued) { queued = true; requestAnimationFrame(pull); }
      clearTimeout(timer);
      timer = setTimeout(() => {
        const all = store.get("ribbons", {}), f = far();
        if (f > 0.08 && f < 0.95) all[location.pathname] = Number(f.toFixed(3)); else if (f >= 0.95) delete all[location.pathname]; else return;
        store.set("ribbons", all);
      }, 250);
    }, { passive: true });
    const pick = $("[data-pick-up]");
    if (left && pick && scrollY < 80 && !location.hash) {
      pick.hidden = false;
      $("button", pick).addEventListener("click", () => {
        const r = story.getBoundingClientRect();
        scrollTo({ top: scrollY + r.top + left * (r.height - innerHeight * 0.8), behavior: calm ? "auto" : "smooth" });
        pick.hidden = true;
      });
    }
  }

  // Filters: by subject where there is one, otherwise by decade.
  const chips = $("[data-chips]"), wall = $("[data-filterable]");
  const filter = () => {
    const groupOf = (el) => { const g = el.dataset.group || "", y = g.match(/^(\d{3})\d/); return y ? `${y[1]}0s` : g.split(" / ")[0]; };
    const pieces = $$("[data-group]", wall), groups = [...new Set(pieces.map(groupOf).filter(Boolean))].sort();
    if (groups.length < 2) return;
    const saved = new URLSearchParams(location.search).get("show");
    const apply = (name, touched) => {
      pieces.forEach((el) => { const hide = !!name && groupOf(el) !== name; el.hidden = hide; if (el.cutHole) el.cutHole.hidden = hide; });
      wall.classList.toggle("is-filtered", !!name);
      $$("button", chips).forEach((b) => b.setAttribute("aria-pressed", String(b.value === name)));
      if (touched) { history.replaceState(null, "", name ? `?show=${encodeURIComponent(name)}` : location.pathname); say(`${name ? pieces.filter((el) => !el.hidden).length : pieces.length} shown`); }
    };
    ["", ...groups].forEach((name) => {
      const b = Object.assign(document.createElement("button"), { type: "button", value: name, textContent: name || "Everything" });
      b.addEventListener("click", () => apply(name, true));
      chips.append(b);
    });
    chips.hidden = false;
    apply(groups.includes(saved) ? saved : "", false);
  };
  if (chips && wall) filter();

  // One column filler a day.
  const fillers = $$("[data-fillers] blockquote");
  if (fillers.length) { const n = Math.floor((Date.now() - today.getTimezoneOffset() * 6e4) / 864e5) % fillers.length; fillers.forEach((f, i) => { f.hidden = i !== n; }); }

  // ----- The corner: hover lifts it, dragging peels it, letting go far enough turns the page -----
  const cornerLink = $("[data-corner]");
  if (cornerLink) {
    const C = 440, rest = 50, hit = $("[data-hit]", cornerLink), flaps = $$("[data-flap]", cornerLink), unders = $$("[data-under]", cornerLink);
    const curl = $("[data-curl]", cornerLink), shade = $("[data-under-shade]", cornerLink);
    let a = rest, speed = 0, target = rest, lean = 0.8, leanTo = 0.8, running = false, last = 0, held = false, moved = false;
    window.paperPeel = rest;
    const draw = () => {
      const b = a * lean, k = 2 * a * b / (a * a + b * b), at = (x, y) => [C - x, C - y];
      const A = at(a, 0), B = at(0, b), T = at(k * b, k * a);
      const mid = (p, q, r, by) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return [m[0] + (r[0] - m[0]) * by, m[1] + (r[1] - m[1]) * by]; };
      const f = (p) => p.map((n) => n.toFixed(2)).join(" "), near = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const fold = mid(A, B, [C, C], 0.16), in1 = near(T, A, 0.1), in2 = near(T, B, 0.1);
      const left = mid(A, T, B, -0.05), right = mid(T, B, A, -0.05);
      const flap = `M${f(A)}Q${f(left)} ${f(in1)}Q${f(T)} ${f(in2)}Q${f(right)} ${f(B)}Q${f(fold)} ${f(A)}Z`;
      flaps.forEach((p) => p.setAttribute("d", flap));
      unders.forEach((p) => p.setAttribute("d", `M${f(A)}Q${f(fold)} ${f(B)}V${C}Z`));
      const M = mid(A, B, [C, C], 0.08), set = (g, p, q) => { g.setAttribute("x1", p[0]); g.setAttribute("y1", p[1]); g.setAttribute("x2", q[0]); g.setAttribute("y2", q[1]); };
      set(curl, M, T);
      set(shade, M, [C, C]);
      const h = Math.max(60, a * 1.05);
      hit.setAttribute("d", `M${C - h} ${C}Q${C - h} ${C - h} ${C} ${C - h}V${C}Z`);
      window.paperPeel = a;
    };
    const tick = (now) => {
      // a slightly under-damped spring, stepped evenly whatever the frame rate
      let dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (; dt > 0; dt -= 0.004) {
        const s = Math.min(dt, 0.004);
        speed += ((target - a) * (held ? 420 : 170) - speed * (held ? 38 : 19)) * s;
        a += speed * s;
        lean += (leanTo - lean) * Math.min(1, s * 14);
      }
      a = Math.max(8, a);
      draw();
      if (Math.abs(target - a) > 0.15 || Math.abs(speed) > 0.5 || Math.abs(leanTo - lean) > 0.003) requestAnimationFrame(tick);
      else running = false;
    };
    const go = (to) => {
      target = to;
      if (calm) { a = to; lean = leanTo; draw(); return; }
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    };
    draw();
    hit.addEventListener("pointerenter", () => { if (!held) go(104); });
    hit.addEventListener("pointerleave", () => { if (!held) { leanTo = 0.8; go(rest); } });
    hit.addEventListener("pointerdown", (e) => { if (e.button) return; held = true; moved = false; hit.setPointerCapture(e.pointerId); cornerLink.classList.add("is-held"); cornerLink.dataset.x = e.clientX; cornerLink.dataset.y = e.clientY; });
    hit.addEventListener("pointermove", (e) => {
      if (!held) return;
      if (Math.hypot(e.clientX - cornerLink.dataset.x, e.clientY - cornerLink.dataset.y) > 5) moved = true;
      if (!moved) return;
      const box = cornerLink.getBoundingClientRect(), x = Math.max(4, box.right - e.clientX), y = Math.max(4, box.bottom - e.clientY);
      // solve for the fold that puts the paper's corner under the pointer
      const d2 = x * x + y * y, fa = d2 / (2 * x), fb = d2 / (2 * y);
      leanTo = Math.min(1.5, Math.max(0.5, fb / fa));
      go(Math.min(330, Math.sqrt(d2) * Math.sqrt(1 + leanTo * leanTo) / (2 * leanTo)));
    });
    const drop = (e) => {
      if (!held) return;
      held = false;
      cornerLink.classList.remove("is-held");
      if (e.type === "pointerup" && moved && a > 170) { location.href = cornerLink.href; return; }
      if (moved) { leanTo = 0.8; go(rest); }
    };
    hit.addEventListener("pointerup", drop);
    hit.addEventListener("pointercancel", drop);
    cornerLink.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } });
    cornerLink.addEventListener("dragstart", (e) => e.preventDefault());
    addEventListener("pageshow", (e) => { if (e.persisted) { held = moved = false; leanTo = 0.8; go(rest); } });
  }

  // On a phone, a quick sideways swipe turns the page.
  let swipe = null;
  addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    swipe = e.touches.length === 1 && t.clientX > 28 && t.clientX < innerWidth - 28 && !e.target.closest("pre, table, .site-nav, .crossword, .scrapbook, dialog, iframe, input") && !(window.visualViewport?.scale > 1.05) ? { x: t.clientX, y: t.clientY, at: Date.now() } : null;
  }, { passive: true });
  addEventListener("touchend", (e) => {
    if (!swipe) return;
    const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, quick = Date.now() - swipe.at < 450;
    swipe = null;
    if (quick && Math.abs(dx) > 90 && Math.abs(dy) < Math.abs(dx) * 0.35 && !String(getSelection())) $(dx < 0 ? "[data-turn=forward]" : "[data-turn=back]")?.click();
  }, { passive: true });

  // Arrow keys turn the page, unless the arrows are needed for something else.
  addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "?" && !e.target.closest?.("input, textarea, dialog")) { e.preventDefault(); $("[data-help-card]")?.showModal(); return; }
    if (e.shiftKey) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable], iframe, .crossword, pre, dialog[open]")) return;
    const act = { "/": openFinder, l: () => lamp?.click(), c: () => $("[data-clip-tray]")?.click(), r: randomPage }[e.key.toLowerCase()];
    if (act) { e.preventDefault(); act(); return; }
    const link = e.key === "ArrowRight" ? $("[data-turn=forward]") : e.key === "ArrowLeft" ? $("[data-turn=back]") : null;
    if (link) { e.preventDefault(); link.click(); }
  });

  // YouTube's player loads only when someone presses play.
  $$(".reel-play").forEach((link) => link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const reel = link.closest(".reel");
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(reel.dataset.reel)}?autoplay=1`;
    frame.title = reel.dataset.reelTitle;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    link.replaceWith(frame);
    frame.focus();
  }));

  // ----- Scissors -----
  const cuttings = () => store.get("clippings", []);
  const count = () => {
    const n = cuttings().length, badge = $("[data-clip-count]");
    if (badge) { badge.textContent = n; badge.hidden = !n; }
  };
  const stockOf = () => (document.body.className.match(/stock-(\w+)/) || [])[1] || "news";

  function hole(piece, height) {
    const gap = document.createElement("div");
    gap.className = "cut-hole";
    gap.style.minHeight = `${Math.max(120, height - 12)}px`;
    // keep whatever grid cell the piece was sitting in
    const cell = getComputedStyle(piece);
    gap.style.gridColumn = `${cell.gridColumnStart} / ${cell.gridColumnEnd}`;
    const p = document.createElement("p");
    p.textContent = `You cut out “${piece.dataset.clipTitle}”.`;
    piece.cutHole = gap;
    gap.hidden = piece.hidden;
    const back = document.createElement("button");
    back.type = "button";
    back.textContent = "Paste it back";
    back.addEventListener("click", () => {
      store.set("clippings", cuttings().filter((c) => c.path !== piece.dataset.clip));
      gap.replaceWith(piece);
      piece.cutHole = null;
      count();
      say("Pasted back.");
      $("[data-clip-it]", piece)?.focus();
    });
    gap.append(p, back);
    piece.replaceWith(gap);
    return back;
  }

  whenShown(() => $$("[data-clip]").forEach((piece) => {
    const button = $("[data-clip-it]", piece);
    if (!button) return;
    const whole = piece.matches(".prose, .review"); // a page you are reading keeps its text
    const has = () => cuttings().some((c) => c.path === piece.dataset.clip);
    const label = () => { button.textContent = whole && has() ? "In your clippings" : "Cut out"; };
    button.hidden = false;
    label();
    addEventListener("pageshow", label);
    if (!whole && has()) { hole(piece, piece.offsetHeight); return; }

    button.addEventListener("click", () => {
      if (has()) { location.href = $("[data-clip-tray]").href; return; }
      const text = ($("[data-clip-text]", piece) || $(".article-body p", piece))?.textContent.trim().replace(/\s+/g, " ") || "";
      const saved = store.set("clippings", [...cuttings(), {
        path: piece.dataset.clip, title: piece.dataset.clipTitle, kind: piece.dataset.clipKind,
        text: text.length > 260 ? text.slice(0, 257).trimEnd() + "…" : text, stock: stockOf(),
      }]);
      if (!saved) { say("This browser is blocking storage, so the cutting could not be kept."); button.textContent = "Storage is blocked"; return; }

      const box = piece.getBoundingClientRect();
      const tray = $("[data-clip-tray]").getBoundingClientRect();
      if (!calm) {
        const copy = piece.cloneNode(true);
        copy.removeAttribute("id");
        copy.inert = true;
        copy.classList.add("flying-cutting");
        const h = Math.min(box.height, innerHeight * 0.8);
        Object.assign(copy.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${h}px` });
        document.body.append(copy);
        const dx = tray.left - box.left - box.width / 2 + tray.width / 2;
        const dy = Math.max(tray.top, -60) - box.top - h / 2;
        copy.animate([
          { transform: "none" },
          { transform: "translate(6px, -14px) rotate(2.5deg)", offset: 0.35 },
          { transform: `translate(${dx}px, ${dy}px) rotate(-9deg) scale(.08)`, opacity: 0.6 },
        ], { duration: 820, easing: "cubic-bezier(.5,0,.4,1)" }).finished.finally(() => copy.remove());
      }
      if (whole) label();
      else hole(piece, box.height).focus({ preventScroll: true });
      count();
      say(`Cut out ${piece.dataset.clipTitle}. It is in your clippings.`);
    });
  }));
  whenShown(count);
  addEventListener("storage", count);
  addEventListener("pageshow", count);

  // ----- The paper arrives folded, once per visit, on the front page -----
  const sheet = $(".paper-sheet");
  let seen = true;
  try { seen = sessionStorage.getItem("unfolded"); sessionStorage.setItem("unfolded", "1"); } catch {}
  if (seen || calm || !$(".lead-story") || scrollY > 0 || location.hash || !sheet.animate) return;

  const top = sheet.offsetTop, fold = Math.round(innerHeight * 0.58), rest = innerHeight - fold;
  const stage = document.createElement("div"), flap = document.createElement("div");
  stage.className = "unfold-stage";
  flap.className = "unfold-flap";
  stage.inert = true;
  stage.setAttribute("aria-hidden", "true");
  Object.assign(stage.style, { left: `${sheet.offsetLeft}px`, width: `${sheet.offsetWidth}px`, top: `${fold}px`, height: `${rest}px` });
  const copy = sheet.cloneNode(true);
  copy.querySelectorAll("[id]").forEach((el) => { if (!["header", "main", "footer"].includes(el.id)) el.removeAttribute("id"); });
  copy.style.top = `${top - fold}px`;
  flap.append(copy);
  stage.append(flap);
  document.body.append(stage);
  const corner = $(".page-corner");
  if (corner) corner.style.visibility = "hidden";
  let done = false;
  const finish = () => { if (done) return; done = true; stage.remove(); if (corner) corner.style.visibility = ""; };
  // runs on the compositor, so it stays smooth while the page is still settling
  flap.animate([
    { transform: "rotateX(91deg)", easing: "cubic-bezier(.45,.05,.35,1)" },
    { transform: "rotateX(-5deg)", offset: 0.72, easing: "cubic-bezier(.4,0,.4,1)" },
    { transform: "rotateX(1.2deg)", offset: 0.88, easing: "ease-in-out" },
    { transform: "none" },
  ], { duration: 1150, delay: 250, fill: "both" }).finished.then(finish, finish);
  ["wheel", "touchstart", "keydown", "pointerdown", "resize"].forEach((type) => addEventListener(type, finish, { once: true, passive: true }));
  setTimeout(finish, 2500);
})();
