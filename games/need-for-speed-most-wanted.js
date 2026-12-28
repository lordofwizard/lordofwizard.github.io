// The pursuit: thirty seconds, five levels of heat.
arcade.canvas({
  pad: ["left", "right"],
  setup(g) {
    const s = { x: 320, vx: 0, t: 0, cars: [], next: .4, hits: 0, safe: 0, road: 0, shake: 0, lanes: [196, 258, 320, 382, 444] };
    const car = (c, x, y, body, glass, police, on) => {
      g.rect(x - 14, y - 26, 28, 52, "#000"); g.rect(x - 13, y - 25, 26, 50, body); g.rect(x - 10, y - 11, 20, 9, glass); g.rect(x - 10, y + 12, 20, 6, glass);
      if (police) { g.rect(x - 13, y - 5, 26, 12, "#f2f2f2"); g.rect(x - 9, y + 1, 9, 5, on ? "#ff2b2b" : "#5b0d0d"); g.rect(x, y + 1, 9, 5, on ? "#0d2a6b" : "#3d8bff"); }
    };
    s.update = (dt) => {
      s.t += dt; s.road += dt * 520; s.safe -= dt; s.shake = Math.max(0, s.shake - dt * 3); const heat = Math.min(5, 1 + Math.floor(s.t / 6)); s.heat = heat;
      const goal = (g.keys.right ? 1 : 0) - (g.keys.left ? 1 : 0); let want = goal * 330; if (g.pointer.down) want = g.clamp((g.pointer.x - s.x) * 9, -360, 360);
      s.vx += (want - s.vx) * Math.min(1, dt * 12); s.x = g.clamp(s.x + s.vx * dt, 178, 462);
      s.next -= dt;
      if (s.next <= 0) {
        s.next = g.rand(.72, 1.05) - heat * .05;
        if (heat >= 3 && Math.random() < .2) { const gap = g.pick([0, 1, 2, 3]); s.lanes.forEach((x, i) => { if (i !== gap && i !== gap + 1) s.cars.push({ x, y: -60, v: 250, block: true }); }); s.next += 1.1; }
        else if (Math.random() < .2 + heat * .05 && s.cars.filter((o) => o.cop).length < 2) s.cars.push({ x: g.pick(s.lanes), y: 420, v: -g.rand(90, 130), cop: true });
        else s.cars.push({ x: g.pick(s.lanes), y: -60, v: g.rand(200, 260), color: g.pick(["#8a6a3c", "#6d6f72", "#9b8f7a", "#5a4632"]) });
      }
      for (const o of s.cars) { o.y += o.v * dt; // a patrol car creeps up from behind, swerves at you once, then gives up and drops back
        if (o.cop && !o.past) { if (o.y > 320) o.x += g.clamp(s.x - o.x, -1, 1) * (14 + heat * 4) * dt; if (o.y < 200) { o.past = true; o.v = -260; } }
        if (s.safe <= 0 && Math.abs(o.x - s.x) < 23 && Math.abs(o.y - 268) < 43) { s.hits++; s.safe = 1.3; s.shake = 1; o.v = 420; g.beep(110, .2, "sawtooth", .08); if (s.hits >= 3) g.lose("Busted. They will want the car as well."); } }
      s.cars = s.cars.filter((o) => o.y > -90 && o.y < 460);
      if (s.t >= 30) g.win("Pursuit evaded. Razor can hear you coming.");
    };
    s.draw = (c) => {
      c.save(); if (s.shake && !g.calm) c.translate(g.rand(-5, 5) * s.shake, g.rand(-5, 5) * s.shake);
      g.rect(-10, -10, 660, 380, "#241c12"); for (let i = -1; i < 5; i++) { const y = (s.road * .9 + i * 96) % 480 - 60; g.rect(20, y, 100, 66, "#33291a"); g.rect(34, y + 10, 30, 14, "#c98a2e"); g.rect(520, y + 30, 104, 60, "#33291a"); g.rect(580, y + 42, 26, 12, "#8d6121"); }
      g.rect(160, -10, 320, 380, "#3a3731"); g.rect(164, -10, 4, 380, "#c9b98d"); g.rect(472, -10, 4, 380, "#c9b98d"); for (const x of [227, 289, 351, 413]) for (let i = -1; i < 8; i++) g.rect(x - 1, (s.road + i * 60) % 480 - 60, 3, 28, "#85795d");
      const on = Math.floor(s.t * 8) % 2 === 0; for (const o of s.cars) car(c, o.x, o.y, o.cop || o.block ? "#15171c" : o.color, "#0b0d10", o.cop || o.block, on);
      if (s.safe <= 0 || on) { car(c, s.x, 268, "#cfd5da", "#10151b"); g.poly([[s.x - 13, 293], [s.x - 13, 270], [s.x - 4, 293]], "#2b63b8"); g.poly([[s.x + 13, 243], [s.x + 13, 268], [s.x + 5, 243]], "#2b63b8"); g.poly([[s.x + 13, 293], [s.x + 13, 278], [s.x + 5, 293]], "#5b93df"); }
      if (on && s.cars.some((o) => o.cop)) { const v = c.createLinearGradient(0, 360, 0, 250); v.addColorStop(0, "rgb(255 40 40 / 26%)"); v.addColorStop(1, "transparent"); c.fillStyle = v; c.fillRect(0, 240, 640, 120); }
      c.restore();
      for (let i = 0; i < 5; i++) g.text("★", 18 + i * 20, 30, 20, i < (s.heat || 1) ? "#e0902a" : "#4b4032"); g.text(`${Math.max(0, 30 - s.t).toFixed(1)}`, 622, 32, 22, "#e9ddc3", "right"); g.text("DAMAGE " + "▮".repeat(s.hits) + "▯".repeat(3 - s.hits), 18, 346, 13, "#e0902a");
    };
    return s;
  },
});
