// Dig a path for the gas. Every board is checked to be solvable before you see it.
arcade.canvas({
  pad: ["left", "right", "up", "down", "a:Dig"],
  setup(g) {
    const C = 13, R = 7, S = 46, OX = 21, OY = 34, key = (x, y) => y * C + x, near = (x, y) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < C && b < R);
    let grid, need, from; const goal = key(11, 5), source = key(1, 1);
    const cheapest = () => { const d = Array(C * R).fill(99), via = {}, todo = new Set([source]); d[source] = 0; while (todo.size) { const k = [...todo].sort((a, b) => d[a] - d[b])[0]; todo.delete(k); for (const [x, y] of near(k % C, Math.floor(k / C))) { const n = key(x, y); if (grid[n] === "hard") continue; const v = d[k] + (grid[n] === "rock" ? 1 : 0); if (v < d[n]) { d[n] = v; via[n] = k; todo.add(n); } } } from = via; return d[goal]; };
    do { grid = Array.from({ length: C * R }, () => Math.random() < .3 ? "hard" : Math.random() < .16 ? "open" : "rock"); for (const [a, b] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [11, 5], [12, 5], [11, 6], [12, 6]]) grid[key(a, b)] = "open"; need = cheapest(); } while (need < 7 || need > 9);
    const s = { x: 3, y: 1, digs: 9, breath: 40, gas: new Map([[source, 1]]), t: 0, dust: [], path: [] }; for (let k = goal; k !== undefined && k !== source; k = from[k]) if (grid[k] === "rock") s.path.unshift(k); s.C = C; s.S = S; s.OX = OX; s.OY = OY;
    const dig = () => { const k = key(s.x, s.y); if (grid[k] === "hard") { g.beep(140, .08); return; } if (grid[k] !== "rock" || s.digs <= 0) return; grid[k] = "open"; s.digs--; g.beep(230, .09, "sawtooth", .05); for (let i = 0; i < 8; i++) s.dust.push([OX + s.x * S + 23, OY + s.y * S + 23, g.rand(-60, 60), g.rand(-90, 10), .5]); };
    s.tap = (x, y) => { s.x = g.clamp(Math.floor((x - OX) / S), 0, C - 1); s.y = g.clamp(Math.floor((y - OY) / S), 0, R - 1); dig(); };
    s.press = (k) => { if (k === "left") s.x = Math.max(0, s.x - 1); if (k === "right") s.x = Math.min(C - 1, s.x + 1); if (k === "up") s.y = Math.max(0, s.y - 1); if (k === "down") s.y = Math.min(R - 1, s.y + 1); if (k === "a") dig(); };
    s.update = (dt) => {
      s.t += dt; s.breath -= dt; for (const [k, v] of [...s.gas]) { const n = Math.min(1, v + dt * 5); s.gas.set(k, n); if (n >= 1) for (const [x, y] of near(k % C, Math.floor(k / C))) { const q = key(x, y); if (grid[q] === "open" && !s.gas.has(q)) s.gas.set(q, 0); } }
      s.dust = s.dust.filter((p) => { p[0] += p[2] * dt; p[1] += p[3] * dt; p[3] += 300 * dt; return (p[4] -= dt) > 0; });
      if ((s.gas.get(goal) || 0) > .5) g.win("Meep takes a huge breath, and immediately starts dancing."); else if (s.breath <= 0) g.lose("Meep has passed out. It was plumbing. It is always plumbing."); else if (!s.digs && !s.stuck) { s.stuck = true; g.after(2600, () => g.lose("Out of digs, with one tile to go. Classic.")); }
    };
    s.draw = (c) => {
      g.rect(0, 0, 640, 360, "#14181f"); g.rect(OX - 4, OY - 4, C * S + 8, R * S + 8, "#0b0d12");
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const k = key(x, y), X = OX + x * S, Y = OY + y * S, v = s.gas.get(k) || 0;
        if (grid[k] === "open") { g.rect(X, Y, S, S, "#1d2630"); if (v) { c.globalAlpha = v * .5; g.rect(X, Y, S, S, "#58c7d8"); c.globalAlpha = v * .6; g.circle(X + 12 + Math.sin(s.t * 2 + k) * 5, Y + 20 + Math.cos(s.t * 1.6 + k) * 7, 4, "#c8f5fb"); g.circle(X + 31 + Math.cos(s.t * 1.7 + k) * 5, Y + 28 + Math.sin(s.t * 2.2 + k) * 7, 3, "#c8f5fb"); c.globalAlpha = 1; } }
        else { const hard = grid[k] === "hard"; g.rect(X, Y, S, S, hard ? "#2f2440" : "#8a6446"); g.rect(X, Y, S, 4, hard ? "#4a3b63" : "#a87e5a"); g.rect(X + 9 + (k * 7) % 14, Y + 15, 10, 6, hard ? "#231a31" : "#735038"); g.rect(X + 21 - (k * 5) % 13, Y + 31, 13, 5, hard ? "#4a3b63" : "#a87e5a"); } }
      const mx = OX + 11 * S + 23, my = OY + 5 * S + 26, blue = g.clamp(1 - s.breath / 40, 0, 1), ok = g.ended && (s.gas.get(goal) || 0) > .5, hop = ok ? Math.abs(Math.sin(s.t * 9)) * 6 : 0; g.rect(mx - 9, my + 4 - hop, 18, 13, "#e8a33a"); g.circle(mx, my - 6 - hop, 13, `rgb(${240 - blue * 110} ${205 - blue * 45} ${170 + blue * 60})`); g.rect(mx - 12, my - 20 - hop, 24, 7, "#6b2f1b"); g.circle(mx - 4, my - 7 - hop, 2, "#111"); g.circle(mx + 5, my - 7 - hop, 2, "#111"); g.circle(mx, my - hop, ok ? 2 : 1.5 + blue * 3, "#53201c");
      for (const p of s.dust) g.rect(p[0], p[1], 4, 4, "#c79a72"); c.strokeStyle = "#fff"; c.lineWidth = 2; c.strokeRect(OX + s.x * S + 1, OY + s.y * S + 1, S - 2, S - 2);
      g.text(`Digs ${s.digs}`, 21, 22, 16, "#e8a33a"); g.text("Meep's breath", 420, 21, 14, "#9fe3e8", "right"); g.bar(430, 10, 189, 12, s.breath / 40, s.breath < 12 ? "#ef5350" : "#58c7d8");
    };
    return s;
  },
});
