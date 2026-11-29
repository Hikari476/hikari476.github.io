/* =========================================================================
   FUJ-E — Hero de l'accueil (version optimisée)
   Éclairs procéduraux, particules, parallaxe légère. Tout s'arrête quand le
   hero n'est plus visible ou que l'onglet est en arrière-plan.
   ========================================================================= */
(function () {
  "use strict";
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = hero.querySelector(".hero-canvas");
  const flashEl = hero.querySelector(".hero-flash");
  const bg = hero.querySelector(".hero-bg");
  const ctx = canvas.getContext("2d", { alpha: true });
  let W = 0, H = 0, visible = true, running = false;

  function resize() {
    const w = hero.offsetWidth, h = hero.offsetHeight;
    if (w === W && Math.abs(h - H) < 120) return; // ignore la barre d'adresse mobile
    W = w; H = h;
    canvas.width = W; canvas.height = H; // résolution 1:1 (suffisant pour des effets lumineux)
  }
  resize();
  let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 200); });

  /* ---------- Particules ---------- */
  const COUNT = Math.min(45, Math.round(W / 30));
  const parts = Array.from({ length: COUNT }, () => newPart(true));
  function newPart(init) {
    return { x: Math.random() * W, y: init ? Math.random() * H : H + 10, r: Math.random() * 1.5 + 0.5, vy: -(Math.random() * 0.35 + 0.08), vx: (Math.random() - 0.5) * 0.15, a: Math.random() * 0.5 + 0.25 };
  }

  /* ---------- Éclairs ---------- */
  const bolts = [];
  function makeBolt(x1, y1, x2, y2, disp, depth) {
    let pts = [[x1, y1], [x2, y2]], d = disp;
    for (let it = 0; it < 6; it++) {
      const next = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
        next.push([(ax + bx) / 2 + (Math.random() - 0.5) * d, (ay + by) / 2 + (Math.random() - 0.5) * d * 0.25], [bx, by]);
      }
      pts = next; d *= 0.55;
    }
    const branches = [];
    if (depth < 2) {
      const n = depth === 0 ? 2 + Math.floor(Math.random() * 3) : 1;
      for (let b = 0; b < n; b++) {
        const [sx, sy] = pts[Math.floor(pts.length * (0.15 + Math.random() * 0.6))];
        const len = (y2 - y1) * (0.25 + Math.random() * 0.35);
        const ang = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.6);
        branches.push(makeBolt(sx, sy, sx + Math.sin(ang) * len, sy + Math.cos(ang) * len, disp * 0.5, depth + 1));
      }
    }
    return { pts, branches, w: depth === 0 ? 2.2 : 1.1 / depth };
  }
  function strike() {
    const x = W * (0.12 + Math.random() * 0.76);
    bolts.push({ tree: makeBolt(x + (Math.random() - 0.5) * 120, -10, x, H * (0.4 + Math.random() * 0.2), 170, 0), born: performance.now() });
    if (flashEl) flashEl.style.setProperty("--fx", ((x / W) * 100).toFixed(0) + "%");
  }
  function path(t) {
    ctx.moveTo(t.pts[0][0], t.pts[0][1]);
    for (let i = 1; i < t.pts.length; i++) ctx.lineTo(t.pts[i][0], t.pts[i][1]);
  }
  function drawTree(t, alpha) {
    ctx.beginPath(); path(t);
    ctx.lineWidth = t.w * 6; ctx.strokeStyle = `rgba(64,122,232,${0.22 * alpha})`; ctx.stroke(); // halo (sans shadowBlur, coûteux)
    ctx.lineWidth = t.w; ctx.strokeStyle = `rgba(225,236,255,${alpha})`; ctx.stroke();
    t.branches.forEach((b) => drawTree(b, alpha * 0.75));
  }

  let nextStrike = performance.now() + 2000, flash = 0, lastFlash = -1;
  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(150,185,255,0.7)";
    for (const p of parts) {
      p.y += p.vy; p.x += p.vx;
      if (p.y < -10) Object.assign(p, newPart(false));
      ctx.globalAlpha = p.a;
      ctx.fillRect(p.x, p.y, p.r * 1.6, p.r * 1.6); // carrés minuscules : bien plus rapides que des cercles
    }
    ctx.globalAlpha = 1;
    if (!reduce && now > nextStrike) {
      strike();
      if (Math.random() < 0.3) setTimeout(strike, 140);
      nextStrike = now + 5500 + Math.random() * 6000;
    }
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      const age = (now - b.born) / 650;
      if (age >= 1) { bolts.splice(i, 1); continue; }
      const life = 1 - age;
      const flicker = age < 0.25 ? (Math.random() > 0.3 ? 1 : 0.4) : 1;
      drawTree(b.tree, life * flicker);
      flash = Math.max(flash, life * 0.5 * flicker);
    }
    flash *= 0.9;
    const f = flash < 0.01 ? 0 : +flash.toFixed(2);
    if (f !== lastFlash && flashEl) { flashEl.style.opacity = f; lastFlash = f; } // opacité seule = composition GPU
    requestAnimationFrame(frame);
  }
  function start() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } }
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; start(); }).observe(hero);
  document.addEventListener("visibilitychange", start);
  start();

  /* ---------- Parallaxe souris (photo de fond uniquement) ---------- */
  if (!reduce && bg && window.matchMedia("(pointer: fine)").matches) {
    let mx = 0, my = 0, cx = 0, cy = 0, ticking = false;
    const loop = () => {
      cx += (mx - cx) * 0.08; cy += (my - cy) * 0.08;
      bg.style.transform = `translate3d(${(-cx * 14).toFixed(1)}px, ${(-cy * 8).toFixed(1)}px, 0)`;
      if (Math.abs(mx - cx) > 0.002 || Math.abs(my - cy) > 0.002) requestAnimationFrame(loop); else ticking = false;
    };
    window.addEventListener("pointermove", (e) => {
      if (!visible) return;
      mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5;
      if (!ticking) { ticking = true; requestAnimationFrame(loop); }
    }, { passive: true });
  }
})();
