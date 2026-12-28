// The page turn. Loaded in <head>, because it has to be ready before the new page's first frame.
// A fold line sweeps across the sheet from the bottom-right corner. Everything beyond it is cut
// from the leaf and drawn again, mirrored across the line: that is the back of the page.
// Nothing but transforms is animated, so a busy page cannot make the turn stutter.
(() => {
  const root = document.documentElement;
  const put = (k, v) => { try { sessionStorage.setItem(k, v); } catch {} };
  const get = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const rank = (path) => {
    if (path === "/") return 0;
    // the longest match, as /posts/techbuzz sits inside /posts
    const i = window.paperOrder.reduce((best, p, n) => (path === p || path.startsWith(p + "/")) && p.length > (window.paperOrder[best]?.length ?? 0) ? n : best, -1);
    return (i < 0 ? 99 : i + 1) * 100 + path.split("/").filter(Boolean).length;
  };
  const colour = () => { const s = document.querySelector(".paper-sheet"); return s ? getComputedStyle(s).backgroundColor : ""; };
  const leave = () => { put("turn-from", location.pathname); put("turn-colour", colour()); put("turn-peel", window.paperPeel || 0); };
  addEventListener("pagehide", leave);
  // the outgoing and incoming sheets need separate names, so that each can be clipped by itself
  addEventListener("pageswap", (e) => { leave(); if (e.viewTransition) root.style.viewTransitionName = "sheet-old"; });
  addEventListener("pageshow", (e) => { if (e.persisted && root.style.viewTransitionName === "sheet-old") root.style.viewTransitionName = ""; });

  function turn(back) {
    const W = innerWidth, H = innerHeight, page = root.clientWidth;
    const left = Math.max(0, (page - 1360) / 2), width = Math.min(1360, page);
    const tilt = Math.min(20, 11 + 900 / width * 5) * Math.PI / 180;
    const nx = Math.cos(tilt), ny = Math.sin(tilt), px = (n) => `${n.toFixed(2)}px`;
    const start = (left + width) * nx + H * ny - Math.max(24, back ? 0 : Number(get("turn-peel")) * 0.8);
    const end = -30, up = W * ny + 60;
    const shot = getComputedStyle(root, `::view-transition-group(sheet-${back ? "old" : "new"})`);
    const vars = { "box-w": px(W + H), "box-up": px(up), "box-h": px(up + H + 60), "shot-w": shot.width, "shot-h": shot.height, "leaf-w": px(width), leaf: (back ? colour() : get("turn-colour")) || "#fdfcfa" };
    for (const k in vars) root.style.setProperty(`--${k}`, vars[k]);
    // `to` carries the fold line to distance d; `from` undoes it exactly, at every moment in between
    const to = (d) => `translate(${px(d * nx)},${px(d * ny)}) rotate(${tilt}rad)`;
    const from = (d) => `rotate(${-tilt}rad) translate(${px(-d * nx)},${px(-d * ny)})`;
    const time = { duration: 780, easing: back ? "cubic-bezier(.3,.05,.2,1)" : "cubic-bezier(.4,.02,.2,1)", fill: "both" };
    const go = (part, make) => root.animate((back ? [end, start] : [start, end]).map((d) => ({ transform: make(d) })), { ...time, pseudoElement: `::view-transition-${part}` });
    const sheet = back ? "sheet-new" : "sheet-old";
    return [
      go(`group(${sheet})`, to), go(`image-pair(${sheet})`, from),
      go("group(leaf)", to), go("image-pair(leaf)", (d) => `scaleX(-1) ${from(d)} translate(${px(left)},0px)`),
      go("old(leaf)", (d) => `translate(${px(-left)},0px) ${to(d)} scaleX(-1)`),
      go("group(cast)", to),
    ];
  }

  // Once this page is at rest, get its neighbours fully ready, so the next turn starts at once.
  let warmed = false;
  const warm = () => {
    if (warmed || !HTMLScriptElement.supports?.("speculationrules")) return;
    warmed = true;
    const urls = [...document.querySelectorAll(".turn-strip a")].map((a) => a.href);
    const rules = Object.assign(document.createElement("script"), { type: "speculationrules", textContent: JSON.stringify({ prerender: [{ urls, eagerness: "immediate" }] }) });
    document.head.append(rules);
  };
  const settle = () => { const later = () => (window.requestIdleCallback || setTimeout)(warm); if (document.readyState === "complete") later(); else addEventListener("load", later, { once: true }); };

  addEventListener("pagereveal", (e) => {
    const from = get("turn-from");
    if (!e.viewTransition) { settle(); return; }
    root.style.viewTransitionName = "sheet-new";
    let parts = [];
    if (from) {
      const back = rank(location.pathname) < rank(from);
      root.dataset.turn = back ? "back" : "forward";
      e.viewTransition.ready.then(() => { parts = turn(back); }).catch(() => {});
    }
    e.viewTransition.finished.finally(() => { delete root.dataset.turn; root.style.viewTransitionName = ""; parts.forEach((a) => a.cancel()); settle(); });
  });
})();
