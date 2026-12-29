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
q('.copy p').textContent = tr(
  'जय ॐ सेवा संस्था · आस्था और जनसेवा',
  'जय ॐ सेवा संस्था · श्रद्धा आणि जनसेवा',
  'Jai Om Seva Sanstha · Faith & Service'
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
q('nav').setAttribute('aria-label', tr('मुख्य नेविगेशन', 'मुख्य नेव्हिगेशन', 'Primary navigation'))
q('nav').innerHTML =
  '<button type="button">' + about + '</button>' +
  '<button type="button">' + katha + '</button>' +
  '<a href="jap.html">' + jap + '</a>' +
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
  show(
    '<div class="poster-frame">' +
    '<button type="button" class="poster-btn" id="zoomPoster" aria-label="' +
    tr('पत्रक बड़ा करके देखें', 'पत्रक मोठे करून पहा', 'Zoom full poster') +
    '"><img src="poster.webp" alt="' + posterAlt + '"></button>' +
    posterTextSummary +
    '<div class="poster-actions">' +
    '<button type="button" class="act" id="see">' + tr('कार्यक्रम देखें', 'कार्यक्रम पहा', 'View programme') + '</button>' +
    '<button type="button" class="act act-secondary" id="zoomPosterBtn">' + tr('पत्रक ज़ूम करें', 'पत्रक झूम करा', 'Zoom poster') + '</button>' +
    '</div></div>',
    'poster'
  )
  q('#see').onclick = eventInfo
  q('#zoomPoster').onclick = () => openZoom('poster.webp', posterAlt, openPosterInvitation)
  q('#zoomPosterBtn').onclick = () => openZoom('poster.webp', posterAlt, openPosterInvitation)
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

async function shareProgramme() {
  const shareUrl = location.origin + location.pathname
  const shareText = tr(
    'श्री रामकथा 2027 · नालासोपारा पूर्व | 21 जनवरी कलश यात्रा (शाम 4 बजे से), 22–30 जनवरी श्री रामकथा, 31 जनवरी महाप्रसाद एवं भजन संध्या। जय ॐ सेवा संस्था।',
    'श्रीरामकथा 2027 · नालासोपारा पूर्व | 21 जानेवारी कलश यात्रा (सायं. 4 पासून), 22–30 जानेवारी श्रीरामकथा, 31 जानेवारी महाप्रसाद व भजन संध्या. जय ॐ सेवा संस्था.',
    'Shri Ramkatha 2027 · Nalasopara East | 21 Jan Kalash Yatra (4 PM IST), 22–30 Jan Shri Ramkatha, 31 Jan Mahaprasad & Bhajan Sandhya. Jai Om Seva Sanstha.'
  )
  if (navigator.share) {
    try {
      await navigator.share({ title, text: shareText, url: shareUrl })
      return
    } catch {}
  }
  const msg = q('#shareFeedback')
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(shareText + ' ' + shareUrl)
      if (msg) msg.textContent = tr('जानकारी कॉपी हो गई है।', 'माहिती कॉपी झाली आहे.', 'Programme details copied.')
      return
    } catch {}
  }
  if (msg) msg.textContent = shareUrl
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
  q('#reopenPoster').onclick = openPosterInvitation
  q('#saveCal').onclick = downloadCalendar
  q('#shareProg').onclick = shareProgramme
  q('#eventPosterZoom').onclick = () => openZoom('poster.webp', posterAlt, eventInfo)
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
  q('#info').querySelectorAll('.gallery button').forEach(btn => {
    btn.onclick = () => openZoom(btn.dataset.img, tr('छायाचित्र', 'छायाचित्र', 'Photo') + ' ' + btn.dataset.idx, openAbout)
  })
}

const buttons = q('nav').querySelectorAll('button')
buttons[0].onclick = openAbout
buttons[1].onclick = eventInfo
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
    '<a class="act act-secondary" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/amitodube/?hl=en">Instagram @amitodube</a>' +
    '</div>'
  )

// Opening poster invitation: show once per session if active (before archival cutoff)
const params = new URLSearchParams(location.search)
const suppressPoster = params.has('no-poster') || params.has('screen') || params.has('preview')
fetch('/api/health', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : null))
  .then(cfg => {
    if (cfg?.posterArchiveAfter) window.__POSTER_ARCHIVE_AFTER__ = cfg.posterArchiveAfter
  })
  .catch(() => {})
  .finally(() => {
    if (!suppressPoster && !sessionStorage.invited && isPosterActive()) {
      sessionStorage.invited = '1'
      openPosterInvitation()
    }
  })

q('#installDialog h2').textContent = tr('होम स्क्रीन पर जोड़ें', 'होम स्क्रीनवर जोडा', 'Add to Home Screen')
q('#installDialog button').textContent = tr('ठीक है', 'ठीक आहे', 'OK')
