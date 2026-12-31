/* ============================================================================
 * UTSAV MOTION GRAPHICS LAYER (v2)
 * Progressive visual graphics only — zero interference with counting, auth,
 * forms, audio, or backend APIs. Respects prefers-reduced-motion.
 * ============================================================================ */
;(() => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduced) return

  function spawnEmbers(host, count, cls) {
    const wrap = document.createElement('div')
    wrap.className = cls
    wrap.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('i')
      const left = ((i * 37 + 9) % 94) + 3
      const size = 3 + (i % 4) * 1.4
      const dur = 5.4 + (i % 5) * 1.15
      const delay = -(i * 0.65).toFixed(2)
      const drift = (i % 2 ? 1 : -1) * (10 + (i % 5) * 6)
      dot.style.left = left + '%'
      dot.style.setProperty('--ut-sz', size + 'px')
      dot.style.setProperty('--ut-dur', dur + 's')
      dot.style.setProperty('--ut-delay', delay + 's')
      dot.style.setProperty('--ut-drift', drift + 'px')
      wrap.append(dot)
    }
    host.append(wrap)
  }

  /* 1. HOME PAGE — Golden saffron floating embers */
  const mOpening = document.getElementById('mOpening')
  if (mOpening && !mOpening.querySelector('.ut-sky-embers')) {
    spawnEmbers(mOpening, 16, 'ut-sky-embers')
  }

  /* 2. RAM NAAM JAP — Rotating sacred mandala + pulse rings + tap lotus burst */
  const sanctum = document.querySelector('body.devotion main .sanctum')
  if (sanctum && !sanctum.querySelector('.ut-jap-gfx')) {
    const gfx = document.createElement('div')
    gfx.className = 'ut-jap-gfx'
    gfx.setAttribute('aria-hidden', 'true')

    const plate = document.createElement('div')
    plate.className = 'ut-ring-plate'

    const rays = document.createElement('div')
    rays.className = 'ut-sun-rays'

    const outerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    outerSvg.setAttribute('viewBox', '0 0 240 240')
    outerSvg.setAttribute('class', 'ut-mandala ut-mandala-outer')
    let petals = ''
    for (let i = 0; i < 16; i++) {
      const a = (i * 22.5).toFixed(1)
      petals += `<path d="M120 12 Q132 34 120 50 Q108 34 120 12Z" fill="none" stroke="#ffd273" stroke-width="1.2" opacity=".78" transform="rotate(${a} 120 120)"/>`
    }
    outerSvg.innerHTML =
      `<circle cx="120" cy="120" r="108" fill="none" stroke="#ffcf6b" stroke-width="1" stroke-dasharray="4 6" opacity=".65"/>` +
      `<circle cx="120" cy="120" r="92" fill="none" stroke="#f8a43a" stroke-width="1" opacity=".55"/>` +
      petals

    const innerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    innerSvg.setAttribute('viewBox', '0 0 200 200')
    innerSvg.setAttribute('class', 'ut-mandala ut-mandala-inner')
    let innerPetals = ''
    for (let i = 0; i < 12; i++) {
      const a = (i * 30).toFixed(1)
      innerPetals += `<path d="M100 10 L108 32 L100 42 L92 32 Z" fill="#ffd982" opacity=".32" transform="rotate(${a} 100 100)"/>`
    }
    innerSvg.innerHTML =
      `<circle cx="100" cy="100" r="84" fill="none" stroke="#ffe4a3" stroke-width="1.2" stroke-dasharray="2 7" opacity=".72"/>` +
      innerPetals

    const r1 = document.createElement('div')
    r1.className = 'ut-pulse-ring'
    const r2 = document.createElement('div')
    r2.className = 'ut-pulse-ring r2'

    gfx.append(plate, rays, outerSvg, innerSvg, r1, r2)
    sanctum.prepend(gfx)
    spawnEmbers(sanctum, 12, 'ut-jap-embers')

    const ringEl = document.getElementById('ring')
    const alignCenter = () => {
      if (!ringEl) return
      const sRect = sanctum.getBoundingClientRect()
      const rRect = ringEl.getBoundingClientRect()
      if (!sRect.width || !sRect.height || !rRect.width) return
      const cx = ((rRect.left + rRect.width / 2 - sRect.left) / sRect.width) * 100
      const cy = ((rRect.top + rRect.height / 2 - sRect.top) / sRect.height) * 100
      // Cover the slightly wider baked-in Rudraksha ring & petals smoothly
      const plateD = Math.max(rRect.width * 1.62, sRect.width * 0.9)
      gfx.style.setProperty('--ut-cx', cx.toFixed(2) + '%')
      gfx.style.setProperty('--ut-cy', cy.toFixed(2) + '%')
      gfx.style.setProperty('--ut-plate-d', plateD.toFixed(1) + 'px')
    }
    alignCenter()
    requestAnimationFrame(alignCenter)
    window.addEventListener('resize', alignCenter, { passive: true })
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(alignCenter).observe(sanctum)
    }

    let lastBurst = 0
    let sparkSide = 1
    const spawnTapBurst = (clientX, clientY) => {
      const now = performance.now()
      if (now - lastBurst < 120) return
      lastBurst = now
      const sRect = sanctum.getBoundingClientRect()
      const rRect = ringEl ? ringEl.getBoundingClientRect() : sRect
      const rcx = rRect.left + rRect.width / 2 - sRect.left
      const rcy = rRect.top + rRect.height / 2 - sRect.top
      const rx = clientX ? Math.min(Math.max(clientX - sRect.left, 24), sRect.width - 24) : rcx
      const ry = clientY ? Math.min(Math.max(clientY - sRect.top, 24), sRect.height - 24) : rcy

      const ripple = document.createElement('span')
      ripple.className = 'ut-tap-ripple'
      ripple.style.left = rx + 'px'
      ripple.style.top = ry + 'px'
      sanctum.append(ripple)
      setTimeout(() => ripple.remove(), 760)

      // Spawn ONE graceful golden "राम" spark near the upper halo arc (never over #tap or portrait)
      sparkSide = -sparkSide
      const angle = sparkSide > 0 ? -0.35 - Math.random() * 0.55 : -2.24 - Math.random() * 0.55
      const rad = (rRect.width || sRect.width * 0.62) * 0.49
      const sx = Math.min(Math.max(rcx + Math.cos(angle) * rad, 34), sRect.width - 34)
      const sy = Math.min(Math.max(rcy + Math.sin(angle) * rad, 22), sRect.height * 0.58)

      const spark = document.createElement('span')
      spark.className = 'ut-ram-spark'
      spark.textContent = 'राम'
      spark.style.left = sx + 'px'
      spark.style.top = sy + 'px'
      sanctum.append(spark)
      setTimeout(() => spark.remove(), 920)
    }

    sanctum.addEventListener('pointerdown', e => {
      if (e.target.closest('button:not(#ring), a')) return
      spawnTapBurst(e.clientX, e.clientY)
    }, { passive: true })

    const tapBtn = document.getElementById('tap')
    if (tapBtn) {
      tapBtn.addEventListener('pointerdown', () => {
        spawnTapBurst(0, 0)
      }, { passive: true })
    }
  }
})()
