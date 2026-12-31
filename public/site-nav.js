;(function initSiteChrome() {
  const page = document.body.dataset.page || ''
  const labels = {
    home: tr('मुखपृष्ठ', 'होम', 'Home'),
    ramkatha: tr('रामकथा', 'रामकथा', 'Ramkatha'),
    jap: tr('राम नाम जप', 'रामनाम जप', 'Ram Jap'),
    gallery: tr('तस्वीरें', 'फोटो', 'Photos'),
    seva: tr('जनसेवा', 'जनसेवा', 'Service'),
    contact: tr('संपर्क', 'संपर्क', 'Contact'),
    admin: tr('प्रबंधक लॉगिन', 'व्यवस्थापक लॉगिन', 'Admin Access'),
    brand: tr('अमित दुबे', 'अमित दुबे', 'Amit Dube'),
    menu: tr('मेनू', 'मेनू', 'Menu'),
  }

  const nextLangMap = { hi: 'mr', mr: 'en', en: 'hi' }
  const langChipMap = { hi: 'हिन्दी', mr: 'मराठी', en: 'EN' }
  const globeSvg = '<svg class="lang-globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"/></svg>'

  const malaSvg =
    '<svg class="mala-nav-icon" aria-hidden="true" viewBox="0 0 32 32">' +
    '<circle fill="currentColor" stroke="none" cx="16" cy="24.7" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="20.352" cy="23.775" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="23.952" cy="21.16" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="26.176" cy="17.306" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="26.641" cy="12.882" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="25.266" cy="8.65" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="22.289" cy="5.344" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="18.225" cy="3.534" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="13.775" cy="3.534" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="9.711" cy="5.344" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="6.734" cy="8.65" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="5.359" cy="12.882" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="5.824" cy="17.306" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="8.048" cy="21.16" r="1.85"></circle>' +
    '<circle fill="currentColor" stroke="none" cx="11.648" cy="23.775" r="1.85"></circle>' +
    '<path d="M16 25V30M13 30L16 26L19 30"></path></svg>'

  const cur = id => (page === id ? ' aria-current="page"' : '')

  const header = document.createElement('header')
  header.className = 's-header'
  header.innerHTML =
    '<div class="s-hwrap">' +
    '<a class="s-brand" href="index.html"><img src="lotus.svg" alt="BJP" width="25" height="29"><span>' + labels.brand + '</span></a>' +
    '<nav class="s-hnav" aria-label="Primary">' +
      '<a href="index.html"' + cur('home') + '>' + labels.home + '</a>' +
      '<a href="ramkatha.html"' + cur('ramkatha') + '>' + labels.ramkatha + '</a>' +
      '<a href="jap.html" class="jap-highlight"' + cur('jap') + '>' + malaSvg + '<span>' + labels.jap + '</span></a>' +
      '<a href="gallery.html"' + cur('gallery') + '>' + labels.gallery + '</a>' +
      '<a href="seva.html"' + cur('seva') + '>' + labels.seva + '</a>' +
      '<button type="button" class="s-btn secondary" style="min-height:40px;padding:6px 14px;font-size:13.5px" data-contact-open="1">' + labels.contact + '</button>' +
    '</nav>' +
    '<div class="s-controls">' +
      '<button type="button" class="lang-touch-pill" id="sLangTouch" aria-label="' + tr('भाषा बदलें', 'भाषा बदला', 'Switch language') + '">' + globeSvg + '<span>' + (langChipMap[lang] || 'हिन्दी') + '</span></button>' +
      '<button type="button" class="s-menu-btn" id="sMenuBtn" aria-expanded="false" aria-controls="sDrawer" aria-label="' + labels.menu + '">' +
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 8H21M3 16H21"></path></svg>' +
      '</button>' +
    '</div></div>'

  const drawer = document.createElement('nav')
  drawer.className = 's-drawer'
  drawer.id = 'sDrawer'
  drawer.hidden = true
  drawer.setAttribute('aria-label', labels.menu)
  drawer.innerHTML =
    '<a href="index.html"' + cur('home') + '>' + labels.home + '</a>' +
    '<a href="ramkatha.html"' + cur('ramkatha') + '>' + labels.ramkatha + '</a>' +
    '<a href="gallery.html"' + cur('gallery') + '>' + labels.gallery + '</a>' +
    '<a href="seva.html"' + cur('seva') + '>' + labels.seva + '</a>' +
    '<a href="live.html"' + cur('live') + '>' + tr('बड़ी स्क्रीन (LED)', 'मोठा पडदा (LED)', 'Live LED Screen') + '</a>' +
    '<button type="button" data-contact-open="1">' + labels.contact + '</button>' +
    '<a href="admin.html"' + cur('admin') + '>' + labels.admin + '</a>' +
    '<a href="jap.html" class="full-row">' + malaSvg + '<span>' + labels.jap + '</span></a>'

  const dock = document.createElement('nav')
  dock.className = 's-dock'
  dock.setAttribute('aria-label', tr('मुख्य नेविगेशन', 'मुख्य नेव्हिगेशन', 'Primary navigation'))
  dock.innerHTML =
    '<a href="index.html"' + cur('home') + '><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10 12 3 21 10V21H15V14H9V21H3Z"></path></svg>' + labels.home + '</a>' +
    '<a href="ramkatha.html"' + cur('ramkatha') + '><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"></path></svg>' + labels.ramkatha + '</a>' +
    '<a href="jap.html" class="jap-highlight"' + cur('jap') + '>' + malaSvg + labels.jap + '</a>' +
    '<a href="gallery.html"' + cur('gallery') + '><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4H21V20H3ZM3 17L9 10L13 15L16 12L21 17M16 8H17"></path></svg>' + labels.gallery + '</a>' +
    '<button type="button" data-contact-open="1"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4Q3 2 8 3L10 8 7 10Q9 15 14 17L16 14 21 16Q22 21 19 21Q5 20 3 4Z"></path></svg>' + labels.contact + '</button>'

  const contactDlg = document.createElement('dialog')
  contactDlg.className = 's-dialog lx-contact-dlg'
  contactDlg.id = 'sContactDlg'
  contactDlg.setAttribute('aria-modal', 'true')
  contactDlg.innerHTML =
    '<div class="lx-dlg-head">' +
      '<div><small>✦ जय ॐ सेवा संस्था ✦</small><h2>' + labels.contact + '</h2></div>' +
      '<form method="dialog"><button type="submit" aria-label="' + tr('बंद करें', 'बंद करा', 'Close') + '">×</button></form>' +
    '</div>' +
    '<p>' + tr('दुबे इस्टेट, नालासोपारा पूर्व। कलश यात्रा, स्वयंसेवा और श्री रामकथा 2027 से जुड़ी किसी भी जानकारी के लिए संपर्क करें।', 'दुबे इस्टेट, नालासोपारा पूर्व. कलश यात्रा व कार्यक्रमाच्या माहितीसाठी संपर्क साधा.', 'Dube Estate, Nalasopara East. Call or message the organisers for Kalash Yatra, seva, and Shri Ramkatha 2027 enquiries.') + '</p>' +
    '<div class="lx-contact-grid">' +
      '<a class="s-btn saffron" href="tel:+917769998917">📞 +91 77699 98917</a>' +
      '<a class="s-btn saffron" href="tel:+918087926626">📞 +91 80879 26626</a>' +
      '<a class="s-btn whatsapp" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(tr('श्री रामकथा 2027 · नालासोपारा पूर्व | 21–31 जनवरी 2027', 'श्रीरामकथा 2027 · नालासोपारा पूर्व | 21–31 जानेवारी 2027', 'Shri Ramkatha 2027 · Nalasopara East | 21–31 Jan 2027') + ' ' + location.origin + '/ramkatha.html') + '">WhatsApp</a>' +
      '<a class="s-btn secondary" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/amitodube/">Instagram @amitodube</a>' +
    '</div>' +
    '<div class="s-btn-row" style="justify-content:center;margin-top:12px">' +
      '<button type="button" class="s-btn secondary" id="copyPhoneBtn">' + tr('नंबर कॉपी करें', 'नंबर कॉपी करा', 'Copy numbers') + '</button>' +
    '</div>'

  document.body.prepend(drawer)
  document.body.prepend(header)
  document.body.append(dock, contactDlg)

  const langTouch = document.getElementById('sLangTouch')
  if (langTouch) {
    langTouch.onclick = () => {
      localStorage.language = nextLangMap[lang] || 'mr'
      location.reload()
    }
  }

  const copyPhoneBtn = document.getElementById('copyPhoneBtn')
  if (copyPhoneBtn) {
    copyPhoneBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText('+91 77699 98917 / +91 80879 26626')
        copyPhoneBtn.textContent = tr('कॉपी हो गया ✓', 'कॉपी झाले ✓', 'Copied ✓')
      } catch {}
    }
  }

  const sMenuBtn = document.getElementById('sMenuBtn')
  const closeDrawer = () => {
    drawer.hidden = true
    if (sMenuBtn) sMenuBtn.setAttribute('aria-expanded', 'false')
  }
  if (sMenuBtn) {
    sMenuBtn.onclick = () => {
      const next = drawer.hidden
      drawer.hidden = !next
      sMenuBtn.setAttribute('aria-expanded', String(next))
    }
  }
  document.addEventListener('click', e => {
    if (!drawer.hidden && !drawer.contains(e.target) && (!sMenuBtn || !sMenuBtn.contains(e.target))) closeDrawer()
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !drawer.hidden) closeDrawer()
  })
  document.querySelectorAll('[data-contact-open]').forEach(el => {
    el.onclick = () => {
      closeDrawer()
      if (!contactDlg.open) contactDlg.showModal()
    }
  })

  // Ambient gold particles for any .lx-hero / #lxParticles container across gallery/seva/admin
  const lxP = document.getElementById('lxParticles')
  if (lxP && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 16; i++) {
      const dot = document.createElement('i')
      dot.style.left = ((i * 29 + 5) % 95) + '%'
      dot.style.setProperty('--rk-dur', (6 + (i % 5)) + 's')
      dot.style.setProperty('--rk-delay', '-' + (i * 0.65).toFixed(2) + 's')
      dot.style.setProperty('--rk-drift', ((i % 2 ? 1 : -1) * (8 + (i % 4) * 6)) + 'px')
      lxP.append(dot)
    }
  }

  // Smooth scroll-reveal for cards across gallery/seva/admin
  if (page !== 'ramkatha' && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cards = [...document.querySelectorAll('main .s-card')]
    cards.forEach(c => c.classList.add('rk-reveal'))
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible')
            io.unobserve(en.target)
          }
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -16px 0px' }
    )
    cards.forEach(c => io.observe(c))
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {})
  }
})()
