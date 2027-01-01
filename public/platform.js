/* Platform extension for Ram Naam Jap: Dashboard, Sankalp, Leaderboard, Certificates, Official Firebase Phone OTP, Personalised Welcome & IndexedDB backup. */
window.japPlatform = (() => {
  const CERT_MILESTONES = [11, 21, 51, 108, 501, 1008]
  const SANKALP_PRESETS = [1, 5, 11, 21, 51, 108, 1008]
  const GOAL_TOTAL = 10_000_000
  const IDB_NAME = 'jai-om-offline-v1'
  const IDB_STORE = 'pendingDays'
  const OTP_RESEND_UNTIL_KEY = 'jaiOtpResendUntil'
  const OTP_COOLDOWN_MS = 60_000
  const LARGE_TEXT_KEY = 'jaiLargeText'

  const fmt = n => Number(n || 0).toLocaleString('en-IN')
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  function trLocal(hi, mr, en) {
    if (typeof tr === 'function') return tr(hi, mr, en)
    const l = (typeof lang !== 'undefined' ? lang : 'hi')
    return l === 'mr' ? mr : l === 'en' ? en : hi
  }

  function istDay(offsetDays = 0, clockOffset = 0) {
    return new Date(Date.now() + clockOffset + 19800000 + offsetDays * 86400000).toISOString().slice(0, 10)
  }

  function maskPhone(raw) {
    const d = String(raw || '').replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '')
    return /^[6-9]\d{9}$/.test(d) ? '+91 XXXXX X' + d.slice(6) : ''
  }

  function normalizePhone10Local(raw) {
    const d = String(raw || '').replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '')
    return /^[6-9]\d{9}$/.test(d) ? d : ''
  }

  function isLargeTextEnabled() {
    try { return localStorage.getItem(LARGE_TEXT_KEY) === '1' } catch { return false }
  }

  function setLargeTextEnabled(val) {
    try { localStorage.setItem(LARGE_TEXT_KEY, val ? '1' : '0') } catch {}
    document.documentElement.classList.toggle('v19-large-text', !!val)
  }

  if (isLargeTextEnabled()) {
    document.documentElement.classList.add('v19-large-text')
  }

  // Timestamp-based 60-second resend cooldown (accurate across backgrounding/refresh)
  function getOtpResendRemainingSec() {
    try {
      const until = Number(localStorage.getItem(OTP_RESEND_UNTIL_KEY) || 0)
      if (!Number.isFinite(until) || until <= Date.now()) return 0
      return Math.ceil((until - Date.now()) / 1000)
    } catch {
      return 0
    }
  }

  function startOtpResendCooldown(ms = OTP_COOLDOWN_MS) {
    try {
      localStorage.setItem(OTP_RESEND_UNTIL_KEY, String(Date.now() + ms))
    } catch {}
  }

  function computeStreaks(daysMap, clockOffset = 0) {
    const active = Object.entries(daysMap || {})
      .filter(([, n]) => Number(n) > 0)
      .sort(([a], [b]) => a.localeCompare(b))
    let bestDay = { day: '', count: 0 }
    let longest = 0
    let run = 0
    let prev = null
    active.forEach(([d, raw]) => {
      const n = Number(raw || 0)
      if (n > bestDay.count) bestDay = { day: d, count: n }
      const curMs = Date.parse(d + 'T00:00:00Z')
      if (prev !== null && Math.round((curMs - prev) / 86400000) === 1) run += 1
      else run = 1
      if (run > longest) longest = run
      prev = curMs
    })
    let current = 0
    for (let i = 0; i < 365; i++) {
      const d = istDay(-i, clockOffset)
      if (Number(daysMap?.[d] || 0) > 0) current += 1
      else if (i > 0) break
    }
    return { current, longest, bestDay }
  }

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('no-idb'))
      const req = indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE, { keyPath: 'day' })
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }

  async function idbPutDay(d, count) {
    try {
      const db = await openIdb()
      const tx = db.transaction(IDB_STORE, 'readwrite')
      tx.objectStore(IDB_STORE).put({ day: d, count: Number(count || 0), updatedAt: Date.now() })
    } catch {}
  }

  function getPersonalSankalp() {
    try {
      const v = JSON.parse(localStorage.getItem('jaiPersonalSankalp') || 'null')
      return v && Number(v.targetMalas) > 0 ? v : null
    } catch {
      return null
    }
  }

  function savePersonalSankalp(targetMalas, startSum) {
    const clean = Math.max(1, Math.min(100000, Math.floor(Number(targetMalas || 11))))
    const data = { targetMalas: clean, startSum: Number(startSum || 0), createdAt: new Date().toISOString().slice(0, 10) }
    localStorage.setItem('jaiPersonalSankalp', JSON.stringify(data))
    return data
  }

  function getLeaderboardConsent() {
    return localStorage.getItem('jaiConsent:' + localStorage.getItem('jaiMemberId')) === '1'
  }

  function setLeaderboardConsent(val) {
    localStorage.setItem('jaiConsent:' + localStorage.getItem('jaiMemberId'), val ? '1' : '0')
  }

  function getShareBaseUrl() {
    if (location.protocol.startsWith('http')) return location.origin
    return 'https://amit-dube.vercel.app'
  }

  function getCertId(memberKey, milestone) {
    const seed = String(memberKey || 'GUEST').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-6) || 'BHAKT'
    const tag = `${Date.now().toString(36).toUpperCase().slice(-4)}${seed}${milestone}`
    return `RNJ-${tag}`.slice(0, 28)
  }

  async function downloadCertificatePng({ auth, person, memberId, sum, milestoneMalas, clockOffset = 0 }) {
    await document.fonts?.ready
    const completedMalas = Math.floor(sum / 108)
    const issuedDate = istDay(0, clockOffset)
    const certId = getCertId(memberId, milestoneMalas)
    const displayName = person?.guest ? trLocal('राम भक्त', 'राम भक्त', 'Ram Bhakt') : person?.name || 'राम भक्त'
    const verifyUrl = `${getShareBaseUrl()}/verify.html?id=${encodeURIComponent(certId)}`

    if (auth?.saveCertificateRecord) {
      try {
        await auth.saveCertificateRecord({
          certId,
          displayName,
          totalJap: sum,
          completedMalas,
          milestoneMalas,
          issuedDate,
          verified: !person?.guest,
        })
      } catch {}
    }

    const c = document.createElement('canvas')
    c.width = 1200
    c.height = 850
    const g = c.getContext('2d')
    const grad = g.createLinearGradient(0, 0, 1200, 850)
    grad.addColorStop(0, '#290413')
    grad.addColorStop(0.5, '#4c0d22')
    grad.addColorStop(1, '#240410')
    g.fillStyle = grad
    g.fillRect(0, 0, 1200, 850)

    g.strokeStyle = '#ffd68a'
    g.lineWidth = 10
    g.strokeRect(30, 30, 1140, 790)
    g.lineWidth = 2
    g.strokeRect(50, 50, 1100, 750)

    g.textAlign = 'center'
    g.fillStyle = '#ffd68a'
    g.font = '700 30px Jai, sans-serif'
    g.fillText('जय ॐ सेवा संस्था · नालासोपारा (पूर्व)', 600, 122)

    g.fillStyle = '#fff8eb'
    g.font = '700 58px Eczar, serif'
    g.fillText(trLocal('राम नाम जप सर्टिफिकेट', 'रामनाम जप सर्टिफिकेट', 'Ram Naam Jap Certificate'), 600, 218)

    g.fillStyle = '#f2dec0'
    g.font = '600 26px Jai, sans-serif'
    g.fillText(trLocal(`${fmt(milestoneMalas)} माला पूरी करने का सम्मान`, `${fmt(milestoneMalas)} माळा पूर्ण केल्याचा सन्मान`, `${fmt(milestoneMalas)} Mala Completion Honour`), 600, 286)

    g.fillStyle = '#ffcb6e'
    g.font = '700 56px Eczar, serif'
    g.fillText(String(displayName).slice(0, 34), 600, 386)

    g.fillStyle = '#fff8eb'
    g.font = '700 38px Jai, sans-serif'
    g.fillText(`${fmt(sum)} ${trLocal('जप', 'जप', 'Jap')}  ·  ${fmt(completedMalas)} ${trLocal('पूरी माला', 'पूर्ण माळा', 'Completed Malas')}`, 600, 480)

    g.fillStyle = '#ecd7c2'
    g.font = '500 22px Jai, sans-serif'
    g.fillText(trLocal('श्री रामकथा 2027 · पूज्य राजन जी महाराज', 'श्रीरामकथा 2027 · पूज्य राजन जी महाराज', 'Shri Ramkatha 2027 · Pujya Rajan Ji Maharaj'), 600, 560)
    g.fillStyle = '#ffd68a'
    g.font = '600 21px Jai, sans-serif'
    g.fillText(`${issuedDate} IST  ·  ID: ${certId}`, 600, 622)
    g.fillText(trLocal('आयोजक: अमित ओमप्रकाश दुबे जी', 'आयोजक: अमित ओमप्रकाश दुबे जी', 'Organiser: Amit Omprakash Dube Ji'), 600, 668)

    if (typeof qrcode === 'function') {
      try {
        const q = qrcode(0, 'M')
        q.addData(verifyUrl)
        q.make()
        const count = q.getModuleCount()
        const size = 128
        const cell = size / count
        const qx = 1004
        const qy = 656
        g.fillStyle = '#fff'
        g.fillRect(qx - 8, qy - 8, size + 16, size + 16)
        g.fillStyle = '#1f0612'
        for (let r = 0; r < count; r++) {
          for (let col = 0; col < count; col++) {
            if (q.isDark(r, col)) g.fillRect(qx + col * cell, qy + r * cell, Math.ceil(cell), Math.ceil(cell))
          }
        }
        g.fillStyle = '#ffe1a2'
        g.font = '600 13px Jai, sans-serif'
        g.fillText(trLocal('जांच QR', 'तपासणी QR', 'Verify QR'), qx + size / 2, qy + size + 24)
      } catch {}
    }

    const a = document.createElement('a')
    a.download = `ram-naam-jap-${milestoneMalas}-mala.png`
    a.href = c.toDataURL('image/png')
    a.click()
    return { certId, verifyUrl }
  }

  function printCertificateSummary({ person, sum, milestoneMalas, certId }) {
    const win = document.createElement('div')
    win.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;color:#2b1014;padding:40px;text-align:center;font-family:Jai,serif'
    const h = document.createElement('h1')
    h.textContent = trLocal('राम नाम जप सर्टिफिकेट', 'रामनाम जप सर्टिफिकेट', 'Ram Naam Jap Certificate')
    const p1 = document.createElement('p')
    p1.style.fontSize = '22px'
    p1.textContent = `${person?.name || 'राम भक्त'} — ${fmt(sum)} ${trLocal('जप', 'जप', 'Jap')} (${fmt(milestoneMalas)} ${trLocal('माला', 'माळा', 'Malas')})`
    const p2 = document.createElement('p')
    p2.textContent = `ID: ${certId || '—'} · जय ॐ सेवा संस्था, नालासोपारा (पूर्व)`
    win.append(h, p1, p2)
    document.body.append(win)
    try { window.print() } catch {}
    setTimeout(() => win.remove(), 400)
  }

  function diyaHeaderSvg() {
    return '<div class="v17-dlg-head" aria-hidden="true"><svg viewBox="0 0 220 56"><path d="M10 48Q110 6 210 48" fill="none" stroke="#cf9640" stroke-width="1" stroke-dasharray="3 4"/><path d="M84 40Q110 52 136 40Q122 33 110 35Q98 33 84 40Z" fill="#e8a43b" stroke="#ffe5a5" stroke-width="1.2"/><path d="M110 34Q102 22 110 10Q118 22 110 34Z" fill="#fff6be"/></svg></div>'
  }

  function openDashboard({ modal, $, person, memberId, auth, my, local, offset, onSignOut, onOpenOtp, onNameUpdated }) {
    const stats = my()
    const sum = Number(stats.sum || 0)
    const malas = Math.floor(sum / 108)
    const todayKey = istDay(0, offset)
    const yestKey = istDay(-1, offset)
    const todayCount = Number(stats.days?.[todayKey] || 0)
    const yestCount = Number(stats.days?.[yestKey] || 0)
    const streaks = computeStreaks(stats.days || {}, offset)
    const sankalp = getPersonalSankalp()
    const eligible = CERT_MILESTONES.filter(m => malas >= m)
    const consentOn = getLeaderboardConsent()
    const masked = !person.guest && person.phone ? maskPhone(person.phone) : ''

    const calCells = []
    for (let i = 27; i >= 0; i--) {
      const dk = istDay(-i, offset)
      const cnt = Number(stats.days?.[dk] || 0)
      calCells.push(`<i class="${cnt > 0 ? 'done' : ''}" title="${dk}: ${cnt}">${Number(dk.slice(8))}</i>`)
    }

    const sankalpHtml = sankalp
      ? `<p style="font-size:13px;margin:6px 0">${trLocal('मेरा संकल्प', 'माझा संकल्प', 'My Sankalp')}: <b>${fmt(Math.max(0, malas - Math.floor((sankalp.startSum || 0) / 108)))} / ${fmt(sankalp.targetMalas)}</b> ${trLocal('माला', 'माळा', 'Malas')}</p>`
      : ''

    const certHtml = eligible.length
      ? `<p style="font-size:12.5px;margin:10px 0 4px;color:#ffdca3">${trLocal('उपलब्ध सर्टिफिकेट:', 'उपलब्ध सर्टिफिकेट:', 'Available Certificates:')}</p><div class="pf-cert-row">${eligible.map(m => `<button type="button" data-cert-m="${m}">${fmt(m)} ${trLocal('माला', 'माळा', 'Mala')} PNG</button>`).join('')}</div>`
      : `<p style="font-size:12.5px;margin:10px 0 4px;color:#e7c9aa">${trLocal(`पहला सर्टिफिकेट ${CERT_MILESTONES[0]} माला पर मिलेगा (${fmt(Math.max(0, CERT_MILESTONES[0] - malas))} बाकी)।`, `पहिले सर्टिफिकेट ${CERT_MILESTONES[0]} माळांवर मिळेल.`, `First certificate unlocks at ${CERT_MILESTONES[0]} Malas.`)}</p>`

    const renameHtml = (!person.guest && !local && auth?.updateMemberName)
      ? `<form id="pfRenameForm" class="v19-rename-row"><input id="pfRenameInput" maxlength="70" value="${esc(person.name || '')}" aria-label="${trLocal('नाम बदलें', 'नाव बदला', 'Edit name')}"><button type="submit">${trLocal('नाम बदलें', 'नाव बदला', 'Save name')}</button></form>`
      : ''

    modal(
      diyaHeaderSvg() +
      `<h2 id="pfDashTitle"></h2>` +
      (masked ? `<p style="font-size:12.5px;color:#ffdca3;margin:0 0 6px">${esc(masked)}</p>` : '') +
      renameHtml +
      `<div class="pf-kpi-grid">` +
        `<div class="pf-kpi"><b>${fmt(sum)}</b><span>${trLocal('कुल जप', 'एकूण जप', 'Total Jap')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(malas)}</b><span>${trLocal('पूरी माला', 'पूर्ण माळा', 'Malas Done')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(todayCount)}</b><span>${trLocal('आज का जप', 'आजचा जप', 'Today')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(yestCount)}</b><span>${trLocal('कल का जप', 'कालचा जप', 'Yesterday')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(streaks.current)}</b><span>${trLocal('लगातार दिन', 'सलग दिवस', 'Current Streak')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(streaks.longest)}</b><span>${trLocal('सबसे लंबा क्रम', 'सर्वोच्च सलगता', 'Best Streak')}</span></div>` +
      `</div>` +
      sankalpHtml +
      `<p style="font-size:12px;color:#f3d8b8;margin:6px 0 2px">${trLocal('पिछले 28 दिन (IST)', 'मागील 28 दिवस (IST)', 'Last 28 days (IST)')}</p>` +
      `<div class="pf-cal">${calCells.join('')}</div>` +
      certHtml +
      `<label class="pf-consent"><input type="checkbox" id="pfLbConsent" ${consentOn ? 'checked' : ''}><span>${trLocal('टॉप राम भक्त लिस्ट में सिर्फ मेरा नाम और जप दिखाएं (नंबर कभी नहीं दिखेगा)।', 'टॉप राम भक्त यादीत फक्त माझे नाव व जप दाखवा (नंबर कधीही नाही).', 'Show only my name & count in Top Ram Bhakts (phone never shown).')}</span></label>` +
      `<div id="pfDashMsg" class="auth-err-text"></div>` +
      `<div class="btn-group">` +
        `<button type="button" id="pfOpenLbBtn" class="primary">${trLocal('टॉप राम भक्त', 'टॉप राम भक्त', 'Top Ram Bhakts')}</button>` +
        (person.guest && onOpenOtp ? `<button type="button" id="pfLinkPhone">${trLocal('मोबाइल नंबर जोड़ें', 'मोबाईल नंबर जोडा', 'Link Mobile OTP')}</button>` : '') +
        `<button type="button" id="pfShareDash">${trLocal('WhatsApp पर शेयर करें', 'WhatsApp वर शेअर करा', 'Share on WhatsApp')}</button>` +
        `<button type="button" id="pfSignOutBtn">${trLocal('लॉग आउट', 'बाहेर पडा', 'Log out')}</button>` +
      `</div>`
    )

    if ($('#pfOpenLbBtn')) {
      $('#pfOpenLbBtn').onclick = () => openLeaderboard({ modal, $, auth, memberId, person, my })
    }
    const titleEl = $('#pfDashTitle')
    if (titleEl) titleEl.textContent = person.guest ? trLocal('मेरा जप (बिना नाम)', 'माझा जप (नावाशिवाय)', 'My Jap (Guest)') : person.name

    const renameForm = $('#pfRenameForm')
    if (renameForm) {
      renameForm.onsubmit = async e => {
        e.preventDefault()
        const nextName = String($('#pfRenameInput')?.value || '').replace(/\s+/g, ' ').trim().slice(0, 70)
        if (!/\p{L}/u.test(nextName)) {
          if ($('#pfDashMsg')) $('#pfDashMsg').textContent = trLocal('सही नाम लिखें।', 'योग्य नाव लिहा.', 'Enter a valid name.')
          return
        }
        try {
          const updated = await auth.updateMemberName(memberId, nextName)
          if (updated) {
            localStorage.setItem('jaiMemberName', updated.name)
            if (titleEl) titleEl.textContent = updated.name
            onNameUpdated?.(updated)
            if ($('#pfDashMsg')) $('#pfDashMsg').textContent = trLocal('नाम सेव हो गया।', 'नाव सेव्ह झाले.', 'Name updated.')
          }
        } catch {
          if ($('#pfDashMsg')) $('#pfDashMsg').textContent = trLocal('नाम बदल नहीं पाया। फिर कोशिश करें।', 'नाव बदलता आले नाही. पुन्हा प्रयत्न करा.', 'Could not update name. Retry.')
        }
      }
    }

    document.querySelectorAll('[data-cert-m]').forEach(btn => {
      btn.onclick = async () => {
        btn.disabled = true
        const m = Number(btn.getAttribute('data-cert-m') || 11)
        try {
          const out = await downloadCertificatePng({ auth, person, memberId, sum, milestoneMalas: m, clockOffset: offset })
          if ($('#pfDashMsg')) $('#pfDashMsg').textContent = trLocal(`सर्टिफिकेट डाउनलोड हुआ · ID: ${out.certId}`, `सर्टिफिकेट डाउनलोड झाले · ID: ${out.certId}`, `Downloaded · ID: ${out.certId}`)
        } catch {
          if ($('#pfDashMsg')) $('#pfDashMsg').textContent = trLocal('डाउनलोड नहीं हो पाया। फिर कोशिश करें।', 'डाउनलोड झाले नाही. पुन्हा प्रयत्न करा.', 'Could not generate certificate.')
        } finally {
          btn.disabled = false
        }
      }
    })

    const lbChk = $('#pfLbConsent')
    if (lbChk) {
      lbChk.onchange = async () => {
        setLeaderboardConsent(lbChk.checked)
        if (auth?.upsertLeaderboardEntry && memberId && !local) {
          if (lbChk.checked) {
            await auth.upsertLeaderboardEntry(memberId, {
              displayName: person.guest ? trLocal('राम भक्त', 'राम भक्त', 'Ram Bhakt') : person.name,
              totalJap: person.totalJap,
              todayJap: todayCount,
              day: todayKey,
              verified: !person.guest,
              consent: true,
            }).catch(() => {})
          } else {
            await auth.withdrawLeaderboardConsent(memberId).catch(() => {})
          }
        }
        if ($('#pfDashMsg')) {
          $('#pfDashMsg').textContent = lbChk.checked
            ? trLocal('आपका नाम लिस्ट में दिखेगा।', 'तुमचे नाव यादीत दिसेल.', 'Shown in Top Ram Bhakts.')
            : trLocal('लिस्ट से नाम हटा दिया गया।', 'यादीतून नाव काढले.', 'Removed from Top Ram Bhakts.')
        }
      }
    }

    if ($('#pfLinkPhone')) $('#pfLinkPhone').onclick = () => onOpenOtp?.()
    if ($('#pfShareDash')) {
      $('#pfShareDash').onclick = () => {
        const msg = trLocal(
          `मैंने अब तक ${fmt(sum)} राम नाम जप (${fmt(malas)} पूरी माला) किए हैं। आप भी जुड़ें: https://amit-dube.vercel.app/jap.html`,
          `मी आतापर्यंत ${fmt(sum)} रामनाम जप (${fmt(malas)} पूर्ण माळा) केले आहेत. तुम्हीही या: https://amit-dube.vercel.app/jap.html`,
          `I have completed ${fmt(sum)} Ram Naam Jap (${fmt(malas)} Malas). Join us: https://amit-dube.vercel.app/jap.html`
        )
        const a = document.createElement('a')
        a.href = 'https://wa.me/?text=' + encodeURIComponent(msg)
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        a.click()
      }
    }
    if ($('#pfSignOutBtn')) $('#pfSignOutBtn').onclick = () => onSignOut?.(stats.pending || 0)
  }

  function openSankalp({ modal, $, sum, sankalpDetailHtml, languagesHtml, bindLang, onOpenLeaderboard }) {
    const cur = getPersonalSankalp()
    const currentMalas = Math.floor(Number(sum || 0) / 108)
    const doneInPlan = cur ? Math.max(0, currentMalas - Math.floor((cur.startSum || 0) / 108)) : 0
    const largeOn = isLargeTextEnabled()
    modal(
      diyaHeaderSvg() +
      `<h2>${trLocal('एक करोड़ जप का संकल्प', 'एक कोटी आणि माझा संकल्प', '1 Crore & My Sankalp')}</h2>` +
      `<div class="v17-sankalp-eq"><span>${trLocal('1,00,00,000 जप', '१ कोटी रामनाम =', '1 Crore Ram Naam =')}</span><strong>92,592 ${trLocal('माला', 'माळा', 'Malas')} + 64 ${trLocal('जप', 'जप', 'Jap')}</strong></div>` +
      (sankalpDetailHtml || '') +
      `<hr style="border:0;border-top:1px solid rgba(255,214,132,.25);margin:10px 0">` +
      `<p style="font-size:13.5px;color:#ffe29b;margin:0 0 6px">${trLocal('मेरा संकल्प (माला में)', 'माझा संकल्प (माळांमध्ये)', 'My Sankalp (Malas)')}</p>` +
      (cur ? `<p style="font-size:13px;margin:0 0 8px">${trLocal('आज का लक्ष्य', 'आजचे लक्ष्य', 'Current target')}: <b>${fmt(doneInPlan)} / ${fmt(cur.targetMalas)}</b> ${trLocal('माला', 'माळा', 'Malas')}</p>` : '') +
      `<div class="pf-presets">${SANKALP_PRESETS.map(v => `<button type="button" data-sk="${v}" class="${cur?.targetMalas === v ? 'is-on' : ''}">${fmt(v)}</button>`).join('')}</div>` +
      `<form id="pfSkForm" style="display:flex;gap:6px;margin-top:6px"><input id="pfSkCustom" type="number" min="1" max="100000" placeholder="${trLocal('अपना लक्ष्य लिखें', 'स्वतःचे लक्ष्य लिहा', 'Custom Malas')}"><button type="submit">${trLocal('संकल्प सेव करें', 'सेव्ह करा', 'Save')}</button></form>` +
      `<div id="pfSkMsg" class="auth-err-text"></div>` +
      `<label class="pf-consent v19-a11y-row"><input type="checkbox" id="pfLargeText" ${largeOn ? 'checked' : ''}><span><b>${trLocal('बड़े अक्षर', 'मोठे अक्षर', 'Larger text')}</b> — ${trLocal('पढ़ने में आसान बड़ा टेक्स्ट और बड़े बटन', 'वाचायला सोपे मोठे अक्षर आणि बटणे', 'Easy-to-read larger text & buttons')}</span></label>` +
      (languagesHtml || '') +
      `<div class="btn-group">` +
        (onOpenLeaderboard ? `<button type="button" id="pfSkLbBtn">${trLocal('टॉप राम भक्त', 'टॉप राम भक्त', 'Top Ram Bhakts')}</button>` : '') +
        `<a href="live.html">${trLocal('बड़ी स्क्रीन', 'मोठी स्क्रीन', 'Live LED Screen')}</a><a href="?screen">${trLocal('QR मोड', 'QR मोड', 'QR Mode')}</a></div>`
    )
    if ($('#pfLargeText')) {
      $('#pfLargeText').onchange = e => setLargeTextEnabled(e.target.checked)
    }
    if ($('#pfSkLbBtn')) $('#pfSkLbBtn').onclick = () => onOpenLeaderboard?.()
    document.querySelectorAll('[data-sk]').forEach(b => {
      b.onclick = () => {
        const val = Number(b.getAttribute('data-sk') || 11)
        $('#pfSkCustom').value = String(val)
        savePersonalSankalp(val, sum)
        document.querySelectorAll('[data-sk]').forEach(x => x.classList.toggle('is-on', x === b))
        if ($('#pfSkMsg')) $('#pfSkMsg').textContent = trLocal(`${fmt(val)} माला का संकल्प सेव हुआ।`, `${fmt(val)} माळांचा संकल्प सेव्ह झाला.`, `Saved: ${fmt(val)} Malas.`)
      }
    })
    const form = $('#pfSkForm')
    if (form) {
      form.onsubmit = e => {
        e.preventDefault()
        const v = Number($('#pfSkCustom')?.value || 0)
        if (!Number.isFinite(v) || v < 1) return
        savePersonalSankalp(v, sum)
        if ($('#pfSkMsg')) $('#pfSkMsg').textContent = trLocal(`${fmt(Math.floor(v))} माला का संकल्प सेव हुआ।`, `${fmt(Math.floor(v))} माळांचा संकल्प सेव्ह झाला.`, `Saved: ${fmt(Math.floor(v))} Malas.`)
      }
    }
    bindLang?.()
  }

  async function openLeaderboard({ modal, $, auth, memberId, person, my }) {
    let tab = 'today'
    const render = async () => {
      modal(
        diyaHeaderSvg() +
        `<h2>${trLocal('टॉप राम भक्त', 'टॉप राम भक्त', 'Top Ram Bhakts')}</h2>` +
        `<div class="pf-tabs">` +
          `<button type="button" data-lb-tab="today" class="${tab === 'today' ? 'is-on' : ''}">${trLocal('आज', 'आज', 'Today')}</button>` +
          `<button type="button" data-lb-tab="all" class="${tab === 'all' ? 'is-on' : ''}">${trLocal('कुल', 'एकूण', 'Total')}</button>` +
          `<button type="button" data-lb-tab="me" class="${tab === 'me' ? 'is-on' : ''}">${trLocal('मेरी रैंक', 'माझी रँक', 'My Rank')}</button>` +
        `</div>` +
        `<div id="pfLbList"><p style="font-size:13.5px">${trLocal('खुल रहा है…', 'उघडत आहे…', 'Loading…')}</p></div>` +
        `<div id="pfFeedBox" style="margin-top:10px"></div>` +
        `<p style="font-size:11.5px;color:#e7c9aa;margin-top:8px">${trLocal('किसी का मोबाइल नंबर कभी नहीं दिखता। सिर्फ अनुमति देने वाले भक्त दिखते हैं।', 'कोणाचाही मोबाईल नंबर कधीही दिसत नाही.', 'Phone numbers are never shown. Only devotees who opted in appear.')}</p>`
      )
      document.querySelectorAll('[data-lb-tab]').forEach(btn => {
        btn.onclick = () => {
          tab = btn.getAttribute('data-lb-tab') || 'today'
          render()
        }
      })

      const box = $('#pfLbList')
      if (!box) return
      if (!auth?.getPublicLeaderboard) {
        box.innerHTML = `<p style="font-size:13.5px;color:#f3d8b8">${trLocal('लीडरबोर्ड अभी उपलब्ध नहीं है।', 'यादी आत्ता जोडली जात आहे.', 'Leaderboard unavailable right now.')}</p><button type="button" id="pfLbRetry" class="primary">${trLocal('फिर कोशिश करें', 'पुन्हा प्रयत्न करा', 'Retry')}</button>`
        if ($('#pfLbRetry')) $('#pfLbRetry').onclick = () => render()
        return
      }
      try {
        const [rows, feed] = await Promise.all([
          auth.getPublicLeaderboard(tab === 'today' ? 'today' : 'all', 25),
          auth.getRecentActivity ? auth.getRecentActivity(5) : Promise.resolve([]),
        ])
        if (tab === 'me') {
          const stats = my()
          const rankId = memberId ? await auth.rankKey().catch(() => '') : ''
          const idx = rankId ? rows.findIndex(r => r.id === rankId) : -1
          box.innerHTML =
            `<div class="pf-kpi-grid">` +
              `<div class="pf-kpi"><b>${idx >= 0 ? '#' + (idx + 1) : '—'}</b><span>${trLocal('मेरी रैंक', 'माझी रँक', 'My Rank')}</span></div>` +
              `<div class="pf-kpi"><b>${fmt(stats.sum || 0)}</b><span>${trLocal('मेरा कुल जप', 'माझा एकूण जप', 'My Total Jap')}</span></div>` +
            `</div>` +
            `<p style="font-size:12.5px;color:#f3d8b8">${person ? (getLeaderboardConsent() ? trLocal('आपका नाम लिस्ट में चालू है।', 'तुमचे नाव यादीत सुरू आहे.', 'Visible in Top Ram Bhakts.') : trLocal('मेरा जप से जाकर नाम दिखाना चालू करें।', 'माझा जप मधून नाव दाखवणे सुरू करा.', 'Enable visibility in My Jap.')) : trLocal('रैंक देखने के लिए पहले जुड़ें।', 'रँक पाहण्यासाठी आधी जोडा.', 'Join first to see your rank.')}</p>`
        } else if (!rows.length) {
          box.innerHTML =
            `<div class="v17-lb-empty">` +
            `<svg viewBox="0 0 120 96" aria-hidden="true"><path d="M18 76h84M26 76V52l12-12V28l6-12 6 12v12l10-10L70 40V28l6-12 6 12v12l12 12v24" fill="none" stroke="#ffe5a5" stroke-width="2" stroke-linejoin="round"/><path d="M60 44c5 6 6 14 0 21-6-7-5-15 0-21zm0 21c-8-2-12-8-12-14 5 1 10 6 12 14zm0 0c8-2 12-8 12-14-5 1-10 6-12 14z" fill="#f3a52c" stroke="#ffe5a5" stroke-width="1"/></svg>` +
            `<p>${trLocal('अभी कोई नाम नहीं जुड़ा है। पहले भक्त बनें!', 'अजून कोणी जोडलेले नाही.', 'No entries yet. Be the first!')}</p>` +
            `</div>`
        } else {
          box.innerHTML = rows.slice(0, 10).map((r, i) => {
            const val = tab === 'today' ? r.todayJap : r.totalJap
            const rankClass = i < 3 ? ` rank-${i + 1}` : ''
            return `<div class="pf-lb-row${rankClass}"><span class="pf-lb-rank">${i + 1}</span><span class="pf-lb-name">${esc(r.displayName)}</span><span class="pf-lb-val">${fmt(val)}</span></div>`
          }).join('')
        }

        const feedBox = $('#pfFeedBox')
        if (feedBox && feed.length) {
          feedBox.innerHTML = `<p style="font-size:12px;color:#ffdca3;margin:4px 0">${trLocal('ताज़ा पूरी माला', 'ताज्या पूर्ण माळा', 'Recent Milestones')}</p>` +
            feed.map(f => `<div style="font-size:12.5px;color:#f5dfc5;padding:3px 0">${esc(f.displayName)} · ${fmt(f.milestoneMalas)} ${trLocal('पूरी माला', 'पूर्ण माळा', 'Malas done')}</div>`).join('')
        }
      } catch {
        box.innerHTML = `<p style="font-size:13.5px;color:#f3d8b8">${trLocal('लिस्ट खुल नहीं पाई।', 'यादी उघडली नाही.', 'Could not load leaderboard.')}</p><button type="button" id="pfLbRetry" class="primary">${trLocal('फिर कोशिश करें', 'पुन्हा प्रयत्न करा', 'Retry')}</button>`
        if ($('#pfLbRetry')) $('#pfLbRetry').onclick = () => render()
      }
    }
    await render()
  }

  // Personalised Animated Welcome Screen (shown once per explicit OTP login, never on refresh/restore)
  function showWelcomeScreen({ modal, $, member, clockOffset = 0, soundEnabled = false, onContinue }) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rawName = String(member?.name || '').replace(/\s+(?:जी|ji)\s*$/iu, '').trim()
    const name = esc((rawName || trLocal('राम भक्त', 'राम भक्त', 'Ram Bhakt')).slice(0, 48))
    const totalJap = Number(member?.totalJap || 0)
    const malas = Math.floor(totalJap / 108)
    const isReturning = !member?.isNewMember && totalJap > 0

    const greeting = trLocal(`राम भक्त ${name} जी, जय श्री राम!`, `राम भक्त ${name} जी, जय श्री राम!`, `Ram Bhakt ${name} Ji, Jai Shri Ram!`)
    const subline = isReturning
      ? trLocal('आपका फिर से स्वागत है। चलिए वहीं से जप आगे बढ़ाएं।', 'तुमचे पुन्हा स्वागत आहे. चला तिथूनच जप पुढे नेऊया.', 'Welcome back. Let us continue your Jap.')
      : trLocal('आपकी साधना में आपका हार्दिक स्वागत है।', 'तुमच्या साधनेत तुमचे हार्दिक स्वागत आहे.', 'Warm welcome to your Sadhana.')

    const progressHtml = isReturning
      ? `<div class="v19-wel-stats"><div><b>${fmt(totalJap)}</b><span>${trLocal('आपके अब तक के जप', 'तुमचे आतापर्यंतचे जप', 'Your Jap so far')}</span></div><div><b>${fmt(malas)}</b><span>${trLocal('पूरी माला', 'पूर्ण माळा', 'Malas done')}</span></div></div>`
      : `<div class="v19-wel-pill">${trLocal('108 जप = 1 पूरी माला', '108 जप = 1 पूर्ण माळ', '108 Jap = 1 Mala')}</div>`

    const petalsHtml = reduced ? '' : Array.from({ length: 14 }, (_, i) =>
      `<i class="v19-wel-petal" style="left:${(i * 29 + 6) % 94}%;animation-delay:${(i * 0.14).toFixed(2)}s" aria-hidden="true"></i>`
    ).join('')

    if (soundEnabled) {
      try {
        const ac = new (window.AudioContext || window.webkitAudioContext)()
        const o = ac.createOscillator()
        const g = ac.createGain()
        o.type = 'sine'
        o.frequency.value = 528
        g.gain.value = 0.04
        g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.1)
        o.connect(g).connect(ac.destination)
        o.start()
        o.stop(ac.currentTime + 1.15)
      } catch {}
    }

    ensureAuthAnimStyles()
    modal(
      `<div class="v19-welcome${reduced ? ' is-still' : ''}" role="region" aria-label="${greeting}">` +
        `<div class="v19-wel-glow" aria-hidden="true"></div>` +
        `<div class="v19-wel-mandala" aria-hidden="true"></div>` +
        petalsHtml +
        `<div class="v30-wel-check" aria-hidden="true">` +
          `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#3a071d" stroke="#ffd87d" stroke-width="2.2"/><path class="v30-wel-check-path" d="M14 24.5l7 7L34.5 18" fill="none" stroke="#fff3c4" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
        `</div>` +
        `<h2 class="v19-wel-title">${greeting}</h2>` +
        `<p class="v19-wel-sub">${subline}</p>` +
        progressHtml +
        `<div class="v19-wel-host" aria-hidden="true"><img src="portrait.webp" alt=""><span>${trLocal('आयोजक: अमित ओमप्रकाश दुबे जी', 'आयोजक: अमित ओमप्रकाश दुबे जी', 'Organiser: Amit Omprakash Dube Ji')}</span></div>` +
        `<div class="v19-wel-actions">` +
          `<button type="button" id="v19WelGo" class="v19-wel-cta primary">${isReturning ? trLocal('जप जारी रखें', 'जप सुरू ठेवा', 'Continue Jap') : trLocal('जप शुरू करें', 'जप सुरू करा', 'Start Jap')}</button>` +
          `<button type="button" id="v19WelSkip" class="v19-wel-skip">${trLocal('आगे बढ़ें', 'पुढे जा', 'Skip')}</button>` +
        `</div>` +
      `</div>`
    )

    const done = () => onContinue?.()
    if ($('#v19WelGo')) $('#v19WelGo').onclick = done
    if ($('#v19WelSkip')) $('#v19WelSkip').onclick = done
  }

  function ensureAuthAnimStyles() {
    if (document.getElementById('v30-otp-anim-style')) return
    const st = document.createElement('style')
    st.id = 'v30-otp-anim-style'
    st.textContent = `
      .v30-auth-anim{
        display:flex;flex-direction:column;align-items:center;gap:6px;
        margin:12px 0;padding:15px 14px 13px;border-radius:16px;
        border:1px solid rgba(217,164,65,.48);
        background:radial-gradient(ellipse at 50% 0%,rgba(83,9,34,.92),rgba(43,4,27,.97) 78%);
        box-shadow:inset 0 1px 0 rgba(255,227,154,.18),0 8px 22px rgba(20,0,9,.52);
        text-align:center;
      }
      .v30-anim-svg{width:118px;height:68px;overflow:visible;flex:none}
      .v30-anim-svg.is-verifying,.v30-anim-svg.is-profile,.v30-anim-svg.is-verified{width:64px;height:64px}
      .v30-pulse-ring{fill:none;stroke:#ffd473;stroke-width:1.4;opacity:0;transform-origin:88px 36px}
      .v30-phone{fill:#380b23;stroke:#f5d58a;stroke-width:1.9}
      .v30-phone-screen{fill:#240316;stroke:rgba(245,213,138,.28);stroke-width:.8}
      .v30-phone-bar{fill:rgba(255,212,115,.55)}
      .v30-phone-dot{fill:#f5d58a}
      .v30-notif-dot{fill:#ffd87d;stroke:#fff6d0;stroke-width:1;transform-origin:101px 17px}
      .v30-envelope rect{fill:#ffd473;stroke:#fff3c4;stroke-width:1.2}
      .v30-envelope path{fill:none;stroke:#3d0902;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      .v30-ring-track{fill:rgba(38,0,21,.72);stroke:rgba(217,164,65,.24);stroke-width:3.5}
      .v30-ring-spin{fill:none;stroke:#ffd473;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:62 110;transform-origin:36px 36px}
      .v30-shield{fill:#4b0c22;stroke:#f5d58a;stroke-width:1.6}
      .v30-shield-chk{fill:none;stroke:#fff3c4;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
      .v30-ver-halo{fill:none;stroke:rgba(255,212,115,.45);stroke-width:1.8;transform-origin:36px 36px}
      .v30-ver-base{fill:#3d0a20;stroke:#ffd87d;stroke-width:2.4}
      .v30-ver-check{fill:none;stroke:#fff5c8;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:48;stroke-dashoffset:0}
      .v30-anim-title{color:#fff0c2;font:600 13.5px/1.38 Jai,system-ui,sans-serif;letter-spacing:.01em}
      .v30-anim-sub{color:#f0d098;font:400 12px/1.35 Jai,system-ui,sans-serif}
      .v30-shimmer{position:relative;width:82%;height:4px;margin-top:4px;border-radius:99px;overflow:hidden;background:#230112;border:1px solid rgba(217,164,65,.3)}
      .v30-shimmer i{display:block;width:44%;height:100%;border-radius:99px;background:linear-gradient(90deg,transparent,#ffd87d,#fff5c8,transparent)}
      .v30-wel-check{width:62px;height:62px;margin:0 auto 10px}
      .v30-wel-check svg{width:100%;height:100%;filter:drop-shadow(0 0 14px rgba(255,191,71,.62))}
      .v30-wel-check-path{stroke-dasharray:42;stroke-dashoffset:0}
      @media (prefers-reduced-motion: no-preference){
        .v30-auth-anim{animation:v30FadeUp .26s cubic-bezier(.22,.9,.3,1) both}
        .v30-envelope{animation:v30EnvGlide 1.65s cubic-bezier(.4,0,.2,1) infinite}
        .v30-pulse-ring{animation:v30NotifPulse 1.85s ease-out infinite}
        .v30-pulse-ring.r2{animation-delay:.92s}
        .v30-notif-dot{animation:v30DotBlink 1.85s ease-in-out infinite}
        .v30-ring-spin{animation:v30Spin 1s linear infinite}
        .v30-ver-halo{animation:v30Halo 1.7s ease-out infinite}
        .v30-shimmer i{animation:v30Shimmer 1.3s ease-in-out infinite}
        .v30-ver-check{animation:v30DrawChk .5s ease-out both}
        .v30-wel-check{animation:v30PopIn .45s cubic-bezier(.2,1.2,.3,1) both}
        .v30-wel-check-path{animation:v30DrawChk .55s .15s ease-out both}
        @keyframes v30FadeUp{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes v30EnvGlide{0%{transform:translate(-8px,2px) scale(.92);opacity:.2}28%{opacity:1}72%{transform:translate(38px,-1px) scale(.86);opacity:1}100%{transform:translate(50px,-2px) scale(.76);opacity:0}}
        @keyframes v30NotifPulse{0%{transform:scale(.62);opacity:.78}100%{transform:scale(1.68);opacity:0}}
        @keyframes v30DotBlink{0%,100%{transform:scale(.85);opacity:.65}50%{transform:scale(1.22);opacity:1}}
        @keyframes v30Spin{to{transform:rotate(360deg)}}
        @keyframes v30Halo{0%{transform:scale(.85);opacity:.75}100%{transform:scale(1.3);opacity:0}}
        @keyframes v30Shimmer{0%{transform:translateX(-110%)}100%{transform:translateX(240%)}}
        @keyframes v30DrawChk{from{stroke-dashoffset:48}to{stroke-dashoffset:0}}
        @keyframes v30PopIn{from{opacity:0;transform:scale(.72)}to{opacity:1;transform:scale(1)}}
      }
      @media (prefers-reduced-motion: reduce){
        .v30-auth-anim,.v30-auth-anim *,.v30-wel-check,.v30-wel-check *{animation:none!important}
      }
    `
    document.head.appendChild(st)
  }

  function renderAuthAnim(mode, titleTxt, subTxt) {
    ensureAuthAnimStyles()
    const icon = mode === 'sending'
      ? `<svg class="v30-anim-svg is-sending" viewBox="0 0 124 72" aria-hidden="true">` +
          `<circle class="v30-pulse-ring" cx="88" cy="36" r="21"/>` +
          `<circle class="v30-pulse-ring r2" cx="88" cy="36" r="21"/>` +
          `<rect class="v30-phone" x="74" y="13" width="28" height="46" rx="6"/>` +
          `<rect class="v30-phone-screen" x="78" y="19" width="20" height="30" rx="2"/>` +
          `<rect class="v30-phone-bar" x="82" y="25" width="12" height="2.4" rx="1.2"/>` +
          `<rect class="v30-phone-bar" x="82" y="30" width="9" height="2.2" rx="1.1"/>` +
          `<circle class="v30-phone-dot" cx="88" cy="53.5" r="1.9"/>` +
          `<circle class="v30-notif-dot" cx="101" cy="17" r="4"/>` +
          `<g class="v30-envelope">` +
            `<rect x="14" y="24" width="34" height="24" rx="4"/>` +
            `<path d="M16 27l15 11 15-11"/>` +
          `</g>` +
        `</svg>`
      : mode === 'profile'
        ? `<svg class="v30-anim-svg is-profile" viewBox="0 0 72 72" aria-hidden="true">` +
            `<circle class="v30-ver-halo" cx="36" cy="36" r="26"/>` +
            `<circle class="v30-ring-track" cx="36" cy="36" r="26"/>` +
            `<circle class="v30-ring-spin" cx="36" cy="36" r="26"/>` +
            `<path class="v30-ver-check" d="M25 36.5l7.5 7.5L47 28"/>` +
          `</svg>`
        : mode === 'verified'
          ? `<svg class="v30-anim-svg is-verified" viewBox="0 0 72 72" aria-hidden="true">` +
              `<circle class="v30-ver-base" cx="36" cy="36" r="26"/>` +
              `<path class="v30-ver-check" d="M23 36.5l8.5 8.5L49 27"/>` +
            `</svg>`
          : `<svg class="v30-anim-svg is-verifying" viewBox="0 0 72 72" aria-hidden="true">` +
              `<circle class="v30-ring-track" cx="36" cy="36" r="26"/>` +
              `<circle class="v30-ring-spin" cx="36" cy="36" r="26"/>` +
              `<path class="v30-shield" d="M36 21l11 4.5v9c0 7.4-4.8 12.6-11 15-6.2-2.4-11-7.6-11-15v-9L36 21z"/>` +
              `<path class="v30-shield-chk" d="M31.5 35.5l3 3 6-6"/>` +
            `</svg>`
    const showBar = mode !== 'verified'
    return (
      `<div class="v30-auth-anim is-${mode}" role="status" aria-live="polite">` +
        icon +
        `<strong class="v30-anim-title">${esc(titleTxt)}</strong>` +
        `<span class="v30-anim-sub">${esc(subTxt)}</span>` +
        (showBar ? `<div class="v30-shimmer" aria-hidden="true"><i></i></div>` : '') +
      `</div>`
    )
  }

  function openOtpModal({ modal, $, auth, reconnect, local, onJoined, onAnon, clockOffset = 0, soundEnabled = false }) {
    ensureAuthAnimStyles()
    const savedName = localStorage.getItem('jaiMemberName') || ''
    const savedPhone = localStorage.getItem('jaiMemberPhone') || ''
    let confirmation = null
    let pendingName = savedName
    let pendingPhone10 = normalizePhone10Local(savedPhone)
    let pendingConsent = false
    let cooldownTimer = null
    let verifyBusy = false
    let resendBusy = false
    let authState = 'IDLE'

    const setAuthState = next => {
      authState = next
      const dlg = $('dialog')
      if (dlg) dlg.dataset.authState = next
    }

    const stopTimer = () => {
      if (cooldownTimer) {
        clearInterval(cooldownTimer)
        cooldownTimer = null
      }
    }

    const showStep1 = (prefillErr = '') => {
      stopTimer()
      setAuthState('IDLE')
      modal(
        diyaHeaderSvg() +
        `<h2>${trLocal('श्री राम नाम जप से जुड़ें', 'मोबाईल नंबरने जोडा', 'Join with Mobile Number')}</h2>` +
        `<p class="v17-dlg-sub">${trLocal('अपना नाम और मोबाइल नंबर डालें। SMS पर 6 अंकों का OTP आएगा।', 'तुमचे नाव आणि मोबाईल नंबर टाका. SMS वर 6 अंकी OTP येईल.', 'Enter your name and mobile number. We will send a 6-digit SMS OTP.')}</p>` +
        `<form id="pfOtpForm" novalidate>` +
          `<label>${trLocal('आपका नाम', 'तुमचे नाव', 'Your name')}<input id="pfName" required maxlength="70" autocomplete="name" value="${esc(pendingName)}" placeholder="${trLocal('अपना पूरा नाम लिखें', 'तुमचे पूर्ण नाव लिहा', 'Enter your full name')}"></label>` +
          `<label>${trLocal('मोबाइल नंबर', 'मोबाईल नंबर', 'Mobile number')}` +
            `<div class="v19-phone-wrap"><span class="v19-cc" aria-hidden="true">+91</span><input id="pfPhone" type="tel" autocomplete="tel-national" inputmode="numeric" maxlength="10" value="${esc(pendingPhone10)}" placeholder="${trLocal('10 अंकों का नंबर', '10 अंकी नंबर', '10-digit number')}"></div>` +
          `</label>` +
          `<label class="pf-consent"><input type="checkbox" id="pfConsent" ${pendingConsent ? 'checked' : ''}><span>${trLocal('मैं प्राइवेसी नियमों से सहमत हूँ। मेरा नंबर पब्लिक नहीं दिखेगा।', 'मी गोपनीयता नियमांशी सहमत आहे. माझा नंबर कोणालाही दिसणार नाही.', 'I agree to the privacy terms. My mobile number will never be shown publicly.')} <button type="button" id="pfPrivacyBtn" class="v19-inline-link">${trLocal('पढ़ें', 'वाचा', 'Read')}</button></span></label>` +
          `<div id="pfPrivacyBox" class="v19-privacy-box" hidden>${trLocal('आपका मोबाइल नंबर सिर्फ आपके जप को सुरक्षित रखने और दूसरे फोन पर वापस पाने के लिए उपयोग होता है। यह किसी विज्ञापन या पब्लिक लिस्ट में कभी नहीं दिखाया जाता।', 'तुमचा नंबर फक्त तुमचा जप जतन करण्यासाठी वापरला जातो. तो सार्वजनिक यादीत कधीही दिसत नाही.', 'Your mobile number is only used to verify and restore your Jap across devices. It is never displayed publicly or sold.')}</div>` +
          `<p class="v19-fb-note">${trLocal('OTP किसी के साथ शेयर न करें।', 'OTP पाठवण्यासाठी सुरक्षित मोबाईल वेरिफिकेशन वापरले जाईल.', 'Secure phone verification is used to send your OTP.')}</p>` +
          `<div id="pfAnimSlot"></div>` +
          `<div id="pfOtpErr" class="auth-err-text" role="alert">${esc(prefillErr)}</div>` +
          `<button type="submit" id="pfSendOtp" class="primary v19-btn-full">${trLocal('OTP भेजें', 'OTP पाठवा', 'Send OTP')}</button>` +
          `<button type="button" id="pfAnonJoin" class="v19-link-btn">${trLocal('बिना नंबर के जप करें', 'नंबरशिवाय जप करा', 'Chant without number')}</button>` +
        `</form>`
      )

      const errEl = $('#pfOtpErr')
      const animSlot = $('#pfAnimSlot')
      const privBtn = $('#pfPrivacyBtn')
      const privBox = $('#pfPrivacyBox')
      if (privBtn && privBox) {
        privBtn.onclick = e => {
          e.preventDefault()
          e.stopPropagation()
          privBox.hidden = !privBox.hidden
        }
      }

      const phoneEl = $('#pfPhone')
      if (phoneEl) {
        phoneEl.addEventListener('input', () => {
          const digits = phoneEl.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').slice(0, 10)
          if (phoneEl.value !== digits) phoneEl.value = digits
        })
      }

      if ($('#pfAnonJoin')) {
        $('#pfAnonJoin').onclick = async () => {
          if (typeof onAnon === 'function') return onAnon()
          try {
            if (!auth) auth = await reconnect()
            if (!local && !auth) throw Error('offline')
            const gid = 'guest_' + (crypto?.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Date.now().toString(36) + Math.random().toString(36).slice(2, 10))
            if (local || !auth?.upsertMember) {
              onJoined({ memberId: gid, name: trLocal('बिना नाम के जप', 'नावाशिवाय जप', 'Anonymous Jap'), phone: '', guest: true, acks: {}, days: {} })
              return
            }
            const mem = await auth.upsertMember({ name: trLocal('राम भक्त', 'राम भक्त', 'Ram Bhakt'), phone: '', guestId: gid })
            onJoined(mem)
          } catch {
            if (errEl) errEl.textContent = trLocal('अभी शुरू नहीं हो पाया। फिर कोशिश करें।', 'आत्ता सुरू झाले नाही. पुन्हा प्रयत्न करा.', 'Could not start right now. Please retry.')
          }
        }
      }

      const form = $('#pfOtpForm')
      if (form) {
        form.onsubmit = async e => {
          e.preventDefault()
          pendingName = String($('#pfName')?.value || '').replace(/\s+/g, ' ').trim().slice(0, 70)
          pendingPhone10 = normalizePhone10Local($('#pfPhone')?.value || '')
          pendingConsent = !!$('#pfConsent')?.checked

          if (!/\p{L}/u.test(pendingName)) {
            if (errEl) errEl.textContent = trLocal('अपना सही नाम लिखें।', 'कृपया तुमचे योग्य नाव लिहा.', 'Please enter your name.')
            $('#pfName')?.focus()
            return
          }
          if (!pendingPhone10) {
            if (errEl) errEl.textContent = trLocal('सही 10 अंकों का मोबाइल नंबर डालें।', 'योग्य 10 अंकी मोबाईल नंबर टाका.', 'Please enter a valid 10-digit mobile number.')
            $('#pfPhone')?.focus()
            return
          }
          if (!pendingConsent) {
            if (errEl) errEl.textContent = trLocal('अगर आप सहमत हैं तो बॉक्स पर टिक करें।', 'पुढे जाण्यासाठी संमती बॉक्सवर टिक करा.', 'Please tick the privacy agreement box.')
            return
          }

          const rem = getOtpResendRemainingSec()
          if (rem > 0) {
            if (errEl) errEl.textContent = trLocal(`${rem} सेकंड बाद फिर OTP ले सकते हैं।`, `${rem} सेकंदांनंतर नवीन OTP मागवता येईल.`, `Please wait ${rem}s before requesting another OTP.`)
            return
          }

          if (form.dataset.busy) return
          form.dataset.busy = '1'
          setAuthState('SENDING_OTP')
          const sendBtn = $('#pfSendOtp')
          if (sendBtn) {
            sendBtn.disabled = true
            sendBtn.textContent = trLocal('OTP भेज रहे हैं…', 'OTP पाठवत आहोत…', 'Sending OTP…')
          }
          if (errEl) errEl.textContent = ''
          if (animSlot) {
            animSlot.innerHTML = renderAuthAnim(
              'sending',
              trLocal('आपके मोबाइल नंबर पर OTP भेजा जा रहा है...', 'तुमच्या मोबाईल नंबरवर OTP पाठवला जात आहे...', 'Sending OTP to your mobile number...'),
              trLocal('कृपया कुछ क्षण प्रतीक्षा करें।', 'कृपया काही क्षण प्रतीक्षा करा.', 'Please wait a moment.')
            )
            try { animSlot.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) } catch {}
          }
          try {
            if (!auth) auth = await reconnect()
            const container = document.getElementById('recaptcha-container')
            if (!auth?.sendPhoneOtp || !container) throw Object.assign(new Error('no-otp'), { code: 'auth/operation-not-allowed' })
            confirmation = await auth.sendPhoneOtp(pendingPhone10, container)
            startOtpResendCooldown()
            showStep2()
          } catch (err) {
            setAuthState('IDLE')
            if (animSlot) animSlot.innerHTML = ''
            if (sendBtn) {
              sendBtn.disabled = false
              sendBtn.textContent = trLocal('OTP भेजें', 'OTP पाठवा', 'Send OTP')
            }
            const l = typeof lang !== 'undefined' ? lang : 'hi'
            const msg = auth?.mapAuthError ? auth.mapAuthError(err, l) : trLocal('OTP नहीं जा पाया। फिर कोशिश करें।', 'OTP गेला नाही. पुन्हा प्रयत्न करा.', 'Could not send OTP. Please retry.')
            if (errEl) errEl.textContent = msg
          } finally {
            delete form.dataset.busy
          }
        }
      }
    }

    const showStep2 = () => {
      stopTimer()
      verifyBusy = false
      setAuthState('WAITING_FOR_OTP')
      const remNow = getOtpResendRemainingSec()
      const initSecs = remNow > 0 ? remNow : 60

      modal(
        diyaHeaderSvg() +
        `<h2>${trLocal('OTP डालें', 'OTP टाका', 'Enter OTP')}</h2>` +
        `<p class="v17-dlg-sub">${trLocal('इस नंबर पर 6 अंकों का OTP भेजा है', '6 अंकी कोड या नंबरवर पाठवला:', 'We sent a 6-digit code to:')}<br><strong class="v19-otp-phone">+91 ${esc(pendingPhone10.slice(0, 5))} ${esc(pendingPhone10.slice(5))}</strong></p>` +
        `<form id="pfVerifyForm" novalidate>` +
          `<div class="v19-otp-boxes" id="pfOtpBoxes">` +
            `<input id="pfCode" class="v19-otp-real" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" maxlength="6" aria-label="${trLocal('6 अंकों का OTP', '6 अंकी OTP', '6-digit OTP')}">` +
            `<div class="v19-otp-visual" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>` +
          `</div>` +
          `<div id="pfVerAnimSlot"></div>` +
          `<div id="pfVerErr" class="auth-err-text" role="alert"></div>` +
          `<button type="submit" id="pfVerBtn" class="primary v19-btn-full">${trLocal('OTP चेक करें', 'वेरिफाय करा', 'Verify OTP')}</button>` +
          `<div class="v19-otp-links">` +
            `<button type="button" id="pfResend" ${initSecs > 0 ? 'disabled' : ''}>${initSecs > 0 ? trLocal(`फिर भेजें (${initSecs} सेकंड)`, `पुन्हा पाठवा (${initSecs}s)`, `Resend (${initSecs}s)`) : trLocal('नया OTP भेजें', 'नवीन OTP पाठवा', 'Resend OTP')}</button>` +
            `<span aria-hidden="true">·</span>` +
            `<button type="button" id="pfBack">${trLocal('नंबर बदलें', 'नंबर बदला', 'Change number')}</button>` +
          `</div>` +
        `</form>`
      )

      const codeInput = $('#pfCode')
      const boxesWrap = $('#pfOtpBoxes')
      const slots = Array.from(document.querySelectorAll('.v19-otp-visual span'))
      const verAnimSlot = $('#pfVerAnimSlot')
      const verErr = $('#pfVerErr')
      const verBtn = $('#pfVerBtn')
      const resendBtn = $('#pfResend')

      const paintBoxes = () => {
        const val = String(codeInput?.value || '').replace(/\D/g, '').slice(0, 6)
        if (codeInput && codeInput.value !== val) codeInput.value = val
        slots.forEach((slot, i) => {
          slot.textContent = val[i] || ''
          slot.classList.toggle('is-filled', !!val[i])
          slot.classList.toggle('is-active', document.activeElement === codeInput && i === Math.min(val.length, 5))
        })
      }

      const startTimer = () => {
        stopTimer()
        const tick = () => {
          const left = getOtpResendRemainingSec()
          const r = $('#pfResend')
          if (!r) return stopTimer()
          if (left <= 0) {
            stopTimer()
            r.disabled = false
            r.textContent = trLocal('नया OTP भेजें', 'नवीन OTP पाठवा', 'Resend OTP')
          } else {
            r.disabled = true
            r.textContent = trLocal(`फिर भेजें (${left} सेकंड)`, `पुन्हा पाठवा (${left}s)`, `Resend (${left}s)`)
          }
        }
        tick()
        cooldownTimer = setInterval(tick, 1000)
      }
      startTimer()

      const submitCode = async () => {
        if (verifyBusy) return
        const code = String(codeInput?.value || '').replace(/\D/g, '').slice(0, 6)
        if (!confirmation?.verified && code.length !== 6) {
          if (verErr) verErr.textContent = trLocal('6 अंकों का पूरा OTP डालें।', 'पूर्ण 6 अंकी OTP टाका.', 'Please enter all 6 digits.')
          return
        }
        verifyBusy = true
        if (verBtn) {
          verBtn.disabled = true
          verBtn.textContent = confirmation?.verified
            ? trLocal('साधना सहेज रहे हैं…', 'साधना जतन होत आहे…', 'Saving profile…')
            : trLocal('जांच रहे हैं…', 'तपासत आहोत…', 'Verifying…')
        }
        if (verErr) verErr.textContent = ''
        try {
          if (!confirmation.verified) {
            setAuthState('VERIFYING_OTP')
            if (verAnimSlot) {
              verAnimSlot.innerHTML = renderAuthAnim(
                'verifying',
                trLocal('आपके OTP की पुष्टि की जा रही है...', 'तुमच्या OTP ची पडताळणी सुरू आहे...', 'Verifying your OTP...'),
                trLocal('कृपया कुछ क्षण प्रतीक्षा करें।', 'कृपया काही क्षण प्रतीक्षा करा.', 'Please wait a moment.')
              )
            }
            await auth.confirmPhoneOtp(confirmation, code)
            confirmation.verified = true
            setAuthState('AUTHENTICATED')
          }
          setAuthState('PROFILE_SYNC')
          if (verAnimSlot) {
            verAnimSlot.innerHTML = renderAuthAnim(
              'profile',
              trLocal('आपकी साधना तैयार की जा रही है...', 'तुमची साधना तयार केली जात आहे...', 'Preparing your Sadhana profile...'),
              trLocal('आपका मोबाइल नंबर सत्यापित हो गया है।', 'तुमचा मोबाईल नंबर सत्यापित झाला आहे.', 'Your mobile number is verified.')
            )
          }
          const mem = await auth.upsertMember({ name: pendingName, phone: pendingPhone10 })
          if (!mem) throw new Error('profile-missing')
          setAuthState('PROFILE_READY')
          localStorage.setItem('jaiMemberName', mem.name || pendingName)
          localStorage.setItem('jaiMemberPhone', pendingPhone10)
          stopTimer()
          showWelcomeScreen({
            modal,
            $,
            member: mem,
            clockOffset,
            soundEnabled,
            onContinue: () => onJoined(mem),
          })
        } catch (err) {
          verifyBusy = false
          setAuthState(confirmation?.verified ? 'AUTHENTICATED' : 'WAITING_FOR_OTP')
          if (verAnimSlot) verAnimSlot.innerHTML = confirmation?.verified
            ? renderAuthAnim(
                'verified',
                trLocal('आपका मोबाइल नंबर सत्यापित हो गया है।', 'तुमचा मोबाईल नंबर सत्यापित झाला आहे.', 'Your mobile number is verified.'),
                trLocal('खाता सहेजने के लिए नीचे दबाएं।', 'खाते जतन करण्यासाठी खाली दाबा.', 'Tap below to retry saving your profile.')
              )
            : ''
          if (verBtn) {
            verBtn.disabled = false
            verBtn.textContent = confirmation?.verified
              ? trLocal('फिर से सेव करें', 'पुन्हा सेव्ह करा', 'Retry save')
              : trLocal('OTP चेक करें', 'वेरिफाय करा', 'Verify OTP')
          }
          if (boxesWrap && !confirmation?.verified) {
            boxesWrap.classList.remove('is-shake')
            void boxesWrap.offsetWidth
            boxesWrap.classList.add('is-shake')
          }
          const l = typeof lang !== 'undefined' ? lang : 'hi'
          if (confirmation?.verified) {
            if (verErr) verErr.textContent = trLocal('आपका मोबाइल नंबर सत्यापित है, पर साधना अभी सेव नहीं हुई। फिर से सेव करें दबाएं।', 'तुमचा नंबर सत्यापित आहे, पण साधना सेव्ह झाली नाही. पुन्हा प्रयत्न करा.', 'Your mobile number is verified, but profile save failed. Tap Retry save.')
          } else {
            if (verErr) verErr.textContent = auth?.mapAuthError ? auth.mapAuthError(err, l) : trLocal('गलत OTP है। फिर कोशिश करें।', 'चुकीचा OTP आहे. पुन्हा प्रयत्न करा.', 'Wrong OTP. Please try again.')
          }
        }
      }

      if (codeInput) {
        codeInput.addEventListener('input', () => {
          paintBoxes()
          if (codeInput.value.length === 6 && !confirmation?.verified) submitCode()
        })
        codeInput.addEventListener('focus', paintBoxes)
        codeInput.addEventListener('blur', paintBoxes)
        codeInput.addEventListener('paste', () => setTimeout(() => {
          paintBoxes()
          if (codeInput.value.length === 6 && !confirmation?.verified) submitCode()
        }, 0))
        setTimeout(() => { codeInput.focus(); paintBoxes() }, 80)
      }

      if ($('#pfBack')) {
        $('#pfBack').onclick = () => {
          stopTimer()
          showStep1()
        }
      }

      if (resendBtn) {
        resendBtn.onclick = async () => {
          if (resendBusy || getOtpResendRemainingSec() > 0) return
          resendBusy = true
          setAuthState('SENDING_OTP')
          resendBtn.disabled = true
          resendBtn.textContent = trLocal('भेज रहे हैं…', 'पाठवत आहोत…', 'Sending…')
          if (verErr) verErr.textContent = ''
          if (verAnimSlot) {
            verAnimSlot.innerHTML = renderAuthAnim(
              'sending',
              trLocal('आपके मोबाइल नंबर पर OTP भेजा जा रहा है...', 'तुमच्या मोबाईल नंबरवर OTP पाठवला जात आहे...', 'Sending OTP to your mobile number...'),
              trLocal('कृपया कुछ क्षण प्रतीक्षा करें।', 'कृपया काही क्षण प्रतीक्षा करा.', 'Please wait a moment.')
            )
            try { verAnimSlot.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) } catch {}
          }
          try {
            if (!auth) auth = await reconnect()
            const container = document.getElementById('recaptcha-container')
            if (!auth?.sendPhoneOtp || !container) throw Object.assign(new Error('no-otp'), { code: 'auth/operation-not-allowed' })
            confirmation = await auth.sendPhoneOtp(pendingPhone10, container)
            setAuthState('WAITING_FOR_OTP')
            if (verAnimSlot) verAnimSlot.innerHTML = ''
            startOtpResendCooldown()
            if (codeInput) { codeInput.value = ''; paintBoxes(); codeInput.focus() }
            if (verErr) verErr.textContent = trLocal('नया OTP भेज दिया गया है।', 'नवीन OTP पाठवला आहे.', 'New OTP sent.')
            startTimer()
          } catch (err) {
            setAuthState('WAITING_FOR_OTP')
            if (verAnimSlot) verAnimSlot.innerHTML = ''
            const l = typeof lang !== 'undefined' ? lang : 'hi'
            if (verErr) verErr.textContent = auth?.mapAuthError ? auth.mapAuthError(err, l) : trLocal('OTP फिर से नहीं जा पाया।', 'OTP पुन्हा गेला नाही.', 'Could not resend OTP.')
            resendBtn.disabled = false
            resendBtn.textContent = trLocal('नया OTP भेजें', 'नवीन OTP पाठवा', 'Resend OTP')
          } finally {
            resendBusy = false
          }
        }
      }

      const vf = $('#pfVerifyForm')
      if (vf) {
        vf.onsubmit = e => {
          e.preventDefault()
          submitCode()
        }
      }
    }

    showStep1()
  }

  function maybeCelebrateOneCrore(total, modalFn) {
    if (Number(total || 0) < GOAL_TOTAL) return
    if (localStorage.getItem('jaiOneCroreCelebrated') === '1') return
    localStorage.setItem('jaiOneCroreCelebrated', '1')
    modalFn?.(
      `<div class="pf-cel-banner">॥ संकल्प पूरा हुआ ॥</div>` +
      `<h2>${trLocal('एक करोड़ राम नाम जप पूरा!', 'एक कोटी रामनाम जप पूर्ण!', 'One Crore Ram Naam Jap Complete!')}</h2>` +
      `<p>${fmt(total)} ${trLocal('सभी के जप पूरे हुए। जय श्री राम!', 'सर्वांचे जप पूर्ण झाले. जय श्री राम!', 'collective Jap completed. Jai Shri Ram!')}</p>`
    )
  }

  return {
    idbPutDay,
    isLargeTextEnabled,
    setLargeTextEnabled,
    getOtpResendRemainingSec,
    getLeaderboardConsent,
    openDashboard,
    openSankalp,
    openLeaderboard,
    openOtpModal,
    showWelcomeScreen,
    maybeCelebrateOneCrore,
    printCertificateSummary,
  }
})()
