// Raise the guns, fire, and mind the swell.
arcade.canvas({
  pad: ["a:Hold to aim"],
  setup(g) {
    const s = { aim: null, hp: 5, sunk: 0, balls: [], foe: null, t: 0, boom: [], cool: 0, V: 340, G: 230 };
    const sea = (x) => 262 + Math.sin(x * .018 + s.t * 1.5) * 7 + Math.sin(x * .041 - s.t) * 3; const next = () => { s.foe = { x: 690, to: g.rand(360, 560), hp: 2, load: 5.2 - s.sunk * .6, sink: 0 }; }; next(); s.sea = sea;
    s.press = (k) => { if (k === "a" && s.cool <= 0) s.aim = .06; };
    s.release = (k) => { if (k !== "a" || s.aim === null) return; const a = s.aim; s.aim = null; s.cool = .7; const y = sea(104) - 26; for (let i = 0; i < 3; i++) s.balls.push({ x: 128 - i * 9, y, vx: Math.cos(a) * s.V, vy: -Math.sin(a) * s.V, w: i * .07 }); s.boom.push({ x: 138, y, r: 4, c: "#f4e9d0" }); g.beep(70, .3, "sawtooth", .1); };
    s.update = (dt) => {
      s.t += dt; s.cool -= dt; if (s.aim !== null) s.aim = Math.min(.85, s.aim + dt * .62); const f = s.foe;
      if (f.sink) { f.sink += dt; if (f.sink > 1.8 && s.sunk < 3) next(); } else { f.x += (f.to - f.x) * dt * .8; if (Math.abs(f.to - f.x) < 6) f.to = g.rand(330, 570); f.load -= dt; if (f.load <= 0) { f.load = 4.6 - s.sunk * .5; s.boom.push({ x: f.x - 50, y: sea(f.x) - 24, r: 4, c: "#f4e9d0" }); s.balls.push({ x: f.x - 50, y: sea(f.x) - 26, vx: -(f.x - 160) / 1.3, vy: -s.G * .65, foe: true, w: 0 }); g.beep(60, .25, "sawtooth", .07); } }
      for (const b of s.balls) { if ((b.w -= dt) > 0) continue; b.vy += s.G * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.foe) { if (b.x < 146 && b.y > sea(104) - 50) { b.gone = true; s.hp--; s.boom.push({ x: b.x, y: b.y, r: 6, c: "#f09040" }); g.beep(100, .2, "square", .08); if (s.hp <= 0) g.lose("The Jackdaw goes down singing."); } } else if (!f.sink && Math.abs(b.x - f.x) < 44 && b.y > sea(f.x) - 58 && b.y < sea(f.x) + 8) { b.gone = true; if (!b.dud) { f.hp--; s.balls.forEach((o) => { if (!o.foe) o.dud = true; }); s.boom.push({ x: b.x, y: b.y, r: 8, c: "#f09040" }); if (f.hp <= 0) { f.sink = .01; s.sunk++; if (s.sunk === 3) g.win("Three ships down. The crew would like another song."); } } } if (b.y > sea(b.x) + 6) { b.gone = true; s.boom.push({ x: b.x, y: sea(b.x), r: 3, c: "#cfe4ea" }); } }
      s.balls = s.balls.filter((b) => !b.gone); for (const b of s.boom) b.r += dt * 34; s.boom = s.boom.filter((b) => b.r < 24);
    };
    const ship = (x, flip, hull, sail, sink = 0) => { const c = g.c; c.save(); c.translate(x, sea(x) - 8 + sink * 40); c.rotate(Math.sin(s.t * 1.4 + x) * .05 + sink * .35); c.scale(flip, 1); g.poly([[-58, -12], [62, -16], [46, 14], [-46, 14]], hull); g.rect(-56, -17, 20, 6, hull); for (let i = 0; i < 4; i++) g.rect(-34 + i * 20, -5, 7, 6, "#160e0a"); for (const [m, h] of [[-26, 78], [16, 92]]) { g.rect(m, -h, 4, h - 10, "#2b1b12"); c.fillStyle = sail; for (const [y, w] of [[h - 4, 32], [h - 36, 42]]) { c.beginPath(); c.moveTo(m - w / 2, -y); c.lineTo(m + w / 2, -y); c.quadraticCurveTo(m + w / 2 + 11, -y + 14, m + w / 2, -y + 28); c.lineTo(m - w / 2, -y + 28); c.quadraticCurveTo(m - w / 2 + 9, -y + 14, m - w / 2, -y); c.fill(); } } if (flip > 0) { g.rect(17, -108, 24, 14, "#111"); g.circle(29, -102, 3.6, "#eee"); } c.restore(); };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 270); sky.addColorStop(0, "#1e4f5f"); sky.addColorStop(1, "#e4c48c"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360); g.circle(420, 226, 38, "#ffe9b8");
      ship(s.foe.x, -1, "#6b2f22", "#e9dfc6", s.foe.sink); ship(92, 1, "#3a2417", "#d5c9ae"); for (const b of s.balls) if (b.w <= 0) g.circle(b.x, b.y, 4, "#17120f"); for (const b of s.boom) { c.globalAlpha = 1 - b.r / 24; g.circle(b.x, b.y, b.r, b.c); } c.globalAlpha = 1;
      c.beginPath(); c.moveTo(0, 360); for (let x = 0; x <= 640; x += 10) c.lineTo(x, sea(x)); c.lineTo(640, 360); c.closePath(); c.fillStyle = "#12495a"; c.fill(); c.beginPath(); c.moveTo(0, 360); for (let x = 0; x <= 640; x += 10) c.lineTo(x, sea(x + 90) + 32); c.lineTo(640, 360); c.closePath(); c.fillStyle = "#0c3645"; c.fill();
      if (s.aim !== null) { c.fillStyle = "#fff"; let x = 128, y = sea(104) - 26, vx = Math.cos(s.aim) * s.V, vy = -Math.sin(s.aim) * s.V; for (let i = 0; i < 9; i++) { x += vx * .09; y += vy * .09; vy += s.G * .09; c.globalAlpha = 1 - i / 10; g.circle(x, y, 2.6, "#fff"); } c.globalAlpha = 1; }
      g.text("Hull " + "▮".repeat(Math.max(0, s.hp)) + "▯".repeat(5 - s.hp), 16, 346, 15, "#e9dfc6"); g.text(`${s.sunk} of 3 sunk`, 624, 346, 15, "#e9dfc6", "right");
    };
    return s;
  },
});
