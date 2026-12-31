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

    const cleanHuman = verified
      ? esc(String(record.name || '').replace(/\s+(?:जी|ji)\s*$/iu, '').trim() || copy('राम भक्त', 'रामभक्त', 'Ram Bhakt'))
      : ''
    const human = verified ? cleanHuman : copy('राम भक्त', 'रामभक्त', 'Devotee')
    const photoKey = record.uid || memberId || 'guest'
    const photoStorageKey = 'jaiProfilePhoto:' + photoKey
    const savedPhoto = (() => {
      try {
        const v = localStorage.getItem(photoStorageKey) || ''
        return /^data:image\/(jpeg|png|webp);base64,/.test(v) ? v : ''
      } catch {
        return ''
      }
    })()
    const avatarSrc = savedPhoto || 'parivar.webp'
    const safeLabel = verified
      ? copy('आपका अकाउंट सुरक्षित है', 'तुमचे खाते सुरक्षित आहे', 'Your account is verified')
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

    const greetingLine = verified
      ? copy(`राम भक्त ${cleanHuman} जी, जय श्री राम।`, `राम भक्त ${cleanHuman} जी, जय श्री राम.`, `Ram Bhakt ${cleanHuman} Ji, Jai Shri Ram.`)
      : copy('राम भक्त जी, जय श्री राम।', 'राम भक्त जी, जय श्री राम.', 'Ram Bhakt Ji, Jai Shri Ram.')

    const hero =
      `<div class="sd-hero">` +
      `<div class="sd-particles" aria-hidden="true"></div>` +
      `<div class="sd-lamp" aria-hidden="true"></div>` +
      `<div class="sd-lamp right" aria-hidden="true"></div>` +
      `<div class="sd-om-wrap sd-avatar-wrap">` +
        `<div class="sd-om-ring" aria-hidden="true"></div>` +
        `<img id="sd-avatar-img" class="sd-avatar-img" src="${avatarSrc}" alt="${copy('श्री सीताराम दरबार', 'श्री सीताराम दरबार', 'Shri Sita Ram Darbar')}" onerror="this.src='parivar.webp'">` +
      `</div>` +
      `<div class="sd-photo-actions">` +
        `<input type="file" id="sd-photo-input" accept="image/*" hidden aria-hidden="true" tabindex="-1">` +
        `<button type="button" id="sd-photo-upload" class="sd-photo-btn">${savedPhoto ? copy('फ़ोटो बदलें', 'फोटो बदला', 'Change photo') : copy('फ़ोटो लगाएं', 'फोटो लावा', 'Add photo')}</button>` +
        (savedPhoto ? `<button type="button" id="sd-photo-remove" class="sd-photo-btn is-muted">${copy('हटाएं', 'काढा', 'Remove')}</button>` : '') +
      `</div>` +
      `<h2>${greetingLine}</h2>` +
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
      `<div class="sd-trio">` +
      `<div><b>${fmt(sum)}</b><span>${copy('कुल राम नाम जप', 'एकूण रामनाम जप', 'Lifetime Jap')}</span></div>` +
      `<div><b>${fmt(malas)}</b><span>${copy('पूरी माला', 'पूर्ण माळा', 'Full Malas')}</span></div>` +
      `<div><b>${fmt(streak)}</b><span>${copy('लगातार दिन', 'सलग दिवस', 'Day Streak')}</span></div>` +
      `</div>` +
      (pending && !local ? `<div style="font-size:12.5px;color:#ffdca3;margin:4px 14px">${fmt(pending)} ${copy('जप सिंक होना बाकी', 'जप सिंक होणे बाकी', 'Jap pending sync')}</div>` : '') +
      (!verified ? `<button type="button" class="sd-gold" id="sd-join">${ICONS.lock}<span>${copy('अपना जप हमेशा के लिए सेव करें', 'तुमचा जप कायमचा जतन करा', 'Save my Jap permanently')}</span></button>` : '') +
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

    const logoutConfirmHtml = showLogout
      ? `<div class="sd-confirm-box" role="alertdialog" aria-labelledby="sd-lo-title">` +
        `<strong id="sd-lo-title">${copy('क्या आप लॉग आउट करना चाहते हैं?', 'तुम्हाला लॉग आउट करायचे आहे का?', 'Do you want to log out?')}</strong>` +
        `<p>${copy('आपकी साधना और जप का इतिहास सुरक्षित रहेगा।', 'तुमची साधना आणि जपाचा इतिहास सुरक्षित राहील.', 'Your Sadhana and Jap history will remain safe.')}</p>` +
        `<div class="sd-confirm-actions">` +
        `<button type="button" id="sd-lo-cancel">${copy('रद्द करें', 'रद्द करा', 'Cancel')}</button>` +
        `<button type="button" id="sd-lo-yes" class="sd-danger">${copy('लॉग आउट करें', 'लॉग आउट करा', 'Log out')}</button>` +
        `</div></div>`
      : ''

    const settingsHtml =
      `<div class="sd-box sd-form">` +
      `<div class="sd-title">${ICONS.lock}<span>${copy('व्यक्तिगत जानकारी', 'वैयक्तिक माहिती', 'Personal Info')}</span></div>` +
      (verified
        ? `<p class="sd-lock-row">${ICONS.lock}<span>${human}</span></p><p class="sd-lock-row">${ICONS.lock}<span>${phoneMasked}</span></p>`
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

    if (!settings) {
      const photoInput = $('#sd-photo-input')
      const photoBtn = $('#sd-photo-upload')
      const photoRemove = $('#sd-photo-remove')
      const avatarImg = $('#sd-avatar-img')
      if (photoBtn && photoInput) {
        photoBtn.onclick = () => photoInput.click()
        photoInput.onchange = () => {
          const file = photoInput.files?.[0]
          photoInput.value = ''
          if (!file) return
          if (!/^image\//.test(file.type || '')) {
            return note(copy('कृपया एक सही फोटो चुनें।', 'कृपया योग्य फोटो निवडा.', 'Please select a valid image file.'))
          }
          if (file.size > 10 * 1024 * 1024) {
            return note(copy('फोटो 10MB से छोटा होना चाहिए।', 'फोटो 10MB पेक्षा लहान असावा.', 'Please choose a photo smaller than 10MB.'))
          }
          const reader = new FileReader()
          reader.onload = () => {
            const img = new Image()
            img.onload = () => {
              try {
                const size = 256
                const canvas = document.createElement('canvas')
                canvas.width = size
                canvas.height = size
                const ctx = canvas.getContext('2d')
                const minSide = Math.min(img.width, img.height)
                const sx = (img.width - minSide) / 2
                const sy = (img.height - minSide) / 2
                ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size)
                const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
                localStorage.setItem(photoStorageKey, dataUrl)
                if (avatarImg) avatarImg.src = dataUrl
                openSadhana(targetMonth, false)
              } catch {
                note(copy('फोटो सेव नहीं हो पाया।', 'फोटो सेव्ह झाला नाही.', 'Could not save photo.'))
              }
            }
            img.onerror = () => note(copy('फोटो पढ़ा नहीं जा सका।', 'फोटो वाचता आला नाही.', 'Could not read image.'))
            img.src = String(reader.result || '')
          }
          reader.readAsDataURL(file)
        }
      }
      if (photoRemove) {
        photoRemove.onclick = () => {
          try { localStorage.removeItem(photoStorageKey) } catch {}
          openSadhana(targetMonth, false)
        }
      }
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
      if ($('#sd-join')) {
        $('#sd-join').onclick = async () => {
          if (local) {
            return note(copy('ऑनलाइन साइट खोलकर OTP से जुड़ें।', 'ऑनलाइन साइटवरून OTP ने जोडा.', 'Open the online site to join with OTP.'))
          }
          try {
            await window.flushGuest?.().catch(() => {})
            closeWithHistory(dlg)
            registration()
          } catch {
            fail()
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

    if ($('#sd-exit')) {
      $('#sd-exit').onclick = () => openSadhana(targetMonth, true, true)
    }
    if ($('#sd-lo-cancel')) {
      $('#sd-lo-cancel').onclick = () => openSadhana(targetMonth, true, false)
    }
    if ($('#sd-lo-yes')) {
      $('#sd-lo-yes').onclick = async () => {
        try {
          await window.japPendingChanges?.()
          if (!local && typeof window.syncJapNow === 'function') {
            await window.syncJapNow().catch(() => {})
          }
          await auth.leave()
          person = null
          memberId = ''
          localStorage.removeItem('jaiMemberId')
          localStorage.removeItem('jaiMemberName')
          localStorage.removeItem('jaiMemberPhone')
          localStorage.removeItem('jaiLastProfileMeta')
          localStorage.removeItem('jaiLocalMode')
          sessionStorage.removeItem('japTransfer')
          closeWithHistory(dlg)
          if (typeof paint === 'function') paint()
          if (typeof enter === 'function') enter()
        } catch {
          fail()
        }
      }
    }

    if ($('#sd-request')) {
      $('#sd-request').onclick = async () => {
        const review = $('#sd-review').checked
        const name = $('#sd-name').value.trim()
        if (!review && name.length < 2) {
          return note(copy('सही पूरा नाम लिखें', 'योग्य पूर्ण नाव लिहा', 'Enter your corrected full name'))
        }
        try {
          const challenge = await auth.recheck($('#sd-captcha'))
          $('#sd-confirm').innerHTML =
            `<input autocomplete="one-time-code" inputmode="numeric" placeholder="6-digit OTP" maxlength="6">` +
            `<button type="button" style="width:100%;margin-top:8px;min-height:42px">${copy('पुष्टि करें', 'पुष्टी करा', 'Confirm')}</button>`
          $('#sd-confirm button').onclick = async () => {
            try {
              const input = $('#sd-confirm input')
              const value = input.value
              input.value = ''
              await challenge.confirm(value)
              await auth.currentUser().getIdToken(true)
              const updated = await auth.profile('correct', { name, requestPhoneReview: review })
              person = updated
              await window.cacheJapProfile?.(updated)
              if (review) note(copy('समीक्षा अनुरोध भेजा गया।', 'विनंती पाठवली.', 'Review request submitted.'))
              else openSadhana(targetMonth, false)
            } catch {
              fail()
            }
          }
        } catch {
          fail()
        }
      }
    }
  }
})()
