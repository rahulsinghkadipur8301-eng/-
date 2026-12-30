;(async function initVerify() {
  const $ = id => document.getElementById(id)
  const fmt = n => Number(n || 0).toLocaleString('en-IN')
  const params = new URLSearchParams(location.search)
  const initialId = String(params.get('id') || '').trim().toUpperCase()
  if ($('verInput') && initialId) $('verInput').value = initialId

  let fb = null
  try {
    let cfg = await fetch('/api/config', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    if (!cfg || !cfg.apiKey) {
      cfg = await fetch('./firebase-applet-config.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
    }
    if (cfg?.apiKey && cfg?.projectId) {
      const mod = await import('./auth.js')
      fb = mod.login(cfg, () => {}, 'hi')
    }
  } catch {}

  async function lookup(rawId) {
    const out = $('verResult')
    if (!out) return
    out.replaceChildren()
    const id = String(rawId || '').trim().toUpperCase()
    if (!id || !/^RNJ-[A-Z0-9-]{8,40}$/.test(id)) {
      const p = document.createElement('p')
      p.style.color = '#8f1d1d'
      p.style.fontWeight = '700'
      p.textContent = 'अमान्य प्रमाण पत्र आईडी। कृपया QR स्कैन करें या सही RNJ- आईडी दर्ज करें।'
      out.append(p)
      return
    }
    if (!fb?.getCertificateById) {
      out.textContent = 'सत्यापन सेवा अभी उपलब्ध नहीं है।'
      return
    }
    out.textContent = 'जाँच जारी है…'
    try {
      const cert = await fb.getCertificateById(id)
      out.replaceChildren()
      if (!cert) {
        const p = document.createElement('p')
        p.style.color = '#8f1d1d'
        p.style.fontWeight = '700'
        p.textContent = 'इस आईडी का कोई प्रमाण पत्र नहीं मिला।'
        out.append(p)
        return
      }
      const badge = document.createElement('span')
      const revoked = cert.status === 'revoked'
      badge.className = `adm-badge ${revoked ? 'cancelled' : 'confirmed'}`
      badge.textContent = revoked ? 'निरस्त (REVOKED)' : 'सत्यापित एवं वैध (VALID)'
      const title = document.createElement('h2')
      title.style.margin = '10px 0 6px'
      title.textContent = cert.displayName || 'राम भक्त'
      const details = document.createElement('p')
      details.textContent = `माइलस्टोन: ${fmt(cert.milestoneMalas)} माला · कुल जाप: ${fmt(cert.totalJap)} · जारी तिथि: ${cert.issuedDate || '—'} · आईडी: ${cert.certId}`
      out.append(badge, title, details)
    } catch {
      out.textContent = 'सत्यापन में त्रुटि हुई। कृपया पुनः प्रयास करें।'
    }
  }

  $('verForm')?.addEventListener('submit', e => {
    e.preventDefault()
    lookup($('verInput')?.value || '')
  })

  if (initialId) lookup(initialId)
  else if ($('verResult')) $('verResult').textContent = 'ऊपर प्रमाण पत्र आईडी दर्ज करें।'
})()
