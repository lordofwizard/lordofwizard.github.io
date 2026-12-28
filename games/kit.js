/* The machine under the games pages. It gives every small game the same buttons (keyboard,
   touch and gamepad, so it works on a Steam Deck), keeps the trophies, and runs the weather.
   One game = one file beside this one, which calls arcade.canvas({...}) or arcade.dom({...}). */
window.arcade = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const whenShown = (fn) => { if (document.prerendering) document.addEventListener("prerenderingchange", fn, { once: true }); else fn(); };
  const read = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) ?? or; } catch (e) { return or; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} };
  const make = (tag, cls = "", text = "") => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const say = (text) => { const n = $("[data-announce]"); if (n) n.textContent = text; };
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---- trophies ----
  const trophies = () => read("trophies", {});
  const toast = (title, text, kind = "") => {
    $(".trophy-toast")?.remove();
    const box = make("div", `trophy-toast ${kind}`); box.append(make("strong", "", title), make("span", "", text));
    document.body.append(box); setTimeout(() => box.remove(), 5200); say(`${title}. ${text}`);
  };
  const award = (slug, name, text) => {
    const all = trophies(); if (all[slug]) return;
    all[slug] = Date.now(); write("trophies", all); toast(name, text);
    $("[data-trophy]")?.classList.add("is-won");
  };

  // ---- gamepad: one listener at a time, told about presses and releases ----
  const padMap = { 0: "a", 1: "b", 2: "x", 3: "y", 4: "l", 5: "r", 9: "start", 12: "up", 13: "down", 14: "left", 15: "right" };
  let padFn = null, padHeld = {}, padOn = false;
  const pollPad = () => {
    const now = {}; let any = false;
    for (const pad of navigator.getGamepads?.() || []) {
      if (!pad) continue; any = true;
      for (const i in padMap) if (pad.buttons[i]?.pressed) now[padMap[i]] = true;
      const [x = 0, y = 0] = pad.axes; if (x < -.5) now.left = true; if (x > .5) now.right = true; if (y < -.5) now.up = true; if (y > .5) now.down = true;
    }
    for (const k of new Set([...Object.keys(now), ...Object.keys(padHeld)])) if (!!now[k] !== !!padHeld[k]) padFn?.(k, !!now[k]);
    padHeld = now; if (any) requestAnimationFrame(pollPad); else padOn = false;
  };
  const wakePad = () => { if (!padOn) { padOn = true; requestAnimationFrame(pollPad); } };
  const onPad = (fn) => { padFn = fn; };
  addEventListener("gamepadconnected", wakePad);
  whenShown(() => { if ([...(navigator.getGamepads?.() || [])].some(Boolean)) wakePad(); });

  // ---- sound: off until somebody asks for it ----
  let audio = null, loud = read("arcade-sound", false);
  const beep = (freq = 440, time = .08, type = "square", vol = .05, slide = 0) => {
    if (!loud) return;
    try {
      audio ??= new AudioContext(); const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + time);
      v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + time); o.connect(v).connect(audio.destination); o.start(t); o.stop(t + time);
    } catch (e) {}
  };

  // ---- the cabinet ----
  const names = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", d: "right", w: "up", s: "down", " ": "a", z: "a", Enter: "a", x: "b", Shift: "b" };
  const buttonNames = { left: "◀", right: "▶", up: "▲", down: "▼" };
  let live = null;

  const cabinet = (game, isCanvas) => {
    const root = $("[data-cabinet]"); if (!root) return;
    const screen = $("[data-screen]", root), start = $("[data-start]", root), result = $("[data-result]", root), slug = root.dataset.slug, W = 640, H = 360;
    let stopNow = null;
    root.classList.add("is-ready"); start.hidden = false;
    root.classList.toggle("is-dom", !isCanvas);
    const sound = $("[data-sound]", root);
    if (sound) { const show = () => { sound.textContent = loud ? "Sound on" : "Sound off"; sound.setAttribute("aria-pressed", loud); }; sound.hidden = false; show(); sound.addEventListener("click", () => { loud = !loud; write("arcade-sound", loud); show(); beep(660); }); }

    let canvas, c;
    if (isCanvas) {
      canvas = make("canvas"); canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", $("[data-how]", root)?.textContent || ""); screen.append(canvas); c = canvas.getContext("2d");
      const fit = () => { const w = screen.clientWidth || W, k = Math.min(devicePixelRatio || 1, 2) * w / W; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); c.imageSmoothingEnabled = false; if (!live || live.ended) paint?.(); };
      let paint = null; new ResizeObserver(fit).observe(screen);
      root._paint = (fn) => { paint = fn; }; fit();
    }

    const begin = () => {
      stopNow?.();
      const timers = new Set(); let raf = 0, last = 0, ended = false, state = null;
      const keys = {}, pointer = { x: W / 2, y: H / 2, down: false };
      const stage = isCanvas ? null : make("div", "cab-stage"); if (stage) { $(".cab-stage", screen)?.remove(); screen.append(stage); }
      const finish = (won, text) => {
        if (ended) return; ended = true; g.ended = true; timers.forEach(clearInterval); timers.clear();
        const wait = isCanvas ? 700 : 900;
        setTimeout(() => {
          if (live !== g) return;
          cleanup(); result.textContent = text; result.hidden = false; start.textContent = won ? "Play it again" : "Try again"; start.hidden = false; root.classList.remove("is-playing"); root.classList.toggle("is-lost", !won); start.focus({ preventScroll: true }); say(text);
          if (won) award(slug, root.dataset.trophyName, root.dataset.trophyText);
        }, wait);
        [won ? 523 : 220, won ? 659 : 185, won ? 784 : 147].forEach((f, i) => setTimeout(() => beep(f, .16, "square", .05), i * 130));
      };
      const g = {
        W, H, c, keys, pointer, calm: calm.matches, ended: false, slug,
        win: (text) => finish(true, text), lose: (text) => finish(false, text),
        rand, pick, shuffle, clamp, beep, make, say, read, write,
        after: (ms, fn) => { const t = setTimeout(() => { timers.delete(t); if (!ended) fn(); }, ms); timers.add(t); return t; },
        every: (ms, fn) => { const t = setInterval(() => { if (!ended) fn(); }, ms); timers.add(t); return t; },
        button: (cls, text, fn) => { const b = make("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; },
        rect: (x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); },
        circle: (x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); },
        poly: (points, fill) => { c.fillStyle = fill; c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); },
        text: (s, x, y, size = 16, fill = "#fff", align = "left", face = "") => { c.fillStyle = fill; c.textAlign = align; c.font = `${size}px ${face || getComputedStyle(root).getPropertyValue("--face") || "sans-serif"}`; c.fillText(s, x, y); },
        bar: (x, y, w, h, v, fill, back = "rgb(0 0 0 / 45%)") => { c.fillStyle = back; c.fillRect(x, y, w, h); c.fillStyle = fill; c.fillRect(x, y, w * clamp(v, 0, 1), h); },
      };
      live = g;
      const press = (k, on) => {
        if (ended) return; const was = keys[k]; keys[k] = on;
        if (isCanvas) { if (on && !was) state?.press?.(k); if (!on && was) state?.release?.(k); return; }
        if (on && state?.press?.(k)) return;
        if (!on) return;
        const list = [...stage.querySelectorAll("button:not(:disabled)")]; if (!list.length) return;
        const at = document.activeElement, i = list.indexOf(at);
        if (k === "a") { (i < 0 ? list[0] : at).click(); return; }
        if (!["left", "right", "up", "down"].includes(k)) return;
        if (i < 0) { list[0].focus({ preventScroll: true }); return; }
        const b = at.getBoundingClientRect(), bx = b.x + b.width / 2, by = b.y + b.height / 2; let best = null, score = 1e9;
        for (const o of list) { if (o === at) continue; const r = o.getBoundingClientRect(), dx = r.x + r.width / 2 - bx, dy = r.y + r.height / 2 - by, along = k === "left" ? -dx : k === "right" ? dx : k === "up" ? -dy : dy, off = Math.abs(k === "left" || k === "right" ? dy : dx); if (along < 4) continue; const s = along + off * 2.5; if (s < score) { score = s; best = o; } }
        best?.focus({ preventScroll: true });
      };
      const onKey = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const on = e.type === "keydown"; if (e.key === "Escape") { if (on) quit(); e.preventDefault(); e.stopImmediatePropagation(); return; }
        const custom = state?.keys?.[e.key.toLowerCase()], k = custom || names[e.key] || names[e.key.toLowerCase()];
        if (!k || e.key === "Tab") return;
        if (e.target.closest?.("dialog, input, textarea")) return;
        if (!isCanvas && (e.key === "Enter" || e.key === " ") && e.target.closest?.("button")) { e.stopImmediatePropagation(); return; }
        if (!root.contains(e.target) && e.target.closest?.("a, button")) return;
        e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat || !on) press(k, on);
      };
      addEventListener("keydown", onKey, true); addEventListener("keyup", onKey, true);
      const place = (e) => { const b = canvas.getBoundingClientRect(); pointer.x = (e.clientX - b.x) * W / b.width; pointer.y = (e.clientY - b.y) * H / b.height; };
      const down = (e) => { place(e); pointer.down = true; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {} state?.tap ? state.tap(pointer.x, pointer.y) : press("a", true); };
      const up = () => { if (!pointer.down) return; pointer.down = false; state?.untap ? state.untap() : press("a", false); };
      if (canvas) { canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", place); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); }
      const pads = $("[data-pads]", root); pads.replaceChildren();
      for (const spec of game.pad || []) {
        const [k, label] = spec.split(":"), b = make("button", "", label || buttonNames[k]); b.type = "button"; b.setAttribute("aria-label", label || k);
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(k, true); navigator.vibrate?.(8); });
        for (const t of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(t, () => { if (keys[k]) press(k, false); });
        b.addEventListener("contextmenu", (e) => e.preventDefault()); pads.append(b);
      }
      onPad((k, on) => { if (k === "start" || k === "y") { if (on) quit(); } else press(k === "x" ? "b" : k, on); });
      const cleanup = () => {
        cancelAnimationFrame(raf); timers.forEach(clearInterval); timers.clear();
        removeEventListener("keydown", onKey, true); removeEventListener("keyup", onKey, true);
        if (canvas) { canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", place); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); }
        pads.replaceChildren(); idlePad(); stopNow = null;
      };
      const quit = () => { if (live === g) live = null; ended = true; g.ended = true; cleanup(); stage?.remove(); root.classList.remove("is-playing"); result.hidden = true; start.textContent = "Play"; start.hidden = false; start.focus({ preventScroll: true }); };
      stopNow = () => { ended = true; g.ended = true; cleanup(); };

      result.hidden = true; start.hidden = true; root.classList.add("is-playing"); root.classList.remove("is-lost");
      screen.focus({ preventScroll: true });
      state = isCanvas ? game.setup(g) : game.setup(stage, g); g.state = state;
      if (isCanvas) {
        root._paint(() => { state.draw(c); });
        const step = (now) => {
          const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
          if (!ended && !document.hidden) state.update(dt);
          state.draw(c); if (live === g) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }
    };
    start.addEventListener("click", begin);
    const idlePad = () => onPad((k, on) => {
      if (!on) return;
      if (k === "a" || k === "start") { const b = root.getBoundingClientRect(); if (b.top < innerHeight * .8 && b.bottom > innerHeight * .2) start.click(); else root.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); }
      if (k === "b") $(".back-link")?.click();
      if (k === "up" || k === "down") scrollBy({ top: (k === "up" ? -1 : 1) * innerHeight * .6, behavior: calm.matches ? "auto" : "smooth" });
    });
    idlePad();
    if (location.hash === "#play") { const ready = () => whenShown(() => setTimeout(() => start.focus({ preventScroll: true }), 60)); if (document.readyState === "complete") ready(); else addEventListener("load", ready, { once: true }); }
    if (trophies()[slug]) $("[data-trophy]")?.classList.add("is-won");
  };

  // ---- secret words, typed anywhere on the page ----
  const typed = (codes) => {
    let buffer = "";
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || (live && !live.ended) || e.target.closest?.("input, textarea, dialog")) return;
      buffer += e.key.toLowerCase(); while (buffer && !Object.keys(codes).some((k) => k.startsWith(buffer))) buffer = buffer.slice(1);
      if (buffer) { e.preventDefault(); e.stopImmediatePropagation(); }
      if (codes[buffer]) { const fn = codes[buffer]; if (!Object.keys(codes).some((k) => k !== buffer && k.startsWith(buffer))) buffer = ""; fn(); }
    }, true);
  };

  // ---- weather: a few quiet things drifting behind the words ----
  const skies = {
    feather: { n: 14, size: [5, 10], vy: [12, 26], sway: 26, spin: .5, colors: ["#ffffff", "#e8e2d8"], shape: "feather", alpha: .5 },
    snow: { n: 60, size: [1, 3], vy: [18, 52], vx: -14, sway: 12, colors: ["#ffffff", "#e6ecff"], shape: "dot", alpha: .75 },
    rain: { n: 70, size: [10, 20], vy: [620, 860], vx: -120, colors: ["#b8c4d0"], shape: "line", alpha: .22 },
    spray: { n: 46, size: [8, 16], vy: [420, 640], vx: -260, colors: ["#cfe4ea"], shape: "line", alpha: .25 },
    sun: { n: 8, size: [9, 15], vy: [16, 28], sway: 10, spin: .4, colors: ["#ffe14a"], shape: "sun", alpha: .6 },
    dust: { n: 34, size: [1, 2.4], vy: [-10, 6], vx: 16, sway: 14, colors: ["#fff0c0", "#e8c27a"], shape: "dot", alpha: .5 },
    bubble: { n: 22, size: [3, 11], vy: [-46, -16], sway: 14, colors: ["#9fe3e8"], shape: "ring", alpha: .5 },
    ember: { n: 46, size: [1, 3], vy: [-90, -28], sway: 26, colors: ["#ff7a1a", "#ffb347", "#ff3b1a"], shape: "dot", alpha: .85 },
    leaf: { n: 18, size: [5, 9], vy: [24, 48], vx: -22, sway: 34, spin: 1.4, colors: ["#d9702a", "#e8a33a", "#b8412a"], shape: "leaf", alpha: .7 },
    petal: { n: 20, size: [4, 8], vy: [20, 44], vx: -30, sway: 34, spin: 1.6, colors: ["#b3262a", "#d9543f", "#7e1a1e"], shape: "leaf", alpha: .7 },
    confetti: { n: 24, size: [4, 7], vy: [22, 44], sway: 30, spin: 2, colors: ["#2f55a4", "#f4f1ea", "#c22f36"], shape: "square", alpha: .55 },
    boost: { n: 34, size: [1.5, 4], vy: [-120, -40], sway: 10, colors: ["#ff8a1e", "#2ea3ff"], shape: "dot", alpha: .6 },
    bits: { n: 26, size: [3, 6], vy: [-34, -10], colors: ["#4db8ff", "#bfe4ff"], shape: "triangle", alpha: .4 },
    truth: { n: 20, size: [4, 9], vy: [-22, -8], spin: .5, colors: ["#ffffff", "#8a8a92"], shape: "square", alpha: .3 },
  };
  const weather = () => {
    const kind = document.querySelector("[data-weather]")?.dataset.weather; if (!kind || calm.matches) return;
    const sheet = $(".paper-sheet"), cv = make("canvas", "weather"); cv.setAttribute("aria-hidden", "true"); sheet.prepend(cv);
    if (kind === "paint") return paint(cv);
    const sky = skies[kind]; if (!sky) return cv.remove();
    const c = cv.getContext("2d"); let W, H, last = 0;
    const size = () => { const k = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); }; size(); addEventListener("resize", size);
    const n = Math.round(sky.n * clamp(W / 1300, .45, 1));
    const bits = Array.from({ length: n }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(...sky.size), vy: rand(...sky.vy), p: rand(0, 6.3), a: rand(0, 6.3), k: pick(sky.colors), f: rand(.4, 1) }));
    const draw = (b) => {
      const s = b.r; c.globalAlpha = sky.alpha * b.f; c.fillStyle = c.strokeStyle = b.k;
      if (sky.shape === "line") { c.lineWidth = 1; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + sky.vx / b.vy * s, b.y + s); c.stroke(); return; }
      c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.beginPath();
      if (sky.shape === "dot") { c.arc(0, 0, s, 0, 7); c.fill(); }
      else if (sky.shape === "ring") { c.lineWidth = 1.2; c.arc(0, 0, s, 0, 7); c.stroke(); c.beginPath(); c.arc(-s * .35, -s * .35, s * .16, 0, 7); c.fill(); }
      else if (sky.shape === "square") c.fillRect(-s / 2, -s / 2, s, s * (.4 + .6 * Math.abs(Math.sin(b.p))));
      else if (sky.shape === "triangle") { c.moveTo(0, -s); c.lineTo(s * .87, s / 2); c.lineTo(-s * .87, s / 2); c.closePath(); c.stroke(); }
      else if (sky.shape === "leaf") { c.moveTo(0, -s); c.quadraticCurveTo(s * .9, 0, 0, s); c.quadraticCurveTo(-s * .9, 0, 0, -s); c.fill(); }
      else if (sky.shape === "feather") { c.moveTo(0, -s * 1.6); c.quadraticCurveTo(s * .8, 0, 0, s * 1.3); c.quadraticCurveTo(-s * .5, 0, 0, -s * 1.6); c.fill(); c.lineWidth = .8; c.beginPath(); c.moveTo(0, s); c.lineTo(0, s * 2.1); c.stroke(); }
      else if (sky.shape === "sun") { c.arc(0, 0, s * .55, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(s * .65, -1, s * .4, 2); } }
      c.restore();
    };
    const step = (now) => {
      requestAnimationFrame(step); if (document.hidden || now - last < 30) return; const dt = Math.min(.06, last ? (now - last) / 1000 : .03); last = now; c.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.p += dt * 1.3; b.a += dt * (sky.spin || 0) * (b.f + .3); b.y += b.vy * dt; b.x += ((sky.vx || 0) + Math.sin(b.p) * (sky.sway || 0)) * dt;
        if (b.y > H + 30) { b.y = -30; b.x = rand(0, W * 1.2); } if (b.y < -30) { b.y = H + 30; b.x = rand(0, W); } if (b.x < -30) b.x = W + 28; if (b.x > W * 1.2 + 30) b.x = -28; draw(b);
      }
    };
    requestAnimationFrame(step);
  };

  // slow wet paint, for the one with the Jokers
  const paint = (cv) => {
    const gl = cv.getContext("webgl", { antialias: false, alpha: false }); if (!gl) return cv.remove();
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, `precision mediump float;uniform vec2 r;uniform float t;
      void main(){vec2 q=floor(gl_FragCoord.xy/3.)*3.;vec2 u=(q-.5*r)/r.y;float d=length(u),a=atan(u.y,u.x)+2.6*exp(-d*1.1)+t*.03;u=d*vec2(cos(a),sin(a))*3.2;
      vec2 v=vec2(u.x+u.y);for(int i=0;i<5;i++){v+=sin(max(u.x,u.y))+u;u+=.5*vec2(cos(5.1+.35*v.y+t*.13),sin(v.x-.11*t));u-=cos(u.x+u.y)-sin(u.x*.7-u.y);}
      float k=min(2.,max(0.,length(u)*.035*3.6));float x=max(0.,1.-3.*abs(1.-k)),y=max(0.,1.-3.*abs(k)),z=1.-min(1.,x+y);
      vec3 col=vec3(.46,.12,.13)*x+vec3(.05,.24,.36)*y+vec3(.07,.10,.11)*z;gl_FragColor=vec4(col*.62,1.);}`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return cv.remove(); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(p, "a"), 2, gl.FLOAT, false, 0, 0);
    const size = () => { cv.width = innerWidth * .6; cv.height = innerHeight * .6; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(gl.getUniformLocation(p, "r"), cv.width, cv.height); }; size(); addEventListener("resize", size);
    const T = gl.getUniformLocation(p, "t"); let last = 0;
    const step = (now) => { requestAnimationFrame(step); if (document.hidden || now - last < 40) return; last = now; gl.uniform1f(T, now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    requestAnimationFrame(step);
  };
  whenShown(weather);

  return { canvas: (game) => cabinet(game, true), dom: (game) => cabinet(game, false), typed, toast, trophies, onPad, whenShown, calm, read, write, get live() { return live; } };
})();
