const q = s => document.querySelector(s)
const info = q('#info')
applyDocumentMeta()

q('main').insertAdjacentHTML('beforeend', languages)
bindLang()

q('small').textContent = tr(
  'नालासोपारा · वसई–विरार',
  'नालासोपारा · वसई–विरार',
  'Nalasopara · Vasai–Virar'
)
q('h1').textContent = tr(
  'अमित ओमप्रकाश दुबे',
  'अमित ओमप्रकाश दुबे',
  'Amit Omprakash Dube'
)
const desktopSloganEl = q('.copy p')
desktopSloganEl.classList.add('slogan-rotator')
desktopSloganEl.innerHTML = tr(
  'जनसेवा ही <em>प्रभु सेवा</em>',
  'जनसेवा हीच <em>ईश्वरसेवा</em>',
  'Serving people, <em>serving God</em>'
)
q('.portrait').alt = tr(
  'अमित ओमप्रकाश दुबे',
  'अमित ओमप्रकाश दुबे',
  'Amit Omprakash Dube'
)
q('.logo').alt = tr(
  'जय ॐ सेवा संस्था प्रतीक',
  'जय ॐ सेवा संस्था प्रतीक',
  'Jai Om Seva Sanstha emblem'
)
const closeBtn = q('#info form button')
closeBtn.setAttribute('aria-label', tr('बंद करें', 'बंद करा', 'Close'))
const installBtn = q('#install')
const installLabel = tr('ऐप इंस्टॉल करें', 'अॅप इंस्टॉल करा', 'Install app')
installBtn.setAttribute('aria-label', installLabel)
installBtn.title = installLabel

const jap = tr('राम नाम जप', 'रामनाम जप', 'Ram Jap')
const katha = tr('रामकथा', 'रामकथा', 'Ramkatha')
const about = tr('परिचय', 'माझ्याबद्दल', 'About')
const more = tr('संपर्क', 'संपर्क', 'Contact')
const malaIconSvg =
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

q('nav').setAttribute('aria-label', tr('मुख्य नेविगेशन', 'मुख्य नेव्हिगेशन', 'Primary navigation'))
q('nav').innerHTML =
  '<button type="button">' + about + '</button>' +
  '<button type="button">' + katha + '</button>' +
  '<a href="jap.html">' + malaIconSvg + '<span>' + jap + '</span></a>' +
  '<button type="button">' + more + '</button>'

const cta = '<a class="act" href="jap.html">' + jap + '</a>'
const posterAlt = tr(
  'श्री रामकथा · 21–31 जनवरी 2027 आमंत्रण पत्रक',
  'श्रीरामकथा · 21–31 जानेवारी 2027 आमंत्रण पत्रक',
  'Shri Ramkatha · 21–31 January 2027 invitation poster'
)
const posterTextSummary =
  lang === 'hi'
    ? '<div class="poster-meta compact"><strong>श्री रामकथा 2027 · 21–31 जनवरी · नालासोपारा पूर्व</strong></div>'
    : '<div class="poster-meta">' +
      '<strong>' +
      tr('श्री रामकथा 2027 · नालासोपारा पूर्व', 'श्रीरामकथा 2027 · नालासोपारा पूर्व', 'Shri Ramkatha 2027 · Nalasopara East') +
      '</strong>' +
      tr(
        '',
        'पूज्य श्री राजन जी महाराज · आयोजक: अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था. 21 जानेवारी (सायं. 4 पासून) कलश यात्रा · 22–30 जानेवारी श्रीरामकथा · 31 जानेवारी महाप्रसाद व भजन संध्या. संपर्क: +91 77699 98917, +91 80879 26626.',
        'By Pujya Shri Rajan Ji Maharaj · Organised by Amit Omprakash Dube, Jai Om Seva Sanstha. 21 Jan (from 4 PM IST) Kalash Yatra · 22–30 Jan nine-day Shri Ramkatha · 31 Jan Mahaprasad & Bhajan Sandhya. Enquiries: +91 77699 98917, +91 80879 26626.'
      ) +
      '</div>'

let returnToMode = null

function show(html, cls = '') {
  info.className = cls
  q('#info article').innerHTML = html
  if (!info.open) info.showModal()
  info.scrollTop = 0
}

function openZoom(src, alt, onCloseRestore) {
  returnToMode = onCloseRestore || null
  show(
    '<img src="' + src + '" alt="' + alt + '">' +
    '<p class="zoom-hint">' +
    tr('बंद करने या वापस जाने के लिए × या Escape दबाएँ।', 'बंद करण्यासाठी किंवा मागे जाण्यासाठी × किंवा Escape दाबा.', 'Press × or Escape to close zoom view.') +
    '</p>',
    'zoom'
  )
}

info.addEventListener('close', () => {
  if (info.className === 'zoom' && returnToMode) {
    const restore = returnToMode
    returnToMode = null
    setTimeout(restore, 0)
  }
})

function openPosterInvitation() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const waHref =
    'https://wa.me/?text=' +
    encodeURIComponent(
      tr(
        '॥ श्री रामकथा 2027 · आपका स्वागत है ॥ पूज्य श्री राजन जी महाराज के साथ। 21 जनवरी कलश यात्रा (शाम 4 बजे), 22–30 जनवरी श्री रामकथा, 31 जनवरी महाप्रसाद व भजन संध्या। जय ॐ सेवा संस्था, नालासोपारा पूर्व। ',
        '॥ श्रीरामकथा 2027 · सस्नेह निमंत्रण ॥ पूज्य श्री राजन जी महाराज यांच्या मुखातून. 21 जानेवारी कलश यात्रा (सायं. 4), 22–30 जानेवारी श्रीरामकथा, 31 जानेवारी महाप्रसाद व भजन संध्या. जय ॐ सेवा संस्था, नालासोपारा पूर्व. ',
        'Shri Ramkatha 2027 · Cordial Invitation by Pujya Shri Rajan Ji Maharaj. 21 Jan Kalash Yatra (4 PM IST), 22–30 Jan Shri Ramkatha, 31 Jan Mahaprasad & Bhajan Sandhya. Jai Om Seva Sanstha, Nalasopara East. '
      ) +
        location.origin +
        '/invite.html'
    )
  show(
    '<div class="poster-frame">' +
    '<button type="button" class="poster-btn" id="zoomPoster" aria-label="' +
    tr('कार्ड बड़ा करके देखें', 'पत्रक मोठे करून पहा', 'Zoom full poster') +
    '"><span class="patra' + (reduced ? ' paused' : '') + '" id="openPatraWrap"><canvas id="openPatra"></canvas></span></button>' +
    posterTextSummary +
    '<div class="nimantran-bar">' +
    '<button type="button" class="n-btn" id="mEnterHome">' +
    tr('होम पर जाएँ', 'मुख्यपृष्ठ पहा', 'View homepage') +
    '</button>' +
    '<a class="n-btn primary" href="jap.html">' +
    tr('राम नाम जप करें', 'रामनाम जप करा', 'Start Ram Jap') +
    '</a>' +
    '<button type="button" class="n-btn" id="shareInviteBtn">' +
    tr('कार्ड शेयर करें', 'आमंत्रण शेअर करा', 'Share invite') +
    '</button>' +
    '</div>' +
    '<div class="nimantran-tools">' +
    '<button type="button" class="n-mini" id="pauseOpenPatra" aria-pressed="' + String(reduced) + '">' +
    (reduced
      ? tr('एनिमेशन चलाएँ', 'गती सुरू करा', 'Play motion')
      : tr('एनिमेशन रोकें', 'गती थांबवा', 'Pause motion')) +
    '</button>' +
    '<button type="button" class="n-mini" id="see">' +
    tr('कार्यक्रम की जानकारी', 'कार्यक्रम तपशील', 'Schedule') +
    '</button>' +
    '</div>' +
    '<p class="n-share-msg" id="openShareMsg" role="status" aria-live="polite"></p>' +
    '</div>',
    'poster'
  )

  const ic = q('#openPatra')
  const wrap = q('#openPatraWrap')
  const getZoomSrc = () => {
    try {
      return ic && ic.width >= 1365 ? ic.toDataURL('image/png') : 'card22.webp'
    } catch {
      return 'card22.webp'
    }
  }
  if (window.invitation && ic && wrap) {
    window.invitation
      .render(ic)
      .then(() => {
        window.invitation.animate(wrap)
      })
      .catch(() => {
        wrap.innerHTML = '<img src="card22.webp" alt="' + posterAlt + '">'
      })
  } else if (wrap) {
    wrap.innerHTML = '<img src="card22.webp" alt="' + posterAlt + '">'
  }

  const pausePatraBtn = q('#pauseOpenPatra')
  if (pausePatraBtn && wrap) {
    pausePatraBtn.onclick = () => {
      const paused = wrap.classList.toggle('paused')
      pausePatraBtn.setAttribute('aria-pressed', String(paused))
      pausePatraBtn.textContent = paused
        ? tr('एनिमेशन चलाएँ', 'गती सुरू करा', 'Play motion')
        : tr('एनिमेशन रोकें', 'गती थांबवा', 'Pause motion')
    }
  }

  if (q('#see')) q('#see').onclick = eventInfo
  if (q('#mEnterHome')) {
    q('#mEnterHome').onclick = () => {
      info.close()
      document.body.style.overflow = ''
    }
  }
  if (q('#zoomPoster')) q('#zoomPoster').onclick = () => openZoom(getZoomSrc(), posterAlt, openPosterInvitation)
  if (q('#shareInviteBtn')) {
    q('#shareInviteBtn').onclick = async () => {
      const shareUrl = location.origin + '/invite.html'
      const shareText = tr(
        '॥ श्री रामकथा 2027 · आपका स्वागत है ॥ 21–31 जनवरी 2027, नालासोपारा पूर्व। जय ॐ सेवा संस्था।',
        '॥ श्रीरामकथा 2027 · सस्नेह निमंत्रण ॥ 21–31 जानेवारी 2027, नालासोपारा पूर्व. जय ॐ सेवा संस्था.',
        'Shri Ramkatha 2027 · Cordial Invitation. 21–31 January 2027, Nalasopara East. Jai Om Seva Sanstha.'
      )
      const msg = q('#openShareMsg')
      if (navigator.share) {
        try {
          await navigator.share({ title: tr('श्री रामकथा आमंत्रण', 'श्रीरामकथा आमंत्रण', 'Shri Ramkatha Invitation'), text: shareText, url: shareUrl })
          return
        } catch (err) {
          if (err?.name === 'AbortError') return
        }
      }
      if (navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(shareText + ' ' + shareUrl)
          if (msg) {
            msg.innerHTML =
              tr('आमंत्रण लिंक कॉपी हो गया। ', 'आमंत्रण लिंक कॉपी झाली. ', 'Invitation link copied. ') +
              '<a href="' + waHref + '" target="_blank" rel="noopener noreferrer" style="color:#ffd88c;text-decoration:underline">WhatsApp</a>'
          }
          return
        } catch {}
      }
      if (msg) {
        msg.innerHTML = '<a href="' + waHref + '" target="_blank" rel="noopener noreferrer" style="color:#ffd88c;text-decoration:underline">WhatsApp पर शेयर करें</a>'
      }
    }
  }
}

function downloadCalendar() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jai Om Seva Sanstha//Shri Ramkatha 2027//HI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:kalash-yatra-2027@jaiomseva',
    'DTSTAMP:20261229T000000Z',
    'DTSTART:20270121T103000Z',
    'DTEND:20270121T133000Z',
    'SUMMARY:Kalash Yatra - Shri Ramkatha 2027 (Jai Om Seva Sanstha)',
    'LOCATION:Nalasopara East',
    'DESCRIPTION:Organised by Amit Omprakash Dube, Jai Om Seva Sanstha. Enquiries: +917769998917, +918087926626',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:ramkatha-2027@jaiomseva',
    'DTSTAMP:20261229T000000Z',
    'DTSTART;VALUE=DATE:20270122',
    'DTEND;VALUE=DATE:20270131',
    'SUMMARY:Shri Ramkatha 2027 - Pujya Shri Rajan Ji Maharaj',
    'LOCATION:Nalasopara East',
    'DESCRIPTION:Nine-day musical Shri Ramkatha organised by Amit Omprakash Dube, Jai Om Seva Sanstha. Daily timings to be confirmed by organisers. Enquiries: +917769998917, +918087926626',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:mahaprasad-2027@jaiomseva',
    'DTSTAMP:20261229T000000Z',
    'DTSTART;VALUE=DATE:20270131',
    'DTEND;VALUE=DATE:20270201',
    'SUMMARY:Mahaprasad & Bhajan Sandhya - Shri Ramkatha 2027',
    'LOCATION:Nalasopara East',
    'DESCRIPTION:Closing Mahaprasad and Bhajan Sandhya by Jai Om Seva Sanstha. Enquiries: +917769998917, +918087926626',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'shri-ramkatha-2027.ics'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function makeSiteQr(url) {
  if (typeof window.qrcode !== 'function') return ''
  try {
    const qrObj = window.qrcode(0, 'M')
    qrObj.addData(url)
    qrObj.make()
    return qrObj.createImgTag(6, 12, 'Website QR')
  } catch {
    return ''
  }
}

function openWebsiteShareModal() {
  const siteUrl = 'https://amit-dube.vercel.app/index.html'
  const shareText = tr(
    'अमित ओमप्रकाश दुबे · जय ॐ सेवा संस्था, नालासोपारा | श्री रामकथा 2027 व एक करोड़ राम नाम जप',
    'अमित ओमप्रकाश दुबे · जय ॐ सेवा संस्था, नालासोपारा | श्रीरामकथा 2027 व एक कोटी रामनाम जप',
    'Amit Omprakash Dube · Jai Om Seva Sanstha, Nalasopara | Shri Ramkatha 2027 & 1 Crore Ram Naam Jap'
  )
  const qrHtml = makeSiteQr(siteUrl)
  show(
    '<div class="share-modal-box">' +
      '<h2>' + tr('वेबसाइट शेयर करें', 'वेबसाइट शेअर करा', 'Share Website') + '</h2>' +
      (qrHtml ? '<div class="qr-card">' + qrHtml + '</div>' : '') +
      '<div class="share-url-pill" id="siteShareUrlText"></div>' +
      '<div class="btn-row">' +
        '<button type="button" class="act" id="copySiteLinkBtn">' + tr('लिंक कॉपी करें', 'लिंक कॉपी करा', 'Copy link') + '</button>' +
        '<a class="act act-secondary" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + siteUrl) + '">WhatsApp</a>' +
        '<button type="button" class="act act-secondary" id="nativeShareSiteBtn">' + tr('कहीं भी शेयर करें', 'इतरत्र शेअर करा', 'Share anywhere') + '</button>' +
      '</div>' +
      '<p id="siteShareFeedback" role="status" style="margin:2px 0;font-size:13.5px;color:#6e160a"></p>' +
    '</div>'
  )
  if (q('#siteShareUrlText')) q('#siteShareUrlText').textContent = siteUrl
  if (q('#copySiteLinkBtn')) {
    q('#copySiteLinkBtn').onclick = async () => {
      try {
        await navigator.clipboard.writeText(siteUrl)
        q('#copySiteLinkBtn').textContent = tr('कॉपी हो गया ✓', 'कॉपी झाले ✓', 'Copied ✓')
        if (q('#siteShareFeedback')) q('#siteShareFeedback').textContent = tr('वेबसाइट लिंक कॉपी हो गया।', 'वेबसाइट लिंक कॉपी झाली.', 'Website link copied.')
      } catch {
        if (q('#siteShareFeedback')) q('#siteShareFeedback').textContent = siteUrl
      }
    }
  }
  if (q('#nativeShareSiteBtn')) {
    q('#nativeShareSiteBtn').onclick = async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title, text: shareText, url: siteUrl })
          return
        } catch {}
      }
      if (q('#copySiteLinkBtn')) q('#copySiteLinkBtn').click()
    }
  }
}

async function shareProgramme() {
  openWebsiteShareModal()
}

const contactPhones =
  '<p>' +
  tr(
    'कलश यात्रा और कार्यक्रम की जानकारी के लिए आयोजकों से संपर्क करें।',
    'कलश यात्रा व कार्यक्रमाच्या माहितीसाठी आयोजकांशी संपर्क साधा.',
    'Call the organisers for procession and programme enquiries.'
  ) +
  '</p>' +
  '<div class="btn-row">' +
  '<a class="act" href="tel:+917769998917">+91 77699 98917</a>' +
  '<a class="act" href="tel:+918087926626">+91 80879 26626</a>' +
  '</div>'

function eventInfo() {
  show(
    '<h2>' + katha + ' · 2027</h2>' +
    '<p>' +
    tr(
      'पूज्य श्री राजन जी महाराज के साथ। आयोजक अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था, नालासोपारा पूर्व।',
      'पूज्य श्री राजन जी महाराज यांच्या मुखातून. आयोजक अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था, नालासोपारा पूर्व.',
      'Featuring Pujya Shri Rajan Ji Maharaj. Organised by Amit Omprakash Dube, Jai Om Seva Sanstha, Nalasopara East.'
    ) +
    '</p>' +
    '<ul class="fact-list">' +
    '<li><strong>' + tr('21 जनवरी 2027', '21 जानेवारी 2027', '21 January 2027') + ':</strong> ' + tr('कलश यात्रा (शाम 4:00 बजे IST से)', 'कलश यात्रा (सायंकाळी 4:00 पासून)', 'Kalash Yatra (from 4:00 PM IST)') + '</li>' +
    '<li><strong>' + tr('22–30 जनवरी 2027', '22–30 जानेवारी 2027', '22–30 January 2027') + ':</strong> ' + tr('नौ दिवसीय श्री रामकथा', 'नऊ दिवसीय श्रीरामकथा', 'Nine-day Shri Ramkatha') + '</li>' +
    '<li><strong>' + tr('31 जनवरी 2027', '31 जानेवारी 2027', '31 January 2027') + ':</strong> ' + tr('महाप्रसाद और भजन संध्या', 'महाप्रसाद व भजन संध्या', 'Mahaprasad & Bhajan Sandhya') + '</li>' +
    '</ul>' +
    '<p class="notice-muted">' +
    tr(
      'कथा का समय, लोकेशन और यात्रा का रास्ता तय होते ही यहाँ दिखेंगे।',
      'दैनिक कथेची वेळ, स्थळ पिन आणि मिरवणुकीचा मार्ग आयोजकांच्या पुष्टीनंतर येथे जोडला जाईल.',
      'Daily Katha timings, exact venue pin, and procession route will be published once confirmed by the organisers.'
    ) +
    '</p>' +
    '<div class="btn-row">' +
    cta +
    '<button type="button" class="act act-secondary" id="reopenPoster">' + tr('कार्ड देखें', 'आमंत्रण पत्रक पहा', 'View poster') + '</button>' +
    '<button type="button" class="act act-secondary" id="saveCal">' + tr('कैलेंडर में जोड़ें (.ics)', 'कॅलेंडरमध्ये जोडा (.ics)', 'Save to Calendar') + '</button>' +
    '<button type="button" class="act act-secondary" id="shareProg">' + tr('शेयर करें', 'शेअर करा', 'Share') + '</button>' +
    '</div>' +
    '<p id="shareFeedback" role="status" style="margin:4px 0;font-size:14px;text-align:center;color:#6e160a"></p>' +
    contactPhones +
    '<button type="button" class="poster-btn" id="eventPosterZoom" aria-label="' + tr('कार्ड बड़ा करके देखें', 'पत्रक मोठे करून पहा', 'Zoom full poster') + '" style="width:100%;padding:0;border:0;background:transparent;cursor:zoom-in"><img src="card22.webp" alt="' + posterAlt + '"></button>'
  )
  if (q('#reopenPoster')) q('#reopenPoster').onclick = openPosterInvitation
  if (q('#saveCal')) q('#saveCal').onclick = downloadCalendar
  if (q('#shareProg')) q('#shareProg').onclick = shareProgramme
  if (q('#eventPosterZoom')) q('#eventPosterZoom').onclick = () => openZoom('card22.webp', posterAlt, eventInfo)
}

function openAbout() {
  show(
    '<h2>' + q('h1').textContent + '</h2>' +
    '<p>' +
    tr(
      'नालासोपारा में अमित दुबे की सेवा यात्रा में तुंगारेश्वर महादेव की भजन संध्या, छठ पूजा में सहयोग और दुबे एस्टेट में ऑटो और टैक्सी चालकों के लिए मराठी प्रशिक्षण को समर्थन शामिल है। जनवरी 2027 में जय ॐ सेवा संस्था के साथ वे श्री रामकथा का आयोजन कर रहे हैं।',
      'नालासोपाऱ्यातील अमित दुबे यांच्या सेवाकार्यात तुंगारेश्वर महादेव मंदिरातील भजन संध्या, छठपूजेला सहकार्य आणि दुबे इस्टेट येथे रिक्षा व टॅक्सीचालकांच्या मराठी प्रशिक्षणाला मदत यांचा समावेश आहे. जानेवारी 2027 मध्ये ते जय ॐ सेवा संस्थेसह श्रीरामकथेचे आयोजन करत आहेत.',
      'In Nalasopara, Amit Dube’s community work with Jai Om Seva Sanstha includes devotional bhajan evenings at Tungareshwar Mahadev, support for Chhath Puja celebrations, and assistance for Marathi training classes for auto and taxi drivers at Dube Estate. In January 2027, he is organising Shri Ramkatha with Jai Om Seva Sanstha.'
    ) +
    '</p>' +
    '<div class="btn-row">' + cta + '</div>' +
    '<h3>' + tr('फोटो गैलरी', 'फोटो गॅलरी', 'Photo Gallery') + '</h3>' +
    '<div class="gallery">' +
    pictures
      .map(
        (s, i) =>
          '<button type="button" data-img="' + s + '" data-idx="' + (i + 1) + '" aria-label="' +
          tr('तस्वीरें', 'फोटो', 'Photo') + ' ' + (i + 1) +
          '"><img loading="lazy" alt="' + tr('तस्वीरें', 'फोटो', 'Photo') + ' ' + (i + 1) + '" src="' + s + '"></button>'
      )
      .join('') +
    '</div>'
  )
  q('#info')?.querySelectorAll('.gallery button').forEach(btn => {
    btn.onclick = () => openZoom(btn.dataset.img, tr('तस्वीरें', 'फोटो', 'Photo') + ' ' + btn.dataset.idx, openAbout)
  })
}

const buttons = q('nav')?.querySelectorAll('button') || []
if (buttons[0]) buttons[0].onclick = openAbout
if (buttons[1]) buttons[1].onclick = eventInfo
if (buttons[2]) {
  buttons[2].onclick = () =>
    show(
      '<h2>' + more + '</h2>' +
      contactPhones +
      '<p>' +
      tr(
        'जय ॐ सेवा संस्था · दुबे इस्टेट, नालासोपारा पूर्व (संपर्क संदर्भ)',
        'जय ॐ सेवा संस्था · दुबे इस्टेट, नालासोपारा पूर्व (संपर्क संदर्भ)',
        'Jai Om Seva Sanstha · Dube Estate, Nalasopara East (contact reference)'
      ) +
      '</p>' +
      '<div class="btn-row">' +
      '<a class="act act-secondary" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/amitodube/">Instagram @amitodube</a>' +
      '</div>'
    )
}

// Opening poster invitation: show once per session if active (before archival cutoff)
const params = new URLSearchParams(location.search)
const suppressPoster = !params.has('poster') || params.has('no-poster') || params.has('screen') || params.has('preview')
const healthFetch = fetch('/api/health', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : null))
  .then(cfg => {
    if (cfg?.posterArchiveAfter) window.__POSTER_ARCHIVE_AFTER__ = cfg.posterArchiveAfter
  })
  .catch(() => {})
Promise.race([healthFetch, new Promise(resolve => setTimeout(resolve, 1100))]).finally(() => {
  if (!suppressPoster && !sessionStorage.invited && isPosterActive()) {
    sessionStorage.invited = '1'
    openPosterInvitation()
  }
})

q('#installDialog h2').textContent = tr('होम स्क्रीन पर जोड़ें', 'होम स्क्रीनवर जोडा', 'Add to Home Screen')
q('#installDialog button').textContent = tr('ठीक है', 'ठीक आहे', 'OK')

// --- Mobile & Installed PWA Homepage Makeover ---
;(function initMobileMakeover() {
  const mShell = q('#mShell')
  if (!mShell) return

  const mBrandName = q('#mBrandName')
  const mLang = q('#m-lang')
  const mMenuBtn = q('#m-menu')
  const mLinks = q('#m-links')
  const mOpening = q('#mOpening')
  const mSmall = q('#mSmall')
  const mDisplayName = q('#mDisplayName')
  const mSubtitle = q('#mSubtitle')
  const mPortrait = q('#mPortrait')
  const mSlogan = q('#mSlogan')
  const mInviteBtn = q('#mInviteBtn')
  const mInviteLabel = q('#mInviteLabel')
  const mSend = q('#m-send')
  const mDock = q('#mDock')
  const mToast = q('#mToast')
  const mBrand = q('#mBrand')

  // Exact localized text from makeover kit
  mBrandName.textContent = tr('अमित दुबे', 'अमित दुबे', 'Amit Dube')
  mSmall.textContent = tr(
    'जनसेवा · नालासोपारा',
    'जनसेवा · नालासोपारा',
    'Community service · Nalasopara'
  )
  mDisplayName.textContent = tr('अमित दुबे', 'अमित दुबे', 'Amit Dube')
  mSubtitle.innerHTML = tr(
    'आस्था का <em>साथ</em>\u3000·\u3000सेवा का <em>संकल्प</em>',
    'श्रद्धेची <em>साथ</em>\u3000·\u3000सेवेचा <em>संकल्प</em>',
    'Rooted in <em>faith</em>\u3000·\u3000United in <em>service</em>'
  )
  mPortrait.alt = tr('अमित ओमप्रकाश दुबे', 'अमित ओमप्रकाश दुबे', 'Amit Omprakash Dube')
  const rotatingSlogans =
    lang === 'mr'
      ? [
          'जय <em>श्री राम</em> · सदा सुख धाम',
          '<em>मंगल भवन</em> अमंगल हारी',
          '<em>रघुकुल रीत</em> सदा चली आई',
          'हर मनक्यात <em>श्री राम</em> · हर कार्यात सेवा',
          'श्रीरामकथा <em>२०२७</em> · नालासोपारा',
        ]
      : lang === 'en'
        ? [
            'Jai <em>Shri Ram</em> · Peace & Grace',
            'Victory to <em>Raghunandan</em> Shri Ram',
            'Every bead <em>Shri Ram</em> · Every act of seva',
            'Ram Naam is the <em>path of light</em>',
            'Shri Ramkatha <em>2027</em> · Nalasopara',
          ]
        : [
            'जय <em>श्री राम</em> · सबका कल्याण',
            '<em>मंगल भवन</em> अमंगल हारी',
            'हर मनके में <em>श्री राम</em> · हर कार्य में सेवा',
            '<em>सियावर रामचंद्र</em> की जय',
            'श्री रामकथा <em>२०२७</em> · नालासोपारा',
          ]
  let sloganIndex = 0
  mSlogan.classList.add('slogan-rotator')
  mSlogan.innerHTML = rotatingSlogans[0]
  if (mSubtitle) {
    mSubtitle.classList.add('slogan-rotator')
    mSubtitle.innerHTML = rotatingSlogans[0]
  }
  const applySlogan = html => {
    for (const el of [mSlogan, mSubtitle, desktopSloganEl]) {
      if (!el) continue
      el.classList.add('is-fading')
      setTimeout(() => {
        el.innerHTML = html
        el.classList.remove('is-fading')
      }, 280)
    }
  }
  const sloganTimer = setInterval(() => {
    if (document.hidden || info.open || q('#installDialog').open) return
    sloganIndex = (sloganIndex + 1) % rotatingSlogans.length
    applySlogan(rotatingSlogans[sloganIndex])
  }, 3000)
  window.addEventListener('pagehide', () => clearInterval(sloganTimer), { once: true })
  const mJapLabel = q('#mJapLabel')
  if (mJapLabel) mJapLabel.textContent = tr('राम नाम जप करें', 'रामनाम जप करा', 'Start Ram Jap')
  mInviteLabel.textContent = tr('रामकथा कार्यक्रम', 'रामकथा माहिती', 'Ramkatha info')
  mSend.setAttribute('aria-label', tr('शेयर करें', 'शेअर करा', 'Share'))
  mMenuBtn.setAttribute('aria-label', tr('मेनू', 'मेनू', 'Menu'))
  mLinks.setAttribute('aria-label', tr('मुख्य नेविगेशन', 'मुख्य नेव्हिगेशन', 'Primary navigation'))
  mDock.setAttribute('aria-label', tr('मुख्य नेविगेशन', 'मुख्य नेव्हिगेशन', 'Primary navigation'))

  // 1-tap touch language switcher pill (hi -> mr -> en -> hi)
  const mLangTouch = q('#mLangTouch')
  if (mLangTouch) {
    const nextLangMap = { hi: 'mr', mr: 'en', en: 'hi' }
    const chipMap = { hi: 'हिन्दी', mr: 'मराठी', en: 'EN' }
    const lbl = q('#mLangLabel')
    if (lbl) lbl.textContent = chipMap[lang] || 'हिन्दी'
    else mLangTouch.textContent = chipMap[lang] || 'हिन्दी'
    mLangTouch.onclick = () => {
      localStorage.language = nextLangMap[lang] || 'mr'
      location.reload()
    }
  }

  function closeMenu() {
    mLinks.hidden = true
    mMenuBtn.setAttribute('aria-expanded', 'false')
  }

  function openGallery() {
    openAbout()
    const galleryHeading = q('#info article h3')
    if (galleryHeading) {
      setTimeout(() => {
        galleryHeading.scrollIntoView({ behavior: 'instant', block: 'start' })
      }, 0)
    }
  }

  function openContact() {
    const templeSvg =
      '<svg class="v17-temple-sil" viewBox="0 0 260 120" aria-hidden="true">' +
      '<path fill="url(#v17HomeTempleGold)" d="M10 120V96l14-14v-16l8-18 8 18v16l10 10V78l12-22 12 22v14l14-12V62l12-24 6-18 6 18 12 24v18l14 12V72l16-30 8-28 8 28 16 30v20l14-14V60l10-20 10 20v18l16 14v28z"/>' +
      '<path stroke="#ffe3a0" stroke-width="2" fill="none" d="M166 14V2"/>' +
      '<path fill="#f5831f" d="M166 3l22 6-22 8z"/>' +
      '<defs><linearGradient id="v17HomeTempleGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe7aa"/><stop offset="55%" stop-color="#d99335"/><stop offset="100%" stop-color="#6b2814"/></linearGradient></defs>' +
      '</svg>'
    const copyIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'
    const phoneIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.66 2.62a2 2 0 0 1-.45 2.11L8.91 10.75a16 16 0 0 0 6.34 6.34l1.3-1.3a2 2 0 0 1 2.11-.45c.84.32 1.72.54 2.62.66A2 2 0 0 1 22 16.92z"/></svg>'
    const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.6A8.5 8.5 0 1 1 20.5 11.8z"/><path d="M8.8 9.2c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5a6.6 6.6 0 0 0 2.7 2.4c.2.1.3 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .6-.4 1.2-1 1.4-.5.2-1.4.2-2.6-.3a10.2 10.2 0 0 1-4.3-3.9c-.7-1.1-.9-2.1-.6-2.8z"/></svg>'
    const igIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>'
    const waMsg = tr('श्री रामकथा 2027 · दुबे एस्टेट, नालासोपारा पूर्व | 21–31 जनवरी 2027', 'श्रीरामकथा 2027 · दुबे इस्टेट, नालासोपारा पूर्व | 21–31 जानेवारी 2027', 'Shri Ramkatha 2027 · Dube Estate, Nalasopara East | 21–31 Jan 2027') + ' https://amit-dube.vercel.app/ramkatha.html'
    info.className = 'v17-contact-dlg'
    q('#info article').innerHTML =
      '<div class="v17-c-head">' +
        templeSvg +
        '<div class="v17-c-title"><small>— ' + tr('जय ॐ सेवा संस्था', 'जय ॐ सेवा संस्था', 'Jai Om Seva Sanstha') + ' —</small><h2>' + tr('संपर्क करें', 'संपर्क साधा', 'Contact Us') + '</h2></div>' +
      '</div>' +
      '<div class="v17-c-body">' +
        '<div class="v17-c-loc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg><span>' + tr('दुबे एस्टेट, नालासोपारा पूर्व', 'दुबे इस्टेट, नालासोपारा पूर्व', 'Dube Estate, Nalasopara East') + '</span></div>' +
        '<div class="v17-c-orn" aria-hidden="true"><span></span><b>✦</b><span></span></div>' +
        '<p class="v17-c-lead">' + tr('कलश यात्रा, स्वयंसेवा और श्री रामकथा 2027 की जानकारी के लिए संपर्क करें।', 'कलश यात्रा, स्वयंसेवा व श्रीरामकथा 2027 च्या माहितीसाठी संपर्क साधा.', 'For Kalash Yatra, volunteer seva, and Shri Ramkatha 2027 enquiries, please reach out.') + '</p>' +
        '<div class="v17-phone-row"><a class="v17-phone-call" href="tel:+917769998917">' + phoneIcon + '<span>+91 77699 98917</span></a><button type="button" class="v17-phone-copy" data-copy="+91 77699 98917" aria-label="Copy +91 77699 98917">' + copyIcon + '</button></div>' +
        '<div class="v17-phone-row"><a class="v17-phone-call" href="tel:+918087926626">' + phoneIcon + '<span>+91 80879 26626</span></a><button type="button" class="v17-phone-copy" data-copy="+91 80879 26626" aria-label="Copy +91 80879 26626">' + copyIcon + '</button></div>' +
        '<a class="v17-wa-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(waMsg) + '">' + waIcon + '<span>' + tr('WhatsApp पर संदेश भेजें', 'WhatsApp वर संदेश पाठवा', 'Message on WhatsApp') + '</span></a>' +
        '<div class="v17-ig-line"><span aria-hidden="true"></span><a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/amitodube/">' + igIcon + '<span>@amitodube</span></a><span aria-hidden="true"></span></div>' +
        '<p class="v17-c-toast" id="v17HomeCopyToast" role="status" aria-live="polite"></p>' +
      '</div>'
    if (!info.open) info.showModal()
    info.scrollTop = 0
    info.querySelectorAll('.v17-phone-copy').forEach(btn => {
      btn.onclick = async () => {
        const val = btn.getAttribute('data-copy') || ''
        try {
          await navigator.clipboard.writeText(val)
          const t = q('#v17HomeCopyToast')
          if (t) t.textContent = tr('कॉपी हो गया: ', 'कॉपी झाले: ', 'Copied: ') + val
        } catch {}
      }
    })
  }

  // Build 3 seamless HORIZONTAL photo rows (Row 1 left, Row 2 right, Row 3 left; excludes scene-1 & scene-5)
  const seg = document.createElement('div')
  seg.className='v17-lang-seg'
  for(const [code,label] of [['hi','हिन्दी'],['mr','मराठी'],['en','EN']]){
    const b=document.createElement('button')
    b.type='button'
    b.textContent=label
    b.classList.toggle('is-on',lang===code)
    b.setAttribute('aria-pressed',String(lang===code))
    b.onclick=()=>{if(lang!==code){localStorage.language=code;location.reload()}}
    seg.append(b)
  }
  mLangTouch.replaceWith(seg)
  const date=document.createElement('div')
  date.className='service-date'
  date.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="18" rx="2"/><path d="M7 1v6m10-6v6M2 10h20M8 14h2m4 0h2m-8 4h2m4 0h2"/></svg>'+tr('२१–३० जनवरी २०२७','२१–३० जानेवारी २०२७','21–30 January 2027')
  mShell.querySelector('.m-foot').prepend(date)
  mInviteBtn.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M1 26h30M4 26V15l4-5 4 5v11m8 0V15l4-5 4 5v11M9 12l7-7 7 7M16 6V0l6 2-6 1M12 26v-8q4-8 8 0v8M3 16h8m10 0h8"/></svg>')
  mInviteBtn.insertAdjacentHTML('beforeend','<span aria-hidden="true">→</span>')
  const mWall = q('#mWall')
  if (mWall) {
    const mobileRowDefs = [
      { ids: [2, 13, 3, 16, 8, 19], speed: 26, start: -4 },
      { ids: [18, 10, 20, 12, 7, 14], speed: 22, start: -18 },
      { ids: [6, 15, 9, 11, 17, 4], speed: 30, start: -11 },
    ]
    mobileRowDefs.forEach(def => {
      const row = document.createElement('div')
      const belt = document.createElement('div')
      row.className = 'm-row'
      belt.className = 'm-belt'
      row.append(belt)
      mWall.append(row)
      const redraw = () => {
        const h = row.clientHeight
        const w = row.clientWidth
        if (!h || !w) return
        const width = Math.ceil(h * 1.22)
        const count = def.ids.length * Math.max(1, Math.ceil((w + width) / (def.ids.length * width)))
        const span = count * width
        belt.style.cssText =
          'width:' + span * 2 + 'px;height:' + h + 'px;--m-time:' + span / def.speed + 's;--m-start:' + def.start + 's;--travel:-' + span + 'px'
        if (belt.childElementCount !== 2 * count) {
          const frag = document.createDocumentFragment()
          for (let j = 0; j < count * 2; j++) {
            const id = def.ids[j % def.ids.length]
            const pic = new Image()
            pic.alt = ''
            pic.loading = 'eager'
            pic.decoding = 'async'
            pic.src = 'scene-' + id + '.webp'
            pic.style.objectPosition = 'center ' + (id === 2 ? 40 : 12) + '%'
            pic.onerror = () => {
              pic.onerror = null
              pic.src = 'scene-' + def.ids[(j + 1) % def.ids.length] + '.webp'
            }
            frag.append(pic)
          }
          belt.replaceChildren(frag)
        }
        for (const pic of belt.children) pic.style.width = width + 'px'
      }
      redraw()
      new ResizeObserver(redraw).observe(row)
    })
  }

  // Ensure any stale अभ्यास जप / Sankalp chip is removed from homepage footer
  q('.m-sankalp-chip')?.remove()

  // Mobile hamburger dropdown styled to match 13-Menu.webp
  const isStandalone =
    navigator.standalone || matchMedia('(display-mode: standalone)').matches
  const mIco = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    about: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.6 3.6-6 8-6s8 2.4 8 6"/></svg>',
    seva: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 19c0-2.8 2.9-4.8 6.5-4.8s6.5 2 6.5 4.8M15 14.5c2.6.2 5 1.8 5 4.2"/></svg>',
    katha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v4M8 9l4-4 4 4M4 13l4-4 4 4 4-4 4 4M3 20h18M5 20v-7M19 20v-7M9.5 20v-4.5a2.5 2.5 0 0 1 5 0V20"/></svg>',
    gallery: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5.5-5.5 4 4 3-3L21 17"/><circle cx="16" cy="8.5" r="1.2"/></svg>',
    contact: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.66 2.62a2 2 0 0 1-.45 2.11L8.91 10.75a16 16 0 0 0 6.34 6.34l1.3-1.3a2 2 0 0 1 2.11-.45c.84.32 1.72.54 2.62.66A2 2 0 0 1 22 16.92z"/></svg>',
    install: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 19h16"/></svg>',
    chev: '<svg class="v17-mchev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    mala: '<svg class="v17-menu-mala" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="24" r="2" fill="currentColor" stroke="none"/><circle cx="20.4" cy="23" r="1.8" fill="currentColor" stroke="none"/><circle cx="24" cy="20" r="1.8" fill="currentColor" stroke="none"/><circle cx="26" cy="15.8" r="1.8" fill="currentColor" stroke="none"/><circle cx="25.6" cy="11.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="23" cy="7.4" r="1.8" fill="currentColor" stroke="none"/><circle cx="18.5" cy="5.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="13.5" cy="5.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="9" cy="7.4" r="1.8" fill="currentColor" stroke="none"/><circle cx="6.4" cy="11.2" r="1.8" fill="currentColor" stroke="none"/><circle cx="6" cy="15.8" r="1.8" fill="currentColor" stroke="none"/><circle cx="8" cy="20" r="1.8" fill="currentColor" stroke="none"/><circle cx="11.6" cy="23" r="1.8" fill="currentColor" stroke="none"/><path d="M16 25.5v4.5M13.5 30l2.5-3.2 2.5 3.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  }
  mLinks.classList.add('v17-menu-sheet')
  const largeTextOn = typeof isLargeTextEnabled === 'function' ? isLargeTextEnabled() : false
  mLinks.innerHTML =
    '<div class="v17-menu-list">' +
      '<button type="button" data-action="home" aria-current="location">' + mIco.home + '<span>' + tr('मुखपृष्ठ', 'होम', 'Home') + '</span>' + mIco.chev + '</button>' +
      '<button type="button" data-action="about">' + mIco.about + '<span>' + tr('परिचय', 'माझ्याबद्दल', 'About') + '</span>' + mIco.chev + '</button>' +
      '<a href="seva.html">' + mIco.seva + '<span>' + tr('जनसेवा', 'जनसेवा', 'Public work') + '</span>' + mIco.chev + '</a>' +
      '<a href="ramkatha.html">' + mIco.katha + '<span>' + tr('श्री रामकथा', 'श्रीरामकथा', 'Shri Ramkatha') + '</span>' + mIco.chev + '</a>' +
      '<a href="gallery.html">' + mIco.gallery + '<span>' + tr('तस्वीरें', 'फोटो', 'Photos') + '</span>' + mIco.chev + '</a>' +
      '<button type="button" data-action="contact">' + mIco.contact + '<span>' + tr('संपर्क', 'संपर्क', 'Contact') + '</span>' + mIco.chev + '</button>' +
      '<button type="button" class="v19-menu-toggle-row" id="mLargeTextBtn" aria-pressed="' + String(largeTextOn) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19 9 5l5 14M6 14h6M16 12l2.5 7 2.5-7M17 16h3"/></svg>' +
        '<span>' + tr('बड़े अक्षर', 'मोठी अक्षरे', 'Large Text') + '</span>' +
        '<b class="v19-toggle-state">' + (largeTextOn ? tr('चालू', 'चालू', 'ON') : tr('बंद', 'बंद', 'OFF')) + '</b>' +
      '</button>' +
      (!isStandalone
        ? '<button type="button" data-action="install">' + mIco.install + '<span>' + tr('ऐप इंस्टॉल करें', 'अॅप इंस्टॉल करा', 'Install app') + '</span>' + mIco.chev + '</button>'
        : '') +
      '<a href="/admin.html" class="panelEntry" style="display:flex;align-items:center;gap:12px;color:inherit;text-decoration:none;min-height:44px"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/></svg><span>' + tr('प्रबंधक लॉगिन', 'व्यवस्थापक लॉगिन', 'Admin Access') + '</span></a>' +
      '</div>' +
    '<a href="jap.html" class="v17-menu-jap">' +
      '<span class="v17-flourish" aria-hidden="true">~</span>' +
      mIco.mala +
      '<span>' + tr('राम नाम जप', 'रामनाम जप', 'Ram Naam Jap') + '</span>' +
      '<span class="v17-flourish" aria-hidden="true">~</span>' +
    '</a>' +
    '<div class="v17-menu-portrait" aria-hidden="true"><img src="portrait.webp" alt=""></div>'
  const mLargeTextBtn = q('#mLargeTextBtn')
  if (mLargeTextBtn) {
    mLargeTextBtn.onclick = () => {
      const next = !(typeof isLargeTextEnabled === 'function' ? isLargeTextEnabled() : false)
      if (typeof setLargeTextEnabled === 'function') setLargeTextEnabled(next)
      mLargeTextBtn.setAttribute('aria-pressed', String(next))
      const st = mLargeTextBtn.querySelector('.v19-toggle-state')
      if (st) st.textContent = next ? tr('चालू', 'चालू', 'ON') : tr('बंद', 'बंद', 'OFF')
    }
  }

  function runAction(action) {
    closeMenu()
    if (action === 'home') {
      if (info.open) info.close()
    } else if (action === 'about' || action === 'work') {
      openAbout()
    } else if (action === 'event') {
      location.href = 'ramkatha.html'
    } else if (action === 'photos') {
      location.href = 'gallery.html'
    } else if (action === 'contact') {
      openContact()
    } else if (action === 'install') {
      installBtn.click()
    }
  }

  mLinks.querySelectorAll('button[data-action]').forEach(btn => {
    btn.onclick = () => runAction(btn.dataset.action)
  })
  mBrand.onclick = e => {
    e.preventDefault()
    runAction('home')
  }
  mMenuBtn.onclick = () => {
    const nextOpen = mLinks.hidden
    mLinks.hidden = !nextOpen
    mMenuBtn.setAttribute('aria-expanded', String(nextOpen))
  }
  document.addEventListener('click', e => {
    if (!mLinks.hidden && !mLinks.contains(e.target) && !mMenuBtn.contains(e.target)) {
      closeMenu()
    }
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !mLinks.hidden) closeMenu()
  })

  // Mobile 5-item bottom dock: Home | Ram Katha | Ram Jap | Gallery | Contact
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

  mDock.innerHTML =
    '<button type="button" data-action="home" aria-current="location">' +
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10 12 3 21 10V21H15V14H9V21H3Z"></path></svg>' +
      tr('मुखपृष्ठ', 'होम', 'Home') +
    '</button>' +
    '<a href="ramkatha.html">' +
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"></path></svg>' +
      tr('रामकथा', 'रामकथा', 'Ramkatha') +
    '</a>' +
    '<a href="jap.html">' +
      malaSvg +
      tr('राम नाम जप', 'रामनाम जप', 'Ram Jap') +
    '</a>' +
    '<a href="gallery.html">' +
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4H21V20H3ZM3 17L9 10L13 15L16 12L21 17M16 8H17"></path></svg>' +
      tr('तस्वीरें', 'फोटो', 'Photos') +
    '</a>' +
    '<button type="button" data-action="contact">' +
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4Q3 2 8 3L10 8 7 10Q9 15 14 17L16 14 21 16Q22 21 19 21Q5 20 3 4Z"></path></svg>' +
      tr('संपर्क', 'संपर्क', 'Contact') +
    '</button>'

  mDock.querySelectorAll('button[data-action]').forEach(btn => {
    btn.onclick = () => runAction(btn.dataset.action)
  })
  if (mInviteBtn) mInviteBtn.onclick = () => { location.href = 'ramkatha.html' }

  // Motion control automatically respects prefers-reduced-motion, hidden tab, and open dialogs
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  function syncMotion() {
    const dialogOpen = info.open || q('#installDialog').open
    const paused = reducedMotion || document.hidden || dialogOpen
    mOpening.classList.toggle('paused', paused)
    if (mWall) mWall.classList.toggle('hold', paused)
  }
  document.addEventListener('visibilitychange', syncMotion)
  const dlgObserver = new MutationObserver(syncMotion)
  dlgObserver.observe(info, { attributes: true, attributeFilter: ['open'] })
  dlgObserver.observe(q('#installDialog'), { attributes: true, attributeFilter: ['open'] })
  syncMotion()

  // Share button opens luxury Website Share Modal with QR + Copy Link + WhatsApp + Share Anywhere
  if (mSend) {
    mSend.onclick = () => openWebsiteShareModal()
  }
})()
