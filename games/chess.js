// Three positions. Each has exactly one mating move.
arcade.dom({
  setup(el, g) {
    const boards = [["6k1/5ppp/8/8/8/8/5PPP/4R1K1", "e1e8", "The back rank. Every one of us has lost this way."], ["r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR", "h5f7", "Four moves. It works exactly once on every friend."], ["6rk/6pp/8/4N3/8/8/5PPP/6K1", "e5f7", "Smothered by his own pieces. The knight again."]], glyph = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" }, word = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
    let n = 0, from = null, at = {}, busy = false; const note = g.make("p", "chess-note"), board = g.make("div", "chess-board"); el.append(board, note);
    const sq = (x, y) => "abcdefgh"[x] + (8 - y);
    const load = () => { at = {}; boards[n][0].split("/").forEach((row, y) => { let x = 0; for (const c of row) { if (+c) x += +c; else { at[sq(x, y)] = c; x++; } } }); from = null; note.textContent = `White to move. ${n + 1} of 3.`; draw(); };
    const draw = () => { const had = board.contains(document.activeElement) ? document.activeElement.dataset.sq : null; board.replaceChildren(); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = sq(x, y), p = at[k], b = g.button(`${(x + y) % 2 ? "dark" : "light"}${k === from ? " is-from" : ""}${p ? (p === p.toUpperCase() ? " white" : " black") : ""}`, p ? glyph[p.toLowerCase()] + "\uFE0E" : "", () => click(k)); b.dataset.sq = k; b.setAttribute("aria-label", `${k}${p ? `, ${p === p.toUpperCase() ? "white" : "black"} ${word[p.toLowerCase()]}` : ""}`); board.append(b); if (k === had) b.focus({ preventScroll: true }); } };
    const click = (k) => {
      if (busy) return; const p = at[k]; if (p && p === p.toUpperCase()) { from = k; g.beep(300, .04, "triangle", .06); draw(); return; } if (!from) { note.textContent = "Pick one of the white pieces first."; return; }
      if (from + k === boards[n][1]) { at[k] = at[from]; delete at[from]; from = null; draw(); board.querySelector(`[data-sq=${k}]`).classList.add("is-mate"); note.textContent = `Checkmate. ${boards[n][2]}`; g.beep(620, .2, "sine", .08, 300); busy = true; n++; g.after(1700, () => { busy = false; if (n === 3) g.win("Three mates. The machine has no notes for you today."); else load(); }); }
      else { note.textContent = g.pick(["The king has an answer to that.", "Close. Look at where he can still go.", "The evaluation bar just moved, and not towards you."]); from = null; draw(); board.classList.remove("is-wrong"); void board.offsetWidth; board.classList.add("is-wrong"); g.beep(150, .12, "square", .05); }
    };
    load(); return { boards };
  },
});
