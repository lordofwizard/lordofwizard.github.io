// Left, right, left, right. Fifteen crates.
arcade.canvas({
  pad: ["left:Left", "right:Right"],
  setup(g) {
    const s = { crates: 0, lift: 0, want: "left", time: 24, t: 0, falling: [], ripple: [] };
    const heave = (k) => { if (k !== s.want) return; s.want = k === "left" ? "right" : "left"; s.lift++; g.beep(150 + s.lift * 40, .05, "triangle", .07); if (s.lift >= 4) { s.lift = 0; s.crates++; s.falling.push({ x: 392, y: 178, vy: -70, a: 0 }); if (s.crates >= 15) g.win("Fifteen crates. The harbour tastes terrible, and it was worth it."); } };
    s.press = (k) => { if (k === "left" || k === "right") heave(k); }; s.tap = (x) => { heave(x < 320 ? "left" : "right"); };
    s.update = (dt) => { s.t += dt; s.time -= dt; for (const f of s.falling) { f.vy += 420 * dt; f.y += f.vy * dt; f.x += 74 * dt; f.a += 4 * dt; if (f.y > 304 && !f.wet) { f.wet = true; s.ripple.push({ x: f.x, r: 4 }); g.beep(90, .14, "sine", .1); } } s.falling = s.falling.filter((f) => !f.wet); for (const r of s.ripple) r.r += 46 * dt; s.ripple = s.ripple.filter((r) => r.r < 60); if (s.time <= 0) g.lose(`${s.crates} crates, and then the redcoats came. The King still has his tea.`); };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, "#0e1b30"); sky.addColorStop(1, "#33506b"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360); g.circle(540, 62, 22, "#e9eef2");
      for (let i = 0; i < 12; i++) { const h = 26 + (i * 31) % 40; g.rect(i * 56, 232 - h, 48, h + 14, "#15233a"); if (i % 2) g.rect(i * 56 + 16, 240 - h, 6, 8, "#f2c56b"); }
      g.rect(0, 244, 640, 116, "#1b3850"); for (let i = 0; i < 16; i++) g.rect((i * 47 + s.t * 14) % 680 - 30, 262 + (i * 29) % 90, 34, 2, "#47708c");
      g.poly([[-10, 208], [402, 208], [376, 300], [-10, 300]], "#4a2d1c"); g.rect(-10, 200, 416, 10, "#6d452b"); g.rect(150, 10, 9, 192, "#33201a"); g.rect(70, 40, 170, 5, "#33201a"); g.poly([[78, 46], [232, 46], [218, 128], [92, 128]], "#c9c3b2");
      const up = s.lift / 4; for (let i = 0; i < Math.min(4, 15 - s.crates); i++) g.rect(20 + i * 34, 172, 30, 28, i % 2 ? "#a4713d" : "#94632f");
      const man = (x, coat) => { g.rect(x - 8, 166 - up * 5, 16, 34, coat); g.circle(x, 158 - up * 5, 8, "#c99a78"); g.poly([[x - 13, 153 - up * 5], [x + 13, 153 - up * 5], [x, 143 - up * 5]], "#1c1a1a"); }; man(318, "#2f4a74"); man(372, "#e8e4da"); if (s.crates < 15) { g.rect(330, 176 - up * 40, 30, 28, "#b57f45"); g.text("TEA", 345, 195 - up * 40, 11, "#4a2d1c", "center", "sans-serif"); }
      for (const f of s.falling) { c.save(); c.translate(f.x, f.y); c.rotate(f.a); g.rect(-15, -14, 30, 28, "#b57f45"); c.restore(); } for (const r of s.ripple) { c.strokeStyle = `rgb(220 235 245 / ${1 - r.r / 60})`; c.lineWidth = 2; c.beginPath(); c.ellipse(r.x, 312, r.r, r.r * .3, 0, 0, 7); c.stroke(); }
      const L = s.want === "left"; g.text("◀", 480, 170, L ? 54 : 34, L ? "#fff" : "#6d879b", "center"); g.text("▶", 560, 170, L ? 34 : 54, L ? "#6d879b" : "#fff", "center"); g.text(`${s.crates} of 15`, 520, 212, 20, "#f2e8d2", "center"); g.bar(420, 18, 90, 10, s.time / 24, s.time < 6 ? "#e0533d" : "#f2c56b");
    };
    return s;
  },
});
