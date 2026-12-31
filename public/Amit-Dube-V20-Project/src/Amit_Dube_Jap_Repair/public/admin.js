;(async function initAdmin() {
  const $ = id => document.getElementById(id)
  const status = $('admAuthStatus')
  let fbAuth = null
  let currentUser = null

  async function api(route, body) {
    const headers = { 'Content-Type': 'application/json' }
    if (currentUser) headers.Authorization = 'Bearer ' + (await currentUser.getIdToken())
    const opts = { method: body ? 'POST' : 'GET', headers, cache: 'no-store' }
    if (body) opts.body = JSON.stringify(body)
    const r = await fetch('/api/' + route, opts)
    const json = await r.json().catch(() => ({}))
    if (!r.ok) throw { status: r.status, error: json.error || 'Error' }
    return json
  }

  async function loadOverview() {
    const data = await api('admin/overview')
    $('admAuthCard').hidden = true
    $('admPanel').hidden = false

    const regs = data.registrations || []
    $('stKalash').textContent = String(regs.filter(x => x.kind === 'kalash').length)
    $('stVol').textContent = String(regs.filter(x => x.kind === 'volunteer').length)
    $('stEventJap').textContent = data.japTotals ? Number(data.japTotals.event).toLocaleString('en-IN') : '—'
    $('stPracJap').textContent = data.japTotals ? Number(data.japTotals.practice).toLocaleString('en-IN') : '—'

    const c = data.config || {}
    $('cVenue').value = c.venueAddress || ''
    $('cMaps').value = c.mapsUrl || ''
    $('cTimings').value = c.dailyTimings || ''
    $('cRail').value = c.railInfo || ''
    $('cParking').value = c.parkingInfo || ''
    $('cAccess').value = c.accessibilityInfo || ''
    $('cLive').value = c.livestreamUrl || ''
    $('cRec').value = c.recordingUrl || ''
    $('cMsg').value = c.dailyMessage || ''

    const annList = $('admAnnList')
    annList.replaceChildren()
    ;(data.announcements || []).forEach(a => {
      const box = document.createElement('div')
      box.className = 'adm-ann'
      const h = document.createElement('strong')
      h.textContent = a.title_hi
      const p = document.createElement('p')
      p.textContent = a.body_hi
      const del = document.createElement('button')
      del.type = 'button'
      del.className = 's-btn secondary'
      del.style.minHeight = '36px'
      del.style.padding = '4px 12px'
      del.textContent = 'हटाएँ'
      del.onclick = async () => {
        await api('admin/announcements/delete', { id: a.id })
        loadOverview()
      }
      box.append(h, p, del)
      annList.append(box)
    })

    const body = $('admRegBody')
    body.replaceChildren()
    regs.forEach(reg => {
      const tr = document.createElement('tr')
      const cells = [
        reg.kind === 'kalash' ? 'कलश' : 'सेवा',
        reg.full_name,
        reg.phone,
        reg.kind === 'kalash' ? `${reg.members} सदस्य` : reg.role,
      ]
      cells.forEach(v => {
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
        await api('admin/registrations/status', { id: reg.id, status: sel.value })
      }
      tdS.append(sel)
      tr.append(tdS)
      body.append(tr)
    })
  }

  async function onAuth(u) {
    currentUser = u
    if (!u) {
      $('admAuthCard').hidden = false
      $('admPanel').hidden = true
      return
    }
    try {
      await loadOverview()
    } catch (e) {
      $('admPanel').hidden = true
      $('admAuthCard').hidden = false
      status.textContent = e?.status === 403
        ? 'यह खाता प्रशासनिक अनुमति सूची (ADMIN_PHONES / ADMIN_EMAILS) में नहीं है।'
        : 'डेटा लोड नहीं हो सका। सर्वर और डेटाबेस कनेक्शन जाँचें।'
    }
  }

  try {
    const cfg = await fetch('/api/config', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null))
    if (!cfg || !cfg.apiKey || !cfg.projectId) {
      $('admConfigNote').textContent = 'प्रबंधन साइन-इन तभी उपलब्ध होगा जब FIREBASE_WEB_CONFIG, DATABASE_URL और ADMIN_PHONES / ADMIN_EMAILS पर्यावरण चर सेट किए जाएंगे।'
      return
    }
    $('admConfigNote').textContent = 'अपने अधिकृत मोबाइल नंबर (+91) से OTP द्वारा प्रवेश करें।'
    $('admLoginForm').hidden = false
    const authMod = await import('./auth.js')
    fbAuth = authMod.login(cfg, onAuth, lang)
  } catch {
    $('admConfigNote').textContent = 'सत्यापन सेवा अभी उपलब्ध नहीं है।'
  }

  $('admLoginForm').onsubmit = async e => {
    e.preventDefault()
    if (!fbAuth) return
    status.textContent = ''
    try {
      fbAuth.clear()
      await fbAuth.send($('admPhone').value.trim())
      $('admLoginForm').hidden = true
      $('admOtpForm').hidden = false
    } catch {
      status.textContent = 'OTP नहीं भेजा जा सका। मोबाइल नंबर जाँचें।'
    }
  }
  $('admOtpForm').onsubmit = async e => {
    e.preventDefault()
    try {
      await fbAuth.confirm($('admOtp').value.trim())
    } catch {
      status.textContent = 'गलत OTP कोड।'
    }
  }
  $('admSignOut').onclick = async () => {
    await fbAuth?.leave()
    currentUser = null
    $('admPanel').hidden = true
    $('admAuthCard').hidden = false
    $('admOtpForm').hidden = true
    $('admLoginForm').hidden = false
  }
  $('admCfgForm').onsubmit = async e => {
    e.preventDefault()
    try {
      await api('admin/event-config', {
        venueAddress: $('cVenue').value.trim(),
        mapsUrl: $('cMaps').value.trim(),
        dailyTimings: $('cTimings').value.trim(),
        railInfo: $('cRail').value.trim(),
        parkingInfo: $('cParking').value.trim(),
        accessibilityInfo: $('cAccess').value.trim(),
        livestreamUrl: $('cLive').value.trim(),
        recordingUrl: $('cRec').value.trim(),
        dailyMessage: $('cMsg').value.trim(),
      })
      $('admCfgStatus').className = 's-status ok'
      $('admCfgStatus').textContent = 'कॉन्फ़िगरेशन सहेजा गया।'
    } catch (err) {
      $('admCfgStatus').className = 's-status'
      $('admCfgStatus').textContent = err?.error || 'सहेजा नहीं जा सका।'
    }
  }
  $('admAnnForm').onsubmit = async e => {
    e.preventDefault()
    try {
      await api('admin/announcements', {
        titleHi: $('aTitleHi').value.trim(),
        bodyHi: $('aBodyHi').value.trim(),
        titleMr: $('aTitleMr').value.trim(),
        titleEn: $('aTitleEn').value.trim(),
      })
      e.target.reset()
      $('admAnnStatus').className = 's-status ok'
      $('admAnnStatus').textContent = 'सूचना जोड़ी गई।'
      loadOverview()
    } catch (err) {
      $('admAnnStatus').className = 's-status'
      $('admAnnStatus').textContent = err?.error || 'त्रुटि।'
    }
  }
})()
