/* Platform extension for Ram Naam Jap: Dashboard, Sankalp, Leaderboard, Certificates, Official Firebase Phone OTP & IndexedDB backup. */
window.japPlatform = (() => {
  const CERT_MILESTONES = [11, 21, 51, 108, 501, 1008]
  const SANKALP_PRESETS = [1, 5, 11, 21, 51, 108, 1008]
  const GOAL_TOTAL = 10_000_000
  const IDB_NAME = 'jai-om-offline-v1'
  const IDB_STORE = 'pendingDays'
  const OTP_LOG_KEY = 'jaiOtpRequestsLog'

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
    return localStorage.getItem('jaiConsent:'+localStorage.getItem('jaiMemberId')) === '1'
  }

  function setLeaderboardConsent(val) {
    localStorage.setItem('jaiConsent:'+localStorage.getItem('jaiMemberId'), val ? '1' : '0')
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
    g.fillText(trLocal('राम नाम जप साधना प्रमाणपत्र', 'रामनाम जप साधना प्रमाणपत्र', 'Ram Naam Jap Certificate'), 600, 218)

    g.fillStyle = '#f2dec0'
    g.font = '600 26px Jai, sans-serif'
    g.fillText(trLocal(`${fmt(milestoneMalas)} माला पूर्णता सम्मान`, `${fmt(milestoneMalas)} माळा पूर्णता सन्मान`, `${fmt(milestoneMalas)} Mala Completion Honour`), 600, 286)

    g.fillStyle = '#ffcb6e'
    g.font = '700 56px Eczar, serif'
    g.fillText(String(displayName).slice(0, 34), 600, 386)

    g.fillStyle = '#fff8eb'
    g.font = '700 38px Jai, sans-serif'
    g.fillText(`${fmt(sum)} ${trLocal('जाप', 'जप', 'Jap')}  ·  ${fmt(completedMalas)} ${trLocal('पूर्ण माला', 'पूर्ण माळा', 'Completed Malas')}`, 600, 480)

    g.fillStyle = '#ecd7c2'
    g.font = '500 22px Jai, sans-serif'
    g.fillText(trLocal('संगीतमय श्री रामकथा 2027 · पूज्य राजन जी महाराज', 'संगीतमय श्रीरामकथा 2027 · पूज्य राजन जी महाराज', 'Shri Ramkatha 2027 · Pujya Rajan Ji Maharaj'), 600, 560)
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
        g.fillText(trLocal('सत्यापन QR', 'पडताळणी QR', 'Verify QR'), qx + size / 2, qy + size + 24)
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
    h.textContent = trLocal('राम नाम जप साधना प्रमाणपत्र', 'रामनाम जप साधना प्रमाणपत्र', 'Ram Naam Jap Certificate')
    const p1 = document.createElement('p')
    p1.style.fontSize = '22px'
    p1.textContent = `${person?.name || 'राम भक्त'} — ${fmt(sum)} ${trLocal('जाप', 'जप', 'Jap')} (${fmt(milestoneMalas)} ${trLocal('माला', 'माळा', 'Malas')})`
    const p2 = document.createElement('p')
    p2.textContent = `ID: ${certId || '—'} · जय ॐ सेवा संस्था, नालासोपारा (पूर्व)`
    win.append(h, p1, p2)
    document.body.append(win)
    try { window.print() } catch {}
    setTimeout(() => win.remove(), 400)
  }

  function openDashboard({ modal, $, person, memberId, auth, my, local, offset, onSignOut, onOpenOtp }) {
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
      ? `<p style="font-size:12.5px;margin:6px 0">${trLocal('मेरा संकल्प', 'माझा संकल्प', 'Personal Sankalp')}: <b>${fmt(Math.max(0, malas - Math.floor((sankalp.startSum || 0) / 108)))} / ${fmt(sankalp.targetMalas)}</b> ${trLocal('माला', 'माळा', 'Malas')}</p>`
      : ''

    const certHtml = eligible.length
      ? `<p style="font-size:12px;margin:10px 0 4px;color:#ffdca3">${trLocal('उपलब्ध प्रमाण पत्र:', 'उपलब्ध प्रमाणपत्रे:', 'Eligible Certificates:')}</p><div class="pf-cert-row">${eligible.map(m => `<button type="button" data-cert-m="${m}">${fmt(m)} ${trLocal('माला', 'माळा', 'Mala')} PNG</button>`).join('')}</div>`
      : `<p style="font-size:12px;margin:10px 0 4px;color:#e7c9aa">${trLocal(`पहला प्रमाण पत्र ${CERT_MILESTONES[0]} माला पर खुलेगा (${fmt(Math.max(0, CERT_MILESTONES[0] - malas))} शेष)।`, `पहिले प्रमाणपत्र ${CERT_MILESTONES[0]} माळांवर उघडेल.`, `First certificate unlocks at ${CERT_MILESTONES[0]} Malas.`)}</p>`

    modal(
      `<h2 id="pfDashTitle"></h2>` +
      (masked ? `<p style="font-size:12px;color:#ffdca3;margin:0 0 6px">${esc(masked)}</p>` : '') +
      `<div class="pf-kpi-grid">` +
        `<div class="pf-kpi"><b>${fmt(sum)}</b><span>${trLocal('कुल जाप', 'एकूण जप', 'Total Jap')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(malas)}</b><span>${trLocal('पूर्ण मालाएँ', 'पूर्ण माळा', 'Completed Malas')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(todayCount)}</b><span>${trLocal('आज का जप', 'आजचा जप', 'Today')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(yestCount)}</b><span>${trLocal('कल का जप', 'कालचा जप', 'Yesterday')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(streaks.current)}</b><span>${trLocal('निरंतर दिन', 'सलग दिवस', 'Current Streak')}</span></div>` +
        `<div class="pf-kpi"><b>${fmt(streaks.longest)}</b><span>${trLocal('सर्वोच्च क्रम', 'सर्वोच्च सलगता', 'Best Streak')}</span></div>` +
      `</div>` +
      sankalpHtml +
      `<p style="font-size:11.5px;color:#f3d8b8;margin:6px 0 2px">${trLocal('पिछले 28 दिन (IST)', 'मागील 28 दिवस (IST)', 'Last 28 days (IST)')}</p>` +
      `<div class="pf-cal">${calCells.join('')}</div>` +
      certHtml +
      `<label class="pf-consent"><input type="checkbox" id="pfLbConsent" ${consentOn ? 'checked' : ''}><span>${trLocal('सार्वजनिक लीडरबोर्ड पर केवल मेरा नाम और जप संख्या दिखाएँ (फ़ोन कभी नहीं दिखेगा)।', 'सार्वजनिक लीडरबोर्डवर फक्त माझे नाव व जप संख्या दाखवा (मोबाईल कधीही नाही).', 'Show only my display name & count on the public leaderboard (phone never shown).')}</span></label>` +
      `<div id="pfDashMsg" class="auth-err-text"></div>` +
      `<div class="btn-group">` +
        `<button type="button" id="pfOpenLbBtn" class="primary">${trLocal('शीर्ष भक्त (लीडरबोर्ड)', 'शीर्ष भक्त (लीडरबोर्ड)', 'Leaderboard')}</button>` +
        (person.guest && onOpenOtp ? `<button type="button" id="pfLinkPhone">${trLocal('मोबाइल OTP जोड़ें', 'मोबाईल OTP जोडा', 'Link Phone OTP')}</button>` : '') +
        `<button type="button" id="pfShareDash">${trLocal('WhatsApp साझा', 'WhatsApp शेअर', 'WhatsApp Share')}</button>` +
        `<button type="button" id="pfSignOutBtn">${trLocal('लॉग आउट', 'बाहेर पडा', 'Sign out')}</button>` +
      `</div>`
    )
    if ($('#pfOpenLbBtn')) {
      $('#pfOpenLbBtn').onclick = () => openLeaderboard({ modal, $, auth, memberId, person, my })
    }
    const titleEl = $('#pfDashTitle')
    if (titleEl) titleEl.textContent = person.guest ? trLocal('मेरी जाप यात्रा (अनाम)', 'माझी जप यात्रा (अनामिक)', 'My Jap Journey (Guest)') : person.name

    document.querySelectorAll('[data-cert-m]').forEach(btn => {
      btn.onclick = async () => {
        btn.disabled = true
        const m = Number(btn.getAttribute('data-cert-m') || 11)
        try {
          const out = await downloadCertificatePng({ auth, person, memberId, sum, milestoneMalas: m, clockOffset: offset })
          if ($('#pfDashMsg')) $('#pfDashMsg').textContent = trLocal(`प्रमाण पत्र डाउनलोड हुआ · ID: ${out.certId}`, `प्रमाणपत्र डाउनलोड झाले · ID: ${out.certId}`, `Downloaded · ID: ${out.certId}`)
        } catch {
          if ($('#pfDashMsg')) $('#pfDashMsg').textContent = trLocal('डाउनलोड में समस्या आई।', 'डाउनलोड करताना त्रुटी.', 'Could not generate certificate.')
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
            ? trLocal('लीडरबोर्ड सहमति चालू है।', 'लीडरबोर्ड संमती सुरू आहे.', 'Leaderboard visibility enabled.')
            : trLocal('लीडरबोर्ड से नाम हटा दिया गया।', 'लीडरबोर्डवरून नाव काढले.', 'Removed from public leaderboard.')
        }
      }
    }

    if ($('#pfLinkPhone')) $('#pfLinkPhone').onclick = () => onOpenOtp?.()
    if ($('#pfShareDash')) {
      $('#pfShareDash').onclick = () => {
        const msg = trLocal(
          `मैंने अब तक ${fmt(sum)} राम नाम जप (${fmt(malas)} पूर्ण माला) पूरे किए हैं। आप भी जुड़ें: https://amit-dube.vercel.app/jap.html`,
          `मी आतापर्यंत ${fmt(sum)} रामनाम जप (${fmt(malas)} पूर्ण माळा) केले आहेत. तुम्हीही सहभागी व्हा: https://amit-dube.vercel.app/jap.html`,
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
    const diyaHead = '<div class="v17-dlg-head" aria-hidden="true"><svg viewBox="0 0 220 56"><path d="M10 48Q110 6 210 48" fill="none" stroke="#cf9640" stroke-width="1" stroke-dasharray="3 4"/><path d="M84 40Q110 52 136 40Q122 33 110 35Q98 33 84 40Z" fill="#e8a43b" stroke="#ffe5a5" stroke-width="1.2"/><path d="M110 34Q102 22 110 10Q118 22 110 34Z" fill="#fff6be"/></svg></div>'
    modal(
      diyaHead +
      `<h2>${trLocal('एक करोड़ एवं मेरा संकल्प', 'एक कोटी व माझा संकल्प', 'Collective & Personal Sankalp')}</h2>` +
      `<div class="v17-sankalp-eq"><span>${trLocal('१ करोड़ राम नाम =', '१ कोटी रामनाम =', '1 Crore Ram Naam =')}</span><strong>92,592 ${trLocal('माला', 'माळा', 'Malas')} + 64 ${trLocal('जप', 'जप', 'Jap')}</strong></div>` +
      (sankalpDetailHtml || '') +
      `<hr style="border:0;border-top:1px solid rgba(255,214,132,.25);margin:10px 0">` +
      `<p style="font-size:13px;color:#ffe29b;margin:0 0 6px">${trLocal('मेरा व्यक्तिगत संकल्प (माला)', 'माझा वैयक्तिक संकल्प (माळा)', 'Personal Sankalp (Malas)')}</p>` +
      (cur ? `<p style="font-size:12.5px;margin:0 0 8px">${trLocal('वर्तमान लक्ष्य', 'सध्याचे उद्दिष्ट', 'Current target')}: <b>${fmt(doneInPlan)} / ${fmt(cur.targetMalas)}</b> ${trLocal('माला', 'माळा', 'Malas')}</p>` : '') +
      `<div class="pf-presets">${SANKALP_PRESETS.map(v => `<button type="button" data-sk="${v}" class="${cur?.targetMalas === v ? 'is-on' : ''}">${fmt(v)}</button>`).join('')}</div>` +
      `<form id="pfSkForm" style="display:flex;gap:6px;margin-top:6px"><input id="pfSkCustom" type="number" min="1" max="100000" placeholder="${trLocal('अपना लक्ष्य लिखें', 'स्वतःचे उद्दिष्ट लिहा', 'Custom Malas')}"><button type="submit">${trLocal('सहेजें', 'जतन करा', 'Save')}</button></form>` +
      `<div id="pfSkMsg" class="auth-err-text"></div>` +
      (languagesHtml || '') +
      `<div class="btn-group">` +
        (onOpenLeaderboard ? `<button type="button" id="pfSkLbBtn">${trLocal('शीर्ष भक्त (लीडरबोर्ड)', 'शीर्ष भक्त (लीडरबोर्ड)', 'Top Bhakts (Leaderboard)')}</button>` : '') +
        `<a href="live.html">${trLocal('बड़ी स्क्रीन (LED)', 'मोठा पडदा (LED)', 'Live LED Screen')}</a><a href="?screen">${trLocal('QR मोड', 'QR मोड', 'QR Mode')}</a></div>`
    )
    if ($('#pfSkLbBtn')) $('#pfSkLbBtn').onclick = () => onOpenLeaderboard?.()
    document.querySelectorAll('[data-sk]').forEach(b => {
      b.onclick = () => {
        const val = Number(b.getAttribute('data-sk') || 11)
        savePersonalSankalp(val, sum)
        document.querySelectorAll('[data-sk]').forEach(x => x.classList.toggle('is-on', x === b))
        if ($('#pfSkMsg')) $('#pfSkMsg').textContent = trLocal(`${fmt(val)} माला का संकल्प सहेजा गया।`, `${fmt(val)} माळांचा संकल्प जतन झाला.`, `Sankalp saved: ${fmt(val)} Malas.`)
      }
    })
    const form = $('#pfSkForm')
    if (form) {
      form.onsubmit = e => {
        e.preventDefault()
        const v = Number($('#pfSkCustom')?.value || 0)
        if (!Number.isFinite(v) || v < 1) return
        savePersonalSankalp(v, sum)
        if ($('#pfSkMsg')) $('#pfSkMsg').textContent = trLocal(`${fmt(Math.floor(v))} माला का संकल्प सहेजा गया।`, `${fmt(Math.floor(v))} माळांचा संकल्प जतन झाला.`, `Sankalp saved: ${fmt(Math.floor(v))} Malas.`)
      }
    }
    bindLang?.()
  }

  async function openLeaderboard({ modal, $, auth, memberId, person, my }) {
    let tab = 'today'
    const render = async () => {
      modal(
        `<h2>${trLocal('शीर्ष राम भक्त', 'शीर्ष राम भक्त', 'Top Ram Bhakts')}</h2>` +
        `<div class="pf-tabs">` +
          `<button type="button" data-lb-tab="today" class="${tab === 'today' ? 'is-on' : ''}">${trLocal('आज', 'आज', 'Today')}</button>` +
          `<button type="button" data-lb-tab="all" class="${tab === 'all' ? 'is-on' : ''}">${trLocal('कुल', 'एकूण', 'All-Time')}</button>` +
          `<button type="button" data-lb-tab="me" class="${tab === 'me' ? 'is-on' : ''}">${trLocal('मेरी स्थिति', 'माझी स्थिती', 'My Rank')}</button>` +
        `</div>` +
        `<div id="pfLbList"><p style="font-size:13px">${trLocal('लोड हो रहा है…', 'लोड होत आहे…', 'Loading…')}</p></div>` +
        `<div id="pfFeedBox" style="margin-top:10px"></div>` +
        `<p style="font-size:11px;color:#e7c9aa;margin-top:8px">${trLocal('गोपनीयता: किसी का फ़ोन नंबर या ईमेल कभी प्रदर्शित नहीं होता। केवल सहमति वाले श्रद्धालु दिखते हैं।', 'गोपनीयता: कोणाचाही मोबाईल क्रमांक किंवा ईमेल कधीही दिसत नाही.', 'Privacy: Phone numbers and emails are never shown. Only consenting devotees appear.')}</p>`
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
        box.textContent = trLocal('लीडरबोर्ड अभी उपलब्ध नहीं है।', 'लीडरबोर्ड सध्या उपलब्ध नाही.', 'Leaderboard unavailable.')
        return
      }
      const [rows, feed] = await Promise.all([
        auth.getPublicLeaderboard(tab === 'today' ? 'today' : 'all', 25),
        auth.getRecentActivity ? auth.getRecentActivity(5) : Promise.resolve([]),
      ])
      if (tab === 'me') {
        const stats = my()
        const rankId=memberId?await auth.rankKey().catch(()=>''):'';const idx=rankId?rows.findIndex(r=>r.id===rankId):-1
        box.innerHTML =
          `<div class="pf-kpi-grid">` +
            `<div class="pf-kpi"><b>${idx >= 0 ? '#' + (idx + 1) : '—'}</b><span>${trLocal('मेरा स्थान', 'माझा क्रमांक', 'My Rank')}</span></div>` +
            `<div class="pf-kpi"><b>${fmt(stats.sum || 0)}</b><span>${trLocal('मेरा कुल जप', 'माझा एकूण जप', 'My Total Jap')}</span></div>` +
          `</div>` +
          `<p style="font-size:12px;color:#f3d8b8">${person ? (getLeaderboardConsent() ? trLocal('आपकी सहमति चालू है।', 'तुमची संमती सुरू आहे.', 'Leaderboard consent is ON.') : trLocal('आपकी सहमति बंद है। मेरी साधना से चालू करें।', 'संमती बंद आहे.', 'Consent is OFF. Enable it in My Journey.')) : trLocal('रैंक देखने के लिए पहले जुड़ें।', 'क्रमांक पाहण्यासाठी प्रथम सहभागी व्हा.', 'Join first to see your rank.')}</p>`
      } else if (!rows.length) {
        box.innerHTML =
          `<div class="v17-lb-empty">` +
          `<svg viewBox="0 0 120 96" aria-hidden="true"><path d="M18 76h84M26 76V52l12-12V28l6-12 6 12v12l10-10L70 40V28l6-12 6 12v12l12 12v24" fill="none" stroke="#ffe5a5" stroke-width="2" stroke-linejoin="round"/><path d="M60 44c5 6 6 14 0 21-6-7-5-15 0-21zm0 21c-8-2-12-8-12-14 5 1 10 6 12 14zm0 0c8-2 12-8 12-14-5 1-10 6-12 14z" fill="#f3a52c" stroke="#ffe5a5" stroke-width="1"/></svg>` +
          `<p>${trLocal('अभी कोई सहमति वाली प्रविष्टि नहीं है। पहले भक्त बनें!', 'अजून कोणतीही नोंद नाही.', 'No consenting entries yet. Be the first!')}</p>` +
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
        feedBox.innerHTML = `<p style="font-size:11.5px;color:#ffdca3;margin:4px 0">${trLocal('ताज़ा संकल्प उपलब्धियाँ', 'ताज्या कामगिरी', 'Recent Real Milestones')}</p>` +
          feed.map(f => `<div style="font-size:12px;color:#f5dfc5;padding:3px 0">${esc(f.displayName)} · ${fmt(f.milestoneMalas)} ${trLocal('माला पूर्ण', 'माळा पूर्ण', 'Malas completed')}</div>`).join('')
      }
    }
    await render()
  }

  function checkOtpRateLimit(record=false) {
    try {
      const now = Date.now()
      const log = JSON.parse(localStorage.getItem(OTP_LOG_KEY) || '[]').filter(t => now - t < 86400000)
      if (log.filter(t=>now-t<900000).length>=3 || log.length>=5)return false
      if(!record)return !log.some(t=>now-t<60000)
      log.push(now)
      localStorage.setItem(OTP_LOG_KEY, JSON.stringify(log))
      return true
    } catch {
      return true
    }
  }

  function openOtpModal({ modal, $, auth, reconnect, local, onJoined }) {
    const savedName = localStorage.getItem('jaiMemberName') || ''
    const savedPhone = localStorage.getItem('jaiMemberPhone') || ''
    let confirmation = null
    let pendingName = savedName
    let pendingPhone10 = normalizePhone10Local(savedPhone)
    let cooldownTimer = null

    const showStep1 = (prefillErr = '') => {
      clearInterval(cooldownTimer)
      const diyaHead = '<div class="v17-dlg-head" aria-hidden="true"><svg viewBox="0 0 220 56"><path d="M10 48Q110 6 210 48" fill="none" stroke="#cf9640" stroke-width="1" stroke-dasharray="3 4"/><path d="M84 40Q110 52 136 40Q122 33 110 35Q98 33 84 40Z" fill="#e8a43b" stroke="#ffe5a5" stroke-width="1.2"/><path d="M110 34Q102 22 110 10Q118 22 110 34Z" fill="#fff6be"/></svg></div>'
      modal(
        diyaHead +
        `<h2>${trLocal('श्री राम नाम जप से जुड़ें', 'श्री रामनाम जपात सहभागी व्हा', 'Join Shri Ram Naam Jap')}</h2>` +
        `<form id="pfOtpForm">` +
          `<label>${trLocal('पूरा नाम', 'पूर्ण नाव', 'Full name')}<input id="pfName" required maxlength="70" autocomplete="name" value="${esc(pendingName)}" placeholder="${trLocal('उदा. श्री राजेश शर्मा', 'उदा. श्री राजेश शर्मा', 'e.g. Rajesh Sharma')}"></label>` +
          `<label>${trLocal('मोबाइल नंबर (+91)', 'मोबाईल क्रमांक (+91)', 'Indian mobile (+91)')}<input id="pfPhone" type="tel" autocomplete="tel" inputmode="tel" maxlength="15" value="${esc(pendingPhone10)}" placeholder="9876543210"></label>` +
          `<label class="pf-consent"><input type="checkbox" id="pfConsent"><span>${trLocal('मैं एक करोड़ राम नाम जप संकल्प और गोपनीयता नियम स्वीकार करता/करती हूँ।', 'मी संकल्प व गोपनीयता नियम स्वीकार करतो/करते.', 'I agree to the Sankalp & privacy terms.')}</span></label>` +
          `<div id="pfOtpErr" class="auth-err-text">${esc(prefillErr)}</div>` +
          `<button type="submit" id="pfSendOtp" class="primary">${trLocal('OTP भेजें (SMS सत्यापन)', 'OTP पाठवा (SMS पडताळणी)', 'Send OTP (SMS Verify)')}</button>` +
          `<p style="font-size:11.5px;color:#e8cba4;margin:4px 0 6px">${trLocal('तुरंत जुड़ें (बिना OTP) अलग सत्र बनाता है — फ़ोन इतिहास पुनः प्राप्त करने के लिए OTP आवश्यक है।', 'त्वरित प्रवेश वेगळे सत्र तयार करतो — इतिहासासाठी OTP आवश्यक आहे.', 'Quick Join creates an isolated session — Phone OTP is required to restore verified phone history.')}</p>` +
          `<button type="button" id="pfQuickJoin">${trLocal('तुरंत जुड़ें (बिना OTP)', 'लगेच सहभागी व्हा (OTP शिवाय)', 'Quick Join (No OTP)')}</button>` +
          `<button type="button" id="pfAnonJoin">${trLocal('बिना नाम व नंबर के जप करें', 'नाव व नंबरशिवाय जप करा', 'Continue Anonymously')}</button>` +
        `</form>`
      )

      const errEl = $('#pfOtpErr')
      const quickJoin = async () => {
        const name = String($('#pfName')?.value || '').replace(/\s+/g, ' ').trim().slice(0, 70)
        const phone10 = normalizePhone10Local($('#pfPhone')?.value || '')
        if (!$('#pfConsent')?.checked || !/\p{L}/u.test(name) || !phone10) {
          if (errEl) errEl.textContent = trLocal('कृपया सही नाम और 10 अंकों का भारतीय मोबाइल नंबर डालें।', 'कृपया योग्य नाव आणि 10-अंकी नंबर भरा.', 'Enter a valid name and 10-digit Indian phone number.')
          return
        }
        if (local) {
          onJoined({ memberId: phone10, name, phone: '+91' + phone10, guest: false, acks: {}, days: {} })
          return
        }
        try {
          if (!auth) auth=await reconnect()
          if (!auth?.upsertMember) throw new Error('no-db')
          const mem = await auth.upsertMember({ name, phone: "" })
          localStorage.setItem('jaiMemberName', name)

          onJoined(mem)
        } catch {
          if (errEl) errEl.textContent = trLocal('डेटाबेस से जुड़ने में समस्या आई। कृपया पुनः प्रयास करें।', 'डेटाबेसशी जोडणी होऊ शकली नाही.', 'Database connection unavailable. Please retry.')
        }
      }

      if ($('#pfQuickJoin')) $('#pfQuickJoin').onclick = quickJoin

      if ($('#pfAnonJoin')) {
        $('#pfAnonJoin').onclick = async () => {
          try {
            if (!auth) auth=await reconnect()
            if (!local && !auth) throw Error('offline')
            const gid = 'guest_' + (crypto?.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Date.now().toString(36) + Math.random().toString(36).slice(2, 10))
            if (local || !auth?.upsertMember) {
              onJoined({ memberId: gid, name: trLocal('बिना नाम के जप', 'नावाशिवाय जप', 'Anonymous Jap'), phone: '', guest: true, acks: {}, days: {} })
              return
            }
            const mem = await auth.upsertMember({ name: trLocal('राम भक्त', 'राम भक्त', 'Ram Bhakt'), phone: '', guestId: gid })
            onJoined(mem)
          } catch {
            if (errEl) errEl.textContent = trLocal('अनाम सत्र शुरू करने में समस्या आई।', 'सत्र सुरू करण्यात अडचण.', 'Could not start anonymous session.')
          }
        }
      }

      const form = $('#pfOtpForm')
      if (form) {
        form.onsubmit = async e => {
          e.preventDefault()
          pendingName = String($('#pfName')?.value || '').replace(/\s+/g, ' ').trim().slice(0, 70)
          pendingPhone10 = normalizePhone10Local($('#pfPhone')?.value || '')
          if (!$('#pfConsent')?.checked) {
            if (errEl) errEl.textContent = trLocal('कृपया नियम सहमति बॉक्स चुनें।', 'कृपया संमती निवडा.', 'Please accept the consent checkbox.')
            return
          }
          if (!/\p{L}/u.test(pendingName) || !pendingPhone10) {
            if (errEl) errEl.textContent = trLocal('कृपया सही नाम और 10 अंकों का भारतीय मोबाइल नंबर डालें।', 'कृपया योग्य नाव आणि 10-अंकी नंबर भरा.', 'Enter a valid name and 10-digit Indian phone number.')
            return
          }
          if(form.dataset.busy)return
          if(!auth){form.dataset.busy='1';try{auth=await reconnect()}finally{delete form.dataset.busy}}
          if($('#pfSendOtp')?.disabled)return
          if(!auth?.sendPhoneOtp){errEl.textContent=trLocal('कनेक्शन उपलब्ध नहीं है। फिर प्रयास करें।','जोडणी उपलब्ध नाही. पुन्हा प्रयत्न करा.','Connection unavailable. Please retry.');return}
          if (!checkOtpRateLimit()) {
            if(errEl)errEl.textContent=trLocal('कृपया प्रतीक्षा करें। एक मिनट में १, १५ मिनट में ३ और २४ घंटे में ५ SMS की सीमा है।','कृपया थांबा. १ मिनिटात १, १५ मिनिटांत ३ आणि २४ तासांत ५ SMS ची मर्यादा आहे.','Please wait. Limit of 1 SMS per minute, 3 per 15 minutes and 5 per day on this browser.')
            return
          }
          const sendBtn = $('#pfSendOtp')
          if (sendBtn) sendBtn.disabled = true
          if (errEl) errEl.textContent = trLocal('सुरक्षित SMS OTP भेजा जा रहा है…', 'SMS OTP पाठवत आहे…', 'Sending SMS OTP…')
          try {
            if (!auth) auth=await reconnect()
            const container = document.getElementById('recaptcha-container')
            if (!auth?.sendPhoneOtp || !container) throw Object.assign(new Error('no-otp'), { code: 'auth/operation-not-allowed' })
            confirmation = await auth.sendPhoneOtp(pendingPhone10, container)
            checkOtpRateLimit(true)
            showStep2()
          } catch (err) {
            if (sendBtn) sendBtn.disabled = false
            const l = typeof lang !== 'undefined' ? lang : 'hi'
            const msg = auth?.mapAuthError ? auth.mapAuthError(err, l) : trLocal('SMS OTP अभी चालू नहीं है। कृपया "तुरंत जुड़ें (बिना OTP)" चुनें।', 'SMS OTP अद्याप सुरू नाही. लगेच सहभागी व्हा.', 'SMS OTP unavailable right now. Please use Quick Join.')
            if (errEl) errEl.textContent = msg
          }
        }
      }
    }

    const showStep2 = () => {
      let secs = 60
      modal(
        `<h2>${trLocal('6 अंकों का OTP डालें', '6-अंकी OTP भरा', 'Enter 6-Digit OTP')}</h2>` +
        `<p style="font-size:13px;color:#ffdca3">${maskPhone(pendingPhone10)}</p>` +
        `<form id="pfVerifyForm">` +
          `<input id="pfCode" class="pf-otp-input" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required placeholder="------">` +
          `<div id="pfVerErr" class="auth-err-text"></div>` +
          `<button type="submit" id="pfVerBtn">${trLocal('सत्यापित करें और शुरू करें', 'पडताळा व सुरू करा', 'Verify & Start')}</button>` +
          `<button type="button" id="pfResend" disabled>${trLocal(`पुनः भेजें (${secs}s)`, `पुन्हा पाठवा (${secs}s)`, `Resend (${secs}s)`)}</button>` +
          `<button type="button" id="pfBack">${trLocal('नंबर बदलें', 'नंबर बदला', 'Change number')}</button>` +
        `</form>`
      )
      cooldownTimer = setInterval(() => {
        secs -= 1
        const r = $('#pfResend')
        if (!r) return clearInterval(cooldownTimer)
        if (secs <= 0) {
          clearInterval(cooldownTimer)
          r.disabled = false
          r.textContent = trLocal('OTP पुनः भेजें', 'OTP पुन्हा पाठवा', 'Resend OTP')
        } else {
          r.textContent = trLocal(`पुनः भेजें (${secs}s)`, `पुन्हा पाठवा (${secs}s)`, `Resend (${secs}s)`)
        }
      }, 1000)

      if ($('#pfBack')) $('#pfBack').onclick = () => showStep1()
      if ($('#pfResend')) $('#pfResend').onclick = () => showStep1()
      const vf = $('#pfVerifyForm')
      if (vf) {
        vf.onsubmit = async e => {
          e.preventDefault()
          const code = String($('#pfCode')?.value || '').replace(/\D/g, '')
          const verErr = $('#pfVerErr')
          if ($('#pfVerBtn')) $('#pfVerBtn').disabled = true
          try {
            if(!confirmation.verified){await auth.confirmPhoneOtp(confirmation, code);confirmation.verified=true}
            const mem = await auth.upsertMember({ name: pendingName, phone: pendingPhone10 })
            localStorage.setItem('jaiMemberName', pendingName)

            clearInterval(cooldownTimer)
            onJoined(mem)
          } catch (err) {
            if ($('#pfVerBtn')) $('#pfVerBtn').disabled = false
            const l = typeof lang !== 'undefined' ? lang : 'hi'
            if(confirmation?.verified){if(verErr)verErr.textContent=trLocal('OTP सही है। खाता सहेजा नहीं गया। फिर प्रयास करें।','OTP बरोबर आहे. खाते जतन झाले नाही. पुन्हा प्रयत्न करा.','OTP verified. Profile save failed. Retry to finish.');return}
            if (verErr) verErr.textContent = auth?.mapAuthError ? auth.mapAuthError(err, l) : trLocal('गलत OTP। कृपया पुनः प्रयास करें।', 'चुकीचा OTP.', 'Invalid OTP code.')
          }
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
      `<div class="pf-cel-banner">॥ संकल्प पूर्ण हुआ ॥</div>` +
      `<h2>${trLocal('एक करोड़ राम नाम जप पूर्ण!', 'एक कोटी रामनाम जप पूर्ण!', 'One Crore Ram Naam Jap Complete!')}</h2>` +
      `<p>${fmt(total)} ${trLocal('सामूहिक जप पूर्ण हुए। जय श्री राम!', 'सामूहिक जप पूर्ण झाले. जय श्री राम!', 'collective Jap completed. Jai Shri Ram!')}</p>`
    )
  }

  return {
    idbPutDay,
    getLeaderboardConsent,
    openDashboard,
    openSankalp,
    openLeaderboard,
    openOtpModal,
    maybeCelebrateOneCrore,
    printCertificateSummary,
  }
})()
