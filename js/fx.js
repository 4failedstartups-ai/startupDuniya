/* Site-wide motion: scroll progress, reveals, tilt, magnetic buttons, ripples, count-up, and a few playful extras.
   Skipped on the blog page. Everything switches off for people who prefer reduced motion. */
(() => {
  if (/(^|\/)blog\.html/i.test(location.pathname)) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const onCommunity = /community\.html/i.test(location.pathname);
  document.documentElement.classList.add("fx");
  if (reduce) return;

  /* scroll progress bar */
  const bar = document.createElement("div"); bar.className = "fx-bar"; document.body.appendChild(bar);
  const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
  addEventListener("scroll", upd, { passive: true }); upd();

  /* scroll reveals (skip the community app, which has its own) */
  const SEL = "main section h2, main section h3, main section .card, main .tile, main .chap, main .aud, main details, main .faq-item, main form, main table, .band .wrap > *, .bigcta .wrap > *";
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("fx-in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  const watch = (root = document) => $$(SEL, root).forEach((el) => {
    if (el.dataset.fx || el.closest(".space, .cxw, .cxs, #globe, .nav, header, footer")) return;
    el.dataset.fx = "1"; const r = el.getBoundingClientRect();
    el.classList.add("fx-rv"); el.style.setProperty("--d", (Math.min(4, Math.max(0, Math.round((r.left || 0) / 320))) * 70) + "ms"); io.observe(el);
  });
  if (!onCommunity) { watch(); new MutationObserver(() => watch()).observe(document.body, { childList: true, subtree: true }); }

  /* count-up numbers (anything marked or the home stats) */
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; cio.unobserve(e.target); const el = e.target, to = parseFloat(el.dataset.to), t0 = performance.now(); const sfx = el.dataset.sfx || "";
    const step = (t) => { const k = Math.min(1, (t - t0) / 1100), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v.toLocaleString("en-IN") + sfx; if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }), { threshold: 0.6 });
  const nums = () => $$("#stats .stat b, #stats b, .count").forEach((el) => { if (el.dataset.cu) return; const m = el.textContent.trim().match(/^(\d[\d,]*)(\+?)$/); if (!m) return; el.dataset.cu = 1; el.dataset.to = m[1].replace(/,/g, ""); el.dataset.sfx = m[2]; cio.observe(el); });
  nums(); new MutationObserver(nums).observe(document.body, { childList: true, subtree: true });

  /* button ripple + magnetic pull */
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest(".btn"); if (!b) return; const r = b.getBoundingClientRect(), s = document.createElement("span"); s.className = "fx-rip"; const d = Math.max(r.width, r.height) * 2; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.classList.add("fx-host"); b.appendChild(s); setTimeout(() => s.remove(), 650); });
  if (fine) {
    document.addEventListener("pointermove", (e) => { const b = e.target.closest && e.target.closest(".btn-solid, .btn-color, .btn-light"); $$(".fx-mag").forEach((x) => { if (x !== b) { x.style.transform = ""; x.classList.remove("fx-mag"); } });
      if (b && !b.closest(".cxw")) { const r = b.getBoundingClientRect(); b.classList.add("fx-mag"); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.14}px,${(e.clientY - r.top - r.height / 2) * 0.22}px)`; } });
    /* 3D tilt on cards */
    document.addEventListener("pointermove", (e) => { const c = e.target.closest && e.target.closest(".card, .tile, .chap, .aud"); if (!c || c.closest(".cxw, .cxs")) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(800px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-3px)`; c.classList.add("fx-tilt"); });
    document.addEventListener("pointerout", (e) => { const c = e.target.closest && e.target.closest(".fx-tilt"); if (c && !c.contains(e.relatedTarget)) { c.style.transform = ""; c.classList.remove("fx-tilt"); } });
    /* sparkle trail on the hero + globe */
    let lastS = 0; document.addEventListener("pointermove", (e) => { if (!e.target.closest || !e.target.closest(".hero, .bigcta")) return; const t = performance.now(); if (t - lastS < 70) return; lastS = t; const s = document.createElement("i"); s.className = "fx-sp"; s.textContent = ["✦", "✧", "•"][Math.floor(Math.random() * 3)]; s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;color:${["#ff6b1a", "#f5a200", "#7c4dff", "#2f80ed"][Math.floor(Math.random() * 4)]}`; document.body.appendChild(s); setTimeout(() => s.remove(), 800); });
  }

  /* playful: click the logo 5x and the page rains startup emoji; also a rocket flies on "Add your startup" hover */
  const rain = () => { const em = ["🚀", "💡", "🦄", "💸", "🔥", "🧠", "☕", "🇮🇳"]; for (let i = 0; i < 26; i++) { const s = document.createElement("span"); s.className = "fx-rain"; s.textContent = em[i % em.length]; s.style.cssText = `left:${Math.random() * 100}vw;animation-delay:${Math.random() * 0.9}s;font-size:${18 + Math.random() * 22}px`; document.body.appendChild(s); setTimeout(() => s.remove(), 3200); } };
  let clicks = 0, ct; document.addEventListener("click", (e) => { const l = e.target.closest(".logo, .brand, a[href='index.html'].logo"); if (!l) return; clicks++; clearTimeout(ct); ct = setTimeout(() => (clicks = 0), 1200); if (clicks >= 5) { clicks = 0; rain(); } });
  const kon = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65]; let ki = 0; addEventListener("keydown", (e) => { ki = e.keyCode === kon[ki] ? ki + 1 : 0; if (ki === kon.length) { ki = 0; rain(); } });

  /* back-to-top rocket */
  const up = document.createElement("button"); up.className = "fx-up"; up.type = "button"; up.setAttribute("aria-label", "Back to top"); up.textContent = "🚀"; document.body.appendChild(up);
  up.onclick = () => { up.classList.add("go"); scrollTo({ top: 0, behavior: "smooth" }); setTimeout(() => up.classList.remove("go"), 900); };
  addEventListener("scroll", () => up.classList.toggle("show", scrollY > 900), { passive: true });
})();
