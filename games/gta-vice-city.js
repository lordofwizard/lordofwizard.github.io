// The toy helicopter. Kinder than the real one.
arcade.canvas({
  pad: ["a:Climb"],
  setup(g) {
    const s = { y: 170, v: 0, gates: [], t: 0, way: 0, passed: 0, need: 10, lives: 3, safe: 1.5 }; for (let i = 0; i < 10; i++) s.gates.push({ x: 440 + i * 235, y: g.rand(110, 250), h: 128 - i * 3 });
    s.update = (dt) => {
      s.t += dt; s.safe -= dt; s.way += 150 * dt; s.v += (g.keys.a || g.keys.up ? -430 : 390) * dt; s.v = g.clamp(s.v, -190, 210); s.y += s.v * dt; let hit = s.y < 18 || s.y > 322; if (hit) { s.y = g.clamp(s.y, 18, 322); s.v *= -.4; }
      for (const o of s.gates) { const x = o.x - s.way; if (Math.abs(x + 21 - 130) < 38 && (s.y < o.y - o.h / 2 + 7 || s.y > o.y + o.h / 2 - 9)) hit = true; if (!o.done && x + 42 < 100) { o.done = true; s.passed++; g.beep(620 + s.passed * 40, .07, "sine", .06); if (s.passed === s.need) g.win("Bomb delivered. You may now tell people that you did it on your first try."); } }
      if (hit && s.safe <= 0) { s.lives--; s.safe = 1.4; g.beep(90, .3, "sawtooth", .09); if (!s.lives) g.lose("Mission failed. The builders are laughing."); }
      if (Math.floor(s.t * 14) !== Math.floor((s.t - dt) * 14)) g.beep(66, .03, "square", .02);
    };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, "#2a0f5c"); sky.addColorStop(.55, "#e0408f"); sky.addColorStop(1, "#ffb35c"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360);
      g.circle(470, 220, 78, "#ffe28a"); for (let i = 0; i < 6; i++) g.rect(380, 216 + i * 14, 180, 3 + i, "#e85a86");
      for (let i = 0; i < 8; i++) { const x = ((i * 110 - s.way * .3) % 880 + 880) % 880 - 60; g.rect(x, 238, 7, 90, "#4a1560"); for (let k = 0; k < 7; k++) { c.save(); c.translate(x + 3, 240); c.rotate(k * .52 - 3.12); c.fillStyle = "#4a1560"; c.beginPath(); c.ellipse(19, 0, 21, 4, .2, 0, 7); c.fill(); c.restore(); } } g.rect(0, 328, 640, 32, "#2a0f4a");
      for (const o of s.gates) { const x = o.x - s.way; if (x < -60 || x > 660) continue; for (const [y, h] of [[0, o.y - o.h / 2], [o.y + o.h / 2, 340 - o.y - o.h / 2]]) { g.rect(x, y, 42, h, "#1d0a38"); c.strokeStyle = "#37e0e8"; c.lineWidth = 2; c.strokeRect(x + 1, y - 2, 40, h + 2); for (let k = 0; k < h; k += 24) { c.strokeStyle = "#ff5fb4"; c.beginPath(); c.moveTo(x + 2, y + k); c.lineTo(x + 40, Math.min(y + h, y + k + 24)); c.stroke(); } } }
      if (s.safe <= 0 || Math.floor(s.t * 12) % 2) { c.save(); c.translate(130, s.y); c.rotate(s.v * .0011); g.rect(-34, -3, 28, 5, "#c22f36"); g.rect(-38, -10, 5, 14, "#f4f1ea"); c.fillStyle = "#e3343c"; c.beginPath(); c.ellipse(2, 0, 20, 12, 0, 0, 7); c.fill(); g.rect(7, -7, 11, 9, "#bff4ff"); g.rect(-1, -18, 3, 8, "#222"); const w = 30 * Math.cos(s.t * 50); g.rect(-w, -20, w * 2, 3, "#fff"); g.rect(-9, 13, 24, 3, "#222"); g.circle(3, 21, 6, "#1b1b1b"); g.rect(1, 12, 2, 5, "#1b1b1b"); c.restore(); }
      g.text("♥".repeat(s.lives), 16, 30, 20, "#fff"); g.text(`${s.passed} of ${s.need}`, 622, 30, 20, "#fff", "right");
    };
    return s;
  },
});
