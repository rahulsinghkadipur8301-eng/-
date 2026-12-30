;(async function initAdmin() {
  const $ = id => document.getElementById(id)
  const status = $('admAuthStatus')
  let fbAuth = null
  let allMembers = []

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

  function renderMembers(filter = '') {
    const body = $('admMembersBody')
    if (!body) return
    body.replaceChildren()
    const q = filter.trim().toLowerCase()
    const filtered = q
      ? allMembers.filter(
          m =>
            String(m.name || '').toLowerCase().includes(q) ||
            String(m.phone || '').toLowerCase().includes(q) ||
            String(m.memberId || '').toLowerCase().includes(q)
        )
      : allMembers

    if (!filtered.length) {
      const tr = document.createElement('tr')
      const td = document.createElement('td')
      td.colSpan = 7
      td.style.textAlign = 'center'
      td.style.padding = '18px'
      td.textContent = q ? 'कोई मिलान नहीं मिला।' : 'अभी तक कोई श्रद्धालु जप दर्ज नहीं है।'
      tr.append(td)
      body.append(tr)
      return
    }

    filtered.forEach(m => {
      const tr = document.createElement('tr')
      const vals = [
        m.isGuest ? (m.name || 'अनाम श्रद्धालु') + ' (अनाम)' : m.name || '—',
        m.phone || '—',
        fmt(m.totalJap),
        fmt(m.completedMalas),
        fmt(m.eventJap),
        fmt(m.practiceJap),
        fmtDate(m.updatedAtMs),
      ]
      vals.forEach((v, i) => {
        const td = document.createElement('td')
        if (i === 2 || i === 3) td.style.fontWeight = '700'
        td.textContent = String(v)
        tr.append(td)
      })
      body.append(tr)
    })
  }

  async function loadFirestoreOverview() {
    if (!fbAuth) return
    const [globals, members, regs] = await Promise.all([
      fbAuth.readGlobals().catch(() => ({ event: 0, practice: 0 })),
      fbAuth.listAllMembers(),
      fbAuth.listAllRegistrations().catch(() => []),
    ])
    allMembers = members || []

    if ($('admAuthCard')) $('admAuthCard').hidden = true
    if ($('admPanel')) $('admPanel').hidden = false

    const totalMalas = allMembers.reduce((s, m) => s + Number(m.completedMalas || 0), 0)
    if ($('stMembers')) $('stMembers').textContent = fmt(allMembers.length)
    if ($('stMalas')) $('stMalas').textContent = fmt(totalMalas)
    if ($('stEventJap')) $('stEventJap').textContent = fmt(globals?.event || 0)
    if ($('stPracJap')) $('stPracJap').textContent = fmt(globals?.practice || 0)
    if ($('stKalash')) $('stKalash').textContent = fmt(regs.filter(x => x.kind === 'kalash').length)
    if ($('stVol')) $('stVol').textContent = fmt(regs.filter(x => x.kind === 'volunteer').length)

    renderMembers($('admSearch')?.value || '')

    const body = $('admRegBody')
    if (body) {
      body.replaceChildren()
      if (!regs.length) {
        const tr = document.createElement('tr')
        const td = document.createElement('td')
        td.colSpan = 5
        td.style.textAlign = 'center'
        td.style.padding = '16px'
        td.textContent = 'अभी कोई पंजीकरण दर्ज नहीं है।'
        tr.append(td)
        body.append(tr)
      } else {
        regs.forEach(reg => {
          const tr = document.createElement('tr')
          ;[
            reg.kind === 'kalash' ? 'कलश' : 'सेवा',
            reg.full_name,
            reg.phone,
            reg.kind === 'kalash' ? `${reg.members} सदस्य` : reg.role,
          ].forEach(v => {
            const td = document.createElement('td')
            td.textContent = String(v)
            tr.append(td)
          })
          const tdS = document.createElement('td')
          const sel = document.createElement('select')
          sel.style.minHeight = '36px'
          ;['pending', 'confirmed', 'cancelled'].forEach(st => {
            const o = document.createElement('option')
            o.value = st
            o.textContent = st
            o.selected = reg.status === st
            sel.append(o)
          })
          sel.onchange = async () => {
            await fbAuth.updateRegistrationStatus(reg.id, sel.value)
          }
          tdS.append(sel)
          tr.append(tdS)
          body.append(tr)
        })
      }
    }
  }

  async function onAuth(u) {
    if (!u) {
      if ($('admAuthCard')) $('admAuthCard').hidden = false
      if ($('admPanel')) $('admPanel').hidden = true
      return
    }
    try {
      await loadFirestoreOverview()
      if (status) status.textContent = ''
    } catch {
      if ($('admPanel')) $('admPanel').hidden = true
      if ($('admAuthCard')) $('admAuthCard').hidden = false
      if (status) {
        status.textContent =
          'यह Google खाता (' +
          (u.email || '') +
          ') अधिकृत व्यवस्थापक सूची में नहीं है। कृपया अधिकृत खाते से लॉग इन करें।'
      }
    }
  }

  try {
    let cfg = await fetch('/api/config', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    if (!cfg || !cfg.apiKey) {
      cfg = await fetch('./firebase-applet-config.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    }
    if (!cfg || !cfg.apiKey || !cfg.projectId) {
      if ($('admConfigNote')) $('admConfigNote').textContent = 'Firebase कॉन्फ़िगरेशन उपलब्ध नहीं है।'
      if ($('admGoogleBtn')) $('admGoogleBtn').disabled = true
      return
    }
    if ($('admConfigNote')) $('admConfigNote').textContent = 'सीधे अधिकृत Google खाते से प्रवेश करें — कोई OTP आवश्यक नहीं है।'
    const authMod = await import('./auth.js')
    fbAuth = authMod.login(cfg, onAuth, lang)
  } catch {
    if ($('admConfigNote')) $('admConfigNote').textContent = 'सत्यापन सेवा अभी उपलब्ध नहीं है।'
  }

  if ($('admGoogleBtn')) {
    $('admGoogleBtn').onclick = async () => {
      if (!fbAuth) return
      if (status) status.textContent = 'Google साइन-इन खुल रहा है…'
      try {
        await fbAuth.signInGoogle()
      } catch (err) {
        if (status) {
          status.textContent =
            err?.code === 'auth/unauthorized-domain'
              ? 'इस डोमेन को Firebase Console → Authentication → Settings → Authorized domains में जोड़ें।'
              : 'साइन-इन रद्द या विफल रहा। कृपया पुनः प्रयास करें।'
        }
      }
    }
  }

  if ($('admSignOut')) {
    $('admSignOut').onclick = async () => {
      await fbAuth?.leave()
      if ($('admPanel')) $('admPanel').hidden = true
      if ($('admAuthCard')) $('admAuthCard').hidden = false
    }
  }

  if ($('admRefreshBtn')) {
    $('admRefreshBtn').onclick = () => {
      loadFirestoreOverview().catch(() => {})
    }
  }

  if ($('admSearch')) {
    $('admSearch').oninput = e => renderMembers(e.target.value)
  }

  if ($('admExportCsv')) {
    $('admExportCsv').onclick = () => {
      const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'
      const header = ['Name', 'Phone', 'Guest', 'Total Jap', 'Completed Malas', 'Event Jap', 'Practice Jap', 'Last Updated IST']
      const lines = [header.join(',')]
      allMembers.forEach(m => {
        lines.push([
          esc(m.name),
          esc(m.phone),
          m.isGuest ? 'Yes' : 'No',
          m.totalJap,
          m.completedMalas,
          m.eventJap,
          m.practiceJap,
          esc(fmtDate(m.updatedAtMs)),
        ].join(','))
      })
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'ram-naam-jap-members.csv'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }
})()
