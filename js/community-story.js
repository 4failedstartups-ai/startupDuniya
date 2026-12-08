/* Community page: the scroll-driven story, plus small page effects (reveals, spotlight, magnetic buttons, counters).
   Plain JS, no libraries. If motion is reduced the story becomes a normal stacked page. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (v) => v * v * (3 - 2 * v);
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- small effects ---------- */
  (function effects() {
    const els = $$(".cx-rv");
    if (reduce || !("IntersectionObserver" in window)) els.forEach((e) => e.classList.add("in"));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      els.forEach((e, i) => { e.style.setProperty("--rd", (i % 3) * 90 + "ms"); io.observe(e); });
      setTimeout(() => els.forEach((e) => e.classList.add("in")), 5000);
    }
    /* spotlight that follows the pointer on the feature tiles */
    $$(".cx-tile").forEach((t) => { t.addEventListener("pointermove", (e) => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; t.style.setProperty("--mx", e.clientX - r.left + "px"); t.style.setProperty("--my", e.clientY - r.top + "px"); if (!reduce) { t.style.setProperty("--ry", x * 7 + "deg"); t.style.setProperty("--rx", -y * 7 + "deg"); } }); t.addEventListener("pointerleave", () => { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); }); });
    /* buttons lean towards the pointer */
    if (!reduce && matchMedia("(hover:hover)").matches) document.addEventListener("pointermove", (e) => {
      const b = e.target.closest && e.target.closest(".cx-cta,.cx-magnet"); if (!b) return;
      const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.12}px,${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
    });
    document.addEventListener("pointerout", (e) => { const b = e.target.closest && e.target.closest(".cx-cta,.cx-magnet"); if (b) b.style.transform = ""; });
    /* the steps line draws as you scroll */
    const st = $(".cx-steps");
    if (st && !reduce) { const f = () => { const r = st.getBoundingClientRect(); st.style.setProperty("--prog", clamp((innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.1))); }; addEventListener("scroll", f, { passive: true }); f(); }
  })();

  /* ---------- the story ---------- */
  const root = document.getElementById("story");
  if (!root) return;
  const pin = $(".cx-pin", root), cv = $(".cx-canvas", root), ctx = cv.getContext("2d");
  const chs = $$(".cx-ch", root), vs = $$(".cx-v", root), dots = $$(".cx-rail li", root), vis = $(".cx-vis", root), bar = $(".cx-bar i", root);

  /* split every headline into words so they can rise in one by one; re-split if the Google Sheet replaces the text */
  const split = (h) => {
    if (h.querySelector(".w")) return;
    const t = h.textContent.trim(); h.setAttribute("aria-label", t); h.textContent = "";
    t.split(/\s+/).forEach((w, i) => { const s = document.createElement("span"); s.className = "w"; s.setAttribute("aria-hidden", "true"); s.style.setProperty("--i", i); s.innerHTML = "<span></span>"; s.firstChild.textContent = w; h.appendChild(s); h.appendChild(document.createTextNode(" ")); });
  };
  $$(".cx-h", root).forEach((h) => { split(h); new MutationObserver(() => { if (!h.querySelector(".w")) split(h); }).observe(h, { childList: true }); });

  if (reduce) { root.classList.add("static"); return; }
  root.classList.add("live");

  const ROLE = ["#ff6b1a", "#f5a200", "#7c4dff", "#00a99d", "#2f80ed", "#22a559", "#e8486b"];
  let W = 0, H = 0, dpr = 1, nodes = [], mouse = { x: -999, y: -999 }, sp = 0, p = 0, cur = -1, cx = 0, cy = 0, R = 200;
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();

  function size() {
    const r = pin.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const v = vis.getBoundingClientRect(); cx = v.left - r.left + v.width / 2; cy = v.top - r.top + v.height / 2;
    R = Math.min(v.width, v.height) * 0.42; if (W < 760) R = Math.min(W * 0.36, v.height * 0.42);
    const n = W < 760 ? 46 : 78;
    if (nodes.length !== n) nodes = Array.from({ length: n }, (_, i) => ({ i, bx: rnd(), by: rnd(), ph: rnd() * 6.28, sp: 0.15 + rnd() * 0.35, am: 8 + rnd() * 22, c: ROLE[i % ROLE.length], r: 2.4 + rnd() * 2.4 }));
  }
  new ResizeObserver(size).observe(pin); size();
  pin.addEventListener("pointermove", (e) => { const r = pin.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  pin.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });

  function onScroll() {
    const head = parseFloat(getComputedStyle(pin).top) || 0, max = root.offsetHeight - pin.offsetHeight;
    p = clamp(max > 0 ? (head - root.getBoundingClientRect().top) / max : 0);
    const n = Math.min(chs.length - 1, Math.floor(p * chs.length));
    if (n !== cur) {
      cur = n; root.dataset.ch = n;
      chs.forEach((c, i) => { c.classList.toggle("on", i === n); c.classList.toggle("past", i < n); });
      vs.forEach((v) => v.classList.toggle("on", +v.dataset.c === n));
      dots.forEach((d, i) => { d.classList.toggle("on", i === n); d.classList.toggle("passed", i < n); });
    }
    bar.style.transform = `scaleX(${p})`;
  }
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();

  let visible = true, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) frame(); }).observe(root);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !raf) frame(); });

  function frame() {
    if (!visible || document.hidden) { raf = 0; return; }
    raf = requestAnimationFrame(frame);
    const t = performance.now() * 0.001;
    sp += (p - sp) * 0.07;
    const P = sp * chs.length;
    const link = ss(clamp((P - 0.75) / 0.9)), clus = ss(clamp((P - 1.8) / 1.0)), dim = ss(clamp((P - 3.0) / 0.55));
    ctx.clearRect(0, 0, W, H);

    /* warm glow behind the cluster */
    if (clus > 0.01) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9); const a = 0.3 * clus * (1 - dim * 0.7); g.addColorStop(0, `rgba(255,107,26,${a})`); g.addColorStop(0.55, `rgba(124,77,255,${a * 0.45})`); g.addColorStop(1, "rgba(11,13,28,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

    const rr = R * (1 + dim * 0.3), rot = t * 0.12, th = lerp(W < 760 ? 120 : 230, 95, clus) * link;
    const pts = nodes.map((n) => {
      const sx = n.bx * W + Math.sin(t * n.sp + n.ph) * n.am, sy = n.by * H + Math.cos(t * n.sp * 0.8 + n.ph) * n.am;
      const ang = n.i * 2.39996 + rot, rad = rr * Math.sqrt((n.i + 0.5) / nodes.length);
      let x = lerp(sx, cx + Math.cos(ang) * rad, clus), y = lerp(sy, cy + Math.sin(ang) * rad * 0.82, clus);
      const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 130 && d > 0.1) { const k = (1 - d / 130) * 26; x += (dx / d) * k; y += (dy / d) * k; }
      return { x, y, n };
    });

    /* soft light that follows the cursor */
    if (mouse.x > 0) { const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 170); g.addColorStop(0, "rgba(255,140,70,.22)"); g.addColorStop(1, "rgba(255,140,70,0)"); ctx.fillStyle = g; ctx.fillRect(mouse.x - 170, mouse.y - 170, 340, 340); }

    /* links */
    if (link > 0.01) {
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d2 = dx * dx + dy * dy;
        if (d2 > th * th) continue;
        const a = Math.pow(1 - Math.sqrt(d2) / th, 1.3) * 0.75 * (1 - dim * 0.65);
        ctx.strokeStyle = i === 0 || j === 0 ? `rgba(255,140,70,${Math.min(1, a * 1.6)})` : `rgba(210,215,255,${a})`;
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
      }
    }
    /* nodes. Node 0 is "you": orange, bigger, with a pulsing ring */
    pts.forEach(({ x, y, n }) => {
      const me = n.i === 0, a = (me ? 1 : 0.6 + 0.4 * Math.max(link, clus)) * (1 - dim * (me ? 0.2 : 0.6));
      const r = (me ? 5.5 : n.r) * (1 + Math.sin(t * 2 + n.ph) * 0.12);
      ctx.globalAlpha = a * 0.28; ctx.fillStyle = n.c; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 6.283); ctx.fill();
      ctx.globalAlpha = a; ctx.fillStyle = me ? "#ff6b1a" : n.c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      if (me && dim < 0.8) {
        const k = (t * 0.7) % 1; ctx.globalAlpha = (1 - k) * 0.7 * (1 - dim); ctx.strokeStyle = "#ff6b1a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r + k * 26, 0, 6.283); ctx.stroke();
        ctx.globalAlpha = 0.9 * (1 - dim); ctx.fillStyle = "#fff"; ctx.font = "600 12px Roundo,system-ui,sans-serif"; ctx.fillText("you", x + 12, y + 4);
      }
    });
    ctx.globalAlpha = 1;
  }
  frame();
})();
