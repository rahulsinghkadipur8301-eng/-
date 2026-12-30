;(async function initAdmin() {
  const $ = id => document.getElementById(id)
  const status = $('admAuthStatus')
  const GOAL = 10_000_000
  const PAGE_SIZE = 25
  const MILESTONES = [11, 21, 51, 108, 501, 1008]

  let fbAuth = null
  let allMembers = []
  let filteredMembers = []
  let page = 0
  let currentCerts = []
  let currentLb = []
  let currentAnns = []
  let currentRegs = []
  let currentLogs = []
  let activeConfirmKey = ''
  let toastTimer = null

  const fmt = n => Number(n || 0).toLocaleString('en-IN')
  const fmtDate = ms => {
    if (!ms) return '—'
    try {
      return new Date(ms).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return '—'
    }
  }

  function maskPhone(raw) {
    const s = String(raw || '').replace(/[\s()-]/g, '')
    const digits = s.replace(/^(?:\+91|91)(?=\d{10}$)/, '')
    if (/^[6-9]\d{9}$/.test(digits)) return '+91 XXXXX X' + digits.slice(6)
    return raw ? String(raw) : '—'
  }

  function csvSafeCell(v) {
    let s = String(v ?? '')
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
    return '"' + s.replace(/"/g, '""') + '"'
  }

  function showToast(msg, isErr = false) {
    const el = $('admToast')
    if (!el) return
    el.hidden = false
    el.textContent = msg
    el.style.color = isErr ? '#8f1d1d' : '#125a34'
    el.style.background = isErr ? '#fbeaea' : '#e6f6ed'
    el.style.borderColor = isErr ? '#e2a3a3' : '#9ad4b5'
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { el.hidden = true }, 3600)
  }

  function el(tag, props = {}, text = '') {
    const node = document.createElement(tag)
    Object.entries(props).forEach(([k, v]) => {
      if (k === 'className') node.className = v
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v)
      else node.setAttribute(k, String(v))
    })
    if (text) node.textContent = text
    return node
  }

  function setTab(name) {
    document.querySelectorAll('.adm-tab').forEach(btn => {
      const on = btn.dataset.tab === name
      btn.classList.toggle('is-active', on)
      btn.setAttribute('aria-selected', on ? 'true' : 'false')
    })
    document.querySelectorAll('.adm-pane').forEach(pane => {
      pane.hidden = pane.dataset.pane !== name
    })
  }

  document.querySelectorAll('.adm-tab').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab))
  })

  function applyMemberFilters() {
    const q = String($('admSearch')?.value || '').trim().toLowerCase()
    const kind = $('admFilterType')?.value || 'all'
    filteredMembers = allMembers.filter(m => {
      if (kind === 'verified' && m.isGuest) return false
      if (kind === 'guest' && !m.isGuest) return false
      if (!q) return true
      return (
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.phone || '').toLowerCase().includes(q) ||
        String(m.memberId || '').toLowerCase().includes(q)
      )
    })
    const maxPage = Math.max(0, Math.ceil(filteredMembers.length / PAGE_SIZE) - 1)
    if (page > maxPage) page = maxPage
    renderMembersPage()
  }

  function renderMembersPage() {
    const body = $('admMembersBody')
    if (!body) return
    body.replaceChildren()
    const mask = !!$('admMaskPhones')?.checked
    const start = page * PAGE_SIZE
    const slice = filteredMembers.slice(start, start + PAGE_SIZE)

    if (!slice.length) {
      const tr = el('tr')
      tr.append(el('td', { colSpan: 7, style: { textAlign: 'center', padding: '18px' } }, 'कोई मिलान नहीं मिला।'))
      body.append(tr)
    } else {
      slice.forEach(m => {
        const tr = el('tr')
        const phoneText = m.isGuest ? 'अनाम' : mask ? maskPhone(m.phone) : m.phone || '—'
        const vals = [
          m.isGuest ? `${m.name || 'अनाम श्रद्धालु'} (अनाम)` : m.name || '—',
          phoneText,
          fmt(m.totalJap),
          fmt(m.completedMalas),
          fmt(m.eventJap),
          fmt(m.practiceJap),
          fmtDate(m.updatedAtMs),
        ]
        vals.forEach((v, i) => tr.append(el('td', i === 2 || i === 3 ? { style: { fontWeight: '700' } } : {}, String(v))))
        body.append(tr)
      })
    }

    const total = filteredMembers.length
    const shownEnd = Math.min(total, start + slice.length)
    if ($('admPageInfo')) $('admPageInfo').textContent = total ? `${start + 1}–${shownEnd} / ${fmt(total)} रिकॉर्ड` : '0 रिकॉर्ड'
    if ($('admPrevPage')) $('admPrevPage').disabled = page <= 0
    if ($('admNextPage')) $('admNextPage').disabled = start + PAGE_SIZE >= total
  }

  function renderAnalytics() {
    const chartBox = $('admTopChart')
    if (chartBox) {
      chartBox.replaceChildren()
      const top = allMembers.slice(0, 10)
      if (!top.length) {
        chartBox.append(el('p', { className: 's-muted' }, 'अभी पर्याप्त डेटा नहीं है।'))
      } else {
        const maxVal = Math.max(1, ...top.map(x => Number(x.totalJap || 0)))
        const svgNS = 'http://www.w3.org/2000/svg'
        const rowH = 30
        const svg = document.createElementNS(svgNS, 'svg')
        svg.setAttribute('viewBox', `0 0 560 ${top.length * rowH + 16}`)
        svg.setAttribute('class', 'adm-svg-chart')
        top.forEach((m, idx) => {
          const y = idx * rowH + 10
          const val = Number(m.totalJap || 0)
          const w = Math.max(4, Math.round((val / maxVal) * 320))
          const label = document.createElementNS(svgNS, 'text')
          label.setAttribute('x', '0'); label.setAttribute('y', String(y + 15))
          label.setAttribute('fill', '#2d1c16'); label.setAttribute('font-size', '12')
          label.textContent = `${idx + 1}. ${(m.name || 'भक्त').slice(0, 18)}`
          const bg = document.createElementNS(svgNS, 'rect')
          bg.setAttribute('x', '165'); bg.setAttribute('y', String(y + 3))
          bg.setAttribute('width', '320'); bg.setAttribute('height', '16'); bg.setAttribute('rx', '4'); bg.setAttribute('fill', '#f3e7d2')
          const bar = document.createElementNS(svgNS, 'rect')
          bar.setAttribute('x', '165'); bar.setAttribute('y', String(y + 3))
          bar.setAttribute('width', String(w)); bar.setAttribute('height', '16'); bar.setAttribute('rx', '4')
          bar.setAttribute('fill', idx === 0 ? '#a83e0e' : idx === 1 ? '#c77c1f' : '#6c182c')
          const num = document.createElementNS(svgNS, 'text')
          num.setAttribute('x', '494'); num.setAttribute('y', String(y + 15))
          num.setAttribute('fill', '#4b1121'); num.setAttribute('font-size', '12'); num.setAttribute('font-weight', '700')
          num.textContent = fmt(val)
          svg.append(label, bg, bar, num)
        })
        chartBox.append(svg)
      }
    }
    const mGrid = $('admMilestoneGrid')
    if (mGrid) {
      mGrid.replaceChildren()
      MILESTONES.forEach(ms => {
        const count = allMembers.filter(m => Number(m.completedMalas || 0) >= ms).length
        const card = el('div', { className: 'adm-stat' })
        card.append(el('b', {}, fmt(count)), el('span', {}, `${fmt(ms)}+ माला पूर्ण`))
        mGrid.append(card)
      })
    }
  }

  function renderLeaderboard() {
    const body = $('admLbBody')
    if (!body) return
    body.replaceChildren()
    if (!currentLb.length) {
      const tr = el('tr')
      tr.append(el('td', { colSpan: 6, style: { textAlign: 'center', padding: '16px' } }, 'अभी लीडरबोर्ड पर कोई सहमति वाली प्रविष्टि नहीं है।'))
      body.append(tr)
      return
    }
    currentLb.forEach(row => {
      const tr = el('tr')
      tr.append(el('td', {}, row.displayName || 'राम भक्त'))
      tr.append(el('td', { style: { fontWeight: '700' } }, fmt(row.totalJap)))
      tr.append(el('td', {}, fmt(row.completedMalas)))
      tr.append(el('td', {}, fmt(row.todayJap)))
      tr.append(el('td', {}, row.verified ? 'सत्यापित' : 'सक्रिय'))
      const tdAct = el('td')
      const key = `lb:${row.id}`
      const btn = el('button', { type: 'button', className: 'adm-mini-btn danger' }, activeConfirmKey === key ? 'पुष्टि: हटाएँ?' : 'हटाएँ')
      btn.onclick = async () => {
        if (activeConfirmKey !== key) { activeConfirmKey = key; renderLeaderboard(); return }
        activeConfirmKey = ''
        try {
          await fbAuth.withdrawLeaderboardConsent(row.id)
          await fbAuth.appendAuditLog('leaderboard_remove', `Removed ${row.id} (${row.displayName})`)
          showToast('लीडरबोर्ड प्रविष्टि हटाई गई।')
          await loadFirestoreOverview()
        } catch {
          showToast('प्रविष्टि हटाने में त्रुटि।', true)
        }
      }
      tdAct.append(btn); tr.append(tdAct); body.append(tr)
    })
  }

  function renderCertificates() {
    const body = $('admCertBody')
    if (!body) return
    body.replaceChildren()
    if (!currentCerts.length) {
      const tr = el('tr')
      tr.append(el('td', { colSpan: 7, style: { textAlign: 'center', padding: '16px' } }, 'अभी कोई डिजिटल प्रमाण पत्र जारी नहीं हुआ है।'))
      body.append(tr)
      return
    }
    currentCerts.forEach(c => {
      const tr = el('tr')
      const tdId = el('td')
      tdId.append(el('a', { href: `verify.html?id=${encodeURIComponent(c.certId || c.id)}`, className: 'adm-link' }, c.certId || c.id))
      tr.append(tdId, el('td', {}, c.displayName || 'राम भक्त'), el('td', {}, `${fmt(c.milestoneMalas)} माला`), el('td', {}, fmt(c.totalJap)), el('td', {}, c.issuedDate || fmtDate(c.createdAtMs)))
      const isRev = c.status === 'revoked'
      const tdSt = el('td')
      tdSt.append(el('span', { className: `adm-badge ${isRev ? 'cancelled' : 'confirmed'}` }, isRev ? 'निरस्त' : 'वैध'))
      tr.append(tdSt)
      const tdAct = el('td')
      if (!isRev) {
        const key = `cert:${c.certId || c.id}`
        const btn = el('button', { type: 'button', className: 'adm-mini-btn danger' }, activeConfirmKey === key ? 'पुष्टि: निरस्त?' : 'निरस्त करें')
        btn.onclick = async () => {
          if (activeConfirmKey !== key) { activeConfirmKey = key; renderCertificates(); return }
          activeConfirmKey = ''
          try {
            await fbAuth.revokeCertificate(c.certId || c.id)
            await fbAuth.appendAuditLog('certificate_revoke', `Revoked ${c.certId || c.id}`)
            showToast('प्रमाण पत्र निरस्त किया गया।')
            await loadFirestoreOverview()
          } catch {
            showToast('निरस्त करने में त्रुटि।', true)
          }
        }
        tdAct.append(btn)
      } else {
        tdAct.textContent = '—'
      }
      tr.append(tdAct); body.append(tr)
    })
  }

  function renderAnnouncements() {
    const list = $('admAnnList')
    if (!list) return
    list.replaceChildren()
    if (!currentAnns.length) {
      list.append(el('p', { className: 's-muted' }, 'अभी कोई सार्वजनिक घोषणा नहीं है।'))
      return
    }
    currentAnns.forEach(a => {
      const box = el('div', { className: 'adm-ann' })
      const head = el('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' } })
      head.append(el('strong', {}, a.title || 'घोषणा'))
      const del = el('button', { type: 'button', className: 'adm-mini-btn danger' }, 'हटाएँ')
      del.onclick = async () => {
        try {
          await fbAuth.deleteAnnouncement(a.id)
          await fbAuth.appendAuditLog('announcement_delete', String(a.title || a.id))
          showToast('घोषणा हटाई गई।')
          await loadFirestoreOverview()
        } catch {
          showToast('घोषणा हटाने में त्रुटि।', true)
        }
      }
      head.append(del)
      box.append(head, el('p', { style: { margin: '6px 0 4px', fontSize: '14px' } }, a.body || ''), el('small', { className: 's-muted' }, fmtDate(a.createdAtMs)))
      list.append(box)
    })
  }

  function renderRegistrations() {
    const body = $('admRegBody')
    if (!body) return
    body.replaceChildren()
    if ($('stKalash')) $('stKalash').textContent = fmt(currentRegs.filter(x => x.kind === 'kalash').length)
    if ($('stVol')) $('stVol').textContent = fmt(currentRegs.filter(x => x.kind === 'volunteer').length)
    if (!currentRegs.length) {
      const tr = el('tr')
      tr.append(el('td', { colSpan: 5, style: { textAlign: 'center', padding: '16px' } }, 'अभी कोई पंजीकरण दर्ज नहीं है।'))
      body.append(tr)
      return
    }
    currentRegs.forEach(reg => {
      const tr = el('tr')
      ;[reg.kind === 'kalash' ? 'कलश' : 'सेवा', reg.full_name, maskPhone(reg.phone), reg.kind === 'kalash' ? `${reg.members} सदस्य` : reg.role]
        .forEach(v => tr.append(el('td', {}, String(v))))
      const tdS = el('td')
      const sel = el('select', { style: { minHeight: '36px' } })
      ;['pending', 'confirmed', 'cancelled'].forEach(st => {
        const o = el('option', { value: st }, st)
        o.selected = reg.status === st
        sel.append(o)
      })
      sel.onchange = async () => {
        await fbAuth.updateRegistrationStatus(reg.id, sel.value)
        await fbAuth.appendAuditLog('registration_status', `${reg.id} → ${sel.value}`)
        showToast('पंजीकरण स्थिति अपडेट हुई।')
      }
      tdS.append(sel); tr.append(tdS); body.append(tr)
    })
  }

  function renderHealthAndAudit(serverHealth, presenceCount) {
    const grid = $('admHealthGrid')
    if (grid) {
      grid.replaceChildren()
      ;[
        ['Firestore DB', 'जुड़ा हुआ (लाइव)'],
        ['Server /api/health', serverHealth?.ok ? 'ऑनलाइन' : 'उपलब्ध नहीं'],
        ['Postgres Pool', serverHealth?.dbConfigured ? (serverHealth.dbReachable ? 'सक्रिय' : 'अनुपलब्ध') : 'कॉन्फ़िगर नहीं'],
        ['सक्रिय सत्र (2 मि.)', presenceCount === null ? '—' : fmt(presenceCount)],
        ['कुल ऑडिट प्रविष्टियाँ', fmt(currentLogs.length)],
        ['उच्च-जप समीक्षा ध्वज', fmt(allMembers.filter(m => Number(m.totalJap || 0) >= 50000).length)],
      ].forEach(([label, val]) => {
        const card = el('div', { className: 'adm-stat' })
        card.append(el('b', { style: { fontSize: '18px' } }, val), el('span', {}, label))
        grid.append(card)
      })
    }
    const susBox = $('admSuspiciousBox')
    if (susBox) {
      const flagged = allMembers.filter(m => Number(m.totalJap || 0) >= 50000)
      susBox.replaceChildren()
      if (!flagged.length) susBox.textContent = 'कोई असामान्य रूप से उच्च जप खाता (≥50,000) नहीं मिला।'
      else flagged.forEach(m => susBox.append(el('div', { className: 'adm-ann' }, `${m.name || 'अनाम'} (${m.isGuest ? 'अनाम' : maskPhone(m.phone)}) — ${fmt(m.totalJap)} जप · ${fmt(m.completedMalas)} माला`)))
    }
    const body = $('admAuditBody')
    if (body) {
      body.replaceChildren()
      if (!currentLogs.length) {
        const tr = el('tr')
        tr.append(el('td', { colSpan: 4, style: { textAlign: 'center', padding: '14px' } }, 'अभी कोई प्रशासनिक कार्रवाई दर्ज नहीं है।'))
        body.append(tr)
      } else {
        currentLogs.forEach(log => {
          const tr = el('tr')
          tr.append(el('td', {}, fmtDate(log.createdAtMs)), el('td', { style: { fontWeight: '700' } }, log.action || '—'), el('td', {}, log.detail || '—'), el('td', {}, log.actorEmail || '—'))
          body.append(tr)
        })
      }
    }
  }

  async function loadFirestoreOverview() {
    if (!fbAuth) return
    const [globals, members, regs, lb, certs, anns, logs, presenceCount, serverHealth] = await Promise.all([
      fbAuth.readGlobals().catch(() => ({ event: 0, practice: 0 })),
      fbAuth.listAllMembers(),
      fbAuth.listAllRegistrations().catch(() => []),
      fbAuth.getPublicLeaderboard('all', 50).catch(() => []),
      fbAuth.listAllCertificates().catch(() => []),
      fbAuth.listAnnouncements().catch(() => []),
      fbAuth.listAuditLogs(50).catch(() => []),
      fbAuth.countRecentPresence(120000).catch(() => null),
      fetch('/api/health', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null),
    ])

    allMembers = members || []
    currentRegs = regs || []
    currentLb = lb || []
    currentCerts = certs || []
    currentAnns = anns || []
    currentLogs = logs || []

    if ($('admAuthCard')) $('admAuthCard').hidden = true
    if ($('admPanel')) $('admPanel').hidden = false
    if ($('admLastRefresh')) $('admLastRefresh').textContent = 'अंतिम ताज़ा: ' + fmtDate(Date.now())

    const combined = Number(globals?.event || 0) + Number(globals?.practice || 0)
    const pct = Math.min(100, (combined / GOAL) * 100)
    const remaining = Math.max(0, GOAL - combined)
    if ($('stGoalPct')) $('stGoalPct').textContent = pct.toFixed(2) + '%'
    if ($('stGoalFill')) $('stGoalFill').style.width = pct.toFixed(2) + '%'
    if ($('stGoalCombined')) $('stGoalCombined').textContent = `${fmt(combined)} / ${fmt(GOAL)}`
    if ($('stGoalRemaining')) $('stGoalRemaining').textContent = `शेष: ${fmt(remaining)}`
    if ($('stEventJap')) $('stEventJap').textContent = fmt(combined)
    if ($('stCollectiveMalas')) $('stCollectiveMalas').textContent = fmt(Math.floor(combined / 108))
    if ($('stMembers')) $('stMembers').textContent = fmt(allMembers.length)
    if ($('stActiveNow')) $('stActiveNow').textContent = presenceCount === null ? '—' : fmt(presenceCount)
    if ($('stVerified')) $('stVerified').textContent = fmt(allMembers.filter(m => !m.isGuest).length)
    if ($('stGuests')) $('stGuests').textContent = fmt(allMembers.filter(m => m.isGuest).length)
    if ($('stMalas')) $('stMalas').textContent = fmt(allMembers.reduce((s, m) => s + Number(m.completedMalas || 0), 0))
    if ($('stCertCount')) $('stCertCount').textContent = fmt(currentCerts.length)

    applyMemberFilters()
    renderAnalytics()
    renderLeaderboard()
    renderCertificates()
    renderAnnouncements()
    renderRegistrations()
    renderHealthAndAudit(serverHealth, presenceCount)
  }

  async function onAuth(u) {
    if (!u) {
      if ($('admAuthCard')) $('admAuthCard').hidden = false
      if ($('admPanel')) $('admPanel').hidden = true
      return
    }
    if ($('admActorEmail')) $('admActorEmail').textContent = u.email || 'अधिकृत व्यवस्थापक'
    try {
      await loadFirestoreOverview()
      if (status) status.textContent = ''
    } catch {
      if ($('admPanel')) $('admPanel').hidden = true
      if ($('admAuthCard')) $('admAuthCard').hidden = false
      if (status) status.textContent = `यह Google खाता (${u.email || ''}) अधिकृत व्यवस्थापक सूची में नहीं है।`
    }
  }

  try {
    let cfg = await fetch('/api/config', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    if (!cfg || !cfg.apiKey) cfg = await fetch('./firebase-applet-config.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    if (!cfg || !cfg.apiKey || !cfg.projectId) {
      if ($('admConfigNote')) $('admConfigNote').textContent = 'Firebase कॉन्फ़िगरेशन उपलब्ध नहीं है।'
      if ($('admGoogleBtn')) $('admGoogleBtn').disabled = true
      return
    }
    if ($('admConfigNote')) $('admConfigNote').textContent = 'अधिकृत Google खाते से सुरक्षित लॉग इन करें।'
    const authMod = await import('./auth.js')
    fbAuth = authMod.login(cfg, onAuth, typeof lang !== 'undefined' ? lang : 'hi')
  } catch {
    if ($('admConfigNote')) $('admConfigNote').textContent = 'सत्यापन सेवा अभी उपलब्ध नहीं है।'
  }

  $('admGoogleBtn')?.addEventListener('click', async () => {
    if (!fbAuth) return
    if (status) status.textContent = 'Google साइन-इन खुल रहा है…'
    try {
      await fbAuth.signInGoogle()
    } catch (err) {
      if (status) status.textContent = err?.code === 'auth/unauthorized-domain' ? 'इस डोमेन को Firebase Console → Authorized domains में जोड़ें।' : 'साइन-इन रद्द या विफल रहा।'
    }
  })

  $('admSignOut')?.addEventListener('click', async () => {
    await fbAuth?.leave()
    if ($('admPanel')) $('admPanel').hidden = true
    if ($('admAuthCard')) $('admAuthCard').hidden = false
  })

  $('admRefreshBtn')?.addEventListener('click', () => {
    loadFirestoreOverview().then(() => showToast('डेटा ताज़ा हो गया।')).catch(() => showToast('ताज़ा करने में त्रुटि।', true))
  })
  $('admSearch')?.addEventListener('input', () => { page = 0; applyMemberFilters() })
  $('admFilterType')?.addEventListener('change', () => { page = 0; applyMemberFilters() })
  $('admMaskPhones')?.addEventListener('change', renderMembersPage)
  $('admPrevPage')?.addEventListener('click', () => { if (page > 0) { page--; renderMembersPage() } })
  $('admNextPage')?.addEventListener('click', () => { if ((page + 1) * PAGE_SIZE < filteredMembers.length) { page++; renderMembersPage() } })

  $('admExportCsv')?.addEventListener('click', () => {
    const header = ['Name', 'Phone', 'Guest', 'Total Jap', 'Completed Malas', 'Sankalp Jap', 'Practice Jap', 'Last Updated IST']
    const lines = [header.map(csvSafeCell).join(',')]
    const mask = !!$('admMaskPhones')?.checked
    filteredMembers.forEach(m => {
      lines.push([
        csvSafeCell(m.name),
        csvSafeCell(m.isGuest ? '' : mask ? maskPhone(m.phone) : m.phone),
        csvSafeCell(m.isGuest ? 'Yes' : 'No'),
        csvSafeCell(m.totalJap),
        csvSafeCell(m.completedMalas),
        csvSafeCell(m.eventJap),
        csvSafeCell(m.practiceJap),
        csvSafeCell(fmtDate(m.updatedAtMs)),
      ].join(','))
    })
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'ram-naam-jap-members.csv'
    document.body.append(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    fbAuth?.appendAuditLog('csv_export', `Exported ${filteredMembers.length} rows (masked=${mask})`)
  })

  $('admAnnForm')?.addEventListener('submit', async e => {
    e.preventDefault()
    if (!fbAuth) return
    const title = String($('admAnnTitle')?.value || '').trim()
    const body = String($('admAnnBody')?.value || '').trim()
    if (!title || !body) return
    try {
      await fbAuth.createAnnouncement({ title, body })
      await fbAuth.appendAuditLog('announcement_create', title)
      $('admAnnForm').reset()
      showToast('घोषणा प्रकाशित की गई।')
      await loadFirestoreOverview()
    } catch {
      showToast('घोषणा सहेजने में त्रुटि।', true)
    }
  })
})()
