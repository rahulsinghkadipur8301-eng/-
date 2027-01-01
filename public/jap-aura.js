/* Minimal, calm additive aura for Ram Naam Jap (jap.html ONLY).
 * Zero changes to existing UI, layout, sizing, typography, colors, images, or buttons.
 * Adds only a whisper of ambient motion:
 *   1. A few tiny slow-twinkling golden dots softly floating around the Rudraksha ring.
 *   2. A very gentle golden breathing glow behind the ring edge.
 *   3. One thin soft golden ripple ring after each Ram Naam count.
 */
(() => {
  if (typeof window === 'undefined' || !document.body) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('ja-aura-canvas')) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'ja-aura-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;z-index:6;opacity:1;transition:opacity .25s ease';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let dpr = 1;
  let rafId = 0;
  let lastT = 0;
  let ringRect = { cx: 0, cy: 0, r: 0, ok: false };

  const dots = [];
  const ripples = [];

  function measure() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ring = document.getElementById('ring');
    if (ring) {
      const rr = ring.getBoundingClientRect();
      if (rr.width > 20 && rr.height > 20) {
        ringRect = { cx: rr.left + rr.width / 2, cy: rr.top + rr.height / 2, r: Math.min(rr.width, rr.height) / 2, ok: true };
      }
    }
  }

  function seedDots() {
    dots.length = 0;
    for (let i = 0; i < 8; i++) {
      dots.push({
        angle: (Math.PI * 2 * i) / 8 + 0.18,
        dist: 1.07 + (i % 3) * 0.08,
        speed: (i % 2 === 0 ? 1 : -1) * 0.032,
        size: 1.0 + (i % 2) * 0.35,
        phase: i * 0.9,
      });
    }
  }

  let lastRippleAt = 0;
  function triggerRipple(isMalaDone) {
    const now = performance.now();
    if (now - lastRippleAt < 180 && !isMalaDone) return;
    lastRippleAt = now;
    measure();
    if (!ringRect.ok) return;
    ripples.push({
      r: ringRect.r * 0.99,
      maxR: ringRect.r * (isMalaDone ? 1.32 : 1.18),
      life: 0,
      dur: isMalaDone ? 0.95 : 0.62,
      lineW: isMalaDone ? 1.8 : 1.25,
    });
  }

  function frame(ts) {
    rafId = requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016;
    lastT = ts;
    const t = ts / 1000;

    const obscured = !!document.querySelector('dialog[open], #sd:not([hidden])');
    canvas.style.opacity = obscured ? '0' : '1';
    if (obscured || !ringRect.ok) {
      ctx.clearRect(0, 0, w, h);
      return;
    }

    ctx.clearRect(0, 0, w, h);

    // Subtle soft breathing golden halo
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.1);
    const haloR = ringRect.r * (1.13 + pulse * 0.03);
    const halo = ctx.createRadialGradient(ringRect.cx, ringRect.cy, ringRect.r * 0.92, ringRect.cx, ringRect.cy, haloR);
    halo.addColorStop(0, 'rgba(255, 210, 110, 0)');
    halo.addColorStop(0.5, `rgba(255, 206, 102, ${(0.035 + pulse * 0.03).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255, 190, 72, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ringRect.cx, ringRect.cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 8 tiny gentle golden dots around Rudraksha
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      d.angle += d.speed * dt;
      const rad = ringRect.r * d.dist;
      const x = ringRect.cx + Math.cos(d.angle) * rad;
      const y = ringRect.cy + Math.sin(d.angle) * rad;
      const alpha = 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.15 + d.phase));
      const g = ctx.createRadialGradient(x, y, 0, x, y, d.size * 2.5);
      g.addColorStop(0, `rgba(255, 245, 205, ${alpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 196, 84, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, d.size * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle single golden ripple on count
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.life += dt;
      const prog = rp.life / rp.dur;
      if (prog >= 1) { ripples.splice(i, 1); continue; }
      const eased = 1 - Math.pow(1 - prog, 3);
      const radius = rp.r + (rp.maxR - rp.r) * eased;
      const alpha = (1 - prog) * 0.48;
      ctx.strokeStyle = `rgba(255, 224, 136, ${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(0.5, rp.lineW * (1 - prog * 0.5));
      ctx.beginPath();
      ctx.arc(ringRect.cx, ringRect.cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  let prevBead = null;
  let prevRound = null;
  function checkCountChange() {
    const beadEl = document.getElementById('bead');
    const roundEl = document.getElementById('round');
    const bVal = beadEl ? Number(String(beadEl.textContent || '').replace(/\D/g, '')) : NaN;
    const rVal = roundEl ? Number(String(roundEl.textContent || '').replace(/\D/g, '')) : NaN;
    if (prevBead === null && Number.isFinite(bVal)) {
      prevBead = bVal;
      prevRound = Number.isFinite(rVal) ? rVal : 0;
      return;
    }
    const malaDone = Number.isFinite(rVal) && prevRound !== null && rVal > prevRound;
    const beadUp = Number.isFinite(bVal) && prevBead !== null && bVal !== prevBead;
    if (malaDone) triggerRipple(true);
    else if (beadUp) triggerRipple(false);
    if (Number.isFinite(bVal)) prevBead = bVal;
    if (Number.isFinite(rVal)) prevRound = rVal;
  }

  function start() {
    measure();
    seedDots();
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(measure, 150), { passive: true });

    const beadEl = document.getElementById('bead');
    const roundEl = document.getElementById('round');
    const mo = new MutationObserver(checkCountChange);
    if (beadEl) mo.observe(beadEl, { childList: true, characterData: true, subtree: true });
    if (roundEl) mo.observe(roundEl, { childList: true, characterData: true, subtree: true });
    checkCountChange();

    const onTap = () => {
      if (document.querySelector('dialog[open]')) return;
      if (!document.documentElement.classList.contains('sadhanaWaiting')) triggerRipple(false);
    };
    document.getElementById('tap')?.addEventListener('click', onTap, { passive: true });
    document.getElementById('ring')?.addEventListener('click', onTap, { passive: true });

    setTimeout(measure, 450);
    setTimeout(measure, 1400);
    rafId = requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  window.addEventListener('pagehide', () => { if (rafId) cancelAnimationFrame(rafId); }, { once: true });
})();
