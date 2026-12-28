// Three men, three problems, one of you.
arcade.dom({
  setup(el, g) {
    const men = [{ n: "Michael", c: "#5b9bd5", bad: ["His therapist is calling.", "Family dinner. All of them.", "Somebody has recognised him."] }, { n: "Franklin", c: "#5fae5b", bad: ["Lamar has had an idea.", "Two cars behind, no lights.", "The dog will not get in."] }, { n: "Trevor", c: "#e08a3c", bad: ["He has been called a hipster.", "He woke up on a mountain.", "They laughed at his accent."] }].map((m) => ({ ...m, v: .8, d: .05 }));
    let on = 0, t = 0; const need = 25, clock = g.make("p", "gtav-clock"), row = g.make("div", "gtav-row"); el.append(clock, row);
    men.forEach((m, i) => { m.b = g.button("gtav-man", "", () => pickMan(i)); m.b.style.setProperty("--c", m.c); m.bar = g.make("i"); const holder = g.make("span", "gtav-bar"); holder.append(m.bar); m.say = g.make("small"); m.b.append(g.make("b", "", m.n), holder, m.say); row.append(m.b); });
    const pickMan = (i) => { if (i !== on) g.beep(240 + i * 80, .12, "triangle", .08, 200); on = i; men.forEach((m, k) => m.b.setAttribute("aria-pressed", k === i)); };
    pickMan(0); men[0].b.focus({ preventScroll: true }); const trouble = () => { const m = g.pick(men.filter((_, i) => i !== on)); m.d = g.rand(.17, .23) + t * .003; m.hot = 2.2; m.say.textContent = g.pick(m.bad); };
    let last = performance.now(), next = 1.4; g.every(50, () => {
      const now = performance.now(), dt = document.hidden ? 0 : Math.min(.1, (now - last) / 1000); last = now; t += dt; next -= dt; if (next <= 0) { trouble(); next = Math.max(1.1, 2.1 - t * .035); }
      men.forEach((m, i) => { m.hot = (m.hot || 0) - dt; if (m.hot <= 0) { m.d = .055; m.say.textContent = i === on ? "You are here." : ""; } if (i === on) { m.v = Math.min(1, m.v + .62 * dt); m.hot = Math.min(m.hot, .4); } else m.v -= m.d * dt; m.bar.style.width = `${Math.max(0, m.v) * 100}%`; m.b.classList.toggle("is-bad", m.v < .35); });
      clock.textContent = `${Math.max(0, need - t).toFixed(0)} seconds to the getaway`; const gone = men.find((m) => m.v <= 0); if (gone) g.lose(`${gone.n} is wasted. The crew is short of one.`); else if (t >= need) g.win("Everybody got out. Lester takes his cut.");
    });
    return { men, get on() { return on; }, keys: { 1: "m0", 2: "m1", 3: "m2" }, press: (k) => { if (k[0] === "m") { pickMan(+k[1]); men[on].b.focus({ preventScroll: true }); return true; } if (k === "left" || k === "right") { pickMan((on + (k === "left" ? 2 : 1)) % 3); men[on].b.focus({ preventScroll: true }); return true; } return false; } };
  },
});
