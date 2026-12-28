// Deflect on the beat. Mashing makes it worse.
arcade.canvas({
  pad: ["a:Deflect"],
  setup(g) {
    const songs = [[1, 1], [.8, .42, .9], [1, .5, .5], [.7, .36, .36, .9], [1.2, .4]], s = { foe: 0, me: 0, t: 0, hits: [], clock: 0, guard: 0, spark: 0, perfect: false, swing: 0, dead: 0, life: 2, ready: false, shout: "" };
    const load = () => { let t = s.clock + .75; for (const d of g.pick(songs)) { t += d; s.hits.push({ t }); } }; load();
    const hurt = (n) => { s.me += n; if (s.me >= 100) { s.life--; if (s.life <= 0) { s.shout = "死"; g.lose("Death. Hesitation is defeat."); } else { s.shout = "死"; s.dead = 2; s.hits = []; g.beep(70, .7, "sine", .1); } } };
    s.press = (k) => { if (k !== "a" || s.dead > 0) return; if (s.ready) { s.shout = "忍殺"; g.beep(880, .5, "sawtooth", .07, -700); g.win("Shinobi execution. He looks almost grateful."); return; } s.guard = .16; const h = s.hits.find((h) => !h.done && Math.abs(h.t - s.clock) < .26); if (!h) { s.me = Math.min(96, s.me + 7); return; } h.done = true; const off = Math.abs(h.t - s.clock); if (off < .135) { s.foe += 8.5; s.spark = .22; s.perfect = true; g.beep(1500, .13, "square", .06, -500); } else { s.foe += 3; s.spark = .12; s.perfect = false; hurt(9); g.beep(500, .09, "square", .05, -200); } s.swing = .16; if (s.foe >= 100) { s.foe = 100; s.ready = true; s.hits = []; } };
    s.update = (dt) => {
      s.t += dt; s.guard -= dt; s.spark -= dt; s.swing -= dt; if (s.dead > 0) { s.dead -= dt; if (s.dead <= 0) { s.dead = 0; s.me = 30; s.shout = ""; load(); } return; } if (s.ready) return; s.clock += dt; s.me = Math.max(0, s.me - 3.2 * dt); s.foe = Math.max(0, s.foe - 1.2 * dt);
      for (const h of s.hits) { if (!h.cue && h.t - s.clock < .42) { h.cue = true; g.beep(2100, .05, "sine", .04); } if (!h.done && s.clock > h.t + .15) { h.done = true; s.swing = .16; s.hurt = .3; hurt(24); g.beep(120, .22, "sawtooth", .09); } } s.hits = s.hits.filter((h) => s.clock < h.t + .4); s.hurt = (s.hurt || 0) - dt; if (!s.hits.some((h) => !h.done)) load();
    };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 360); sky.addColorStop(0, "#d8cfc0"); sky.addColorStop(1, "#9b8f7f"); c.fillStyle = sky; c.fillRect(0, 0, 640, 360); g.circle(320, 150, 84, "#b3262a"); g.poly([[0, 280], [120, 190], [230, 260], [380, 180], [520, 250], [640, 200], [640, 360], [0, 360]], "#7d7466"); g.rect(0, 292, 640, 68, "#2b2622"); for (let i = 0; i < 60; i++) { const x = (i * 53) % 640; g.poly([[x, 294], [x + 3, 294], [x + 5 + Math.sin(s.t + i) * 3, 270 + (i * 7) % 14]], "#3a332d"); }
      const h = s.hits.find((h) => !h.done), left = h ? h.t - s.clock : 9, wind = h && left < .42 ? 1 - left / .42 : 0;
      const man = (x, d, blade, wide) => { c.save(); c.translate(x, 294); c.scale(d, 1); g.poly([[-20 * wide, 0], [20 * wide, 0], [13 * wide, -70], [-13 * wide, -70]], "#171311"); g.poly([[-13 * wide, -70], [13 * wide, -70], [24 * wide, -46], [-24 * wide, -46]], "#171311"); g.circle(0, -83, 11, "#171311"); c.translate(14, -58); c.rotate(blade); g.rect(-3, -84, 4, 86, "#e9ecee"); g.rect(-7, -8, 12, 4, "#8d6a2a"); c.restore(); };
      man(258, 1, s.guard > 0 ? .35 : s.ready ? 1.3 : .9, 1); man(384, -1, s.swing > 0 ? 1.25 : -.7 * wind + .2, 1.35); g.poly([[366, 204], [402, 204], [384, 176]], "#171311"); if (wind > 0 && left > .06) { const r = 13 * (1 - Math.abs(wind - .4)); c.save(); c.translate(352, 160); c.rotate(.78); g.rect(-r, -1.5, r * 2, 3, "#fff"); g.rect(-1.5, -r, 3, r * 2, "#fff"); c.restore(); c.strokeStyle = left < .135 ? "#ffcf4a" : "#fff9"; c.lineWidth = 3; c.beginPath(); c.arc(320, 216, 12 + left * 150, 0, 7); c.stroke(); }
      if (s.spark > 0) for (let i = 0; i < (s.perfect ? 16 : 7); i++) { const a = i * 2.4, r = (.24 - s.spark) * (s.perfect ? 380 : 190); g.rect(320 + Math.cos(a) * r, 216 + Math.sin(a) * r, 4, 4, s.perfect ? "#ffb52e" : "#fff"); } if (s.hurt > 0) { c.globalAlpha = s.hurt; g.rect(0, 0, 640, 360, "#8d1216"); c.globalAlpha = 1; }
      const post = (y, v, col) => { const w = 260 * g.clamp(v / 100, 0, 1); g.rect(190, y, 260, 7, "#1713116b"); g.rect(320 - w / 2, y, w, 7, v > 75 ? "#e0431e" : col); g.poly([[320, y - 3], [325, y + 3.5], [320, y + 10], [315, y + 3.5]], "#171311"); }; post(24, s.foe, "#d98a1e"); post(334, s.me, "#d9a92e"); g.text("●".repeat(s.life), 24, 342, 16, "#e2d8c8");
      if (s.ready && !g.ended) { g.circle(384, 228, 10 + Math.sin(s.t * 12) * 3, "#e0161c"); g.text("Now.", 320, 62, 30, "#171311", "center"); } if (s.shout) { g.rect(0, 0, 640, 360, "rgb(0 0 0 / 55%)"); g.text(s.shout, 320, 226, 130, "#d01c20", "center", '"Yuji Boku", serif'); if (s.dead) g.text("Up you get.", 320, 290, 22, "#e8dfd0", "center"); }
    };
    return s;
  },
});
