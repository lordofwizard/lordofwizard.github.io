// Three lanes, three plants, twelve zombies.
arcade.canvas({
  pad: ["left", "right", "up", "down", "a:Plant", "b:Next seed"],
  setup(g) {
    const X = 92, Y = 86, CW = 74, CH = 84, cols = 7, rows = 3;
    const seeds = [{ name: "Sunflower", cost: 50, hp: 6 }, { name: "Peashooter", cost: 100, hp: 6 }, { name: "Wall-nut", cost: 50, hp: 40 }];
    const s = { sun: 150, seed: 0, cx: 0, cy: 1, t: 0, plants: [], peas: [], zombies: [], out: 0, dead: 0, total: 12, mowers: [1, 1, 1], drop: 4, note: "", noteT: 0, X, Y, CW, CH };
    const tell = (n) => { s.note = n; s.noteT = 2; };
    const plant = (cx, cy) => { const d = seeds[s.seed]; if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) return; if (s.plants.some((p) => p.cx === cx && p.cy === cy)) return tell("Something is growing there."); if (s.sun < d.cost) return tell("Not enough sun."); s.sun -= d.cost; s.plants.push({ cx, cy, kind: s.seed, hp: d.hp, t: s.seed === 0 ? 3 : .4 }); g.beep(260, .1, "triangle", .08); };
    s.tap = (x, y) => { if (y < 66) { const i = Math.floor((x - 92) / 112); if (i >= 0 && i < 3) s.seed = i; return; } s.cx = g.clamp(Math.floor((x - X) / CW), 0, cols - 1); s.cy = g.clamp(Math.floor((y - Y) / CH), 0, rows - 1); if (x > X) plant(s.cx, s.cy); };
    s.keys = { 1: "s1", 2: "s2", 3: "s3" };
    s.press = (k) => { if (k[0] === "s" && k.length === 2) s.seed = +k[1] - 1; if (k === "left") s.cx = Math.max(0, s.cx - 1); if (k === "right") s.cx = Math.min(cols - 1, s.cx + 1); if (k === "up") s.cy = Math.max(0, s.cy - 1); if (k === "down") s.cy = Math.min(rows - 1, s.cy + 1); if (k === "a") plant(s.cx, s.cy); if (k === "b") s.seed = (s.seed + 1) % 3; };
    s.update = (dt) => {
      s.t += dt; s.noteT -= dt; s.drop -= dt; if (s.drop <= 0) { s.sun += 25; s.drop = 5; }
      const due = s.t < 13 ? 0 : s.t < 40 ? 1 + Math.floor((s.t - 13) / 7) : 5 + Math.floor((s.t - 40) / 2.4); if (s.out < Math.min(due, s.total)) { s.out++; s.zombies.push({ x: 650, cy: Math.floor(Math.random() * 3), hp: s.out % 4 === 0 ? 16 : 9, cone: s.out % 4 === 0, bite: 0, w: g.rand(0, 6) }); if (s.out === 6) tell("A huge wave of zombies is approaching!"); }
      for (const p of s.plants) { p.t -= dt; if (p.kind === 0 && p.t <= 0) { p.t = 7; s.sun += 25; p.glow = .5; } p.glow = Math.max(0, (p.glow || 0) - dt); if (p.kind === 1 && p.t <= 0 && s.zombies.some((z) => z.cy === p.cy && z.x > X + p.cx * CW)) { p.t = 1.25; s.peas.push({ x: X + p.cx * CW + 56, cy: p.cy }); g.beep(520, .05, "sine", .04, -200); } }
      for (const b of s.peas) { b.x += 300 * dt; const z = s.zombies.find((z) => z.cy === b.cy && Math.abs(z.x - b.x) < 14); if (z) { z.hp -= 1; z.hit = .1; b.gone = true; if (z.hp <= 0) { s.dead++; g.beep(120, .2, "triangle", .07); } } if (b.x > 660) b.gone = true; }
      for (const z of s.zombies) { z.hit = (z.hit || 0) - dt; const p = s.plants.find((p) => p.cy === z.cy && Math.abs(X + p.cx * CW + 40 - z.x) < 26); if (p) { p.hp -= dt * 1.6; } else { z.x -= 15 * dt; z.w += dt * 4; } if (z.x < 84 && s.mowers[z.cy]) { s.mowers[z.cy] = 0; for (const q of s.zombies) if (q.cy === z.cy) { if (q.hp > 0) s.dead++; q.hp = 0; } tell("The mower. You only get one per lane."); g.beep(80, .5, "sawtooth", .08); } else if (z.x < 50) g.lose("The zombies ate your brains."); }
      s.plants = s.plants.filter((p) => p.hp > 0); s.peas = s.peas.filter((b) => !b.gone); s.zombies = s.zombies.filter((z) => z.hp > 0);
      if (s.dead >= s.total) g.win("The lawn is quiet. A sunflower would like to sing for you.");
    };
    const sunflower = (x, y, glow) => { const b = Math.sin(s.t * 2 + x) * 2; g.rect(x - 2, y, 4, 24, "#2e8b2e"); for (let i = 0; i < 10; i++) g.circle(x + b + Math.cos(i * .628) * 14, y - 4 + Math.sin(i * .628) * 14, 6, glow ? "#fff3a0" : "#ffc720"); g.circle(x + b, y - 4, 11, "#8a4b17"); g.circle(x + b - 4, y - 6, 1.7, "#1c0d02"); g.circle(x + b + 4, y - 6, 1.7, "#1c0d02"); };
    const pea = (x, y) => { const b = Math.sin(s.t * 2 + x) * 2; g.rect(x - 2, y, 4, 24, "#2e8b2e"); g.circle(x + b, y - 4, 13, "#63c132"); g.rect(x + 8 + b, y - 10, 13, 11, "#63c132"); g.circle(x + 21 + b, y - 4.5, 7, "#4aa324"); g.circle(x + 21 + b, y - 4.5, 4, "#1d4d10"); g.circle(x + 4 + b, y - 9, 2.2, "#10240a"); };
    const nut = (x, y, hp) => { c2.fillStyle = "#b0763a"; c2.beginPath(); c2.ellipse(x, y + 4, 17, 22, 0, 0, 7); c2.fill(); g.circle(x - 5, y - 2, 4, "#fff"); g.circle(x + 6, y - 2, 4, "#fff"); g.circle(x - 4, y - 1, 1.7, "#000"); g.circle(x + 7, y - 1, 1.7, "#000"); if (hp < 22) { c2.strokeStyle = "#5a3312"; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(x - 9, y - 16); c2.lineTo(x - 2, y - 8); c2.lineTo(x - 8, y - 4); c2.stroke(); } };
    const c2 = g.c, icon = [sunflower, pea, nut];
    s.draw = (c) => {
      g.rect(0, 0, 640, 360, "#7a4b22"); g.rect(0, 74, 92, 286, "#d8c79a"); g.rect(0, 74, 60, 286, "#c98f5a"); g.rect(14, 150, 32, 72, "#7b3f1b");
      for (let y = 0; y < rows; y++) { for (let x = 0; x < 8; x++) g.rect(X + x * CW, Y + y * CH, CW, CH, (x + y) % 2 ? "#4fae35" : "#5cbd3e"); if (s.mowers[y]) { g.rect(66, Y + y * CH + 40, 22, 14, "#c22f2f"); g.circle(70, Y + y * CH + 56, 5, "#222"); g.circle(84, Y + y * CH + 56, 5, "#222"); } }
      c.strokeStyle = "#fff8"; c.lineWidth = 2; c.strokeRect(X + s.cx * CW + 2, Y + s.cy * CH + 2, CW - 4, CH - 4);
      for (const p of s.plants) icon[p.kind](X + p.cx * CW + 36, Y + p.cy * CH + 40, p.kind === 2 ? p.hp : p.glow);
      for (const z of s.zombies) { const x = z.x, y = Y + z.cy * CH + 14, l = Math.sin(z.w) * 5; g.rect(x - 7 + l, y + 42, 6, 20, "#3a4a63"); g.rect(x + 2 - l, y + 42, 6, 20, "#3a4a63"); g.rect(x - 9, y + 18, 19, 26, "#6b4b35"); g.rect(x - 1, y + 19, 3, 16, "#b0322f"); g.rect(x - 24, y + 22 + l * .4, 18, 5, "#8fa37e"); g.circle(x, y + 7, 12, z.hit > 0 ? "#e3edd5" : "#98ad85"); g.circle(x - 5, y + 4, 4, "#fff"); g.circle(x + 5, y + 4, 3.4, "#fff"); g.circle(x - 6, y + 4, 1.4, "#000"); g.circle(x + 4, y + 5, 1.4, "#000"); g.rect(x - 7, y + 12, 9, 3, "#37201a"); if (z.cone && z.hp > 8) g.poly([[x - 10, y - 2], [x + 10, y - 2], [x, y - 25]], "#f08222"); }
      for (const b of s.peas) g.circle(b.x, Y + b.cy * CH + 35, 6, "#8ee04c");
      g.rect(0, 0, 640, 74, "#5a3517"); g.rect(10, 9, 70, 56, "#f1e2b4"); g.text("☀", 45, 36, 24, "#e79a10", "center"); g.text(String(s.sun), 45, 58, 16, "#3a2208", "center");
      seeds.forEach((d, i) => { const x = 92 + i * 112; g.rect(x, 9, 104, 56, i === s.seed ? "#fff4c2" : s.sun >= d.cost ? "#d9c28a" : "#978562"); c.save(); c.translate(x + 26, 30); c.scale(.72, .72); icon[i](0, 0, 40); c.restore(); g.text(d.name, x + 49, 32, 11, "#3a2208"); g.text(String(d.cost), x + 49, 51, 15, "#3a2208"); });
      g.rect(444, 28, 180, 12, "#2b1809"); g.rect(444 + 180 * (1 - s.dead / s.total), 28, 180 * s.dead / s.total, 12, "#6cc93f"); g.text(`${s.total - s.dead} to go`, 624, 58, 13, "#f1e2b4", "right");
      if (s.noteT > 0) { c.shadowColor = "#000"; c.shadowBlur = 6; g.text(s.note, 330, 222, 24, "#ffe5dd", "center"); c.shadowBlur = 0; }
    };
    return s;
  },
});
