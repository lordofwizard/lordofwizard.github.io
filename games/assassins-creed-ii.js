// Leap of faith: the hay cart moves, the leap takes exactly 1.1 seconds.
arcade.canvas({
  setup(g) {
    const top = { x: 128, y: 74 }, land = 330, ground = 312, fly = 1.1;
    const s = { cart: 480, v: -95, mode: "wait", t: 0, done: 0, lives: 3, land, fly, eagle: 0, note: "" };
    s.press = (k) => { if (k === "a" && s.mode === "wait") { s.mode = "air"; s.t = 0; g.beep(330, .5, "sine", .05, 500); } };
    s.update = (dt) => {
      s.eagle += dt; s.t += dt; s.cart += s.v * dt; if (s.cart < 215) s.v = Math.abs(s.v); if (s.cart > 590) s.v = -Math.abs(s.v);
      if (s.mode === "air" && s.t >= fly) {
        if (Math.abs(s.cart - land) < 40) { s.done++; s.mode = "in"; s.note = ["Landed.", "Again, higher.", "Requiescat in pace."][s.done - 1]; s.v *= 1.32; g.beep(180, .15, "triangle", .09); if (s.done === 3) g.win("Three leaps, three landings. Nobody saw a thing."); }
        else { s.lives--; s.mode = "out"; s.note = "That was the street."; g.beep(90, .25, "sawtooth", .07); if (!s.lives) g.lose("You are desynchronised. Ezio did not hit the pavement."); }
        s.t = 0;
      }
      if ((s.mode === "in" || s.mode === "out") && s.t > .9) { s.mode = "wait"; s.note = ""; }
    };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, "#e9d9b8"); sky.addColorStop(.7, "#e2a86c"); sky.addColorStop(1, "#b0603a"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360);
      g.circle(500, 92, 30, "#fff2d4");
      c.fillStyle = "#c78258"; for (let i = 0; i < 12; i++) { const h = 40 + (i * 37) % 60; c.fillRect(i * 58 - 10, ground - h - 20, 50, h + 30); }
      g.circle(330, 214, 42, "#a8553a"); g.rect(286, 214, 88, 90, "#a8553a"); g.poly([[322, 175], [338, 175], [330, 146]], "#a8553a");
      g.rect(0, ground, 640, 48, "#5b2f22"); g.rect(0, ground, 640, 3, "#7d4632");
      g.rect(56, 92, 72, 222, "#3d231c"); for (let i = 0; i < 4; i++) g.rect(52 + i * 22, 78, 13, 16, "#3d231c"); g.rect(120, 90, 28, 6, "#3d231c"); g.rect(78, 130, 10, 26, "#e2a86c"); g.rect(98, 190, 10, 26, "#e2a86c");
      const ex = 300 + Math.cos(s.eagle * .8) * 170, ey = 60 + Math.sin(s.eagle * 1.6) * 18, w = Math.sin(s.eagle * 7) * 5; c.strokeStyle = "#3d231c"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(ex - 13, ey - w); c.quadraticCurveTo(ex - 5, ey - 5, ex, ey); c.quadraticCurveTo(ex + 5, ey - 5, ex + 13, ey - w); c.stroke();
      const x = s.cart; g.poly([[x - 40, ground - 30], [x + 40, ground - 30], [x + 32, ground - 8], [x - 32, ground - 8]], "#4a2a1d"); c.fillStyle = "#e8bf55"; c.beginPath(); c.ellipse(x, ground - 30, 38, 17, 0, Math.PI, 0); c.fill(); g.circle(x - 18, ground - 5, 9, "#2a1710"); g.circle(x + 18, ground - 5, 9, "#2a1710");
      let px = 140, py = 74, a = 0;
      if (s.mode === "air") { const t = Math.min(1, s.t / fly); px = 140 + (land - 140) * t; py = 74 - 60 * Math.sin(Math.PI * Math.min(1, t * 1.3)) * (t < .77 ? 1 : 0) + (ground - 104) * t * t; a = t * 3.4; }
      if (s.mode !== "in" && !(s.mode === "out")) { c.save(); c.translate(px, py); c.rotate(a); g.poly([[-7, 2], [7, 2], [4, -16], [-4, -16]], "#f6f1e6"); g.rect(-6, -6, 12, 3, "#a5262a"); g.poly([[-4, -16], [4, -16], [0, -25]], "#f6f1e6"); if (s.mode === "air") g.poly([[-7, 0], [-20, -8], [-4, -10]], "#a5262a"); g.rect(-5, 2, 4, 8, "#3b2a22"); g.rect(1, 2, 4, 8, "#3b2a22"); c.restore(); }
      if (s.mode === "out") { g.rect(land - 12, ground - 6, 24, 6, "#f6f1e6"); }
      g.text("▲".repeat(s.done) + "△".repeat(3 - s.done), 620, 30, 19, "#5b2f22", "right"); g.text("♥".repeat(s.lives), 620, 54, 17, "#a5262a", "right"); if (s.note) g.text(s.note, 390, 330, 18, "#f6e7cf", "center");
    };
    return s;
  },
});
