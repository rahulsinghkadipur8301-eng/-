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
  let fallbackUntil=0
  function getOtpResendRemainingSec() {
    try {
      const until = Math.max(fallbackUntil,Number(localStorage.getItem(OTP_RESEND_UNTIL_KEY))||0)
      if (!Number.isFinite(until) || until <= Date.now()) return 0
      return Math.ceil((until - Date.now()) / 1000)
    } catch {
      return Math.max(0,Math.ceil((fallbackUntil-Date.now())/1000))
    }
  }

  function startOtpResendCooldown(ms = OTP_COOLDOWN_MS) {
    fallbackUntil=Date.now()+ms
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
        lbChk.disabled=true
        const ok=!person?.guest && memberId && !local && await window.saveJapPrefs?.({rank:lbChk.checked})
        lbChk.disabled=false
        if(!ok){
          lbChk.checked=getLeaderboardConsent()
          if($('#pfDashMsg')) $('#pfDashMsg').textContent=trLocal('सेव नहीं हुआ। फिर कोशिश करें।','पुन्हा प्रयत्न करा.','Unable to save. Retry.')
          return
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
          const rankId = memberId ? person?.rankId : ''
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
    const name = esc(String(member?.name || trLocal('राम भक्त', 'राम भक्त', 'Ram Bhakt')).slice(0, 48))
    const totalJap = Number(member?.totalJap || 0)
    const malas = Math.floor(totalJap / 108)
    const isReturning = !member?.isNewMember && totalJap > 0
    const todayD = istDay(0, clockOffset)
    const isEventWindow = todayD >= '2027-01-22' && todayD <= '2027-01-30'

    const greeting = trLocal(`जय श्री राम, ${name} जी!`, `जय श्री राम, ${name} जी!`, `Jai Shri Ram, ${name}!`)
    const subline = isReturning
      ? trLocal('आपका फिर से स्वागत है। चलिए वहीं से जप आगे बढ़ाएं।', 'तुमचे पुन्हा स्वागत आहे. चला तिथूनच जप पुढे नेऊया.', 'Welcome back. Let us continue your Jap.')
      : isEventWindow
        ? trLocal('एक करोड़ राम नाम जप में जुड़ने के लिए धन्यवाद।', 'एक कोटी रामनाम जपात सहभागी झाल्याबद्दल धन्यवाद.', 'Thank you for joining the 1 Crore Ram Naam Jap.')
        : trLocal('राम नाम जप में आपका स्वागत है।', 'रामनाम जपात तुमचे स्वागत आहे.', 'Welcome to Ram Naam Jap. Collective event counting runs 22–30 Jan.')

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

    modal(
      `<div class="v19-welcome${reduced ? ' is-still' : ''}" role="region" aria-label="${greeting}">` +
        `<div class="v19-wel-glow" aria-hidden="true"></div>` +
        `<div class="v19-wel-mandala" aria-hidden="true"></div>` +
        petalsHtml +
        `<div class="v19-wel-diya" aria-hidden="true">` +
          `<svg viewBox="0 0 120 68"><path d="M20 44Q60 64 100 44Q80 34 60 36Q40 34 20 44Z" fill="#e8a43b" stroke="#ffe5a5" stroke-width="2"/><path d="M60 34Q48 19 60 4Q72 19 60 34Z" fill="#fff6be"/></svg>` +
        `</div>` +
        `<h2 class="v19-wel-title">${greeting}</h2>` +
        `<p class="v19-wel-sub">${subline}</p>` +
        progressHtml +
        `<div class="v19-wel-host" aria-hidden="true"><img src="portrait.webp" alt=""><span>${trLocal('आयोजक: अमित ओमप्रकाश दुबे जी', 'आयोजक: अमित ओमप्रकाश दुबे जी', 'Organiser: Amit Omprakash Dube Ji')}</span></div>` +
        `<div class="v19-wel-actions">` +
          `<button type="button" id="v19WelGo" class="v19-wel-cta">${isReturning ? trLocal('जप जारी रखें', 'जप सुरू ठेवा', 'Continue Jap') : trLocal('जप शुरू करें', 'जप सुरू करा', 'Start Jap')}</button>` +
          `<button type="button" id="v19WelSkip" class="v19-wel-skip">${trLocal('आगे बढ़ें', 'पुढे जा', 'Skip')}</button>` +
        `</div>` +
      `</div>`
    )

    const done = () => onContinue?.()
    if ($('#v19WelGo')) $('#v19WelGo').onclick = done
    if ($('#v19WelSkip')) $('#v19WelSkip').onclick = done
  }

  let endLogin = () => {}
  function openOtpModal({ modal, $, auth, reconnect, local, prepare, onJoined, onAnon, clockOffset = 0, soundEnabled = false }) {
    endLogin()
    const t=trLocal, dialog=$('dialog'), article=$('article')
    let confirmation, pendingName='', pendingPhone10='', pendingConsent=false, screen, timer, slow, active=true
    let state='IDLE', sent=false, owner=''
    const live=()=>active && dialog.open && screen?.isConnected
    const busy=()=>['INITIALIZING_AUTH','SENDING_OTP','VERIFYING_OTP','SYNCING_PROFILE'].includes(state)
    const resize=()=>{
      const v=window.visualViewport
      if(!v)return
      dialog.style.setProperty('--phone-height',v.height+'px')
      dialog.style.setProperty('--phone-y',v.offsetTop+'px')
    }
    resize()
    window.visualViewport?.addEventListener('resize',resize)
    function finish(){
      if(state==='SENDING_OTP')auth?.clearRecaptcha()
      window.visualViewport?.removeEventListener('resize',resize)
      dialog.style.removeProperty('--phone-height')
      dialog.style.removeProperty('--phone-y')
      active=false
      clearInterval(timer)
      clearTimeout(slow)
      observer.disconnect()
      dialog.removeEventListener('close',finish)
      window.removeEventListener('offline',network)
      window.removeEventListener('online',network)
      document.removeEventListener('visibilitychange',tick)
      if(screen?.isConnected && !dialog.open) article.replaceChildren()
      confirmation=null
    }
    const observer=new MutationObserver(()=>{if(!screen?.isConnected) finish()})
    observer.observe(article,{childList:true})
    endLogin=finish
    dialog.addEventListener('close',finish)
    document.addEventListener('visibilitychange',tick)
    window.addEventListener('offline',network)
    window.addEventListener('online',network)
    function network(){
      if(!live() || busy())return
      if(!navigator.onLine) return failure({code:'auth/network-request-failed'})
      if(state==='OFFLINE') transition(owner?'ERROR':sent?'AWAITING_OTP':'IDLE')
    }
    const sendLabel=t('OTP भेजें','OTP पाठवा','Send OTP')
    const checkLabel=t('OTP चेक करें','OTP तपासा','Verify OTP')
    const sendWait=t('OTP भेज रहे हैं…','OTP पाठवत आहोत…','Sending OTP…')
    function tick(){
      if(!live())return
      const left=getOtpResendRemainingSec()
      const btn=$('#pfResend') || $('#pfSendOtp')
      if(btn && !busy()){
        btn.disabled=left>0 || !navigator.onLine
        const text=left ? t('फिर भेजें','पुन्हा पाठवा','Resend')+' '+String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0') : sent?t('नया OTP भेजें','नवीन OTP पाठवा','Resend OTP'):sendLabel
        if(btn.textContent!==text)btn.textContent=text
        btn.classList.toggle('cooling',left>0)
        btn.style.setProperty('--arc', (left*6)+'deg')
      }
    }
    function transition(next,msg=''){
      if(!live())return
      state=next
      screen.dataset.stage=next
      const lock=busy()
      screen.setAttribute('aria-busy',String(lock))
      const err=screen.querySelector('[role=alert]')
      if(err)err.textContent=msg
      clearTimeout(slow)
      screen.querySelectorAll('button,input').forEach(el=>{
        el.disabled=lock
        el.classList.remove('waiting')
      })
      const back=$('.join-back')
      if(back)back.disabled=lock
      if($('#pfVerBtn')){
        $('#pfVerBtn').textContent=checkLabel
        $('#pfVerBtn').disabled=lock || !confirmation || $('#pfCode').value.length!==6
        $('#pfCode').disabled=lock || !confirmation
      }
      const animHost=$('#pfSendAnim')
      if(animHost){
        if(next==='INITIALIZING_AUTH'||next==='SENDING_OTP'){
          const nm=esc((pendingName||$('#pfName')?.value||'').trim().replace(/(?:\s+(?:जी|ji))+$/i,'').trim())
          const msg=nm
            ? t(`प्रतीक्षा करें, राम भक्त ${nm} जी… आपका OTP भेजा जा रहा है`,`कृपया थांबा, राम भक्त ${nm} जी… तुमचा OTP पाठवला जात आहे`,`Please wait, Ram Bhakt ${nm} Ji… sending your OTP`)
            : t('प्रतीक्षा करें… आपका OTP भेजा जा रहा है','कृपया थांबा… तुमचा OTP पाठवला जात आहे','Please wait… sending your OTP')
          animHost.hidden=false
          animHost.innerHTML=`<div class="otp-send-anim" role="status" aria-live="polite"><div class="otp-send-stage" aria-hidden="true"><span class="otp-node otp-diya-node"><svg viewBox="0 0 24 24"><path d="M12 3q4 4 0 8-4-4 0-8Z"/><path d="M4 14h16q-1 6-8 6t-8-6Z"/></svg></span><span class="otp-wave-track"><i class="otp-pulse-dot d1"></i><i class="otp-pulse-dot d2"></i><i class="otp-pulse-dot d3"></i></span><span class="otp-node otp-phone-node"><svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg></span></div><div class="otp-shimmer-bar" aria-hidden="true"><i></i></div><p class="otp-send-copy">${msg}</p></div>`
        } else {
          animHost.hidden=true
          animHost.innerHTML=''
        }
      }
      if(lock){
        const btn=$('#pfRetry') || (next==='VERIFYING_OTP'?$('#pfVerBtn'):$('#pfResend') || $('#pfSendOtp'))
        btn.classList.add('waiting')
        btn.textContent=next==='SYNCING_PROFILE'?t('प्रोफ़ाइल सेव हो रही है…','प्रोफाइल सेव्ह होत आहे…','Syncing profile…'):
          next==='VERIFYING_OTP'?t('OTP चेक हो रहा है…','OTP तपासत आहोत…','Verifying OTP…'):sendWait
        slow=setTimeout(()=>{
          if(live() && busy()){
            err.textContent=t('समय लग रहा है। नेटवर्क चेक करें या इसे बंद करके फिर खोलें।','वेळ लागत आहे. नेटवर्क तपासा किंवा पुन्हा उघडा.','Taking longer than usual. Check your connection or close and reopen.')
            btn.classList.remove('waiting')
          }
        },15000)
      }
      tick()
    }
    function failure(e){
      if(!live())return
      const code=e?.code
      const expired=['auth/code-expired','auth/session-expired','auth/invalid-verification-id'].includes(code)
      const rate=['auth/quota-exceeded','auth/too-many-requests'].includes(code)
      if(expired)confirmation=null
      const phase=expired?'EXPIRED':rate?'RATE_LIMITED':!navigator.onLine?'OFFLINE':'ERROR'
      const msg=owner ? (e?.status===409?t('यह नंबर दूसरे खाते से जुड़ा है। संपर्क करें।','हे खाते तपासण्यासाठी संपर्क करा.','Account conflict. Please contact support.'):
        t('नंबर चेक हो गया। प्रोफ़ाइल सेव नहीं हुई। फिर कोशिश करें।','नंबर तपासला. प्रोफाइल पुन्हा सेव्ह करा.','Phone verified. Retry saving your profile.')) :
        auth?.mapAuthError?.(expired?{code:'auth/code-expired'}:e,typeof lang==='undefined'?'hi':lang) || t('नेटवर्क चेक करें।','नेटवर्क तपासा.','Check your connection.')
      console.warn('Jap login',state,e?.status || (/^auth\/[a-z-]+$/.test(code)?code:'unavailable'))
      transition(phase,msg)
      if(owner && $('#pfRetry'))$('#pfRetry').textContent=t('फिर से सेव करें','पुन्हा सेव्ह करा','Retry save')
    }
    async function send(){
      if(!live() || busy() || getOtpResendRemainingSec())return
      if(!navigator.onLine)return network()
      transition('INITIALIZING_AUTH')
      try{
        if(!auth)auth=await reconnect()
        if(!live())return
        const container=$('#recaptcha-container')
        if(!auth?.sendPhoneOtp || !container)throw {code:'auth/operation-not-allowed'}
        transition('SENDING_OTP')
        const result=await auth.sendPhoneOtp(pendingPhone10,container)
        startOtpResendCooldown()
        if(!live())return
        confirmation=result
        transition('OTP_SENT')
        showStep2()
      }catch(e){failure(e)}
    }
    function showStep1(){
      sent=false
      confirmation=null
      modal(
        diyaHeaderSvg() +
        `<h2>${trLocal('श्री राम नाम जप से जुड़ें', 'मोबाईल नंबरने जोडा', 'Join with Mobile Number')}</h2>` +
        `<p class="v17-dlg-sub">${trLocal('अपना नाम और मोबाइल नंबर डालें। SMS पर 6 अंकों का OTP आएगा।', 'तुमचे नाव आणि मोबाईल नंबर टाका. SMS वर 6 अंकी OTP येईल.', 'Enter your name and mobile number. We will send a 6-digit SMS OTP.')}</p>` +
        `<form id="pfOtpForm" novalidate>` +
          `<label>${trLocal('आपका नाम', 'तुमचे नाव', 'Your name')}<input id="pfName" required maxlength="70" autocomplete="name" value="${esc(pendingName)}" placeholder="${trLocal('अपना पूरा नाम लिखें', 'तुमचे पूर्ण नाव लिहा', 'Enter your full name')}"></label>` +
          `<label>${trLocal('मोबाइल नंबर', 'मोबाईल नंबर', 'Mobile number')}` +
            `<div class="v19-phone-wrap"><span class="v19-cc" aria-hidden="true">+91</span><input id="pfPhone" type="tel" autocomplete="tel-national" inputmode="numeric" maxlength="24" value="${esc(pendingPhone10)}" placeholder="${trLocal('10 अंकों का नंबर', '10 अंकी नंबर', '10-digit number')}"></div>` +
          `</label>` +
          `<label class="pf-consent"><input type="checkbox" id="pfConsent" ${pendingConsent ? 'checked' : ''}><span>${trLocal('मैं प्राइवेसी नियमों से सहमत हूँ। मेरा नंबर पब्लिक नहीं दिखेगा।', 'मी गोपनीयता नियमांशी सहमत आहे. माझा नंबर कोणालाही दिसणार नाही.', 'I agree to the privacy terms. My mobile number will never be shown publicly.')} <button type="button" id="pfPrivacyBtn" class="v19-inline-link">${trLocal('पढ़ें', 'वाचा', 'Read')}</button></span></label>` +
          `<div id="pfPrivacyBox" class="v19-privacy-box" hidden>${trLocal('आपका मोबाइल नंबर सिर्फ आपके जप को सुरक्षित रखने और दूसरे फोन पर वापस पाने के लिए उपयोग होता है। यह किसी विज्ञापन या पब्लिक लिस्ट में कभी नहीं दिखाया जाता।', 'तुमचा नंबर फक्त तुमचा जप जतन करण्यासाठी वापरला जातो. तो सार्वजनिक यादीत कधीही दिसत नाही.', 'Your mobile number is only used to verify and restore your Jap across devices. It is never displayed publicly or sold.')}</div>` +
          `<p class="v19-fb-note">${trLocal('OTP किसी के साथ शेयर न करें।', 'OTP पाठवण्यासाठी सुरक्षित मोबाईल वेरिफिकेशन वापरले जाईल.', 'Secure phone verification is used to send your OTP.')}</p>` +
          `<div id="pfSendAnim" hidden></div>` +
          `<div id="pfOtpErr" class="auth-err-text" role="alert"></div>` +
          `<button type="submit" id="pfSendOtp" class="primary v19-btn-full">${trLocal('OTP भेजें', 'OTP पाठवा', 'Send OTP')}</button>` +
          `<button type="button" id="pfAnonJoin" class="v19-link-btn">${trLocal('बिना नंबर के जप करें', 'नंबरशिवाय जप करा', 'Chant without number')}</button>` +
        `</form>`
      )

      const privBtn = $('#pfPrivacyBtn')
      const privBox = $('#pfPrivacyBox')
      if (privBtn && privBox) {
        privBtn.onclick = e => {
          e.preventDefault()
          e.stopPropagation()
          privBox.hidden = !privBox.hidden
        }
      }

      const form=screen=$('#pfOtpForm')
      transition('IDLE')
      $('#pfPhone').oninput=e=>{
        const digits=e.target.value.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'').replace(/^0(?=\d{10}$)/,'')
        e.target.value=digits
      }
      $('#pfAnonJoin').onclick=()=>{if(!busy())onAnon()}
      form.onsubmit=e=>{
        e.preventDefault()
        if(!live() || busy())return
        transition('VALIDATING_PHONE')
        pendingName=$('#pfName').value.trim().replace(/\s+/g,' ')
        pendingPhone10=normalizePhone10Local($('#pfPhone').value)
        pendingConsent=$('#pfConsent').checked
        const invalid=(selector,msg)=>{transition('ERROR',msg);$(selector).focus()}
        if(!/^[\p{L}\p{M} .’'-]{2,70}$/u.test(pendingName)||! /\p{L}/u.test(pendingName))
          return invalid('#pfName',t('अपना पूरा नाम लिखें।','पूर्ण नाव लिहा.','Enter your full name.'))
        if(!pendingPhone10)return invalid('#pfPhone',t('सही 10 अंकों का नंबर डालें।','योग्य नंबर टाका.','Enter a valid 10-digit number.'))
        if(!pendingConsent)return invalid('#pfConsent',t('सहमति के लिए टिक करें।','संमती द्या.','Tick the consent box.'))
        send()
      }
      network()
    }
    function showStep2(){
      sent=true
      modal(
        diyaHeaderSvg() +
        `<h2>${trLocal('OTP डालें', 'OTP टाका', 'Enter OTP')}</h2>` +
        `<p class="v17-dlg-sub">${trLocal('इस नंबर पर 6 अंकों का OTP भेजा है', '6 अंकी कोड या नंबरवर पाठवला:', 'We sent a 6-digit code to:')}<br><strong class="v19-otp-phone">${maskPhone(pendingPhone10)}</strong></p>` +
        `<form id="pfVerifyForm" novalidate>` +
          `<div class="v19-otp-boxes" id="pfOtpBoxes">` +
            `<input id="pfCode" class="v19-otp-real" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" maxlength="6" aria-label="${trLocal('6 अंकों का OTP', '6 अंकी OTP', '6-digit OTP')}">` +
            `<div class="v19-otp-visual" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>` +
          `</div>` +
          `<div id="pfVerErr" class="auth-err-text" role="alert"></div>` +
          `<button type="submit" id="pfVerBtn" class="primary v19-btn-full">${trLocal('OTP चेक करें', 'वेरिफाय करा', 'Verify OTP')}</button>` +
          `<div class="v19-otp-links">` +
            `<button type="button" id="pfResend" disabled></button>` +
            `<span aria-hidden="true">·</span>` +
            `<button type="button" id="pfBack">${trLocal('नंबर बदलें', 'नंबर बदला', 'Change number')}</button>` +
          `</div>` +
        `</form>`
      )

      const codeInput = $('#pfCode')
      const boxesWrap = $('#pfOtpBoxes')
      const slots = Array.from(document.querySelectorAll('.v19-otp-visual span'))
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

      screen=$('#pfVerifyForm')
      transition('AWAITING_OTP')
      function submit(){
        if(!live() || busy() || !confirmation || codeInput.value.length!==6)return
        if(!navigator.onLine)return network()
        verify()
      }
      async function verify(){
        transition('VERIFYING_OTP')
        try{
          const result=await auth.confirmPhoneOtp(confirmation,codeInput.value)
          if(!live())return
          const u=result.user
          if(!u?.uid || auth.identity()!==u.uid || u.phoneNumber!=='+91'+pendingPhone10)throw {code:'auth/session-expired'}
          owner=u.uid
          confirmation=null
          codeInput.value=''
          transition('PHONE_VERIFIED')
          modal('<div id="pfSync" role="status"><svg class="verifiedSeal" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path d="M27 51l15 15 31-34"/></svg><h2>'+t('नंबर चेक हो गया','नंबर तपासला','Phone verified')+'</h2><div role="alert" class="auth-err-text"></div><button type="button" class="primary v19-btn-full" id="pfRetry"></button></div>')
          screen=$('#pfSync')
          $('#pfRetry').onclick=()=>save()
          const animation=screen.querySelector('.verifiedSeal').getAnimations?.()[0]?.finished.catch(()=>{})
          await save(animation)
        }catch(e){
          if(!live())return
          failure(e)
          if(owner)return
          if(e?.code==='auth/invalid-verification-code'||!confirmation)codeInput.value=''
          paintBoxes()
          verBtn.disabled=!confirmation || codeInput.value.length!==6
          codeInput.setAttribute('aria-invalid','true')
          boxesWrap.classList.remove('is-shake')
          void boxesWrap.offsetWidth
          boxesWrap.classList.add('is-shake')
          codeInput.focus()
          tick()
        }
      }
      codeInput.addEventListener('focus',paintBoxes)
      codeInput.addEventListener('blur',paintBoxes)
      codeInput.oninput=()=>{
        if(busy())return
        codeInput.removeAttribute('aria-invalid')
        boxesWrap.classList.remove('is-shake')
        paintBoxes()
        verBtn.disabled=codeInput.value.length!==6
        if(!verBtn.disabled)submit()
      }
      codeInput.onpaste=e=>{
        const value=e.clipboardData?.getData('text')?.replace(/\D/g,'')
        if(value?.length===6){e.preventDefault();codeInput.value=value;codeInput.oninput()}
      }
      $('#pfBack').onclick=()=>{if(!busy())showStep1()}
      resendBtn.onclick=send
      screen.onsubmit=e=>{e.preventDefault();submit()}
      codeInput.focus()
      paintBoxes()
    }
    async function save(animation){
      if(!live() || busy())return
      transition('SYNCING_PROFILE')
      try{
        if(auth.identity()!==owner)throw Error('Session changed')
        const mem=await auth.upsertMember({name:pendingName,phone:pendingPhone10})
        if(!live())return
        if(!mem || mem.uid!==owner || auth.identity()!==owner)throw Error('Profile changed')
        await prepare(mem)
        await animation
        if(!live())return
        if(auth.identity()!==owner)throw Error('Session changed')
        transition('AUTHENTICATED')
        transition('REDIRECTING')
        finish()
        showWelcomeScreen({modal,$,member:mem,clockOffset,soundEnabled,onContinue:()=>onJoined(mem)})
      }catch(e){
        if(!live())return
        if(auth.identity()!==owner){owner='';showStep1();return}
        failure(e)
      }
    }
    showStep1()
    timer=setInterval(tick,500)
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
    startOtpResendCooldown,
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
