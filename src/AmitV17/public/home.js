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
const about = tr('परिचय', 'परिचय', 'About')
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
        'पूज्य श्री राजन जी महाराज · आयोजक: अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था. 21 जानेवारी (सायं. 4 पासून) कलश यात्रा · 22–30 जानेवारी संगीतमय श्रीरामकथा · 31 जानेवारी महाप्रसाद व भजन संध्या. संपर्क: +91 77699 98917, +91 80879 26626.',
        'By Pujya Shri Rajan Ji Maharaj · Organised by Amit Omprakash Dube, Jai Om Seva Sanstha. 21 Jan (from 4 PM IST) Kalash Yatra · 22–30 Jan nine-day musical Shri Ramkatha · 31 Jan Mahaprasad & Bhajan Sandhya. Enquiries: +91 77699 98917, +91 80879 26626.'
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
        '॥ श्री रामकथा 2027 · सादर आमंत्रण ॥ पूज्य श्री राजन जी महाराज के श्रीमुख से। 21 जनवरी कलश यात्रा (शाम 4 बजे), 22–30 जनवरी श्री रामकथा, 31 जनवरी महाप्रसाद व भजन संध्या। जय ॐ सेवा संस्था, नालासोपारा पूर्व। ',
        '॥ श्रीरामकथा 2027 · सस्नेह निमंत्रण ॥ पूज्य श्री राजन जी महाराज यांच्या मुखातून. 21 जानेवारी कलश यात्रा (सायं. 4), 22–30 जानेवारी श्रीरामकथा, 31 जानेवारी महाप्रसाद व भजन संध्या. जय ॐ सेवा संस्था, नालासोपारा पूर्व. ',
        'Shri Ramkatha 2027 · Cordial Invitation by Pujya Shri Rajan Ji Maharaj. 21 Jan Kalash Yatra (4 PM IST), 22–30 Jan Shri Ramkatha, 31 Jan Mahaprasad & Bhajan Sandhya. Jai Om Seva Sanstha, Nalasopara East. '
      ) +
        location.origin +
        '/invite.html'
    )
  show(
    '<div class="poster-frame">' +
    '<button type="button" class="poster-btn" id="zoomPoster" aria-label="' +
    tr('पत्रक बड़ा करके देखें', 'पत्रक मोठे करून पहा', 'Zoom full poster') +
    '"><span class="patra' + (reduced ? ' paused' : '') + '" id="openPatraWrap"><canvas id="openPatra"></canvas></span></button>' +
    posterTextSummary +
    '<div class="nimantran-bar">' +
    '<button type="button" class="n-btn" id="mEnterHome">' +
    tr('होमपेज देखें', 'मुख्यपृष्ठ पहा', 'View homepage') +
    '</button>' +
    '<a class="n-btn primary" href="jap.html">' +
    tr('राम नाम जप करें', 'रामनाम जप करा', 'Start Ram Jap') +
    '</a>' +
    '<button type="button" class="n-btn" id="shareInviteBtn">' +
    tr('आमंत्रण साझा करें', 'आमंत्रण शेअर करा', 'Share invite') +
    '</button>' +
    '</div>' +
    '<div class="nimantran-tools">' +
    '<button type="button" class="n-mini" id="pauseOpenPatra" aria-pressed="' + String(reduced) + '">' +
    (reduced
      ? tr('गति चलाएँ', 'गती सुरू करा', 'Play motion')
      : tr('गति रोकें', 'गती थांबवा', 'Pause motion')) +
    '</button>' +
    '<button type="button" class="n-mini" id="see">' +
    tr('कार्यक्रम विवरण', 'कार्यक्रम तपशील', 'Schedule') +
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
      return ic && ic.width >= 1365 ? ic.toDataURL('image/png') : 'poster.webp'
    } catch {
      return 'poster.webp'
    }
  }
  if (window.invitation && ic && wrap) {
    window.invitation
      .render(ic)
      .then(() => {
        window.invitation.animate(wrap)
      })
      .catch(() => {
        wrap.innerHTML = '<img src="poster.webp" alt="' + posterAlt + '">'
      })
  } else if (wrap) {
    wrap.innerHTML = '<img src="poster.webp" alt="' + posterAlt + '">'
  }

  const pausePatraBtn = q('#pauseOpenPatra')
  if (pausePatraBtn && wrap) {
    pausePatraBtn.onclick = () => {
      const paused = wrap.classList.toggle('paused')
      pausePatraBtn.setAttribute('aria-pressed', String(paused))
      pausePatraBtn.textContent = paused
        ? tr('गति चलाएँ', 'गती सुरू करा', 'Play motion')
        : tr('गति रोकें', 'गती थांबवा', 'Pause motion')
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
        '॥ श्री रामकथा 2027 · सादर आमंत्रण ॥ 21–31 जनवरी 2027, नालासोपारा पूर्व। जय ॐ सेवा संस्था।',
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
        msg.innerHTML = '<a href="' + waHref + '" target="_blank" rel="noopener noreferrer" style="color:#ffd88c;text-decoration:underline">WhatsApp पर साझा करें</a>'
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
      '<h2>' + tr('वेबसाइट साझा करें', 'वेबसाइट शेअर करा', 'Share Website') + '</h2>' +
      (qrHtml ? '<div class="qr-card">' + qrHtml + '</div>' : '') +
      '<div class="share-url-pill" id="siteShareUrlText"></div>' +
      '<div class="btn-row">' +
        '<button type="button" class="act" id="copySiteLinkBtn">' + tr('लिंक कॉपी करें', 'लिंक कॉपी करा', 'Copy link') + '</button>' +
        '<a class="act act-secondary" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + siteUrl) + '">WhatsApp</a>' +
        '<button type="button" class="act act-secondary" id="nativeShareSiteBtn">' + tr('कहीं भी साझा करें', 'इतरत्र शेअर करा', 'Share anywhere') + '</button>' +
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
      'पूज्य श्री राजन जी महाराज के श्रीमुख से। आयोजक अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था, नालासोपारा पूर्व।',
      'पूज्य श्री राजन जी महाराज यांच्या मुखातून. आयोजक अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था, नालासोपारा पूर्व.',
      'Featuring Pujya Shri Rajan Ji Maharaj. Organised by Amit Omprakash Dube, Jai Om Seva Sanstha, Nalasopara East.'
    ) +
    '</p>' +
    '<ul class="fact-list">' +
    '<li><strong>' + tr('21 जनवरी 2027', '21 जानेवारी 2027', '21 January 2027') + ':</strong> ' + tr('कलश यात्रा (शाम 4:00 बजे IST से)', 'कलश यात्रा (सायंकाळी 4:00 पासून)', 'Kalash Yatra (from 4:00 PM IST)') + '</li>' +
    '<li><strong>' + tr('22–30 जनवरी 2027', '22–30 जानेवारी 2027', '22–30 January 2027') + ':</strong> ' + tr('नौ दिवसीय संगीतमय श्री रामकथा', 'नऊ दिवसीय संगीतमय श्रीरामकथा', 'Nine-day musical Shri Ramkatha') + '</li>' +
    '<li><strong>' + tr('31 जनवरी 2027', '31 जानेवारी 2027', '31 January 2027') + ':</strong> ' + tr('महाप्रसाद एवं भजन संध्या', 'महाप्रसाद व भजन संध्या', 'Mahaprasad & Bhajan Sandhya') + '</li>' +
    '</ul>' +
    '<p class="notice-muted">' +
    tr(
      'दैनिक कथा समय, कथा स्थल पिन और शोभायात्रा मार्ग आयोजकों द्वारा पुष्टि के बाद यहाँ जोड़े जाएंगे।',
      'दैनिक कथेची वेळ, स्थळ पिन आणि मिरवणुकीचा मार्ग आयोजकांच्या पुष्टीनंतर येथे जोडला जाईल.',
      'Daily Katha timings, exact venue pin, and procession route will be published once confirmed by the organisers.'
    ) +
    '</p>' +
    '<div class="btn-row">' +
    cta +
    '<button type="button" class="act act-secondary" id="reopenPoster">' + tr('आमंत्रण पत्रक देखें', 'आमंत्रण पत्रक पहा', 'View poster') + '</button>' +
    '<button type="button" class="act act-secondary" id="saveCal">' + tr('कैलेंडर में जोड़ें (.ics)', 'कॅलेंडरमध्ये जोडा (.ics)', 'Save to Calendar (.ics)') + '</button>' +
    '<button type="button" class="act act-secondary" id="shareProg">' + tr('साझा करें', 'शेअर करा', 'Share') + '</button>' +
    '</div>' +
    '<p id="shareFeedback" role="status" style="margin:4px 0;font-size:14px;text-align:center;color:#6e160a"></p>' +
    contactPhones +
    '<button type="button" class="poster-btn" id="eventPosterZoom" aria-label="' + tr('पत्रक बड़ा करके देखें', 'पत्रक मोठे करून पहा', 'Zoom full poster') + '" style="width:100%;padding:0;border:0;background:transparent;cursor:zoom-in"><img src="poster.webp" alt="' + posterAlt + '"></button>'
  )
  if (q('#reopenPoster')) q('#reopenPoster').onclick = openPosterInvitation
  if (q('#saveCal')) q('#saveCal').onclick = downloadCalendar
  if (q('#shareProg')) q('#shareProg').onclick = shareProgramme
  if (q('#eventPosterZoom')) q('#eventPosterZoom').onclick = () => openZoom('poster.webp', posterAlt, eventInfo)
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
    '<h3>' + tr('छायाचित्र', 'छायाचित्रे', 'Gallery') + '</h3>' +
    '<div class="gallery">' +
    pictures
      .map(
        (s, i) =>
          '<button type="button" data-img="' + s + '" data-idx="' + (i + 1) + '" aria-label="' +
          tr('छायाचित्र', 'छायाचित्र', 'Photo') + ' ' + (i + 1) +
          '"><img loading="lazy" alt="' + tr('छायाचित्र', 'छायाचित्र', 'Photo') + ' ' + (i + 1) + '" src="' + s + '"></button>'
      )
      .join('') +
    '</div>'
  )
  q('#info')?.querySelectorAll('.gallery button').forEach(btn => {
    btn.onclick = () => openZoom(btn.dataset.img, tr('छायाचित्र', 'छायाचित्र', 'Photo') + ' ' + btn.dataset.idx, openAbout)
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
const suppressPoster = params.has('no-poster') || params.has('screen') || params.has('preview')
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
          'जनसेवा हीच <em>ईश्वरसेवा</em>',
          'श्रद्धेची <em>साथ</em> · सेवेचा <em>संकल्प</em>',
          'हर मनक्यात <em>श्री राम</em> · हर कार्यात सेवा',
          'संगीतमय श्रीरामकथा <em>२०२७</em> · नालासोपारा',
          'सबका साथ · <em>सबका सन्मान</em> · जनसेवा',
        ]
      : lang === 'en'
        ? [
            'Serving people, <em>serving God</em>',
            'Rooted in <em>faith</em> · United in <em>service</em>',
            'Every bead <em>Shri Ram</em> · Every act of seva',
            'Musical Shri Ramkatha <em>2027</em> · Nalasopara',
            'Together in <em>devotion</em> & community care',
          ]
        : [
            'जनसेवा ही <em>प्रभु सेवा</em>',
            'आस्था का <em>साथ</em> · सेवा का <em>संकल्प</em>',
            'हर मनके में <em>श्री राम</em> · हर कार्य में सेवा',
            'संगीतमय श्री रामकथा <em>२०२७</em> · नालासोपारा',
            'सबका साथ · <em>सबका सम्मान</em> · जनसेवा',
          ]
  let sloganIndex = 0
  mSlogan.classList.add('slogan-rotator')
  mSlogan.innerHTML = rotatingSlogans[0]
  const applySlogan = html => {
    for (const el of [mSlogan, desktopSloganEl]) {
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
  mInviteLabel.textContent = tr('रामकथा कार्यक्रम', 'रामकथा कार्यक्रम', 'Ramkatha schedule')
  mSend.setAttribute('aria-label', tr('साझा करें', 'शेअर करा', 'Share'))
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

  // Build 3 seamless HORIZONTAL photo rows (Row 1 left, Row 2 right, Row 3 left; excludes scene-1 & scene-5)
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

  // Mobile hamburger dropdown items mapped to full pages & existing modals
  const isStandalone =
    navigator.standalone || matchMedia('(display-mode: standalone)').matches
  mLinks.innerHTML =
    '<button type="button" data-action="home" aria-current="location">' +
      tr('मुखपृष्ठ', 'मुख्यपृष्ठ', 'Home') +
    '</button>' +
    '<button type="button" data-action="about">' +
      tr('परिचय', 'परिचय', 'About') +
    '</button>' +
    '<a href="seva.html">' +
      tr('जनसेवा', 'जनसेवा', 'Public work') +
    '</a>' +
    '<a href="ramkatha.html">' +
      tr('श्री रामकथा', 'श्रीरामकथा', 'Shri Ramkatha') +
    '</a>' +
    '<a href="gallery.html">' +
      tr('तस्वीरें', 'छायाचित्रे', 'Gallery') +
    '</a>' +
    '<button type="button" data-action="contact">' +
      tr('संपर्क', 'संपर्क', 'Contact') +
    '</button>' +
    '<a href="jap.html">' +
      tr('राम नाम जप', 'रामनाम जप', 'Ram Jap') +
    '</a>' +
    (!isStandalone
      ? '<button type="button" class="m-install-row" data-action="install">' +
          tr('ऐप इंस्टॉल करें', 'अॅप इंस्टॉल करा', 'Install app') +
        '</button>'
      : '')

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
      tr('मुखपृष्ठ', 'मुख्यपृष्ठ', 'Home') +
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
      tr('तस्वीरें', 'छायाचित्रे', 'Gallery') +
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
