// One blind: 300 chips, four hands, three discards, one Joker.
arcade.dom({
  setup(el, g) {
    const suits = ["♠", "♥", "♣", "♦"], names = { 11: "J", 12: "Q", 13: "K", 14: "A" }, table = { "Straight flush": [100, 8], "Four of a kind": [60, 7], "Full house": [40, 4], Flush: [35, 4], Straight: [30, 4], "Three of a kind": [30, 3], "Two pair": [20, 2], Pair: [10, 2], "High card": [5, 1] };
    let deck = g.shuffle(suits.flatMap((u, i) => Array.from({ length: 13 }, (_, k) => ({ v: k + 2, s: i })))), hand = [], hands = 4, discards = 3, score = 0, busy = false, byRank = true; const goal = 300;
    const rate = (cards) => {
      const by = {}; cards.forEach((c) => (by[c.v] ??= []).push(c)); const groups = Object.values(by).sort((a, b) => b.length - a.length || b[0].v - a[0].v), five = cards.length === 5, flush = five && cards.every((c) => c.s === cards[0].s), v = cards.map((c) => c.v).sort((a, b) => a - b), straight = five && groups.length === 5 && (v[4] - v[0] === 4 || v.join() === "2,3,4,5,14"), [a, b] = groups.map((x) => x.length);
      const name = straight && flush ? "Straight flush" : a === 4 ? "Four of a kind" : a === 3 && b === 2 ? "Full house" : flush ? "Flush" : straight ? "Straight" : a === 3 ? "Three of a kind" : a === 2 && b === 2 ? "Two pair" : a === 2 ? "Pair" : "High card";
      const used = five && ["Straight flush", "Full house", "Flush", "Straight"].includes(name) ? cards : name === "Two pair" ? [...groups[0], ...groups[1]] : groups[0], [chips, mult] = table[name];
      return { name, used, chips: chips + used.reduce((n, c) => n + (c.v === 14 ? 11 : Math.min(10, c.v)), 0), mult: mult + 4 };
    };
    const top = g.make("div", "bal-top"), blind = g.make("p", "bal-blind", "Small blind: score at least 300"), total = g.make("p", "bal-total", "0"), sum = g.make("p", "bal-sum"), row = g.make("div", "bal-row"), joker = g.make("div", "bal-joker", "Joker"), fan = g.make("div", "bal-hand"), acts = g.make("div", "bal-acts");
    joker.append(g.make("small", "", "+4 Mult")); row.append(total, sum, joker); top.append(blind, row);
    const chosen = () => hand.filter((c) => c.on), play = g.button("bal-play", "", () => go(true)), toss = g.button("bal-toss", "", () => go(false)), order = g.button("", "Sort", () => { byRank = !byRank; draw(); }); acts.append(play, order, toss); el.append(top, fan, acts);
    const show = () => { const c = chosen(), r = c.length ? rate(c) : null; sum.replaceChildren(); if (r) { sum.append(g.make("b", "", r.name), g.make("i", "chips", String(r.chips)), g.make("span", "", "×"), g.make("i", "mult", String(r.mult))); } else sum.append(g.make("b", "", "Pick up to five cards")); total.textContent = score; play.textContent = `Play hand (${hands})`; toss.textContent = `Discard (${discards})`; play.disabled = busy || !c.length; toss.disabled = busy || !c.length || !discards; };
    const draw = () => { hand.sort((a, b) => byRank ? b.v - a.v || a.s - b.s : a.s - b.s || b.v - a.v); fan.replaceChildren(...hand.map((c, i) => { const b = g.button(`card${c.s % 2 ? " is-red" : ""}${c.on ? " is-on" : ""}`, "", () => { if (busy) return; if (!c.on && chosen().length >= 5) return; c.on = !c.on; b.classList.toggle("is-on", c.on); b.setAttribute("aria-pressed", !!c.on); g.beep(c.on ? 520 : 420, .05, "sine", .06); show(); }); b.append(g.make("b", "", names[c.v] || String(c.v)), g.make("span", "", suits[c.s])); b.style.setProperty("--i", i - (hand.length - 1) / 2); b.setAttribute("aria-label", `${names[c.v] || c.v} of ${["spades", "hearts", "clubs", "diamonds"][c.s]}`); b.setAttribute("aria-pressed", !!c.on); return b; })); show(); };
    const fill = () => { while (hand.length < 8 && deck.length) hand.push({ ...deck.pop() }); draw(); };
    const go = (scoring) => {
      const c = chosen(); if (!c.length || busy) return; busy = true;
      if (!scoring) { discards--; hand = hand.filter((x) => !x.on); g.beep(200, .1, "triangle", .08); busy = false; fill(); return; }
      hands--; const r = rate(c), add = r.chips * r.mult; let n = 0; joker.classList.add("is-hot"); const from = score; show(); play.disabled = toss.disabled = true;
      const tick = g.every(40, () => { n++; score = Math.round(from + add * Math.min(1, n / 16)); total.textContent = score; g.beep(300 + n * 45, .04, "square", .03); if (n >= 16) { clearInterval(tick); score = from + add; el.classList.toggle("is-fire", score >= goal); joker.classList.remove("is-hot"); busy = false; if (score >= goal) return g.win(`${score} chips. You could stop here. You will not stop here.`); if (!hands) return g.lose(`${score} chips. Not quite. One more?`); hand = hand.filter((x) => !x.on); fill(); } });
    };
    fill(); return { get hand() { return hand; }, rate, get discards() { return discards; } };
  },
});
