/* The handheld on the games page. The covers further down the page are its library,
   so a new game appears in both places by itself. */
(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], deck = $("[data-deck]"); if (!deck || !window.arcade) return;
  const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const won = arcade.trophies(), games = $$(".cart").map((li) => ({ li, slug: li.dataset.slug, tags: li.dataset.tags.split("|"), note: li.dataset.note, title: $("strong", li).textContent, href: $("a", li).href, cover: $("img", li).getAttribute("src"), shelf: li.closest("[data-shelf]").dataset.shelf, won: !!won[li.dataset.slug] }));
  const count = {}; games.forEach((g) => { g.li.classList.toggle("is-won", g.won); g.tags.forEach((t) => { count[t] = (count[t] || 0) + 1; }); });
  const tags = Object.keys(count).filter((t) => count[t] > 1).sort((a, b) => count[b] - count[a] || a.localeCompare(b));
  const shelves = [...$$("[data-shelf]").map((s) => ({ key: s.dataset.shelf, name: $("h2", s).textContent, list: games.filter((g) => g.shelf === s.dataset.shelf) })), { key: "all", name: "All games", list: games }, ...tags.map((t) => ({ key: slugify(t), tag: t, name: t, list: games.filter((g) => g.tags.includes(t)) }))];
  const hero = $("[data-d-hero]"), logo = $("[data-d-logo]"), rail = $("[data-d-rail]"), row = $("[data-tag-row]"); let shelf = shelves[0], at = 0, off = false;
  const base = games[0].cover.replace(/[^/]+\/[^/]+$/, "");

  const showGame = (quiet) => {
    const g = shelf.list[at]; if (!g) return;
    hero.src = `${base}${g.slug}/hero-s.webp`; logo.src = `${base}${g.slug}/logo.webp`; logo.alt = g.title; $("[data-d-note]").textContent = g.note; $("[data-d-tags]").replaceChildren(...g.tags.slice(0, 4).map((t) => Object.assign(document.createElement("span"), { textContent: t })));
    [...rail.children].forEach((c, i) => c.classList.toggle("is-at", i === at)); const c = rail.children[at]; if (c) rail.style.setProperty("--shift", `${-Math.max(0, c.offsetLeft - rail.clientWidth * .42)}px`);
    if (!arcade.calm.matches) for (const n of [hero, logo]) { n.classList.remove("is-new"); void n.offsetWidth; n.classList.add("is-new"); }
    if (!quiet) { const s = $("[data-announce]"); if (s) s.textContent = `${g.title}, ${at + 1} of ${shelf.list.length}`; }
    const near = shelf.list[(at + 1) % shelf.list.length]; new Image().src = `${base}${near.slug}/hero-s.webp`;
  };
  const showShelf = (s, quiet) => {
    shelf = s; at = 0; $("[data-d-shelf]").textContent = `${s.name} (${s.list.length})`;
    rail.replaceChildren(...s.list.map((g, i) => { const b = document.createElement("span"), im = new Image(); im.src = g.cover; im.alt = ""; b.append(im); if (g.won) b.classList.add("is-won"); b.addEventListener("click", () => { if (i === at) press("a"); else { at = i; showGame(); } }); return b; }));
    $$("button", row).forEach((b) => b.setAttribute("aria-pressed", b.dataset.key === s.key));
    games.forEach((g) => { g.li.hidden = !!s.tag && !g.tags.includes(s.tag); }); $$("[data-shelf]").forEach((n) => { n.hidden = !!s.tag && !$$(".cart", n).some((li) => !li.hidden); });
    showGame(quiet);
  };
  const step = (n) => { at = (at + n + shelf.list.length) % shelf.list.length; showGame(); }, turn = (n) => { showShelf(shelves[(Math.max(0, shelves.indexOf(shelf)) + n + shelves.length) % shelves.length]); };
  const open = (hash = "") => { const g = shelf.list[at]; deck.classList.add("is-launching"); setTimeout(() => { location.href = g.href + hash; }, arcade.calm.matches ? 0 : 260); };
  const press = (k) => {
    if (off) { if (k === "a") power(); return; } navigator.vibrate?.(8);
    const btn = $(`[data-k="${k}"]`, deck); btn?.classList.add("is-down"); setTimeout(() => btn?.classList.remove("is-down"), 130);
    if (k === "left") step(-1); if (k === "right") step(1); if (k === "l" || k === "up") turn(-1); if (k === "r" || k === "down") turn(1); if (k === "a" || k === "start") open(); if (k === "y") open("#play"); if (k === "b") showShelf(shelves.find((s) => s.key === "all"));
    if (k === "x") { let n = 0; const spin = () => { at = Math.floor(Math.random() * shelf.list.length); showGame(n < 9); if (++n < 10 && !arcade.calm.matches) setTimeout(spin, 45 + n * 16); }; if (shelf.list.length < 6) showShelf(shelves.find((s) => s.key === "all"), true); spin(); }
  };
  const power = () => { off = !off; deck.classList.toggle("is-off", off); $("[data-power]").setAttribute("aria-pressed", off); };
  $("[data-power]").addEventListener("click", power);
  $$("[data-k]", deck).forEach((b) => b.addEventListener("click", () => press(b.dataset.k)));
  deck.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "a", b: "b", x: "x", y: "y", l: "l", r: "r", Enter: "a", " ": "a" }[e.key];
    if (!k || (e.key === "Enter" || e.key === " ") && e.target !== deck) return; e.preventDefault(); e.stopPropagation(); press(k);
  });
  let sx = null; const view = $(".deck-screen", deck); view.addEventListener("pointerdown", (e) => { sx = e.clientX; if (!e.target.closest(".deck-rail")) deck.focus({ preventScroll: true }); }); view.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) step(e.clientX < sx ? 1 : -1); sx = null; });
  const stick = $("[data-stick] i"); arcade.onPad((k, on) => { const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k]; if (d) stick.style.translate = on ? `${d[0] * 9}px ${d[1] * 9}px` : ""; if (on) press(k); });

  row.append(...[shelves.find((s) => s.key === "all"), ...shelves.filter((s) => s.tag)].map((s) => { const b = document.createElement("button"); b.type = "button"; b.dataset.key = s.key; b.textContent = s.name; if (s.tag) b.append(Object.assign(document.createElement("i"), { textContent: s.list.length })); b.addEventListener("click", () => { showShelf(shelf === s && s.tag ? shelves[0] : s); history.replaceState(null, "", shelf.tag ? `#${shelf.key}` : location.pathname); }); return b; }));
  const clock = $("[data-d-clock]"), tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }; tick(); setInterval(tick, 15000);
  const got = games.filter((g) => g.won).length; $("[data-d-trophies]").textContent = got === games.length ? "Every trophy. You absolute legend." : `Trophies ${got}/${games.length}`;
  deck.hidden = row.hidden = $("[data-deck-hint]").hidden = false;
  // a tag that only one game has gets no button, but links to it still work
  const fromHash = () => { const key = location.hash.slice(1), t = key && Object.keys(count).find((t) => slugify(t) === key); return t && (shelves.find((s) => s.tag === t) || { key, tag: t, name: t, list: games.filter((g) => g.tags.includes(t)) }); }; showShelf(fromHash() || shelves[0], true); if (fromHash()) requestAnimationFrame(() => row.scrollIntoView({ block: "start" }));
  addEventListener("hashchange", () => { const s = fromHash(); if (s) showShelf(s); });
})();
