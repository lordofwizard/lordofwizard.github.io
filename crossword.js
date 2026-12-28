// Lays out a crossword from data/crossword.toml. Same words, same grid, every time.
(() => {
  const words = JSON.parse(document.getElementById("crossword-words").textContent)
    .map((w) => ({ ...w, answer: w.answer.toUpperCase().replace(/[^A-Z]/g, "") })).filter((w) => w.answer.length > 1);
  const key = (x, y) => `${x},${y}`;

  function build(order) {
    const cells = new Map(), placed = [];
    const box = () => {
      const xs = [], ys = [];
      for (const k of cells.keys()) { const [x, y] = k.split(",").map(Number); xs.push(x); ys.push(y); }
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    };
    const fits = (word, x, y, dx, dy) => {
      let hits = 0;
      if (cells.has(key(x - dx, y - dy)) || cells.has(key(x + dx * word.length, y + dy * word.length))) return 0;
      for (let i = 0; i < word.length; i++) {
        const cx = x + dx * i, cy = y + dy * i, there = cells.get(key(cx, cy));
        if (there) { if (there.letter !== word[i] || there.dirs.includes(dx)) return 0; hits++; }
        else if (cells.has(key(cx + dy, cy + dx)) || cells.has(key(cx - dy, cy - dx))) return 0;
      }
      return hits;
    };
    const put = (w, x, y, dx) => {
      [...w.answer].forEach((letter, i) => {
        const k = key(x + dx * i, y + (1 - dx) * i), there = cells.get(k);
        if (there) there.dirs.push(dx); else cells.set(k, { letter, dirs: [dx] });
      });
      placed.push({ ...w, x, y, dx, dy: 1 - dx });
    };
    put(order[0], 0, 0, 1);
    let left = order.slice(1), progress = true;
    while (left.length && progress) {
      progress = false;
      for (const w of [...left]) {
        let best = null;
        for (const [k, cell] of cells) {
          const [cx, cy] = k.split(",").map(Number);
          [...w.answer].forEach((letter, i) => {
            if (letter !== cell.letter) return;
            for (const dx of [1, 0]) {
              const x = cx - dx * i, y = cy - (1 - dx) * i, hits = fits(w.answer, x, y, dx, 1 - dx);
              if (!hits) continue;
              const [a, b, c, d] = box(), n = w.answer.length - 1;
              const width = Math.max(c, x + dx * n) - Math.min(a, x) + 1, height = Math.max(d, y + (1 - dx) * n) - Math.min(b, y) + 1;
              const score = hits * 14 - Math.max(width, height) * 5 - width * height * 0.1;
              if (!best || score > best.score) best = { score, x, y, dx };
            }
          });
        }
        if (best) { put(w, best.x, best.y, best.dx); left = left.filter((o) => o !== w); progress = true; }
      }
    }
    const [a, b, c, d] = box();
    placed.forEach((p) => { p.x -= a; p.y -= b; });
    return { placed, left, cols: c - a + 1, rows: d - b + 1 };
  }

  // Try a few hundred orders and keep the tightest grid.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const byLength = [...words].sort((a, b) => b.answer.length - a.answer.length);
  let best = null;
  for (let i = 0; i < 160; i++) {
    const order = i ? byLength.map((w) => [w.answer.length + rnd() * 7, w]).sort((a, b) => b[0] - a[0]).map((p) => p[1]) : byLength;
    const g = build(order), score = g.left.length * 1000 + Math.max(g.cols, g.rows) * 10 + g.cols * g.rows * 0.2;
    if (!best || score < best.score) best = { ...g, score };
  }
  if (best.left.length) console.warn("Crossword: no crossing found for", best.left.map((w) => w.answer).join(", "));

  // Number the squares, reading order.
  const starts = new Map();
  [...best.placed].sort((a, b) => a.y - b.y || a.x - b.x).forEach((p) => {
    const k = key(p.x, p.y);
    if (!starts.has(k)) starts.set(k, starts.size + 1);
    p.no = starts.get(k);
  });
  const entries = best.placed.sort((a, b) => b.dx - a.dx || a.no - b.no);

  const saveKey = "crossword:" + words.map((w) => w.answer).join("").length + words[0].answer;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(saveKey)) || {}; } catch {}
  const root = document.querySelector("[data-crossword]"), grid = document.createElement("div");
  const current = root.querySelector("[data-current]"), cluesBox = root.querySelector("[data-clues]");
  grid.className = "crossword-grid";
  grid.style.gridTemplateColumns = `repeat(${best.cols}, 1fr)`;
  const squares = new Map();
  entries.forEach((p) => {
    p.squares = [...p.answer].map((letter, i) => {
      const x = p.x + p.dx * i, y = p.y + p.dy * i, k = key(x, y);
      if (!squares.has(k)) {
        const cell = document.createElement("div"), input = document.createElement("input");
        cell.className = "cell";
        cell.style.gridArea = `${y + 1} / ${x + 1}`;
        Object.assign(input, { type: "text", autocomplete: "off", spellcheck: false, value: /^[A-Z]$/.test(saved[k]) ? saved[k] : "" });
        input.setAttribute("autocapitalize", "characters");
        input.setAttribute("aria-label", `Row ${y + 1}, column ${x + 1}`);
        if (starts.has(k)) cell.append(Object.assign(document.createElement("span"), { textContent: starts.get(k) }));
        cell.append(input);
        const sq = { x, y, k, letter, cell, input, entries: [] };
        squares.set(k, sq);
      }
      const sq = squares.get(k);
      sq.entries.push(p);
      return sq;
    });
  });
  [...squares.values()].sort((a, b) => a.y - b.y || a.x - b.x).forEach((sq) => grid.append(sq.cell));
  root.querySelector("[data-grid]").replaceWith(grid);
  root.querySelector("[data-tools]").hidden = false;

  let active = null;
  const save = () => { try { localStorage.setItem(saveKey, JSON.stringify(Object.fromEntries([...squares.values()].map((s) => [s.k, s.input.value])))); } catch {} };
  const refresh = () => {
    entries.forEach((p) => p.button.classList.toggle("is-done", p.squares.every((s) => s.input.value === s.letter)));
    if ([...squares.values()].every((s) => s.input.value === s.letter)) current.textContent = "Finished. You read this paper very closely.";
  };
  const pick = (p) => {
    active = p;
    squares.forEach((s) => s.cell.classList.toggle("in-word", p.squares.includes(s)));
    entries.forEach((o) => o === p ? o.button.setAttribute("aria-current", "true") : o.button.removeAttribute("aria-current"));
    current.textContent = `${p.no} ${p.dx ? "across" : "down"}: ${p.clue} (${p.answer.length})`;
  };
  const step = (sq, by) => { const next = active.squares[active.squares.indexOf(sq) + by]; if (next) { next.input.focus(); next.input.select(); } };

  cluesBox.replaceChildren(...[["Across", 1], ["Down", 0]].flatMap(([name, dx]) => {
    const h = Object.assign(document.createElement("h2"), { textContent: name }), ol = document.createElement("ol");
    entries.filter((p) => p.dx === dx).forEach((p) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button";
      b.append(Object.assign(document.createElement("b"), { textContent: p.no }), Object.assign(document.createElement("span"), { textContent: `${p.clue} (${p.answer.length})` }));
      b.addEventListener("click", () => { pick(p); (p.squares.find((s) => !s.input.value) || p.squares[0]).input.focus(); });
      p.button = b;
      li.append(b);
      ol.append(li);
    });
    return [h, ol];
  }));

  squares.forEach((sq) => {
    const { input, cell } = sq;
    input.addEventListener("focus", () => { if (!active || !sq.entries.includes(active)) pick(sq.entries[0]); input.select(); });
    // a second press on a crossing changes direction
    input.addEventListener("pointerdown", () => { if (document.activeElement === input && sq.entries[1]) pick(sq.entries.find((p) => p !== active)); });
    input.addEventListener("input", () => {
      const letter = input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
      input.value = letter;
      cell.classList.remove("is-wrong");
      save();
      if (letter) step(sq, 1);
      refresh();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !input.value) { e.preventDefault(); step(sq, -1); return; }
      if (e.key === " " && sq.entries[1]) { e.preventDefault(); pick(sq.entries.find((p) => p !== active)); return; }
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!move) return;
      e.preventDefault();
      const next = squares.get(key(sq.x + move[0], sq.y + move[1]));
      if (!next) return;
      const along = next.entries.find((p) => p.dx === Math.abs(move[0]));
      if (along) pick(along);
      next.input.focus();
    });
  });
  root.querySelector("[data-check]").addEventListener("click", () =>
    squares.forEach((s) => s.cell.classList.toggle("is-wrong", !!s.input.value && s.input.value !== s.letter)));
  root.querySelector("[data-reveal]").addEventListener("click", () => {
    if (!active) { current.textContent = "Pick a word first, then reveal it."; return; }
    active.squares.forEach((s) => { s.input.value = s.letter; s.cell.classList.remove("is-wrong"); });
    save(); refresh();
  });
  root.querySelector("[data-clear]").addEventListener("click", () => {
    squares.forEach((s) => { s.input.value = ""; s.cell.classList.remove("is-wrong"); });
    save(); refresh();
    if (active) pick(active);
  });
  refresh();
})();
