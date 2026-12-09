/* Home page: an interactive 3D "neural network" globe. Drag to rotate; the six glowing hubs are our directories.
   Plain canvas, no libraries. The land is drawn from a small built-in world map (about 11 KB). */
(() => {
  const sec = document.getElementById("globe"); if (!sec) return;
  const $ = (s, r = sec) => r.querySelector(s);
  const cv = $("#globe-canvas"), ctx = cv.getContext("2d"), tip = $("#globe-tip"), legend = $("#globe-legend"), stage = $(".globe-stage");
  const D = window.DIRS || {}, KEYS = Object.keys(D);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2, rad = Math.PI / 180;

  /* ---------- land mask (1 degree grid, 1 bit per cell) ---------- */
  const raw = atob("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/gAAD///4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf//////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///+f//////4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB///D///////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//gf///////+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AA////////+AAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD////////AAAAAAAAAAAAAAAAAAAB+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf///////AAAAAAAAAAAAAAAAAA///gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//////+AAAAAAAAAAAAAAAAAD///4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAAAAAAAAAA/////4AAAAAAAAAAAAAAAAAAAAAH8AAAHgAAP/////8AAAAAAAAAAAAAAA/////////4A/wAAAAAAAAAAAAAAAP//gAAP/AAD/////4AAAAAAAAAAAAAAB/////////+f//gAAAAAAAH/4AAAAP//gAA//wAB/////4AAAAAAD/AAAAADB//////////////8AAAAAA//////wH/4AAB//+AB/////gAAAAAA//4AAAA/j/////////////////wAAH///////+fAAf////gA////4AAAAAAH///wAB/////////////////////AAP////////////////4Af//+AAAAAAAP///+D//////////////////////AAf////////////////8Af//wAP4AAAAf///+H//////////////////////AA/////////////+f//4AP/+AA/8AAAA////////////////////////////AAP////////////wH//4AP/wAAf8AAAB/4f/////////////////////////AAP///////////+AB//wAH/wAADgAAAH/w//////////////////////////AAH///////////4AA//AAD/gAAAAAAAP/D/////////////////////////+AAH///////////wAAf/gAB/AAAAAAAAf+H/////////////////////////AAAB//x////////gAAf/wAAHAAAAAAAA//D////////////////////////4AAAAf+AB///////gAAf/4AAAAAAAAAAB//A///////////////////////8AAAAAHwAAf//////wAAf/8AAAAAAAAAYB9/B///////////////////8AA/gAAAAAHAAAH//////4AA//+AAAAAAAAA8AA+B///////////////////wAA/gAAAAAcAAAB//////+AA///AAAAAAAAA8AM8H///////////////////gAA/gAAAAAgAAAAf//////8B///gAAAAAAAAeAMYH//////////////////+AAA/AAAAAAAAAAAP///////h///wAAAAAAAHHAMA///////////////////8AAA+AAAAAAAAAAAH///////x///4AAAAAAAPPh//////////////////////4AA8AAAAAAAAAAAD///////7///8AAAAAAAPfz//////////////////////4AA4AAAAAAAAAAAD///////////8AAAAAAAAf3//////////////////////8AAAAAAAAAAAAAAB///////////+AAAAAAAAff//////////////////////4AAAAAAAAAAAAAAAf///////////AAAAAAAAB///////////////////////4AAAAAAAAAAAAAAAH///////////AAAAAAAAP///////////////////////4AAAAAAAAAAAAAAAP///////////gAAAAAAAP///////////////////////wAAAAAAAAAAAAAAAP//////////AAAAAAAAAD////////z//////////////gAAAAAAAAAAAAAAAf/////////8AAAAAAAAAB/////H//B//////////////AAAAAAAAAAAAAAAAP/////////wAAAAAAAAAB//n/+AP+D/////////////+HAAAAAAAAAAAAAAAP/////////AAAAAAAAAD//zj/+AD+H/////////////8HgAAAAAAAAAAAAAAP////////8AAAAAAAAAH/4Bw/8AB/H/////////////APAAAAAAAAAAAAAAAP////////wAAAAAAAAAH/4A+f+PB/n////////////+AAAAAAAAAAAAAAAAAP////////AAAAAAAAAAH/gAPf////h///////////v+AMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/AACPP///h//////////+J8AMAAAAAAAAAAAAAAAH///////8AAAAAAAAAAP/AACHP///h//////////8B8AcAAAAAAAAAAAAAAAH///////4AAAAAAAAAAH+AAcHH///g//////////+w8A8AAAAAAAAAAAAAAAD///////4AAAAAAAAAAD4P+ACB///////////////w8D8AAAAAAAAAAAAAAAB///////4AAAAAAAAAAA5/+AAAA//////////////A8/4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAB//+AAAA//////////////gB+AAAAAAAAAAAAAAAAAf//////gAAAAAAAAAAD//+AAAA//////////////gDAAAAAAAAAAAAAAAAAAH/////+AAAAAAAAAAAH///4DAB//////////////wDAAAAAAAAAAAAAAAAAAH/////8AAAAAAAAAAAP/////4D//////////////wDAAAAAAAAAAAAAAAAAAD/////8AAAAAAAAAAAP//////7//////////////gAAAAAAAAAAAAAAAAAAADf//+A8AAAAAAAAAAAP//////5//v///////////wAAAAAAAAAAAAAAAAAAABv//wAYAAAAAAAAAAAf//////5//n///////////wAAAAAAAAAAAAAAAAAAAB3//gAIAAAAAAAAAAB///////9//z///////////gAAAAAAAAAAAAAAAAAAAAz//AAEAAAAAAAAAAD///////8//w3//////////gAAAAAAAAAAAAAAAAAAAAZ/+AAAAAAAAAAAAAD///////+//4L//////////AAAAAAAAAAAAAAAAAAAAAI/+AAAAAAAAAAAAAH///////+f/84Af///////+QAAAAAAAAAAAAAAAAAAAAEf+AAAAAAAAAAAAAH////////P//8AP///////8wAAAAAAAAAAAAAAAAAAAAAP+AA/AAAAAAAAAAP////////P//+AD///////gwAAAAAAAAAAAAAAAAAAAAAP+AADwAAAAAAAAAf////////n//+AB//8P//8AAAAAAAAAAAAAAAAAAAAAAAP/A4B8AAAAAAAAAf////////3//+AA//wP/+AAAAAAAAAAAAAAAAAAAAAAAAH/h4ABwAAAAAAAAP////////z//8AAf/gH/8AAAAAAAAAAAAAAAAAAAAAAAAB//4AD4AAAAAAAAP////////7//4AAf/AH/8AAQAAAAAAAAAAAAAAAAAAAAAAf/4AAAAAAAAAAAf////////9//wAAf+AD/+AA4AAAAAAAAAAAAAAAAAAAAAAD/wAAAAAAAAAAAf////////9//AAAf8AD//AAwAAAAAAAAAAAAAAAAAAAAAAAf/AAAAAAAAAAAf////////+/8AAAP4AAP/gA4AAAAAAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAf////////+/wAAAPwAAP/gA4AAAAAAAAAAAAAAAAAAAAAAAA/gAAAAAAAAAAf//////////AAAAPwAAP/wAEAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAf/////////wAAAAHwAAE/gAAAAAAAAAAAAAAAAAAAAAAAAAADgBgAAAAAAAAP/////////wYAAAHwAAEfgAAAAAAAAAAAAAAAAAAAAAAAAAADwH/8AAAAAAAH//////////4AAADwAAAPAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P/+AAAAAAAD//////////4AAADgAAAGAABAAAAAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAB//////////wAAABIAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAD///gAAAAAAA//////////wAAAAMAACAAAHgAAAAAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAf/////////wAAAAMAADAAEHgAAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAH/B///////gAAAAAAABgAOAAAAAAAAAAAAAAAAAAAAAAAAAAA////wAAAAAADAA///////AAAAAAAAxgAeAAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAAAAD//////AAAAAAAA5wB+AAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAD/////+AAAAAAAAcwD8AAAAAAAAAAAAAAAAAAAAAAAAAAD////8AAAAAAAAAH/////8AAAAAAAAOQf8AAAAAAAAAAAAAAAAAAAAAAAAAAD////8AAAAAAAAAH/////4AAAAAAAAHAf8eAAAAAAAAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAH/////wAAAAAAAAHwf4wAAAAAAAAAAAAAAAAAAAAAAAAAD/////4AAAAAAAAD/////gAAAAAAAAD4f4wB/AAAAAAAAAAAAAAAAAAAAAAAD//////AAAAAAAAD/////AAAAAAAAAB8P44A/4AAAAAAAAAAAAAAAAAAAAAAH//////4AAAAAAAB////+AAAAAAAAAB8D44A/+AAAAAAAAAAAAAAAAAAAAAAH//////+AAAAAAAA////8AAAAAAAAAA8AAoAD/AAAAAAAAAAAAAAAAAAAAAAH///////AAAAAAAA////8AAAAAAAAAAMAAgAA/wAAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAA////4AAAAAAAAAAA4AAAA/8AAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAAf///8AAAAAAAAAAB/AAAA/8AAAAAAAAAAAAAAAAAAAAAB///////gAAAAAAAf///8AAAAAAAAAAAHAAAA+eAAAAAAAAAAAAAAAAAAAAAA///////gAAAAAAAf///8AAAAAAAAAAAAAAAAAPAAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAf///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/////+AAAAAAAAf///+AAAAAAAAAAAAAAAwCAAAAAAAAAAAAAAAAAAAAAAAf/////+AAAAAAAAf///+AQAAAAAAAAAAAAD+CAAAAAAAAAAAAAAAAAAAAAAAP/////8AAAAAAAAf///+AwAAAAAAAAAAAAD8HAAAAAAAAAAAAAAAAAAAAAAAP/////4AAAAAAAA////+AwAAAAAAAAAAAAH8HgAAAAAAAAAAAAAAAAAAAAAAD/////4AAAAAAAA////8D4AAAAAAAAAAAD/8HwAAAAAAAAAAAAAAAAAAAAAAB/////4AAAAAAAA////4HwAAAAAAAAAAAH//HwAAAAAAAAAAAAAAAAAAAAAAAf////4AAAAAAAA////wPwAAAAAAAAAAAP///wAAAAAAAAAAAAAAAAAAAAAAAP////4AAAAAAAA////gPwAAAAAAAAAAAf///wAAAAAAAAAAAAAAAAAAAAAAAP////4AAAAAAAAf///APgAAAAAAAAAAA////4AAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgAAAAAAAAAAH////8AAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAP///APgAAAAAAAAAAf////+AAAAAAAAAAAAAAAAAAAAAAAP////AAAAAAAAAP///APgAAAAAAAAAB//////AAAAAAAAAAAAAAAAAAAAAAAf///8AAAAAAAAAH///APAAAAAAAAAAB//////gAAAAAAAAAAAAAAAAAAAAAAf///wAAAAAAAAAH//+APAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAAf///gAAAAAAAAAH//8AEAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAD//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAD//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAB//wAAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//wAAAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAA///4AAAAAAAAAAA//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA/+AAAAAAAAAAAAAAf/Af//4AAAAAAAAAAAAAAAAAAAAAB///gAAAAAAAAAAA/8AAAAAAAAAAAAAAf8AH//wAAAAAAAAAAAAAAAAAAAAAB///AAAAAAAAAAAAYAAAAAAAAAAAAAAAPwABf/wAAAAAAAAAAAAAAAAAAAAAB//+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/gAABAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/gAAAgAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAA8AAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB8AAAA8AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAD/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAADAAAAAAAAAAAAAAAAAAD/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAHAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAOAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAP//////AAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAAAAAAAAAAAAAAAAAAA/////////////wAAAAAAAAAAAAAAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAA//////////////////wAAAAAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAA//////////////////////+AAAAAAAAAAAAAAAAAAH/+AAAAAAAAB///////////////////////////////AAAAAAAAAAAAAAAB////AAAAAAP/////////////////////////////////AAAAAAAAAAAAAAf/////AAAAf///////////////////////////////////AAAAAAAAAAB/////////AAH/////////////////////////////////////AAAAAAAH////////////B///////////////////////////////////////AAAAAB//////////////////////////////////////////////////////AAAAf///////////////////////////////////////////////////////AD//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////"), bits = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bits[i] = raw.charCodeAt(i);
  const isLand = (lat, lon) => { const y = Math.min(179, Math.max(0, Math.floor(90 - lat))), x = ((Math.floor(lon + 180) % 360) + 360) % 360, i = y * 360 + x; return (bits[i >> 3] >> (7 - (i & 7))) & 1; };
  const small = innerWidth < 720;
  const dots = []; { const N = small ? 5200 : 9000, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), ph = i * ga, x = Math.cos(ph) * r, z = Math.sin(ph) * r;
      if (isLand(Math.asin(y) / rad, Math.atan2(z, x) / rad) && Math.abs(y) < 0.97) dots.push(x, y, z); } }
  const ND = dots.length / 3;

  /* ---------- the network around the globe ---------- */
  const rnd = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();
  const unit = () => { const y = rnd() * 2 - 1, p = rnd() * TAU, r = Math.sqrt(1 - y * y); return [Math.cos(p) * r, y, Math.sin(p) * r]; };
  const nodes = [];   /* {v:[x,y,z] already scaled, hub:index or -1, r} */
  const hubs = KEYS.map((k, i) => { const y = 1 - (2 * (i + 0.5)) / KEYS.length, r = Math.sqrt(1 - y * y), ph = i * 2.2 + 0.6; const u = [Math.cos(ph) * r, y * 0.85, Math.sin(ph) * r], l = Math.hypot(...u); return { k, u: u.map((c) => c / l), c: D[k].color, label: D[k].label, blurb: D[k].blurb, count: null, sx: 0, sy: 0, sz: 0, h: 0 }; });
  hubs.forEach((h, i) => nodes.push({ v: h.u.map((c) => c * 1.32), hub: i, r: 0 }));
  const M = small ? 70 : 125;
  for (let i = 0; i < M; i++) { const u = unit(), s = 1.07 + rnd() * 0.33; nodes.push({ v: u.map((c) => c * s), hub: -1, r: 1.3 + rnd() * 1.5 }); }
  const edges = [], seen = new Set();
  const addE = (a, b) => { const k = a < b ? a + "-" + b : b + "-" + a; if (a === b || seen.has(k)) return; seen.add(k); edges.push({ a, b, p: rnd(), s: 0.12 + rnd() * 0.25 }); };
  nodes.forEach((n, i) => {
    const near = nodes.map((m, j) => [j, (n.v[0] - m.v[0]) ** 2 + (n.v[1] - m.v[1]) ** 2 + (n.v[2] - m.v[2]) ** 2]).filter((x) => x[0] !== i).sort((p, q) => p[1] - q[1]);
    near.slice(0, n.hub >= 0 ? 9 : 3).forEach(([j]) => addE(i, j));
  });
  hubs.forEach((h, i) => { addE(i, (i + 1) % hubs.length); });   /* ring joining the six hubs */
  const INDIA = (() => { const la = 21 * rad, lo = 79 * rad; return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]; })();

  /* ---------- state ---------- */
  let W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1;
  let yaw = (79 - 90) * rad - 0.35, pitch = 18 * rad, vy = 0, vp = 0, dragging = false, moved = 0, lastTouch = -1e9, hover = -1, focus = -1, tY = null, tP = null;
  const now = () => performance.now();
  function size() { const w = stage.clientWidth; W = w; H = Math.round(Math.min(w, 700) * (w < 520 ? 1 : 0.92)); dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cx = W / 2; cy = H / 2; R = Math.min(W, H) * 0.34; }
  new ResizeObserver(size).observe(stage); size();

  const rot = (v) => { const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = v[0] * cy_ + v[2] * sy, z1 = -v[0] * sy + v[2] * cy_, y2 = v[1] * cp - z1 * sp, z2 = v[1] * sp + z1 * cp; return [x1, y2, z2]; };
  const P = (v) => { const r = rot(v), f = 1 / (1 - r[2] * 0.08); return [cx + r[0] * R * f, cy - r[1] * R * f, r[2], f]; };

  /* ---------- interaction ---------- */
  const toward = (k) => { const h = hubs[k], lon = Math.atan2(h.u[2], h.u[0]), lat = Math.asin(h.u[1]); tY = lon - Math.PI / 2; tP = lat; };
  const shortest = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  let px = 0, py = 0;
  cv.addEventListener("pointerdown", (e) => { dragging = true; moved = 0; px = e.clientX; py = e.clientY; tY = tP = null; vy = vp = 0; cv.setPointerCapture(e.pointerId); cv.classList.add("grab"); });
  cv.addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    if (dragging) { const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy); yaw += dx * 0.0062; vy = dx * 0.0062; if (e.pointerType === "mouse") { pitch = Math.max(-1.2, Math.min(1.2, pitch + dy * 0.005)); vp = dy * 0.005; } lastTouch = now(); }
    pick(mx, my);
  });
  const end = () => { dragging = false; cv.classList.remove("grab"); lastTouch = now(); };
  cv.addEventListener("pointerup", (e) => { const wasClick = moved < 6; end(); if (wasClick && hover >= 0) location.href = "directory.html?type=" + hubs[hover].k; });
  cv.addEventListener("pointercancel", end);
  cv.addEventListener("pointerleave", () => { if (!dragging) pick(-999, -999); });
  function pick(mx, my) { let best = -1, bd = 26; hubs.forEach((h, i) => { if (h.sz < -0.05) return; const d = Math.hypot(h.sx - mx, h.sy - my); if (d < bd) { bd = d; best = i; } }); setHover(best); }
  function setHover(i) { if (i === hover) return; hover = i; cv.style.cursor = i >= 0 ? "pointer" : ""; $$("[data-k]").forEach((a) => a.classList.toggle("on", hubs[i] && a.dataset.k === hubs[i].k)); if (i < 0 && focus < 0) tip.hidden = true; }
  const $$ = (s) => [...sec.querySelectorAll(s)];

  /* legend */
  legend.innerHTML = hubs.map((h) => `<li><a href="directory.html?type=${h.k}" data-k="${h.k}" style="--c:${h.c}"><i></i><b>${h.label}</b><span class="n">…</span></a></li>`).join("");
  legend.addEventListener("pointerover", (e) => { const a = e.target.closest("a[data-k]"); if (!a || e.pointerType === "touch") return; focus = KEYS.indexOf(a.dataset.k); toward(focus); setHover(focus); });
  legend.addEventListener("pointerleave", () => { focus = -1; setHover(-1); });
  legend.addEventListener("focusin", (e) => { const a = e.target.closest("a[data-k]"); if (a) { focus = KEYS.indexOf(a.dataset.k); toward(focus); setHover(focus); } });
  legend.addEventListener("focusout", () => { focus = -1; setHover(-1); });
  if (window.Data) KEYS.forEach((k, i) => Data.load(k).then((r) => { hubs[i].count = r.rows.length; const n = $(`[data-k="${k}"] .n`); if (n) n.textContent = r.rows.length; }).catch(() => {}));

  /* ---------- drawing ---------- */
  let visible = true, raf = 0, last = now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = now(); loop(); } }).observe(sec);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !raf) { last = now(); loop(); } });
  const BLUE = "110,190,255";

  function loop() {
    if (!visible || document.hidden) { raf = 0; return; }
    raf = requestAnimationFrame(loop);
    const t = now(), dt = Math.min(0.05, (t - last) / 1000); last = t, ts = t / 1000;
    /* motion */
    if (tY !== null) { yaw += shortest(yaw, tY) * Math.min(1, dt * 5); pitch += (tP - pitch) * Math.min(1, dt * 5); if (Math.abs(shortest(yaw, tY)) < 0.003) { tY = tP = null; } }
    else if (!dragging) { yaw += vy; pitch = Math.max(-1.2, Math.min(1.2, pitch + vp)); vy *= 0.94; vp *= 0.9; if (!reduce && hover < 0 && focus < 0 && t - lastTouch > 2200) yaw += dt * 0.16; }
    draw(ts);
  }
  let ts = 0;
  function draw(time) {
    ctx.clearRect(0, 0, W, H);
    /* atmosphere */
    let g = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.5); g.addColorStop(0, "rgba(60,140,255,.38)"); g.addColorStop(0.35, "rgba(40,100,255,.14)"); g.addColorStop(1, "rgba(20,60,200,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const pn = nodes.map((n) => P(n.v));
    /* hubs' screen positions (for hit testing) */
    hubs.forEach((h, i) => { const p = pn[i]; h.sx = p[0]; h.sy = p[1]; h.sz = p[2]; });

    const edgePass = (front) => { ctx.lineWidth = 1;
      edges.forEach((e) => { const A = pn[e.a], B = pn[e.b], z = Math.min(A[2], B[2]), isFront = z > -0.05 && (A[2] + B[2]) / 2 > 0.1; if (isFront !== front) return;
        const hot = (hover >= 0 && (e.a === hover || e.b === hover)), a = front ? (hot ? 0.8 : 0.34) : 0.1;
        ctx.strokeStyle = `rgba(${hot ? "170,225,255" : BLUE},${a})`; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
        const k = ((time * e.s + e.p) % 1 + 1) % 1, nx = A[0] + (B[0] - A[0]) * k, ny = A[1] + (B[1] - A[1]) * k;
        ctx.fillStyle = `rgba(190,235,255,${front ? 0.95 : 0.3})`; ctx.beginPath(); ctx.arc(nx, ny, front ? 1.8 : 1.2, 0, TAU); ctx.fill(); }); };
    const nodePass = (front) => { nodes.forEach((n, i) => { if (n.hub >= 0) return; const p = pn[i]; if ((p[2] > -0.05) !== front) return; const a = front ? 0.5 + 0.5 * p[2] : 0.18;
      ctx.fillStyle = `rgba(${BLUE},${a * 0.25})`; ctx.beginPath(); ctx.arc(p[0], p[1], n.r * 3 * p[3], 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(190,232,255,${a})`; ctx.beginPath(); ctx.arc(p[0], p[1], n.r * p[3], 0, TAU); ctx.fill(); }); };

    /* back of the network */
    edgePass(false); nodePass(false);

    /* the sphere */
    g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.02); g.addColorStop(0, "#14398a"); g.addColorStop(0.55, "#0a1f56"); g.addColorStop(1, "#050d2b");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
    g = ctx.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.02); g.addColorStop(0, "rgba(80,170,255,0)"); g.addColorStop(1, "rgba(100,190,255,.55)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, TAU); ctx.fill();

    /* graticule */
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(110,180,255,.13)";
    for (let la = -60; la <= 60; la += 30) { ctx.beginPath(); let pen = false; for (let lo = 0; lo <= 360; lo += 6) { const a = la * rad, b = lo * rad, p = P([Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]); if (p[2] > 0) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false; } ctx.stroke(); }
    for (let lo = 0; lo < 360; lo += 30) { ctx.beginPath(); let pen = false; for (let la = -90; la <= 90; la += 6) { const a = la * rad, b = lo * rad, p = P([Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]); if (p[2] > 0) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false; } ctx.stroke(); }

    /* land dots */
    const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), ds = small ? 1.05 : 1.25;
    for (let i = 0; i < ND; i++) { const x = dots[i * 3], y = dots[i * 3 + 1], z = dots[i * 3 + 2];
      const z1 = -x * sy + z * cy_, z2 = y * sp + z1 * cp; if (z2 <= 0.02) continue;
      const x1 = x * cy_ + z * sy, y2 = y * cp - z1 * sp, f = 1 / (1 - z2 * 0.08);
      const a = 0.28 + 0.72 * z2; ctx.fillStyle = `rgba(${z2 > 0.55 ? "140,205,255" : "90,160,255"},${a})`; const s = ds * (0.65 + z2 * 0.6); ctx.fillRect(cx + x1 * R * f - s / 2, cy - y2 * R * f - s / 2, s, s); }

    /* India ping */
    { const p = P(INDIA); if (p[2] > 0.05) { const k = (time * 0.6) % 1; ctx.strokeStyle = `rgba(255,255,255,${(1 - k) * 0.8})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], 4 + k * 22, 0, TAU); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, TAU); ctx.fill();
      ctx.font = "600 11px Roundo,system-ui,sans-serif"; ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillText("INDIA", p[0] + 9, p[1] - 8); } }

    /* front of the network */
    edgePass(true); nodePass(true);

    /* hubs (the directories) */
    const order = hubs.map((h, i) => i).sort((a, b) => hubs[a].sz - hubs[b].sz);
    order.forEach((i) => { const h = hubs[i], p = pn[i], front = p[2] > -0.05, on = i === hover, a = front ? 1 : 0.28, r = (on ? 10 : 7) * p[3];
      let gl = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 4); gl.addColorStop(0, h.c + (front ? "cc" : "44")); gl.addColorStop(1, h.c + "00"); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p[0], p[1], r * 4, 0, TAU); ctx.fill();
      const k = (time * 0.5 + i * 0.17) % 1; ctx.strokeStyle = h.c + Math.round((1 - k) * (front ? 150 : 40)).toString(16).padStart(2, "0"); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], r + k * 18, 0, TAU); ctx.stroke();
      ctx.globalAlpha = a; ctx.fillStyle = h.c; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      if (front && p[2] > 0.15) { ctx.font = `${on ? 700 : 600} ${on ? 14 : 12}px Roundo,system-ui,sans-serif`; const w = ctx.measureText(h.label).width + 16, lx = p[0] + (p[0] > cx ? r + 10 : -(r + 10) - w), ly = p[1] - 11;
        ctx.fillStyle = "rgba(6,12,38,.78)"; ctx.fillRect(lx, ly, w, 22); ctx.fillStyle = h.c; ctx.fillRect(lx, ly, 3, 22); ctx.fillStyle = "#fff"; ctx.fillText(h.label, lx + 10, ly + 15); } });

    /* tooltip card */
    const th = hover >= 0 ? hover : focus;
    if (th >= 0 && hubs[th].sz > -0.05) { const h = hubs[th]; tip.hidden = false; tip.style.setProperty("--c", h.c); tip.innerHTML = `<b>${h.label}</b><span>${h.blurb}</span><em>${h.count != null ? h.count + " listed · " : ""}Click to open →</em>`;
      const tw = tip.offsetWidth || 240, left = Math.max(8, Math.min(W - tw - 8, h.sx - tw / 2)); tip.style.left = left + "px"; tip.style.top = Math.max(8, h.sy + 22 > H - 90 ? h.sy - 110 : h.sy + 22) + "px"; }
    else tip.hidden = true;
  }
  draw(0); if (!raf && visible) loop();
})();
