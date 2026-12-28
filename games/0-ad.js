// The phalanx: turn the shields to meet the arrow.
arcade.canvas({
  pad: ["left", "up", "down", "right"],
  setup(g) {
    const dirs = { up: [0, -1, -1.571], right: [1, 0, 0], down: [0, 1, 1.571], left: [-1, 0, 3.1416] }, s = { face: "up", arrows: [], next: .7, blocked: 0, lives: 4, t: 0, flash: 0, hurt: 0, last: "" };
    s.press = (k) => { if (dirs[k]) { s.face = k; g.beep(200, .04, "triangle", .06); } }; s.tap = (x, y) => { const dx = (x - 320) / 1.5, dy = y - 186; s.press(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"); };
    s.update = (dt) => {
      s.t += dt; s.flash -= dt; s.hurt -= dt; s.next -= dt; const lvl = s.blocked + (4 - s.lives); if (s.next <= 0) { s.next = Math.max(.52, 1.15 - lvl * .034); let d; do d = g.pick(Object.keys(dirs)); while (d === s.last && Math.random() < .6); s.last = d; s.arrows.push({ d, r: 190, v: 150 + lvl * 5 }); }
      for (const a of s.arrows) { a.r -= a.v * dt; if (a.r < 46) { a.gone = true; if (a.d === s.face) { s.blocked++; s.flash = .12; g.beep(720, .06, "square", .04, -300); if (s.blocked >= 20) g.win("Twenty arrows, and nobody has moved. The sun came out as well."); } else { s.lives--; s.hurt = .3; g.beep(110, .2, "sawtooth", .08); if (!s.lives) g.lose("The line is broken. Come back with your shield, or on it."); } } } s.arrows = s.arrows.filter((a) => !a.gone);
    };
    s.draw = (c) => {
      g.rect(0, 0, 640, 360, "#b98f52"); for (let i = 0; i < 70; i++) g.rect((i * 83) % 640, (i * 61) % 360, 9, 2, i % 2 ? "#c79e60" : "#a87f45"); c.strokeStyle = "#7d3f1f"; c.lineWidth = 6; c.strokeRect(9, 9, 622, 342); c.lineWidth = 2; for (let i = 0; i < 26; i++) { c.strokeRect(18 + i * 23.4, 17, 11, 9); c.strokeRect(18 + i * 23.4, 334, 11, 9); }
      for (const a of s.arrows) { const [dx, dy, an] = dirs[a.d]; c.save(); c.translate(320 + dx * a.r * 1.5, 186 + dy * a.r * .86); c.rotate(an); g.rect(0, -1.5, 34, 3, "#3b2413"); g.poly([[0, -6], [-11, 0], [0, 6]], "#2a2a2a"); g.poly([[28, -6], [40, -6], [34, 0], [40, 6], [28, 6]], "#e9dcc0"); c.restore(); }
      const dirF = dirs[s.face]; if (s.hurt > 0) { c.globalAlpha = .35; g.circle(320, 186, 74, "#9c1f12"); c.globalAlpha = 1; } for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const X = 320 + x * 22, Y = 186 + y * 22; g.circle(X, Y, 9, "#c9a13b"); g.circle(X, Y, 5, "#7d2822"); }
      c.save(); c.translate(320, 186); c.rotate(dirF[2]); for (let i = -1; i <= 1; i++) { g.circle(43, i * 24, 14, s.flash > 0 ? "#fff" : "#8f2318"); g.circle(43, i * 24, 10, "#d9b14a"); c.strokeStyle = "#8f2318"; c.lineWidth = 3; c.beginPath(); c.moveTo(38, i * 24 - 5); c.lineTo(48, i * 24); c.lineTo(38, i * 24 + 5); c.stroke(); g.rect(50, i * 24 - 1, 44, 2.6, "#3b2413"); } c.restore();
      g.text(`${s.blocked} of 20`, 612, 58, 20, "#3b1f0c", "right"); g.text("●".repeat(s.lives), 30, 58, 20, "#8f2318");
    };
    return s;
  },
});
