// Side-on football with a car. The goalkeeper goes up and down and is very pleased with himself.
arcade.canvas({
  pad: ["left", "right", "a:Jump", "b:Boost"],
  setup(g) {
    const F = 306, s = { car: { x: 130, y: F, vx: 0, vy: 0, d: 1, jumps: 0 }, ball: { x: 300, y: 180, vx: 0, vy: 0, a: 0 }, keep: { x: 560, y: F, t: 0 }, time: 30, boost: 100, t: 0, fire: [] }, R = 21;
    const jump = () => { const k = s.car; if (k.jumps < 2) { k.vy = -245; k.jumps++; g.beep(260, .08, "triangle", .06, 160); } }; s.press = (k) => { if (k === "a" || k === "up") jump(); };
    const kick = (o, r, power) => { const b = s.ball, dx = b.x - o.x, dy = b.y - (o.y - 11), d = Math.hypot(dx, dy) || 1, m = R + r; if (d < m) { const nx = dx / d, ny = dy / d, v = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny; b.x = o.x + nx * m; b.y = o.y - 11 + ny * m; if (v > 0) { b.vx += nx * v * power; b.vy += ny * v * power - 24; g.beep(150, .09, "triangle", .1); } } };
    s.update = (dt) => {
      s.t += dt; s.time -= dt; const k = s.car, b = s.ball, dir = (g.keys.right ? 1 : 0) - (g.keys.left ? 1 : 0), air = k.y < F - 1; if (dir) k.d = dir; const boost = g.keys.b && s.boost > 0; s.on = boost;
      k.vx += dir * (air ? 260 : 620) * dt; if (boost) { s.boost -= 34 * dt; k.vx += k.d * 560 * dt; if (air) k.vy -= 760 * dt; s.fire.push([k.x - k.d * 20, k.y - 10, .3]); } else s.boost = Math.min(100, s.boost + 9 * dt); if (!dir && !air) k.vx *= 1 - 3 * dt;
      k.vx = g.clamp(k.vx, boost ? -390 : -265, boost ? 390 : 265); k.vy += 520 * dt; k.x = g.clamp(k.x + k.vx * dt, 24, 616); k.y += k.vy * dt; if (k.y >= F) { k.y = F; k.vy = 0; k.jumps = 0; } if (k.y < 60) { k.y = 60; k.vy = Math.max(0, k.vy); }
      const q = s.keep, oy = q.y; q.t += dt; q.y = F - 62 + Math.cos(q.t * 2) * 62; q.vx = 0; q.vy = (q.y - oy) / dt;
      b.vy += 330 * dt; b.vx *= 1 - .12 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / R; if (b.y > F - R + 8) { b.y = F - R + 8; b.vy *= -.72; } if (b.y < 44 + R) { b.y = 44 + R; b.vy *= -.7; }
      kick(k, 20, 1.55); kick(q, 17, 1.4); const inGoal = b.y > F - 128;
      if (b.x > 618 - R && !inGoal) { b.x = 618 - R; b.vx *= -.75; } if (b.x < 22 + R && !inGoal) { b.x = 22 + R; b.vx *= -.75; } if (b.x > 612) g.win("What a save! What a save! What a save!"); if (b.x < 28) { g.lose("Own goal. Your team mate has typed something."); } if (s.time <= 0) g.lose("Full time. Close one!");
      s.fire = s.fire.filter((f) => (f[2] -= dt) > 0);
    };
    const car = (o, body, d) => { const c = g.c; c.save(); c.translate(o.x, o.y - 6); c.scale(d, 1); c.rotate(g.clamp(o.vy * .0016, -.5, .5)); g.poly([[-22, 2], [24, 2], [22, -7], [8, -9], [0, -17], [-13, -17], [-20, -9]], body); g.poly([[6, -9], [-1, -15], [-10, -15], [-12, -9]], "#cfeaff"); g.rect(-24, -14, 5, 8, body); g.circle(-13, 3, 6, "#15171c"); g.circle(14, 3, 6, "#15171c"); g.circle(-13, 3, 2.5, "#b9c2cc"); g.circle(14, 3, 2.5, "#b9c2cc"); c.restore(); };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, "#0a1430"); sky.addColorStop(1, "#23407c"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360); for (let i = 0; i < 150; i++) g.rect((i * 43) % 640, 56 + (i * 29) % 96, 3, 3, i % 3 ? "#3a5798" : i % 2 ? "#ff9a3c" : "#5ec0ff"); g.rect(0, 40, 640, 4, "#7fa4e8"); g.rect(0, 162, 640, 6, "#3a5798"); g.rect(0, F + 8, 640, 60, "#2c7a3c"); for (let i = 0; i < 8; i++) g.rect(i * 84, F + 8, 42, 60, "#338a45");
      for (const [x, col] of [[0, "#2e8bff"], [610, "#ff7a1e"]]) { c.globalAlpha = .3; g.rect(x, F - 122, 30, 130, col); c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 4; c.strokeRect(x, F - 122, 30, 130); }
      for (const f of s.fire) { c.globalAlpha = f[2] * 3; g.circle(f[0], f[1], 9 * f[2] * 3, "#ffb13c"); } c.globalAlpha = 1; car(s.car, "#2e8bff", s.car.d); car(s.keep, "#ff7a1e", -1); const b = s.ball; g.circle(b.x, b.y, R, "#dfe5ee"); c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.strokeStyle = "#7c8798"; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, R, 7, i * 1.047, 0, 7); c.stroke(); } c.restore();
      g.text(Math.ceil(Math.max(0, s.time)).toString().padStart(2, "0"), 320, 30, 24, "#fff", "center"); g.text("Boost", 548, 28, 14, "#ffcf8a", "right"); g.bar(556, 17, 70, 12, s.boost / 100, "#ff9a3c");
    };
    return s;
  },
});
