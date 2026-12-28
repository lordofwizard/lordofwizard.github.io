// Follow the train. Twenty seconds level with it is all he ever needed.
arcade.canvas({
  pad: ["a:Pedal"],
  setup(g) {
    const s = { rel: -120, v: 0, train: 0, t: 0, good: 0, lost: 0, way: 0, line: "Come on, CJ!", lineT: 2 };
    s.update = (dt) => {
      s.t += dt; s.train = 34 * Math.sin(s.t * .9) + 26 * Math.sin(s.t * 2.1 + 1); s.way += (210 + s.train) * dt;
      s.v += ((g.keys.a || g.keys.right ? 150 : -140) - s.v) * Math.min(1, dt * 2.6); s.rel += (s.v - s.train) * dt; s.rel = g.clamp(s.rel, -290, 290);
      const level = Math.abs(s.rel) < 78; s.level = level; if (level) { s.good += dt; s.lost = Math.max(0, s.lost - dt * .5); } else s.lost += dt;
      s.lineT -= dt; if (s.lineT <= 0) { s.lineT = 2.6; s.line = level ? g.pick(["That's it! Hold it there!", "I got him! Well, nearly!", "Keep her steady!", "Almost had him!"]) : s.rel < 0 ? g.pick(["Pedal faster!", "He's getting away!", "We're losing it!"]) : g.pick(["Slow down, fool!", "You passed it!", "Behind us, CJ!"]); }
      if (s.good >= 20) g.win("Followed. Smoke still did not hit anybody."); if (s.lost > 6) g.lose("All you had to do was follow the train.");
    };
    const wheel = (x, y, r) => { const c = g.c; c.strokeStyle = "#1c130c"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.lineWidth = 1; for (let i = 0; i < 3; i++) { const a = s.way * .08 + i * 1.05; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } };
    s.draw = (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 240); sky.addColorStop(0, "#f0a04b"); sky.addColorStop(1, "#f9dfa0"); c.fillStyle = sky; c.fillRect(0, 0, 640, 240); g.circle(470, 120, 44, "#fff0c4");
      for (let i = 0; i < 9; i++) { const x = ((i * 90 - s.way * .15) % 810 + 810) % 810 - 80, h = 40 + (i * 53) % 70; g.rect(x, 190 - h, 46, h + 20, "#d18a4c"); }
      for (let i = 0; i < 6; i++) { const x = ((i * 150 - s.way * .5) % 900 + 900) % 900 - 100; g.rect(x, 96, 6, 110, "#6b4022"); for (let k = 0; k < 7; k++) { c.save(); c.translate(x + 3, 98); c.rotate(k * .52 - 1.56 * 2); c.fillStyle = "#4c5a25"; c.beginPath(); c.ellipse(20, 0, 22, 4, .18, 0, 7); c.fill(); c.restore(); } }
      g.rect(0, 205, 640, 155, "#a9713c"); g.rect(0, 246, 640, 5, "#5b4632"); for (let i = 0; i < 18; i++) g.rect(((i * 40 - s.way) % 720 + 720) % 720 - 40, 251, 20, 5, "#463322");
      for (let i = 0; i < 4; i++) { const x = 40 + i * 152; g.rect(x, 168, 146, 70, ["#8c2f22", "#46586b", "#7d6a3b", "#8c2f22"][i]); g.rect(x + 8, 178, 130, 4, "#0003"); g.rect(x + 8, 192, 130, 4, "#0003"); for (const w of [22, 48, 100, 126]) g.circle(x + w, 240, 8, "#2a211a"); }
      for (let i = 0; i < 4; i++) { const x = 114 + i * 118, on = Math.floor(s.t * 1.4 + i) % 3 === 0; g.rect(x, 146 - (on ? 6 : 0), 11, 24, "#7a46a0"); g.circle(x + 5, 142 - (on ? 6 : 0), 6, "#7a4a2c"); if (on) g.rect(x + 9, 148, 13, 3, "#222"); }
      g.rect(0, 262, 640, 98, "#8f8069"); for (let i = 0; i < 10; i++) g.rect(((i * 80 - s.way * 1.5) % 800 + 800) % 800 - 80, 336, 38, 4, "#d9c9a4");
      const x = 320 + s.rel, y = 296; c.globalAlpha = .22; g.rect(242, 262, 156, 62, s.level ? "#7fdc5a" : "#fff"); c.globalAlpha = 1;
      wheel(x - 26, y + 14, 15); wheel(x + 28, y + 14, 15); c.strokeStyle = "#b03a24"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 26, y + 14); c.lineTo(x - 6, y - 8); c.lineTo(x + 20, y - 8); c.lineTo(x + 28, y + 14); c.moveTo(x - 6, y - 8); c.lineTo(x + 2, y + 14); c.lineTo(x + 20, y - 8); c.stroke();
      const k = Math.sin(s.way * .06) * 5; g.rect(x - 7, y - 36, 14, 22, "#f3f3ee"); g.circle(x + 2, y - 43, 7, "#6b432b"); g.rect(x - 5, y - 15, 13, 8, "#3b5b86"); g.rect(x - 1, y - 8 + k, 6, 13, "#3b5b86"); g.rect(x - 34, y - 38, 24, 28, "#3c7a34"); g.circle(x - 22, y - 45, 9, "#5c3a24"); g.rect(x - 31, y - 54, 18, 5, "#241a12"); g.rect(x - 14, y - 34, 15, 4, "#222");
      if (s.lineT > .4) { const t = `“${s.line}”`; g.text(t, g.clamp(x, 110, 530), 246 - 6, 15, "#fff8e2", "center", "sans-serif"); }
      g.text("LEVEL WITH THE TRAIN", 18, 26, 13, "#3b2410", "left", "sans-serif"); g.bar(18, 34, 240, 11, s.good / 20, "#3c7a34"); g.text("LOSING THEM", 622, 26, 13, "#3b2410", "right", "sans-serif"); g.bar(462, 34, 160, 11, s.lost / 6, "#b03a24");
    };
    return s;
  },
});
const sanCheats = { hesoyam: ["Cheat activated", "$250,000, full health and a full armour bar. You remembered."], rocketman: ["Cheat activated", "Look up."], aezakmi: ["Cheat activated", "You will never be wanted. Enjoy the quiet."], baguvix: ["Cheat activated", "Nothing can hurt you now. It says so here."] };
arcade.typed(Object.fromEntries(Object.entries(sanCheats).map(([code, [title, text]]) => [code, () => {
  arcade.toast(title, text, "is-cheat");
  if (code === "rocketman" && !arcade.calm.matches) { const m = document.createElement("div"); m.className = "jetpack"; m.setAttribute("aria-hidden", "true"); m.innerHTML = '<svg viewBox="0 0 60 90" width="60" height="90"><path d="M12 28h10v30H12z" fill="#777"/><path d="M13 58l4 24 4-24z" fill="#ff9d2e"/><circle cx="34" cy="14" r="9" fill="#6b432b"/><path d="M24 24h20v26H24z" fill="#f3f3ee"/><path d="M24 50h9v30h-9zM35 50h9v30h-9z" fill="#3b5b86"/><path d="M40 28h14v6H40z" fill="#6b432b"/></svg>'; document.body.append(m); m.addEventListener("animationend", () => m.remove()); }
}])));
