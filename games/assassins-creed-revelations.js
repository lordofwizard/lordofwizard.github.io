// Four turning rings. Stop each with its gap at the top.
arcade.canvas({
  pad: ["a:Stop"],
  setup(g) {
    const s = { i: 0, tries: 5, t: 0, open: 0, rings: [0, 1, 2, 3].map((i) => ({ a: g.rand(1.5, 5), v: (i % 2 ? -1 : 1) * (1.25 + i * .32), r: 138 - i * 30, ok: false })) };
    const off = (a) => Math.abs(((a % 6.2832) + 9.4248) % 6.2832 - 3.1416); s.off = off;
    s.press = (k) => { if (k !== "a") return; const r = s.rings[s.i]; if (!r) return; if (off(r.a) < .3) { r.ok = true; r.a = 0; s.i++; g.beep(392 + s.i * 110, .3, "sine", .08); if (s.i === 4) g.win("The door opens. There is one chair, and somebody has been waiting in it."); } else { s.tries--; r.v *= -1; g.beep(110, .15, "triangle", .1); if (!s.tries) g.lose("The door stays shut. It has waited three hundred years, it can wait for you."); } };
    s.update = (dt) => { s.t += dt; s.rings.forEach((r) => { if (!r.ok) r.a += r.v * dt; }); };
    s.draw = (c) => {
      g.rect(0, 0, 640, 360, "#101820"); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) g.rect(x * 76 - (y % 2) * 38, y * 46, 74, 44, (x + y) % 3 ? "#16212b" : "#192631");
      const lit = s.i / 4, glow = c.createRadialGradient(320, 186, 4, 320, 186, 190); glow.addColorStop(0, `rgb(255 214 130 / ${.2 + lit * .6})`); glow.addColorStop(1, "transparent"); c.fillStyle = glow; c.fillRect(100, 0, 440, 360);
      s.rings.forEach((r, i) => { c.strokeStyle = r.ok ? "#ffd98a" : i === s.i ? "#d7a24a" : "#5d5340"; c.lineWidth = 17; c.beginPath(); c.arc(320, 186, r.r, r.a - 1.571 + .27, r.a - 1.571 + 6.013); c.stroke(); c.strokeStyle = "#0008"; c.lineWidth = 1.5; for (let k = 1; k < 12; k++) { const a = r.a - 1.571 + k * .5236; c.beginPath(); c.moveTo(320 + Math.cos(a) * (r.r - 7), 186 + Math.sin(a) * (r.r - 7)); c.lineTo(320 + Math.cos(a) * (r.r + 7), 186 + Math.sin(a) * (r.r + 7)); c.stroke(); } });
      g.poly([[313, 20], [327, 20], [320, 34]], "#f3e6c4"); c.fillStyle = "#e9d6a6"; c.beginPath(); c.moveTo(320, 164); c.lineTo(338, 206); c.quadraticCurveTo(320, 192, 302, 206); c.closePath(); c.fill();
      g.text(`${s.tries} tries left`, 622, 342, 15, "#b9ad92", "right");
    };
    return s;
  },
});
