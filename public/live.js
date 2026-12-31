;(async function initLiveLed() {
  const $ = id => document.getElementById(id)
  const GOAL = 10_000_000
  const fmt = n => Number(n || 0).toLocaleString('en-IN')
  const JAP_URL = 'https://amit-dube.vercel.app/jap.html'
  let lastUpdateMs = 0
  let lbRows = []
  let lbOffset = 0

  if (typeof qrcode === 'function' && $('ledQr')) {
    const q = qrcode(0, 'M')
    q.addData(JAP_URL)
    q.make()
    $('ledQr').innerHTML = q.createImgTag(5, 8, 'QR: ' + JAP_URL)
  }

  $('ledFullBtn')?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen?.()
    else document.documentElement.requestFullscreen?.()
  })

  function paintTotals(eventVal, practiceVal) {
    const total = Number(eventVal || 0)
    const practice = Number(practiceVal || 0)
    const pct = Math.min(100, (total / GOAL) * 100)
    const remaining = Math.max(0, GOAL - total)
    const malas = Math.floor(total / 108)
    const practiceMalas = Math.floor(practice / 108)
    lastUpdateMs = Date.now()
    if ($('ledTotal')) $('ledTotal').textContent = fmt(total)
    if ($('ledPct')) $('ledPct').textContent = pct.toFixed(2) + '%'
    if ($('ledFill')) $('ledFill').style.width = pct.toFixed(2) + '%'
    if ($('ledMalas')) $('ledMalas').textContent = fmt(malas)
    if ($('ledRemaining')) $('ledRemaining').textContent = fmt(remaining)
    if ($('ledPractice')) $('ledPractice').textContent = `${fmt(practice)} (${fmt(practiceMalas)} माला)`
    if ($('ledStatus')) $('ledStatus').textContent = '● लाइव · आखिरी अपडेट: ' + new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })
  }

  function paintRotatingLeaderboard() {
    const box = $('ledLbList')
    if (!box) return
    box.replaceChildren()
    if (!lbRows.length) {
      const empty = document.createElement('div')
      empty.style.cssText = 'text-align:center;font-size:12.5px;color:#dcc0a2'
      empty.textContent = 'अभी किसी ने नाम दिखाने की अनुमति नहीं दी है।'
      box.append(empty)
      return
    }
    const slice = lbRows.slice(lbOffset, lbOffset + 5)
    slice.forEach((r, idx) => {
      const row = document.createElement('div')
      row.className = 'led-lb-row'
      const nm = document.createElement('span')
      nm.textContent = `${lbOffset + idx + 1}. ${r.displayName}`
      const val = document.createElement('strong')
      val.style.color = '#ffe29b'
      val.textContent = fmt(r.totalJap)
      row.append(nm, val)
      box.append(row)
    })
    if (lbRows.length > 5) lbOffset = (lbOffset + 5) % Math.max(5, Math.ceil(lbRows.length / 5) * 5)
  }

  try {
    let cfg = await fetch('/api/config', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    if (!cfg || !cfg.apiKey) {
      cfg = await fetch('./firebase-applet-config.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    }
    if (!cfg || !cfg.apiKey || !cfg.projectId) {
      if ($('ledStatus')) $('ledStatus').textContent = 'डेटाबेस कॉन्फ़िगरेशन अनुपलब्ध'
      return
    }
    const mod = await import('./auth.js')
    const fb = mod.login(cfg, () => {}, 'hi')

    fb.subscribeGlobals(
      data => paintTotals(data.event, data.practice),
      () => {
        if ($('ledStatus')) $('ledStatus').textContent = 'फिर से कनेक्ट हो रहा है…'
      }
    )

    const refreshSide = async () => {
      const [rows, active] = await Promise.all([
        fb.getPublicLeaderboard('all', 10),
        fb.countRecentPresence(120000),
      ])
      lbRows = rows || []
      paintRotatingLeaderboard()
      if ($('ledActive')) $('ledActive').textContent = active === null ? '—' : fmt(active)
    }
    await refreshSide()
    setInterval(refreshSide, 30000)
    setInterval(paintRotatingLeaderboard, 8000)
    setInterval(() => {
      if (lastUpdateMs && Date.now() - lastUpdateMs > 90000 && $('ledStatus')) {
        $('ledStatus').textContent = 'कनेक्ट हो रहा है · फिर कोशिश जारी…'
      }
    }, 15000)
  } catch {
    if ($('ledStatus')) $('ledStatus').textContent = 'लाइव डेटा लोड नहीं हो पाया।'
  }
})()
