// V26.1 — Personal Sadhana Dashboard ("मेरी साधना")
// The existing #history button is the entry point. Preserves active Jap state, scroll, and audio.
(() => {
  let sdHistoryOpen = false

  const ICONS = {
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 2.1 3.3-.2 1.2 3.1 2.9 1.6-.9 3.2.9 3.2-2.9 1.6-1.2 3.1-3.3-.2L12 22l-2.6-2.1-3.3.2-1.2-3.1L2 15.4l.9-3.2L2 9l2.9-1.6 1.2-3.1 3.3.2Z"/><path d="m9 12 2 2 4-4"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18 9 12l6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    lotus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18Q6 11 12 3q6 8 0 15ZM12 19Q3 18 4 8q4 1 6 4M12 19q9-1 8-11-4 1-6 4M2 15q3 6 10 5 7 1 10-5"/></svg>',
    diya: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3q4 4 0 8-4-4 0-8Z"/><path d="M4 14h16q-1 6-8 6t-8-6Z"/></svg>',
    mala: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" stroke-dasharray="2.2 2.2"/><circle cx="12" cy="19.2" r="1.6"/></svg>',
    temple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v3M8 10l4-4 4 4M5 14h14M6 14v7M18 14v7M10 21v-4h4v4M4 21h16"/></svg>',
    bow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19 19 6M13 6h6v6M6 6q8 2 10 10M6 6v13"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/></svg>',
    om: '<svg viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="68" text-anchor="middle" font-family="Eczar,serif" font-size="68" font-weight="700">ॐ</text></svg>',
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
  }

  function computeCalendarStreak(days, today) {
    let streak = 0
    let cursor = Date.parse(today + 'T00:00:00Z') - (days[today] ? 0 : 86400000)
    while (days[new Date(cursor).toISOString().slice(0, 10)] > 0) {
      streak++
      cursor -= 86400000
    }
    return streak
  }

  function getAchievements(sum, streak, copy) {
    const defs = [
      { id: 'first-mala', ok: sum >= 108, icon: ICONS.mala, title: copy('पहली माला', 'पहिली माळ', 'First Mala'), sub: copy('108 जप', '108 जप', '108 Jap') },
      { id: 'naam-sadhak', ok: sum >= 1008, icon: ICONS.lotus, title: copy('नाम साधक', 'नाम साधक', 'Naam Sadhak'), sub: copy('1,008 जप', '1,008 जप', '1,008 Jap') },
      { id: 'ram-bhakt', ok: sum >= 10800, icon: ICONS.bow, title: copy('राम भक्त', 'राम भक्त', 'Ram Bhakt'), sub: copy('10,800 जप', '10,800 जप', '10,800 Jap') },
      { id: 'streak-7', ok: streak >= 7, icon: ICONS.diya, title: copy('निरंतर साधना', 'निरंतर साधना', '7-Day Streak'), sub: copy('7 दिन', '7 दिवस', '7 days') },
      { id: 'streak-30', ok: streak >= 30, icon: ICONS.spark, title: copy('अटूट श्रद्धा', 'अटूट श्रद्धा', '30-Day Streak'), sub: copy('30 दिन', '30 दिवस', '30 days') },
      { id: 'laksh-jap', ok: sum >= 100000, icon: ICONS.temple, title: copy('लक्ष जप', 'लक्ष जप', 'Laksh Jap'), sub: copy('1,00,000', '1,00,000', '1,00,000') },
      { id: 'mahasadhana', ok: sum >= 1000000, icon: ICONS.check, title: copy('महासाधना', 'महासाधना', 'Mahasadhana'), sub: copy('10,00,000', '10,00,000', '10,00,000') },
    ]
    return defs
  }

  function closeWithHistory(dlg) {
    if (sdHistoryOpen) {
      sdHistoryOpen = false
      if (history.state?.sadhana) {
        history.back()
        return
      }
    }
    dlg?.close()
  }

  addEventListener('popstate', () => {
    if (sdHistoryOpen) {
      sdHistoryOpen = false
      const dlg = $('dialog')
      if (dlg?.open && $('#sd')) dlg.close()
    }
  })

  function cleanDisplayName(raw) {
    return String(raw || '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/(?:\s+(?:जी|ji))+$/i, '')
      .trim()
  }

  function formatBhaktGreeting(rawName, isVerified, copy) {
    const cleaned = cleanDisplayName(rawName)
    if (isVerified && cleaned) {
      return {
        short: esc(cleaned),
        line: copy(
          `जय श्री राम, राम भक्त ${esc(cleaned)} जी!`,
          `जय श्री राम, राम भक्त ${esc(cleaned)} जी!`,
          `Jai Shri Ram, Ram Bhakt ${esc(cleaned)} Ji!`
        ),
        sub: copy(
          'प्रभु श्रीराम की कृपा आप और आपके परिवार पर सदैव बनी रहे।',
          'प्रभू श्रीरामांची कृपा तुमच्यावर आणि तुमच्या कुटुंबावर सदैव राहो.',
          'May Lord Shri Ram bless you and your family always.'
        ),
      }
    }
    return {
      short: copy('राम भक्त', 'राम भक्त', 'Ram Bhakt'),
      line: copy(
        'जय श्री राम, प्रिय राम भक्त!',
        'जय श्री राम, प्रिय राम भक्त!',
        'Jai Shri Ram, dear Ram Bhakt!'
      ),
      sub: copy(
        'सादर प्रणाम! अपना नाम और मोबाइल नंबर जोड़कर अपनी साधना सुरक्षित करें।',
        'सादर प्रणाम! तुमचे नाव आणि मोबाईल नंबर जोडून साधना सुरक्षित करा.',
        'Warm greetings! Sign in with your name and mobile number to save your Sadhana.'
      ),
    }
  }

  function photoStorageKey() {
    const key = typeof memberId === 'string' && memberId ? memberId : 'local'
    return 'jaiProfilePhoto:' + key
  }

  function getSavedPhoto() {
    try {
      const val = localStorage.getItem(photoStorageKey()) || localStorage.getItem('jaiProfilePhoto:local') || ''
      return val.startsWith('data:image/') ? val : ''
    } catch {
      return ''
    }
  }

  function savePhoto(dataUrl) {
    try {
      localStorage.setItem(photoStorageKey(), dataUrl)
      return true
    } catch {
      return false
    }
  }

  function removePhoto() {
    try {
      localStorage.removeItem(photoStorageKey())
      localStorage.removeItem('jaiProfilePhoto:local')
    } catch {}
  }

  function resizeImageToAvatarDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type)) return reject(Error('invalid-image'))
      const reader = new FileReader()
      reader.onerror = () => reject(Error('read-failed'))
      reader.onload = () => {
        const img = new Image()
        img.onerror = () => reject(Error('decode-failed'))
        img.onload = () => {
          const size = 256
          const canvas = document.createElement('canvas')
          canvas.width = size
          canvas.height = size
          const ctx = canvas.getContext('2d')
          const srcSize = Math.min(img.width, img.height)
          const sx = (img.width - srcSize) / 2
          const sy = (img.height - srcSize) / 2
          ctx.drawImage(img, sx, sy, srcSize, srcSize, 0, 0, size, size)
          let out = ''
          try {
            out = canvas.toDataURL('image/webp', 0.82)
          } catch {}
          if (!out.startsWith('data:image/webp')) out = canvas.toDataURL('image/jpeg', 0.82)
          resolve(out)
        }
        img.src = reader.result
      }
      reader.readAsDataURL(file)
    })
  }

  function otpSendAnimMarkup(labelText) {
    return (
      `<div class="otp-send-anim" role="status" aria-live="polite">` +
      `<div class="otp-send-stage" aria-hidden="true">` +
      `<span class="otp-node otp-diya-node"><svg viewBox="0 0 24 24"><path d="M12 3q4 4 0 8-4-4 0-8Z"/><path d="M4 14h16q-1 6-8 6t-8-6Z"/></svg></span>` +
      `<span class="otp-wave-track"><i class="otp-pulse-dot d1"></i><i class="otp-pulse-dot d2"></i><i class="otp-pulse-dot d3"></i></span>` +
      `<span class="otp-node otp-phone-node"><svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg></span>` +
      `</div>` +
      `<div class="otp-shimmer-bar" aria-hidden="true"><i></i></div>` +
      `<p class="otp-send-copy">${labelText}</p>` +
      `</div>`
    )
  }

  window.openSadhana = function openSadhana(month, settings = false, showLogout = false) {
    if (typeof person === 'undefined' || !person) return enter()
    const targetMonth = month || day().slice(0, 7)
    const record = person
    const verified = !record.guest
    const copy = (h, m, e) => t(h, m, e)
    const locale = { hi: 'hi-IN', mr: 'mr-IN', en: 'en-IN' }[lang] || 'hi-IN'
    const today = day()
    const date = new Date(targetMonth + '-01T00:00:00Z')
    const { sum, days, pending } = my()
    const pref = record.prefs || {}
    const savedGoalMalas = Number(localStorage.getItem('sankalp-daily-v1:' + cache())) || Number(pref.goal) || 1
    const goalMalas = Math.max(1, Math.min(1000, Math.round(savedGoalMalas)))
    const goalN = goalMalas * 108
    const count = Number(days[today] || 0)
    const remaining = Math.max(0, goalN - count)
    const pct = Math.min(100, Math.floor((100 * count) / goalN))
    const malas = Math.floor(sum / 108)
    const streak = computeCalendarStreak(days, today)
    const vibeOn = localStorage.getItem('jaiVibeEnabled') !== '0' && pref.vibration !== false

    const labelDate = (d, opts) => d.toLocaleDateString(locale, { ...opts, timeZone: 'UTC' })
    const shift = n => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + n, 1)).toISOString().slice(0, 7)

    const monthKeys = Object.keys(days).filter(d => d.startsWith(targetMonth) && days[d] > 0).sort()
    const monthly = monthKeys.reduce((s, k) => s + Number(days[k] || 0), 0)

    const daysInMonth = new Date(Date.parse(shift(1) + '-01T00:00:00Z') - 86400000).getUTCDate()
    const first = new Date(Date.parse(targetMonth + '-01T00:00:00Z')).getUTCDay()
    const cells = Array.from({ length: daysInMonth }, (_, i) => {
      const d = targetMonth + '-' + String(i + 1).padStart(2, '0')
      const dc = Number(days[d] || 0)
      const cls = [
        dc >= goalN ? 'active' : dc > 0 ? 'partial' : '',
        d === today ? 'now' : '',
      ].filter(Boolean).join(' ')
      return `<button type="button" data-date="${d}" class="${cls}" aria-label="${d} · ${fmt(dc)} ${copy('जप', 'जप', 'Jap')}">${i + 1}</button>`
    }).join('')

    const greeting = formatBhaktGreeting(record.name, verified, copy)
    const savedPhoto = getSavedPhoto()
    const avatarSrc = savedPhoto || 'parivar.webp'
    const avatarAlt = savedPhoto
      ? copy(`${greeting.short} का प्रोफ़ाइल चित्र`, `${greeting.short} यांचा फोटो`, `${greeting.short}'s profile photo`)
      : copy('श्री सीताराम दरबार', 'श्री सीताराम दरबार', 'Shri Sita Ram Darbar')

    const safeLabel = verified
      ? copy('आपका अकाउंट सुरक्षित है', 'तुमचे खाते सुरक्षित आहे', 'Your account is verified')
      : local
        ? copy('इस फ़ोन पर सुरक्षित साधना', 'या फोनवर सुरक्षित साधना', 'Saved locally on this phone')
        : copy('अतिथि साधना', 'अतिथी साधना', 'Guest Sadhana')
    const phoneDigits = String(record.phone || '').replace(/\D/g, '')
    const phoneMasked = verified && phoneDigits.length >= 4 ? '+91 •••••• ' + phoneDigits.slice(-4) : ''

    const title = copy('मेरी साधना', 'माझी साधना', 'My Sadhana')
    const settingsLabel = copy('सेटिंग्स', 'सेटिंग्ज', 'Settings')
    const malaWord = copy('माला', 'माळा', 'Malas')
    const japWord = copy('जप', 'जप', 'Jap')
    const dayWord = copy('दिन', 'दिवस', 'days')

    const header =
      `<div class="sd-head">` +
      `<button type="button" id="sd-back" aria-label="${copy('वापस', 'मागे', 'Back')}">${ICONS.back}</button>` +
      `<strong>${settings ? settingsLabel : title}</strong>` +
      `<button type="button" id="sd-options" aria-label="${settings ? copy('बंद करें', 'बंद करा', 'Close') : settingsLabel}">${settings ? ICONS.close : ICONS.gear}</button>` +
      `</div>`

    const camSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2h6l2 2h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="3.5"/></svg>'
    const avatarHtml =
      `<div class="sd-avatar-wrap">` +
      `<div class="sd-om-ring" aria-hidden="true"></div>` +
      `<img id="sd-avatar-img" class="sd-avatar${savedPhoto ? ' is-custom' : ''}" src="${avatarSrc}" alt="${avatarAlt}">` +
      `<button type="button" id="sd-photo-btn" class="sd-photo-btn" aria-label="${copy('प्रोफ़ाइल फोटो चुनें', 'प्रोफाइल फोटो निवडा', 'Upload profile photo')}" title="${copy('फोटो बदलें', 'फोटो बदला', 'Change photo')}">${camSvg}</button>` +
      `<input type="file" id="sd-photo-input" accept="image/*" hidden>` +
      `</div>` +
      (savedPhoto
        ? `<button type="button" id="sd-photo-reset" class="sd-photo-reset">${copy('सीताराम दरबार फोटो रखें', 'सीताराम दरबार फोटो ठेवा', 'Use Sita Ram photo')}</button>`
        : `<p class="sd-photo-hint">${copy('फोटो न चुनने पर श्री सीताराम दरबार की छवि रहेगी', 'फोटो न निवडल्यास श्री सीताराम दरबार प्रतिमा राहील', 'Shows Shri Sita Ram Darbar by default')}</p>`)

    const hero =
      `<div class="sd-hero">` +
      `<div class="sd-particles" aria-hidden="true"></div>` +
      `<div class="sd-lamp" aria-hidden="true"></div>` +
      `<div class="sd-lamp right" aria-hidden="true"></div>` +
      avatarHtml +
      `<h2>${greeting.line}</h2>` +
      `<p class="sd-greet-sub">${greeting.sub}</p>` +
      `<div class="sd-safe">${verified ? ICONS.check : ICONS.lotus}<span>${safeLabel}</span></div>` +
      (phoneMasked ? `<div class="sd-number">${ICONS.lock}<span>${copy('मोबाइल नंबर', 'मोबाईल क्रमांक', 'Mobile')}: ${phoneMasked}</span></div>` : '') +
      `</div>`

    const ringSvg =
      `<svg viewBox="0 0 100 100" class="sd-ring" aria-hidden="true">` +
      `<circle cx="50" cy="50" r="42" stroke="#6c3124"/>` +
      `<circle class="sd-fill" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${pct} 100"/>` +
      `<circle cx="50" cy="50" r="35" stroke-dasharray="1.4 5" stroke="#f5d58a77" stroke-width="1.5"/>` +
      `</svg>`

    const goalDoneBanner = count >= goalN
      ? `<div class="sd-goal-done" role="status">${copy('आज का संकल्प पूर्ण हुआ। प्रभु श्रीराम की कृपा आप पर बनी रहे।', 'आजचा संकल्प पूर्ण झाला. प्रभू श्रीरामांची कृपा तुमच्यावर सदैव राहो.', 'Today’s Sankalp is complete. May Lord Shri Ram bless you.')}</div>`
      : ''

    const presets = [1, 2, 5, 10]
    const goalPresetButtons = presets
      .map(n => `<button type="button" data-preset="${n}" class="${goalMalas === n ? 'on' : ''}">${fmt(n * 108)}<br><small>${n} ${copy('माला', 'माळ', 'M')}</small></button>`)
      .join('')

    const achievements = getAchievements(sum, streak, copy)
    const badgesHtml = achievements
      .map(a => `<div class="sd-medal ${a.ok ? 'earned' : ''}"><b>${a.ok ? a.icon : ICONS.lock}</b><div>${a.title}</div><small>${a.sub}</small></div>`)
      .join('')

    const personal = (() => {
      try {
        return JSON.parse(localStorage.getItem('jaiPersonalSankalp:' + (memberId || 'local')) || 'null') || {}
      } catch {
        return {}
      }
    })()
    const targetMalas = Number(pref.sankalp || personal.targetMalas || 11)
    const sankalpProgress = Math.max(0, sum - Number(pref.startSum || personal.startSum || 0))
    const practiceTotal = Number(record.practiceJap ?? sum)
    const eventTotal = Number(record.eventJap || 0)

    const weekdays = Array.from({ length: 7 }, (_, i) =>
      `<small>${labelDate(new Date(Date.UTC(2024, 0, 7 + i)), { weekday: lang === 'en' ? 'short' : 'narrow' })}</small>`
    ).join('')

    const logoutConfirmHtml = showLogout
      ? `<div class="sd-confirm-box" role="alertdialog" aria-labelledby="sd-lo-title">` +
        `<strong id="sd-lo-title">${copy('क्या आप लॉग आउट करना चाहते हैं?', 'तुम्हाला लॉग आउट करायचे आहे का?', 'Do you want to log out?')}</strong>` +
        `<p>${copy('आदरणीय राम भक्त, आपकी साधना और जप का इतिहास सुरक्षित रहेगा।', 'आदरणीय राम भक्त, तुमची साधना आणि जपाचा इतिहास सुरक्षित राहील.', 'Dear Ram Bhakt, your Sadhana and Jap history will remain safe.')}</p>` +
        `<div class="sd-confirm-actions">` +
        `<button type="button" id="sd-lo-cancel">${copy('रद्द करें', 'रद्द करा', 'Cancel')}</button>` +
        `<button type="button" id="sd-lo-yes" class="sd-danger">${copy('लॉग आउट करें', 'लॉग आउट करा', 'Log out')}</button>` +
        `</div></div>`
      : ''

    // Inline personalized login card when signed out / guest
    const loginCardHtml = !verified
      ? `<div class="sd-box sd-auth-card" id="sdAuthCard">` +
        `<div class="sd-title">${ICONS.lock}<span>${copy('राम भक्त लॉगिन प्रोफ़ाइल', 'राम भक्त लॉगिन प्रोफाइल', 'Devotee Login Profile')}</span></div>` +
        `<p class="sd-auth-sub">${copy('अपना शुभ नाम और मोबाइल नंबर डालकर OTP से जुड़ें — आपकी साधना हर फ़ोन पर सुरक्षित रहेगी।', 'तुमचे शुभ नाव आणि मोबाईल नंबर टाकून OTP ने जोडा.', 'Enter your name and mobile number to sign in with SMS OTP and sync your Sadhana everywhere.')}</p>` +
        `<form id="sdLoginForm" class="sd-login-form" novalidate>` +
        `<label class="sd-field-lbl">${copy('आपका शुभ नाम', 'तुमचे शुभ नाव', 'Your auspicious name')}` +
        `<input type="text" id="sdLoginName" maxlength="70" autocomplete="name" placeholder="${copy('उदा. राहुल सिंह', 'उदा. राहुल सिंह', 'e.g. Rahul Singh')}"></label>` +
        `<label class="sd-field-lbl">${copy('मोबाइल नंबर', 'मोबाईल क्रमांक', 'Mobile number')}` +
        `<div class="sd-phone-wrap"><span>+91</span><input type="tel" id="sdLoginPhone" inputmode="numeric" maxlength="14" autocomplete="tel-national" placeholder="${copy('10 अंकों का नंबर', '10 अंकी नंबर', '10-digit number')}"></div></label>` +
        `<label class="sd-consent-row"><input type="checkbox" id="sdLoginConsent"><span>${copy('मेरा नंबर कभी पब्लिक नहीं दिखेगा। मैं सहमत हूँ।', 'माझा नंबर कधीही सार्वजनिक दिसणार नाही.', 'My phone number will never be shown publicly.')}</span></label>` +
        `<div id="sdLoginCaptcha"></div>` +
        `<div id="sdLoginAnim" hidden></div>` +
        `<div id="sdLoginOtpArea" hidden>` +
        `<label class="sd-field-lbl">${copy('6 अंकों का OTP लिखें', '6 अंकी OTP लिहा', 'Enter 6-digit OTP')}` +
        `<input type="text" id="sdLoginOtp" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" maxlength="6" placeholder="• • • • • •" class="sd-otp-input"></label>` +
        `<button type="button" class="sd-gold sd-full-btn" id="sdLoginVerify">${copy('OTP सत्यापित करें', 'OTP पडताळा', 'Verify OTP')}</button>` +
        `</div>` +
        `<div id="sdLoginErr" class="sd-auth-err" role="alert"></div>` +
        `<button type="submit" class="sd-gold sd-full-btn" id="sdLoginSend">${copy('OTP भेजें', 'OTP पाठवा', 'Send OTP')}</button>` +
        `</form></div>`
      : `<div class="sd-box sd-profile-card">` +
        `<div class="sd-profile-row">` +
        `<div class="sd-profile-info"><strong>${greeting.short}${copy(' जी', ' जी', ' Ji')}</strong><span>${phoneMasked || safeLabel}</span></div>` +
        `<button type="button" id="sd-main-logout" class="sd-logout-pill">${ICONS.lock}<span>${copy('लॉग आउट', 'लॉग आउट', 'Log out')}</span></button>` +
        `</div>` +
        (showLogout ? logoutConfirmHtml : '') +
        `</div>`

    const mainHtml =
      hero +
      `<div class="sd-box sd-progress">` +
      `<div class="sd-disc">${ringSvg}<b>${pct}%</b></div>` +
      `<div class="sd-progress-meta">` +
      `<div style="font-size:12.5px;color:#f5d58a">${copy('आज का जप', 'आजचा जप', 'Today’s Jap')}</div>` +
      `<div class="sd-big">${fmt(count)} <small>/ ${fmt(goalN)}</small></div>` +
      `<div class="sd-goal-grid">` +
      `<div><b>${fmt(count)}</b>${copy('पूर्ण जप', 'पूर्ण जप', 'Done')}</div>` +
      `<div><b>${fmt(remaining)}</b>${copy('शेष जप', 'उर्वरित', 'Left')}</div>` +
      `<div><b>${goalMalas}</b>${copy('लक्ष्य माला', 'ध्येय माळा', 'Goal')}</div>` +
      `</div>` +
      `</div></div>` +
      goalDoneBanner +
      loginCardHtml +
      `<div class="sd-trio">` +
      `<div><b>${fmt(sum)}</b><span>${copy('कुल राम नाम जप', 'एकूण रामनाम जप', 'Lifetime Jap')}</span></div>` +
      `<div><b>${fmt(malas)}</b><span>${copy('पूरी माला', 'पूर्ण माळा', 'Full Malas')}</span></div>` +
      `<div><b>${fmt(streak)}</b><span>${copy('लगातार दिन', 'सलग दिवस', 'Day Streak')}</span></div>` +
      `</div>` +
      (pending && !local ? `<div style="font-size:12.5px;color:#ffdca3;margin:4px 14px">${fmt(pending)} ${copy('जप सिंक होना बाकी', 'जप सिंक होणे बाकी', 'Jap pending sync')}</div>` : '') +
      `<div class="sd-box">` +
      `<div class="sd-title">${ICONS.diya}<span>${copy('मेरा जप कैलेंडर', 'माझे जप दिनदर्शक', 'Jap Calendar')}</span></div>` +
      `<div class="sd-month">` +
      `<button type="button" id="sd-prev" aria-label="${copy('पिछला महीना', 'मागील महिना', 'Previous month')}">‹</button>` +
      `<strong>${labelDate(date, { month: 'long', year: 'numeric' })}</strong>` +
      `<button type="button" id="sd-next" aria-label="${copy('अगला महीना', 'पुढील महिना', 'Next month')}" ${targetMonth >= today.slice(0, 7) ? 'disabled' : ''}>›</button>` +
      `</div>` +
      `<div class="sd-grid">${weekdays}` +
      (first ? `<i style="grid-column:span ${first}"></i>` : '') +
      cells + `</div>` +
      `<div id="sd-day" aria-live="polite">${monthKeys.length} ${dayWord} · ${fmt(monthly)} ${japWord} · ${Math.floor(monthly / 108)} ${malaWord}</div>` +
      `</div>` +
      `<div class="sd-box">` +
      `<div class="sd-title">${ICONS.lotus}<span>${copy('मेरी उपलब्धियाँ', 'माझी प्रगती', 'Achievements')}</span></div>` +
      `<div class="sd-medals">${badgesHtml}</div>` +
      `</div>` +
      `<div class="sd-box">` +
      `<div class="sd-title">${ICONS.bow}<span>${copy('मेरा संकल्प', 'माझा संकल्प', 'My Sankalp')} · ${fmt(targetMalas)} ${malaWord}</span></div>` +
      `<progress max="${targetMalas * 108}" value="${Math.min(targetMalas * 108, sankalpProgress)}"></progress>` +
      `<div style="font-size:12.5px;color:#f5d58a">${fmt(sankalpProgress)} / ${fmt(targetMalas * 108)} ${japWord}</div>` +
      `<div class="sd-split">` +
      `<div class="sd-pill-stat"><b>${fmt(practiceTotal)}</b>${copy('दैनिक साधना जप', 'दैनिक साधना जप', 'Daily Sadhana Jap')}</div>` +
      `<div class="sd-pill-stat"><b>${fmt(eventTotal)}</b>${copy('आयोजन जप', 'कथा जप', 'Event Jap')}</div>` +
      `</div>` +
      `</div>` +
      `<button type="button" class="sd-gold" id="sd-return">${ICONS.mala}<span>${copy('जप जारी रखें', 'जप सुरू ठेवा', 'Continue chanting')}</span></button>`

    const settingsHtml =
      `<div class="sd-box sd-form">` +
      `<div class="sd-title">${ICONS.lock}<span>${copy('व्यक्तिगत जानकारी', 'वैयक्तिक माहिती', 'Personal Info')}</span></div>` +
      (verified
        ? `<p class="sd-lock-row">${ICONS.lock}<span>${greeting.short}${copy(' जी', ' जी', ' Ji')}</span></p><p class="sd-lock-row">${ICONS.lock}<span>${phoneMasked}</span></p>`
        : `<p style="font-size:13px;color:#ebd3b5">${safeLabel}</p>`) +
      `</div>` +
      `<div class="sd-box sd-form">` +
      `<div class="sd-title">${ICONS.diya}<span>${copy('आज का लक्ष्य', 'आजचे ध्येय', 'Daily Goal')}</span></div>` +
      `<div class="sd-goal-presets">${goalPresetButtons}</div>` +
      `<label style="margin-top:8px"><span>${copy('कस्टम माला लक्ष्य', 'कस्टम माळ ध्येय', 'Custom goal (Malas)')}</span>` +
      `<input type="number" id="sd-goal-custom" min="1" max="1000" inputmode="numeric" value="${goalMalas}" style="width:92px!important;margin-top:0!important;text-align:center!important"></label>` +
      `<label><span>${copy('भाषा', 'भाषा', 'Language')}</span><select id="sd-lang"><option value="hi">हिन्दी</option><option value="mr">मराठी</option><option value="en">English</option></select></label>` +
      `<label><span>${copy('आवाज़', 'आवाज', 'Sound')}</span><input type="checkbox" id="sd-audio" ${sound ? 'checked' : ''}></label>` +
      `<label><span>${copy('कंपन', 'कंपन', 'Vibration')}</span><input type="checkbox" id="sd-vibe" ${vibeOn ? 'checked' : ''}></label>` +
      (verified ? `<label><span>${copy('सार्वजनिक सूची में भागीदारी', 'सार्वजनिक यादीत सहभाग', 'Show on public leaderboard')}</span><input type="checkbox" id="sd-rank" ${pref.rank ? 'checked' : ''}></label>` : '') +
      `<button type="button" class="sd-gold" id="sd-save" style="width:100%;margin-top:14px">${copy('सेव करें', 'जतन करा', 'Save')}</button>` +
      `</div>` +
      (verified
        ? `<div class="sd-box sd-form">` +
          `<div class="sd-title">${ICONS.check}<span>${copy('जानकारी सुधारें', 'माहिती दुरुस्त करा', 'Profile Corrections')}</span></div>` +
          `<input type="text" id="sd-name" maxlength="70" placeholder="${copy('सही पूरा नाम', 'योग्य पूर्ण नाव', 'Corrected full name')}">` +
          `<label style="margin-top:6px"><span>${copy('नंबर बदलने की समीक्षा माँगें', 'क्रमांक बदलाची विनंती', 'Request mobile change review')}</span><input type="checkbox" id="sd-review"></label>` +
          `<button type="button" id="sd-request" style="width:100%;margin-top:10px;min-height:42px">OTP · ${copy('फिर से सत्यापित करें', 'पुन्हा पडताळा', 'Reverify')}</button>` +
          `<div id="sd-captcha"></div><div id="sd-confirm"></div>` +
          `</div>`
        : '') +
      (verified && !showLogout ? `<button type="button" id="sd-exit">${ICONS.lock}<span>${copy('लॉग आउट', 'बाहेर पडा', 'Log out')}</span></button>` : '') +
      logoutConfirmHtml

    modal(`<div id="sd">${header}${settings ? settingsHtml : mainHtml}<p id="sd-status" role="status"></p></div>`)

    const dlg = $('dialog')
    if (!sdHistoryOpen) {
      sdHistoryOpen = true
      try {
        history.pushState({ sadhana: true }, '')
      } catch {}
    }
    dlg.setAttribute('aria-label', settings ? settingsLabel : title)
    dlg.addEventListener('close', () => {
      dlg.removeAttribute('aria-label')
      sdHistoryOpen = false
    }, { once: true })

    $('#sd-back')?.focus({ preventScroll: true })
    const note = s => {
      if ($('#sd-status')) $('#sd-status').textContent = s
    }
    const fail = () => note(copy('सेव नहीं हुआ। कनेक्शन जाँचें।', 'जतन झाले नाही. कनेक्शन तपासा.', 'Could not save. Check your connection.'))

    $('#sd-back').onclick = () => (settings ? openSadhana(targetMonth, false) : closeWithHistory(dlg))
    $('#sd-options').onclick = () => (settings ? closeWithHistory(dlg) : openSadhana(targetMonth, true))

    // Bind profile photo upload & reset to Sita Ram Darbar default
    const photoBtn = $('#sd-photo-btn')
    const photoInput = $('#sd-photo-input')
    const photoReset = $('#sd-photo-reset')
    if (photoBtn && photoInput) {
      photoBtn.onclick = () => photoInput.click()
      photoInput.onchange = async () => {
        const file = photoInput.files?.[0]
        if (!file) return
        try {
          const dataUrl = await resizeImageToAvatarDataUrl(file)
          if (savePhoto(dataUrl)) {
            note(copy('आपका प्रोफ़ाइल चित्र सुरक्षित हो गया, राम भक्त जी!', 'तुमचा प्रोफाइल फोटो जतन झाला!', 'Your profile photo has been saved!'))
            openSadhana(targetMonth, false)
          } else {
            note(copy('फ़ोन मेमोरी भरी है। कृपया छोटी फ़ोटो चुनें।', 'कृपया छोटा फोटो निवडा.', 'Storage full. Please pick a smaller photo.'))
          }
        } catch {
          note(copy('यह फ़ोटो पढ़ी नहीं जा सकी। कृपया दूसरी चुनें।', 'फोटो वाचता आला नाही.', 'Could not read image. Please try another.'))
        }
      }
    }
    if (photoReset) {
      photoReset.onclick = () => {
        removePhoto()
        note(copy('श्री सीताराम दरबार छवि पुनः लगा दी गई है।', 'श्री सीताराम दरबार प्रतिमा पुन्हा लावली आहे.', 'Restored Shri Sita Ram Darbar avatar.'))
        openSadhana(targetMonth, false)
      }
    }

    const bindLogoutButtons = () => {
      if ($('#sd-exit')) $('#sd-exit').onclick = () => openSadhana(targetMonth, settings, true)
      if ($('#sd-main-logout')) $('#sd-main-logout').onclick = () => openSadhana(targetMonth, false, true)
      if ($('#sd-lo-cancel')) $('#sd-lo-cancel').onclick = () => openSadhana(targetMonth, settings, false)
      if ($('#sd-lo-yes')) {
        $('#sd-lo-yes').onclick = async () => {
          try {
            await window.japPendingChanges?.()
            await auth?.leave?.()
            localStorage.removeItem('jaiMemberId')
            localStorage.removeItem('jaiLastProfileMeta')
            localStorage.removeItem('jaiLocalMode')
            sessionStorage.removeItem('japTransfer')
            location.reload()
          } catch {
            fail()
          }
        }
      }
    }
    bindLogoutButtons()

    if (!settings) {
      $('#sd-return').onclick = () => closeWithHistory(dlg)
      $('#sd-prev').onclick = () => openSadhana(shift(-1), false)
      $('#sd-next').onclick = () => openSadhana(shift(1), false)
      document.querySelectorAll('#sd [data-date]').forEach(btn => {
        btn.onclick = () => {
          document.querySelector('#sd .selected')?.classList.remove('selected')
          btn.classList.add('selected')
          const d = btn.dataset.date
          const dc = Number(days[d] || 0)
          $('#sd-day').textContent = `${labelDate(new Date(d + 'T00:00:00Z'), { day: 'numeric', month: 'short', year: 'numeric' })} · ${fmt(dc)} ${japWord} · ${Math.floor(dc / 108)} ${malaWord}`
        }
      })

      // Inline Real Firebase Phone OTP login card
      const loginForm = $('#sdLoginForm')
      if (loginForm) {
        let confirmation = null
        let pendingName = ''
        let pendingPhone10 = ''
        const nameEl = $('#sdLoginName')
        const phoneEl = $('#sdLoginPhone')
        const consentEl = $('#sdLoginConsent')
        const errEl = $('#sdLoginErr')
        const animEl = $('#sdLoginAnim')
        const otpArea = $('#sdLoginOtpArea')
        const otpInput = $('#sdLoginOtp')
        const sendBtn = $('#sdLoginSend')
        const verifyBtn = $('#sdLoginVerify')

        phoneEl.oninput = e => {
          e.target.value = e.target.value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '').slice(0, 10)
        }

        const verifyInline = async () => {
          if (!confirmation) return
          const code = String(otpInput.value || '').replace(/\D/g, '').slice(0, 6)
          if (code.length !== 6) {
            errEl.textContent = copy('कृपया 6 अंकों का OTP दर्ज करें।', 'कृपया 6 अंकी OTP टाका.', 'Please enter the 6-digit OTP.')
            return
          }
          verifyBtn.disabled = true
          errEl.textContent = ''
          animEl.hidden = false
          animEl.innerHTML = otpSendAnimMarkup(copy('आपका OTP सत्यापित किया जा रहा है…', 'तुमचा OTP तपासत आहोत…', 'Verifying your OTP…'))
          try {
            const res = await auth.confirmPhoneOtp(confirmation, code)
            const u = res.user
            if (!u?.uid || auth.identity() !== u.uid) throw { code: 'auth/session-expired' }
            const mem = await auth.upsertMember({ name: pendingName, phone: pendingPhone10 })
            await window.cacheJapProfile?.(mem)
            // Keep any uploaded guest photo linked to verified UID
            const existingPhoto = localStorage.getItem('jaiProfilePhoto:local')
            if (existingPhoto && !localStorage.getItem('jaiProfilePhoto:' + mem.uid)) {
              localStorage.setItem('jaiProfilePhoto:' + mem.uid, existingPhoto)
            }
            if (typeof adopt === 'function') await adopt(mem)
            animEl.hidden = true
            openSadhana(targetMonth, false)
          } catch (e) {
            animEl.hidden = true
            errEl.textContent =
              auth?.mapAuthError?.(e, lang) ||
              copy('OTP सत्यापित नहीं हो सका। कृपया फिर जाँचें।', 'OTP चुकीचा आहे. पुन्हा तपासा.', 'Could not verify OTP. Please check and retry.')
          } finally {
            verifyBtn.disabled = false
          }
        }

        otpInput.oninput = () => {
          otpInput.value = otpInput.value.replace(/\D/g, '').slice(0, 6)
          if (otpInput.value.length === 6 && confirmation) verifyInline()
        }
        otpInput.onpaste = e => {
          const val = e.clipboardData?.getData('text')?.replace(/\D/g, '')
          if (val?.length === 6) {
            e.preventDefault()
            otpInput.value = val
            if (confirmation) verifyInline()
          }
        }
        verifyBtn.onclick = verifyInline

        loginForm.onsubmit = async e => {
          e.preventDefault()
          errEl.textContent = ''
          pendingName = cleanDisplayName(nameEl.value)
          pendingPhone10 = normalizePhone10(phoneEl.value)
          if (pendingName.length < 2) {
            errEl.textContent = copy('कृपया अपना शुभ पूरा नाम लिखें।', 'कृपया तुमचे पूर्ण नाव लिहा.', 'Please enter your full name.')
            return nameEl.focus()
          }
          if (!pendingPhone10) {
            errEl.textContent = copy('कृपया सही 10 अंकों का मोबाइल नंबर डालें।', 'कृपया योग्य 10 अंकी नंबर टाका.', 'Please enter a valid 10-digit mobile number.')
            return phoneEl.focus()
          }
          if (!consentEl.checked) {
            errEl.textContent = copy('आगे बढ़ने के लिए सहमति बॉक्स टिक करें।', 'कृपया संमती बॉक्स टिक करा.', 'Please tick the privacy consent box.')
            return consentEl.focus()
          }
          if (!navigator.onLine) {
            errEl.textContent = copy('अभी इंटरनेट बंद है। कृपया ऑनलाइन होने पर OTP मँगाएँ — तब तक आपका जप इस फ़ोन पर सुरक्षित रहेगा।', 'सध्या इंटरनेट बंद आहे. ऑनलाइन झाल्यावर OTP मागवा.', 'You are currently offline. Please connect to the internet to request SMS OTP — your Jap stays safe on this device.')
            return
          }
          if (local || !auth?.sendPhoneOtp) {
            errEl.textContent = copy('ऑनलाइन सर्वर से जुड़ने में समय लग रहा है। कृपया कुछ क्षण बाद पुनः प्रयास करें।', 'ऑनलाइन सर्व्हरशी जोडत आहे. कृपया पुन्हा प्रयत्न करा.', 'Connecting to the live OTP service. Please try again in a moment.')
            return
          }
          const left = window.japPlatform?.getOtpResendRemainingSec?.() || 0
          if (left > 0) {
            errEl.textContent = copy(`कृपया ${left} सेकंड बाद पुनः OTP मँगाएँ।`, `कृपया ${left} सेकंदांनी पुन्हा प्रयत्न करा.`, `Please wait ${left}s before requesting another OTP.`)
            return
          }
          sendBtn.disabled = true
          animEl.hidden = false
          animEl.innerHTML = otpSendAnimMarkup(
            copy(
              `प्रतीक्षा करें, राम भक्त ${esc(pendingName)} जी… आपका OTP भेजा जा रहा है`,
              `कृपया थांबा, राम भक्त ${esc(pendingName)} जी… तुमचा OTP पाठवला जात आहे`,
              `Please wait, Ram Bhakt ${esc(pendingName)} Ji… sending your OTP`
            )
          )
          try {
            await window.flushGuest?.().catch(() => {})
            confirmation = await auth.sendPhoneOtp(pendingPhone10, $('#sdLoginCaptcha'))
            window.japPlatform?.startOtpResendCooldown?.()
            animEl.hidden = true
            otpArea.hidden = false
            sendBtn.textContent = copy('नया OTP भेजें', 'नवीन OTP पाठवा', 'Resend OTP')
            otpInput.focus()
          } catch (e) {
            animEl.hidden = true
            errEl.textContent =
              auth?.mapAuthError?.(e, lang) ||
              copy('OTP नहीं भेजा जा सका। कृपया नंबर व नेटवर्क जाँचें।', 'OTP पाठवता आला नाही. नंबर व नेटवर्क तपासा.', 'Could not send OTP. Please check your number and connection.')
          } finally {
            sendBtn.disabled = false
          }
        }
      }
      return
    }

    $('#sd-lang').value = lang
    document.querySelectorAll('#sd [data-preset]').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('#sd [data-preset]').forEach(b => b.classList.remove('on'))
        btn.classList.add('on')
        $('#sd-goal-custom').value = btn.dataset.preset
      }
    })

    $('#sd-save').onclick = async () => {
      const rawGoal = Math.round(Number($('#sd-goal-custom').value || 1))
      const safeGoal = Number.isFinite(rawGoal) ? Math.max(1, Math.min(1000, rawGoal)) : 1
      const prefs = {
        goal: safeGoal,
        language: $('#sd-lang').value,
        sound: $('#sd-audio').checked,
        vibration: $('#sd-vibe').checked,
        rank: !!$('#sd-rank')?.checked,
      }
      if (!local && person?.uid) {
        const ok = await window.saveJapPrefs?.(prefs)
        if (!ok) return fail()
      }
      localStorage.setItem('sankalp-daily-v1:' + cache(), String(prefs.goal))
      localStorage.setItem('jaiVibeEnabled', prefs.vibration ? '1' : '0')
      const langChanged = prefs.language !== lang
      localStorage.language = prefs.language
      if (sound !== prefs.sound) $('#sound')?.click()
      if (local) localStorage.practiceSound = prefs.sound ? '1' : '0'
      if (langChanged) location.reload()
      else openSadhana(targetMonth, false)
    }

    if (!verified) return

    if ($('#sd-request')) {
      $('#sd-request').onclick = async () => {
        const left=window.japPlatform.getOtpResendRemainingSec()
        if(left)return note(copy('फिर कोशिश करें','पुन्हा प्रयत्न करा','Retry in')+' · '+left+'s')
        const request=$('#sd-request')
        const uid=auth.identity()
        const review = $('#sd-review').checked
        const name = $('#sd-name').value.trim()
        if (!review && name.length < 2) {
          return note(copy('सही पूरा नाम लिखें', 'योग्य पूर्ण नाव लिहा', 'Enter your corrected full name'))
        }
        try {
          request.disabled=true
          const challenge = await auth.recheck($('#sd-captcha'))
          window.japPlatform.startOtpResendCooldown()
          if(!request.isConnected || uid!==auth.identity())return
          let confirmed=false
          $('#sd-confirm').innerHTML =
            `<input autocomplete="one-time-code" inputmode="numeric" placeholder="6-digit OTP" maxlength="6">` +
            `<button type="button" style="width:100%;margin-top:8px;min-height:42px">${copy('पुष्टि करें', 'पुष्टी करा', 'Confirm')}</button>`
          $('#sd-confirm button').onclick = async () => {
            const submit=$('#sd-confirm button')
            try {
              submit.disabled=true
              const input = $('#sd-confirm input')
              const value = input.value
              input.value = ''
              if(!confirmed){await challenge.confirm(value);confirmed=true}
              if(uid!==auth.identity() || !submit.isConnected)return
              await auth.currentUser().getIdToken(true)
              const updated = await auth.profile('correct', { name, requestPhoneReview: review })
              if(uid!==auth.identity() || !submit.isConnected)return
              person = updated
              await window.cacheJapProfile?.(updated)
              if (review) note(copy('समीक्षा अनुरोध भेजा गया।', 'विनंती पाठवली.', 'Review request submitted.'))
              else openSadhana(targetMonth, false)
            } catch {
              if(submit.isConnected)fail()
            } finally {submit.disabled=false}
          }
        } catch {
          if(request.isConnected)fail()
        } finally {request.disabled=false}
      }
    }
  }
})()
