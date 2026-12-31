/* V17 Authoritative Visual Upgrades for Home, Menu (13-Menu), Contact (12-Contact) & Gallery (14-Gallery) */
(function initV17SiteChrome() {
  const page = document.body.dataset.page || ''
  if (!page) return

  const header = document.querySelector('.s-header')
  const drawer = document.getElementById('sDrawer')
  const contactDlg = document.getElementById('sContactDlg')
  const langTouch = document.getElementById('sLangTouch')

  // Upgrade language toggle to clean V17 segmented capsule on inner pages where wide enough, or crisp pill
  if (header && langTouch) {
    const seg = document.createElement('div')
    seg.className = 'v17-lang-seg'
    seg.setAttribute('role', 'group')
    seg.setAttribute('aria-label', tr('भाषा चुनें', 'भाषा निवडा', 'Select language'))
    const langs = [['hi', 'हिन्दी'], ['mr', 'मराठी'], ['en', 'EN']]
    langs.forEach(([code, label], idx) => {
      if (idx > 0) {
        const sep = document.createElement('span')
        sep.className = 'v17-sep'
        sep.setAttribute('aria-hidden', 'true')
        sep.textContent = '|'
        seg.append(sep)
      }
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.setAttribute('aria-pressed', String(lang === code))
      if (lang === code) b.classList.add('is-on')
      b.onclick = () => {
        if (lang !== code) {
          localStorage.language = code
          location.reload()
        }
      }
      seg.append(b)
    })
    langTouch.replaceWith(seg)
  }

  // Upgrade Hamburger Drawer to match 13-Menu.webp
  if (drawer) {
    const cur = id => (page === id ? ' aria-current="page"' : '')
    const ico = {
      home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
      about: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.6 3.6-6 8-6s8 2.4 8 6"/></svg>',
      seva: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 19c0-2.8 2.9-4.8 6.5-4.8s6.5 2 6.5 4.8M15 14.5c2.6.2 5 1.8 5 4.2"/></svg>',
      katha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v4M8 9l4-4 4 4M4 13l4-4 4 4 4-4 4 4M3 20h18M5 20v-7M19 20v-7M9.5 20v-4.5a2.5 2.5 0 0 1 5 0V20"/></svg>',
      gallery: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5.5-5.5 4 4 3-3L21 17"/><circle cx="16" cy="8.5" r="1.2"/></svg>',
      contact: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.66 2.62a2 2 0 0 1-.45 2.11L8.91 10.75a16 16 0 0 0 6.34 6.34l1.3-1.3a2 2 0 0 1 2.11-.45c.84.32 1.72.54 2.62.66A2 2 0 0 1 22 16.92z"/></svg>',
      chev: '<svg class="v17-mchev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
      mala: '<svg class="v17-menu-mala" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="24" r="2" fill="currentColor" stroke="none"/><circle cx="20.4" cy="23" r="1.8" fill="currentColor" stroke="none"/><circle cx="24" cy="20" r="1.8" fill="currentColor" stroke="none"/><circle cx="26" cy="15.8" r="1.8" fill="currentColor" stroke="none"/><circle cx="25.6" cy="11.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="23" cy="7.4" r="1.8" fill="currentColor" stroke="none"/><circle cx="18.5" cy="5.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="13.5" cy="5.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="9" cy="7.4" r="1.8" fill="currentColor" stroke="none"/><circle cx="6.4" cy="11.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="6" cy="15.8" r="1.8" fill="currentColor" stroke="none"/><circle cx="8" cy="20" r="1.8" fill="currentColor" stroke="none"/><circle cx="11.6" cy="23" r="1.8" fill="currentColor" stroke="none"/><path d="M16 25.5v4.5M13.5 30l2.5-3.2 2.5 3.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    }
    drawer.classList.add('v17-menu-sheet')
    const largeOn = typeof isLargeTextEnabled === 'function' ? isLargeTextEnabled() : false
    drawer.innerHTML =
      '<div class="v17-menu-list">' +
        '<a href="index.html"' + cur('home') + '>' + ico.home + '<span>' + tr('मुखपृष्ठ', 'होम', 'Home') + '</span>' + ico.chev + '</a>' +
        '<a href="index.html#about">' + ico.about + '<span>' + tr('मेरे बारे में', 'माझ्याबद्दल', 'About') + '</span>' + ico.chev + '</a>' +
        '<a href="seva.html"' + cur('seva') + '>' + ico.seva + '<span>' + tr('जनसेवा', 'जनसेवा', 'Public Service') + '</span>' + ico.chev + '</a>' +
        '<a href="ramkatha.html"' + cur('ramkatha') + '>' + ico.katha + '<span>' + tr('श्री रामकथा', 'श्रीरामकथा', 'Shri Ramkatha') + '</span>' + ico.chev + '</a>' +
        '<a href="gallery.html"' + cur('gallery') + '>' + ico.gallery + '<span>' + tr('तस्वीरें', 'फोटो', 'Photos') + '</span>' + ico.chev + '</a>' +
        '<button type="button" data-contact-open="1">' + ico.contact + '<span>' + tr('संपर्क', 'संपर्क', 'Contact') + '</span>' + ico.chev + '</button>' +
        '<button type="button" class="v19-menu-toggle-row" id="sLargeTextBtn" aria-pressed="' + String(largeOn) + '">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19 9 5l5 14M6 14h6M16 12l2.5 7 2.5-7M17 16h3"/></svg>' +
          '<span>' + tr('बड़े अक्षर', 'मोठी अक्षरे', 'Large Text') + '</span>' +
          '<b class="v19-toggle-state">' + (largeOn ? tr('चालू', 'चालू', 'ON') : tr('बंद', 'बंद', 'OFF')) + '</b>' +
        '</button>' +
        '<a href="/admin.html" class="panelEntry" style="display:flex;align-items:center;gap:12px;color:inherit;text-decoration:none;min-height:44px"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/></svg><span>' + tr('प्रबंधक लॉगिन', 'व्यवस्थापक लॉगिन', 'Admin Access') + '</span></a>' +
      '</div>' +
      '<a href="jap.html" class="v17-menu-jap">' +
        '<span class="v17-flourish" aria-hidden="true">~</span>' +
        ico.mala +
        '<span>' + tr('राम नाम जप', 'रामनाम जप', 'Ram Naam Jap') + '</span>' +
        '<span class="v17-flourish" aria-hidden="true">~</span>' +
      '</a>' +
      '<div class="v17-menu-portrait" aria-hidden="true"><img src="portrait.webp" alt=""></div>'
    const sLargeTextBtn = drawer.querySelector('#sLargeTextBtn')
    if (sLargeTextBtn) {
      sLargeTextBtn.onclick = () => {
        const next = !(typeof isLargeTextEnabled === 'function' ? isLargeTextEnabled() : false)
        if (typeof setLargeTextEnabled === 'function') setLargeTextEnabled(next)
        sLargeTextBtn.setAttribute('aria-pressed', String(next))
        const st = sLargeTextBtn.querySelector('.v19-toggle-state')
        if (st) st.textContent = next ? tr('चालू', 'चालू', 'ON') : tr('बंद', 'बंद', 'OFF')
      }
    }
    drawer.querySelectorAll('[data-contact-open]').forEach(el => {
      el.onclick = () => {
        drawer.hidden = true
        const mb = document.getElementById('sMenuBtn')
        if (mb) mb.setAttribute('aria-expanded', 'false')
        if (contactDlg && !contactDlg.open) contactDlg.showModal()
      }
    })
    const mb = document.getElementById('sMenuBtn')
    if (mb) {
      const syncIcon = () => {
        const open = !drawer.hidden
        mb.innerHTML = open
          ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"></path></svg>'
          : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 8H21M3 16H21"></path></svg>'
      }
      mb.addEventListener('click', () => setTimeout(syncIcon, 0))
    }
  }

  // Upgrade Contact Dialog to match 12-Contact.webp
  if (contactDlg) {
    contactDlg.className = 's-dialog v17-contact-dlg'
    const templeSvg =
      '<svg class="v17-temple-sil" viewBox="0 0 260 120" aria-hidden="true">' +
      '<path fill="url(#v17TempleGold)" d="M10 120V96l14-14v-16l8-18 8 18v16l10 10V78l12-22 12 22v14l14-12V62l12-24 6-18 6 18 12 24v18l14 12V72l16-30 8-28 8 28 16 30v20l14-14V60l10-20 10 20v18l16 14v28z"/>' +
      '<path stroke="#ffe3a0" stroke-width="2" fill="none" d="M166 14V2"/>' +
      '<path fill="#f5831f" d="M166 3l22 6-22 8z"/>' +
      '<defs><linearGradient id="v17TempleGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe7aa"/><stop offset="55%" stop-color="#d99335"/><stop offset="100%" stop-color="#6b2814"/></linearGradient></defs>' +
      '</svg>'
    const copyIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'
    const phoneIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.66 2.62a2 2 0 0 1-.45 2.11L8.91 10.75a16 16 0 0 0 6.34 6.34l1.3-1.3a2 2 0 0 1 2.11-.45c.84.32 1.72.54 2.62.66A2 2 0 0 1 22 16.92z"/></svg>'
    const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.6A8.5 8.5 0 1 1 20.5 11.8z"/><path d="M8.8 9.2c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5a6.6 6.6 0 0 0 2.7 2.4c.2.1.3 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .6-.4 1.2-1 1.4-.5.2-1.4.2-2.6-.3a10.2 10.2 0 0 1-4.3-3.9c-.7-1.1-.9-2.1-.6-2.8z"/></svg>'
    const igIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>'
    const waMsg = tr('श्री रामकथा 2027 · दुबे एस्टेट, नालासोपारा पूर्व | 21–31 जनवरी 2027', 'श्रीरामकथा 2027 · दुबे इस्टेट, नालासोपारा पूर्व | 21–31 जानेवारी 2027', 'Shri Ramkatha 2027 · Dube Estate, Nalasopara East | 21–31 Jan 2027') + ' https://amit-dube.vercel.app/ramkatha.html'
    contactDlg.innerHTML =
      '<div class="v17-c-head">' +
        templeSvg +
        '<div class="v17-c-title"><small>— ' + tr('जय ॐ सेवा संस्था', 'जय ॐ सेवा संस्था', 'Jai Om Seva Sanstha') + ' —</small><h2>' + tr('संपर्क करें', 'संपर्क साधा', 'Contact Us') + '</h2></div>' +
        '<form method="dialog"><button type="submit" aria-label="' + tr('बंद करें', 'बंद करा', 'Close') + '">×</button></form>' +
      '</div>' +
      '<div class="v17-c-body">' +
        '<div class="v17-c-loc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg><span>' + tr('दुबे एस्टेट, नालासोपारा पूर्व', 'दुबे इस्टेट, नालासोपारा पूर्व', 'Dube Estate, Nalasopara East') + '</span></div>' +
        '<div class="v17-c-orn" aria-hidden="true"><span></span><b>✦</b><span></span></div>' +
        '<p class="v17-c-lead">' + tr('कलश यात्रा, स्वयंसेवा और श्री रामकथा 2027 की जानकारी के लिए संपर्क करें।', 'कलश यात्रा, स्वयंसेवा व श्रीरामकथा 2027 च्या माहितीसाठी संपर्क साधा.', 'For Kalash Yatra, volunteer seva, and Shri Ramkatha 2027 enquiries, please reach out.') + '</p>' +
        '<div class="v17-phone-row"><a class="v17-phone-call" href="tel:+917769998917">' + phoneIcon + '<span>+91 77699 98917</span></a><button type="button" class="v17-phone-copy" data-copy="+91 77699 98917" aria-label="Copy +91 77699 98917">' + copyIcon + '</button></div>' +
        '<div class="v17-phone-row"><a class="v17-phone-call" href="tel:+918087926626">' + phoneIcon + '<span>+91 80879 26626</span></a><button type="button" class="v17-phone-copy" data-copy="+91 80879 26626" aria-label="Copy +91 80879 26626">' + copyIcon + '</button></div>' +
        '<a class="v17-wa-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(waMsg) + '">' + waIcon + '<span>' + tr('WhatsApp पर संदेश भेजें', 'WhatsApp वर संदेश पाठवा', 'Message on WhatsApp') + '</span></a>' +
        '<div class="v17-ig-line"><span aria-hidden="true"></span><a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/amitodube/">' + igIcon + '<span>@amitodube</span></a><span aria-hidden="true"></span></div>' +
        '<p class="v17-c-toast" id="v17CopyToast" role="status" aria-live="polite"></p>' +
      '</div>'
    contactDlg.querySelectorAll('.v17-phone-copy').forEach(btn => {
      btn.onclick = async () => {
        const val = btn.getAttribute('data-copy') || ''
        try {
          await navigator.clipboard.writeText(val)
          const t = contactDlg.querySelector('#v17CopyToast')
          if (t) t.textContent = tr('कॉपी हो गया: ', 'कॉपी झाले: ', 'Copied: ') + val
        } catch {}
      }
    })
  }
})()
