// The execution streak: strike when the ring meets the mark, five times running.
arcade.canvas({
  pad: ["a:Strike"],
  setup(g) {
    const s = { n: 0, r: 96, speed: 62, misses: 0, x: 60, slash: 0, t: 0, note: "", mark: 24, spots: [150, 245, 340, 435, 530] };
    s.press = (k) => { if (k !== "a" || s.slash > 0) return; if (Math.abs(s.r - s.mark) < 10) { s.n++; s.slash = .28; s.x = s.spots[s.n - 1]; s.note = ["One", "Two", "Three", "Four", "Five"][s.n - 1]; s.r = 96; s.speed += 21; g.beep(900, .1, "sawtooth", .05, -600); if (s.n === 5) g.win("Five guards, one breath. The recruits applaud, quietly."); } else miss("Parried."); };
    const miss = (why) => { s.misses++; s.n = 0; s.x = 60; s.r = 96; s.speed = 62; s.note = why; s.slash = .5; g.beep(130, .2, "square", .07); if (s.misses >= 4) g.lose("The Borgia have you surrounded. Next time, whistle."); };
    s.update = (dt) => { s.t += dt; s.slash -= dt; if (s.slash <= 0) { s.r -= s.speed * dt; if (s.r < 6) miss("Too slow."); } };
    const man = (x, y, robe, sash, down) => { const c = g.c; c.save(); c.translate(x, y); if (down) { c.translate(14, 18); c.rotate(1.5); } g.poly([[-15, 40], [15, 40], [9, -8], [-9, -8]], robe); g.rect(-11, 6, 22, 5, sash); g.circle(0, -15, 9, "#d9a988"); return c; };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, "#3d1014"); sky.addColorStop(1, "#a83a2c"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360);
      for (let i = 0; i < 9; i++) { g.rect(i * 74 - 10, 118, 60, 150, "#5b1a1a"); g.circle(i * 74 + 20, 150, 20, "#7d2822"); g.rect(i * 74, 150, 40, 118, "#7d2822"); } g.rect(0, 104, 640, 18, "#5b1a1a"); g.rect(0, 262, 640, 98, "#2b0d0e");
      s.spots.forEach((x, i) => { const down = i < s.n; man(x, 236, "#3b3f52", "#c9a13b", down); g.rect(-12, -27, 24, 10, "#8d919e"); g.poly([[-12, -24], [12, -24], [0, -36]], "#8d919e"); c.restore(); });
      man(s.x - (s.n ? 34 : 0), 236, "#f1ece0", "#a5262a"); g.poly([[-10, -12], [10, -12], [0, -31]], "#f1ece0"); if (s.slash > 0 && s.n) { c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(16, 0, 34, -1.3, .9); c.stroke(); } c.restore();
      if (s.n < 5) { const x = s.spots[s.n], y = 230, near = Math.abs(s.r - s.mark) < 10; c.strokeStyle = "#ffd76a"; c.lineWidth = 9; c.globalAlpha = .45; c.beginPath(); c.arc(x, y, s.mark, 0, 7); c.stroke(); c.globalAlpha = 1; c.strokeStyle = near ? "#fff" : "#ffb09c"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, Math.max(1, s.r), 0, 7); c.stroke(); }
      g.text(s.note, 320, 60, 30, "#fbe9d6", "center"); g.text("Alarm " + "●".repeat(s.misses) + "○".repeat(4 - s.misses), 622, 342, 15, "#fbe9d6", "right");
    };
    return s;
  },
});
