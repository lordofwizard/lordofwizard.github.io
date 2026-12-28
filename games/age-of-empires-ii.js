// Wololo. Hold on a soldier until he changes his mind.
arcade.canvas({
  pad: ["up", "down", "a:Wololo"],
  setup(g) {
    const s = { men: [], next: .5, out: 0, won: 0, lost: 0, t: 0, lane: 1, chant: 0, on: null };
    const target = () => { if (g.pointer.down) return s.men.filter((m) => !m.blue).sort((a, b) => Math.hypot(a.x - g.pointer.x, a.y - 14 - g.pointer.y) - Math.hypot(b.x - g.pointer.x, b.y - 14 - g.pointer.y)).find((m) => Math.hypot(m.x - g.pointer.x, m.y - 14 - g.pointer.y) < 48); return g.keys.a && s.held ? s.men.filter((m) => !m.blue && m.lane === s.lane).sort((a, b) => a.x - b.x)[0] : null; };
    s.tap = (x, y) => { s.held = false; s.lane = g.clamp(Math.floor((y - 90) / 62), 0, 3); }; s.press = (k) => { if (k === "a") s.held = true; if (k === "up") s.lane = Math.max(0, s.lane - 1); if (k === "down") s.lane = Math.min(3, s.lane + 1); }; s.release = (k) => { if (k === "a") s.held = false; };
    s.update = (dt) => {
      s.t += dt; s.next -= dt; if (s.next <= 0) { s.next = Math.max(1.05, 2 - s.out * .07); s.out++; const lane = Math.floor(Math.random() * 4); s.men.push({ x: 670, lane, y: 128 + lane * 62, v: g.rand(40, 56) + s.out, c: 0, w: g.rand(0, 6) }); }
      const m = target(); s.on = m; if (m) { m.c += dt / .8; s.chant += dt; if (Math.floor(s.chant * 5) !== Math.floor((s.chant - dt) * 5)) g.beep(g.pick([262, 330, 392]), .16, "sine", .06); if (m.c >= 1) { m.blue = true; s.won++; g.beep(660, .25, "triangle", .08); if (s.won >= 8) g.win("Eight new friends, and not one arrow. Wololo."); } }
      for (const m of s.men) { m.w += dt * 8; m.x += (m.blue ? 60 : m === s.on ? -m.v * .35 : -m.v) * dt; if (!m.blue && m !== s.on) m.c = Math.max(0, m.c - dt * .4); if (!m.blue && m.x < 96) { m.gone = true; s.lost++; g.beep(120, .2, "sawtooth", .07); if (s.lost >= 3) g.lose("Your monk has been killed. He was mid-chant."); } if (m.x > 700) m.gone = true; } s.men = s.men.filter((m) => !m.gone);
    };
    s.draw = (c) => {
      g.rect(0, 0, 640, 360, "#5f7d3a"); for (let i = 0; i < 90; i++) g.rect((i * 97) % 640, 84 + (i * 53) % 276, 7, 3, i % 2 ? "#6d8d44" : "#547033"); g.rect(0, 0, 640, 78, "#2f4a2a"); for (let i = 0; i < 24; i++) g.poly([[i * 28 - 8, 84], [i * 28 + 26, 84], [i * 28 + 9, 28 + (i * 13) % 24]], i % 2 ? "#2a4526" : "#36562f");
      for (let i = 0; i < 4; i++) if (i === s.lane) { c.globalAlpha = .14; g.rect(0, 92 + i * 62, 640, 56, "#fff"); c.globalAlpha = 1; }
      g.poly([[8, 210], [60, 210], [60, 160], [34, 134], [8, 160]], "#cbb68c"); g.rect(26, 180, 16, 30, "#4a3520"); g.rect(32, 116, 4, 20, "#d9a93a"); g.rect(26, 122, 16, 4, "#d9a93a");
      const chanting = !!s.on, a = chanting ? Math.sin(s.t * 14) * 3 : 0; g.poly([[66, 248], [94, 248], [88, 206], [72, 206]], "#2f58b0"); g.circle(80, 199, 9, "#dcb08c"); g.rect(94, 188 + a, 4, 60, "#7a5326"); g.rect(88, 192 + a, 16, 4, "#d9a93a"); if (chanting) { g.text("wololo", 82, 176, 19, "#fff4cf", "center"); c.strokeStyle = "#ffe48a"; c.lineWidth = 2; c.setLineDash([6, 6]); c.lineDashOffset = -s.t * 60; c.beginPath(); c.moveTo(98, 194); c.lineTo(s.on.x, s.on.y - 14); c.stroke(); c.setLineDash([]); }
      for (const m of [...s.men].sort((p, q) => p.y - q.y)) { const col = m.blue ? "#2f58b0" : "#b3362c", l = Math.sin(m.w) * 4, d = m.blue ? 1 : -1; g.rect(m.x - 6 + l, m.y, 5, 13, "#3b2c1d"); g.rect(m.x + 1 - l, m.y, 5, 13, "#3b2c1d"); g.rect(m.x - 8, m.y - 21, 16, 23, col); g.circle(m.x, m.y - 27, 7, "#dcb08c"); g.rect(m.x - 7, m.y - 35, 14, 6, "#a7abb0"); g.rect(m.x + d * 11 - 1, m.y - 44, 3, 52, "#7a5326"); g.circle(m.x + d * 7, m.y - 9, 8, col); g.circle(m.x + d * 7, m.y - 9, 3, "#e8dcc0"); if (m.c > 0 && !m.blue) g.bar(m.x - 16, m.y - 50, 32, 5, m.c, "#5b8cff"); }
      g.text(`Converted ${s.won} of 8`, 622, 30, 18, "#fff4cf", "right"); g.text("Faith " + "✚".repeat(3 - s.lost), 18, 30, 18, "#fff4cf");
    };
    return s;
  },
});
arcade.typed(Object.fromEntries(Object.entries({ 1: "Yes.", 2: "No.", 3: "Food, please.", 4: "Wood, please.", 5: "Gold, please.", 6: "Stone, please.", 7: "Ahh!", 8: "All hail, king of the losers!", 9: "Ooh!", 10: "I'll beat you back to Age of Empires.", 11: "Hahahahahaha!", 12: "Ahh! Being rushed.", 13: "Sure, blame it on your ISP.", 14: "Start the game already!", 30: "Wololo!" }).map(([n, t]) => [n, () => arcade.toast(`${n}`, t, "is-taunt")])));
