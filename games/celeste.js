// One screen of a mountain. Jump, dash, and a strawberry that is only there to impress your friends.
arcade.canvas({
  pad: ["left", "right", "up", "down", "a:Jump", "b:Dash"],
  setup(g) {
    const map = [
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "......................................F.",
      "...................................#####",
      "...................................#####",
      ".........................S.........#####",
      "..............................###..^^###",
      "..............................###....###",
      "..............................###....###",
      ".....................####.....^^^....###",
      ".....................####............###",
      ".....................^^^^............###",
      "............####.....................###",
      "............####.....................###",
      "######......####.....................###",
      "######......^^^^.....................###",
      "######...............................###",
      "######...............................###",
    ];
    const T = 16, at = (x, y) => map[Math.floor(y / T)]?.[Math.floor(x / T)] || ".", solid = (x, y) => x < 0 || x >= 640 || at(x, y) === "#", w = 5, h = 14;
    const s = { x: 40, y: 287.99, vx: 0, vy: 0, face: 1, ground: false, coyote: 0, dash: true, dashing: 0, deaths: 0, berry: false, dead: 0, t: 0, trail: [], buffer: 0, map };
    const hits = (x, y) => solid(x - w, y) || solid(x + w, y) || solid(x - w, y - h + 1) || solid(x + w, y - h + 1);
    const die = () => { s.deaths++; s.dead = .45; g.beep(200, .3, "square", .06, -150); };
    s.press = (k) => {
      if (k === "a") s.buffer = .1;
      if (k === "b" && s.dash && !s.dead) {
        let dx = (g.keys.right ? 1 : 0) - (g.keys.left ? 1 : 0), dy = (g.keys.down ? 1 : 0) - (g.keys.up ? 1 : 0); if (!dx && !dy) dx = s.face; const n = Math.hypot(dx, dy);
        s.vx = dx / n * 330; s.vy = dy / n * 330; s.dash = false; s.dashing = .16; g.beep(700, .12, "sawtooth", .04, -400);
      }
    };
    s.update = (dt) => {
      s.t += dt; if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) { s.dead = 0; s.x = 40; s.y = 287.99; s.vx = s.vy = 0; s.dash = true; s.dashing = 0; } return; }
      const n = Math.ceil(dt / .008); for (let i = 0; i < n && !g.ended && !s.dead; i++) tick(dt / n);
    };
    const tick = (dt) => {
      const dir = (g.keys.right ? 1 : 0) - (g.keys.left ? 1 : 0); if (dir) s.face = dir; s.buffer -= dt; s.coyote -= dt;
      if (s.dashing > 0) { s.dashing -= dt; s.trail.push([s.x, s.y, .3]); if (s.dashing <= 0) { s.vx *= .5; s.vy *= .45; } }
      else { s.vx += g.clamp(dir * 118 - s.vx, -1100 * dt, 1100 * dt); const wall = dir && hits(s.x + dir, s.y); s.vy = Math.min(s.vy + 640 * dt * (Math.abs(s.vy) < 40 && g.keys.a ? .55 : 1), wall && s.vy > 0 && dir ? 60 : 270); if (wall && s.buffer > 0 && !s.ground && s.coyote <= 0) { s.vy = -215; s.vx = -dir * 150; s.buffer = 0; g.beep(420, .08); } }
      if (s.buffer > 0 && s.coyote > 0) { s.vy = -238; if (s.dashing > 0) s.dashing = 0; s.buffer = 0; s.coyote = 0; g.beep(480, .08, "square", .04, 200); }
      if (!hits(s.x + s.vx * dt, s.y)) s.x += s.vx * dt; else s.vx = 0;
      s.ground = false;
      if (!hits(s.x, s.y + s.vy * dt)) s.y += s.vy * dt; else { if (s.vy > 0) { s.y = Math.floor((s.y + s.vy * dt) / T) * T - .01; s.ground = true; s.coyote = .09; if (s.dashing <= 0) s.dash = true; } s.vy = 0; }
      if (at(s.x, s.y - 8) === "^" || at(s.x - 3, s.y - h) === "^" || at(s.x + 3, s.y - h) === "^" || s.y > 375) die();
      if (!s.berry && Math.hypot(s.x - 408, s.y - 8 - 152) < 17) { s.berry = true; g.beep(988, .2, "sine", .06, 300); }
      if (at(s.x, s.y - 6) === "F" || at(s.x + 6, s.y - 6) === "F") g.win(`${s.deaths} ${s.deaths === 1 ? "death" : "deaths"}. Be proud of ${s.deaths ? "every one" : "that, I suppose"}.${s.berry ? " And you got the strawberry." : ""}`);
    };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, "#241a4a"); sky.addColorStop(1, "#7a4f94"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360);
      g.poly([[0, 360], [150, 150], [230, 240], [360, 80], [520, 260], [640, 170], [640, 360]], "#3a2b66"); g.poly([[318, 132], [360, 80], [398, 122], [376, 116], [360, 132], [344, 118]], "#cfd6f4");
      map.forEach((row, y) => [...row].forEach((t, x) => {
        const X = x * T, Y = y * T;
        if (t === "#") { const top = map[y - 1]?.[x] !== "#"; g.rect(X, Y, T, T, (x + y) % 3 ? "#2c2350" : "#33295c"); if (top) { g.rect(X, Y, T, 5, "#eef2ff"); g.rect(X + 3, Y + 5, 5, 2, "#eef2ff"); } }
        if (t === "^") { const down = map[y - 1]?.[x] === "#"; for (let i = 0; i < 2; i++) g.poly(down ? [[X + i * 8, Y], [X + 8 + i * 8, Y], [X + 4 + i * 8, Y + 11]] : [[X + i * 8, Y + 16], [X + 8 + i * 8, Y + 16], [X + 4 + i * 8, Y + 5]], "#c9cdea"); }
        if (t === "F") { g.rect(X + 2, Y - 14, 2, 30, "#eef2ff"); const wv = Math.sin(s.t * 5) * 2; g.poly([[X + 4, Y - 14], [X + 20, Y - 9 + wv], [X + 4, Y - 3]], "#ff5a7a"); }
      }));
      if (!s.berry) { const y = 152 + Math.sin(s.t * 3) * 3; g.poly([[400, y - 4], [416, y - 4], [408, y + 9]], "#e8324a"); g.circle(404, y - 4, 4.5, "#e8324a"); g.circle(412, y - 4, 4.5, "#e8324a"); g.rect(404, y - 10, 8, 3, "#5fc96b"); }
      s.trail = s.trail.filter((p) => (p[2] -= .016) > 0); s.trail.forEach((p, i) => { if (i % 3 === 0) { c.globalAlpha = p[2]; g.rect(p[0] - 5, p[1] - 14, 10, 14, "#7fd4ff"); } }); c.globalAlpha = 1;
      if (!s.dead) { const X = Math.round(s.x), Y = Math.round(s.y), hair = s.dash ? "#d8453a" : "#58b9ff"; g.rect(X - 4, Y - 4, 3, 4, "#4a3550"); g.rect(X + 1, Y - 4, 3, 4, "#4a3550"); g.rect(X - 5, Y - 9, 10, 6, "#4f86c9"); g.rect(X - 4, Y - 14, 8, 6, "#f2c9a5"); g.rect(X - 5, Y - 17, 10, 5, hair); g.rect(X - 6 - (s.face > 0 ? 3 : -8), Y - 14 + Math.sin(s.t * 9), 7, 6, hair); g.rect(X + (s.face > 0 ? 1 : -3), Y - 12, 2, 2, "#2a1b3a"); }
      else for (let i = 0; i < 8; i++) { const r = (0.45 - s.dead) * 90; g.circle(s.x + Math.cos(i * .785) * r, s.y - 8 + Math.sin(i * .785) * r, 4, "#ff8fa3"); }
      g.text(`Deaths ${s.deaths}`, 14, 26, 16, "#eef2ff");
    };
    return s;
  },
});
