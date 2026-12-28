// That fishing game. You know the one.
arcade.canvas({
  pad: ["a:Reel"],
  setup(g) {
    const s = { bar: 40, v: 0, fish: 120, to: 160, got: .32, t: 0, turn: 0, size: 78, L: 268 };
    s.update = (dt) => { s.t += dt; s.v += (g.keys.a || g.keys.up ? 430 : -430) * dt; s.bar += s.v * dt; if (s.bar < 0) { s.bar = 0; s.v = Math.abs(s.v) * .45; if (s.v < 30) s.v = 0; } if (s.bar > s.L - s.size) { s.bar = s.L - s.size; s.v = 0; } s.turn -= dt; if (s.turn <= 0) { s.turn = g.rand(.5, 1.5); s.to = g.clamp(s.fish + g.rand(-125, 125), 10, s.L - 14); } s.fish += g.clamp((s.to - s.fish) * 2.6, -120, 120) * dt; s.on = s.fish > s.bar - 5 && s.fish < s.bar + s.size + 5; s.got += (s.on ? .115 : -.095) * dt; if (s.on && Math.floor(s.t * 9) !== Math.floor((s.t - dt) * 9)) g.beep(330 + s.got * 400, .03, "square", .02); if (s.got >= 1) g.win("You caught a Legend. Forty-two inches. Nobody was watching."); if (s.got <= 0) g.lose("It got away. It was probably seaweed."); };
    s.draw = (c) => {
      g.rect(0, 0, 640, 360, "#7ec8e3"); for (let i = 0; i < 6; i++) g.rect((i * 130 + s.t * 7) % 760 - 90, 26 + (i * 23) % 50, 70, 16, "#e8f6fb"); g.rect(0, 118, 640, 28, "#4c8a3a"); for (let i = 0; i < 14; i++) { g.rect(i * 50 + 6, 74 + (i * 17) % 22, 34, 56, "#3f7a32"); g.rect(i * 50 + 18, 120, 10, 24, "#6b4522"); } g.rect(0, 144, 640, 216, "#3077b8"); for (let i = 0; i < 34; i++) g.rect(((i * 71 + Math.floor(s.t * 3) * 8) % 680) - 30, 158 + (i * 37) % 196, 28, 4, i % 2 ? "#5aa0d8" : "#2866a0");
      g.rect(0, 252, 176, 20, "#9a6a3a"); for (let i = 0; i < 5; i++) g.rect(i * 38, 252, 3, 20, "#6b4522"); g.rect(20, 272, 14, 88, "#6b4522"); g.rect(140, 272, 14, 88, "#6b4522"); g.rect(112, 226, 10, 26, "#3a4f86"); g.rect(124, 226, 10, 26, "#3a4f86"); g.rect(108, 196, 30, 32, "#c2452f"); g.rect(112, 172, 24, 24, "#efc39a"); g.rect(108, 164, 32, 12, "#e3c14f"); g.rect(102, 172, 44, 5, "#e3c14f"); g.rect(128, 182, 4, 5, "#2b1a10");
      c.strokeStyle = "#5a3a1a"; c.lineWidth = 5; c.beginPath(); c.moveTo(136, 214); c.lineTo(214, 146 - (g.keys.a ? 8 : 0)); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(214, 146 - (g.keys.a ? 8 : 0)); c.lineTo(276 + Math.sin(s.t * 6) * 4, 246); c.stroke(); g.rect(272 + Math.sin(s.t * 6) * 4, 242, 9, 9, "#e3342a");
      const X = 430, Y = 30, B = Y + 14 + s.L; g.rect(X - 8, Y - 2, 132, 330, "#6b3a16"); g.rect(X, Y + 6, 116, 314, "#e0a55a"); g.rect(X + 24, Y + 12, 42, s.L + 4, "#2f6fae"); g.rect(X + 26, B - s.bar - s.size, 38, s.size, s.on ? "#7be04a" : "#5a9b46"); g.rect(X + 26, B - s.bar - s.size, 38, 4, "#c8ff9a"); g.rect(X + 26, B - s.bar - 4, 38, 4, "#3f8a2a");
      const fy = B - s.fish - 10; g.rect(X + 34, fy, 18, 13, "#e9862e"); g.rect(X + 30, fy + 3, 5, 9, "#c76418"); g.rect(X + 38, fy - 4, 9, 4, "#c76418"); g.rect(X + 47, fy + 3, 3, 3, "#221"); g.rect(X + 78, Y + 12, 16, s.L + 4, "#4a2a10"); const h = (s.L + 4) * g.clamp(s.got, 0, 1); g.rect(X + 78, Y + 12 + s.L + 4 - h, 16, h, s.got > .66 ? "#5fd13a" : s.got > .33 ? "#e8c832" : "#e0532e");
    };
    return s;
  },
});
