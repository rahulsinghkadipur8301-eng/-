const IST_OFFSET = 19_800_000
const KALASH_MS = Date.parse('2027-01-21T16:00:00+05:30')
const KATHA_START_MS = Date.parse('2027-01-22T00:00:00+05:30')
const MAHA_DAY = '2027-01-31'

const pageTitle = tr('श्री रामकथा 2027', 'श्रीरामकथा 2027', 'Shri Ramkatha 2027')
applyDocumentMeta(pageTitle + ' | ' + title)

const $id = id => document.getElementById(id)
const txt = (id, v) => { const el = $id(id); if (el) el.textContent = v }

txt('rkKicker', tr('जय ॐ सेवा संस्था', 'जय ॐ सेवा संस्था', 'Jai Om Seva Sanstha'))
txt('rkTitle', tr('श्री रामकथा', 'श्रीरामकथा', 'Shri Ramkatha'))
txt('rkSub', tr(
  'पूज्य श्री राजन जी महाराज के साथ',
  'पूज्य श्री राजन जी महाराज यांच्या मुखातून',
  'By Pujya Shri Rajan Ji Maharaj'
))
txt('rkVenuePill', tr('दुबे एस्टेट, नालासोपारा पूर्व', 'दुबे इस्टेट, नालासोपारा पूर्व', 'Dube Estate, Nalasopara East'))
txt('rkDateBanner', tr('21–31 जनवरी 2027', '21–31 जानेवारी 2027', '21–31 Jan 2027'))
txt('cdDaysL', tr('दिन', 'दिवस', 'Days'))
txt('cdHoursL', tr('घंटे', 'तास', 'Hours'))
txt('cdMinsL', tr('मिनट', 'मिनिटे', 'Mins'))
txt('cdSecsL', tr('सेकंड', 'सेकंद', 'Secs'))
txt('rkJapCta', tr('जप करें', 'जप करा', 'Start Jap'))
txt('rkLedLink', tr('LED स्क्रीन', 'मोठा पडदा (LED)', 'Big screen (LED)'))
txt('rkDirectInviteTxt', tr('अपने नाम का कार्ड बनाएँ', 'वैयक्तिक आमंत्रण बनवा', 'Create Personal Invite'))
txt('rkPosterHead', tr('आपका स्वागत है', 'सस्नेह निमंत्रण', 'Cordial Invitation'))
txt('rkPosterOpenBtn', tr('पूरा पोस्टर देखें', 'पूर्ण पोस्टर पहा', 'View Full Poster'))
txt('rkPosterDlBtn', tr('डाउनलोड करें', 'डाउनलोड करा', 'Download'))
txt('rkPosterShareBtn', tr('शेयर करें', 'शेअर करा', 'Share'))
txt('rkCalBtn', tr('कैलेंडर में जोड़ें', 'कॅलेंडर', 'Calendar'))
txt('rkNowH', tr('आज का कार्यक्रम', 'कार्यक्रम तपशील', 'Programme Details'))
txt('rkNextLabel', tr('अगला कार्यक्रम', 'पुढील मुख्य सोहळा', 'Next Major Event'))
txt('rkNextTitle', tr('भव्य कलश यात्रा', 'भव्य कलश यात्रा', 'Grand Kalash Yatra'))
const timelineHeading=document.createElement('h2')
timelineHeading.textContent=tr('कार्यक्रम तालिका','कार्यक्रम सूची','Schedule')
timelineHeading.style.cssText='text-align:center;color:#690716;font:700 clamp(20px,5.5vw,30px)/1.3 Eczar;margin:15px auto'
$id('rkTimelineList').before(timelineHeading)
txt('rkTl1T', tr('भव्य कलश यात्रा', 'भव्य कलश यात्रा', 'Kalash Yatra'))
txt('rkTl1D', tr('शाम 4:00 बजे (IST) से शुरू · नालासोपारा पूर्व', 'सायं. 4:00 पासून · नालासोपारा पूर्व', 'Starts 4:00 PM IST · Nalasopara East'))
txt('rkTl2T', tr('श्री रामकथा', 'श्रीरामकथा', 'Shri Ramkatha'))
txt('rkTl2D', tr('9 दिन की कथा · पूज्य राजन जी महाराज', 'नऊ दिवसीय आयोजन · पूज्य राजन जी महाराज', '9-day Katha · Pujya Rajan Ji Maharaj'))
txt('rkTl3T', tr('महाप्रसाद और भजन संध्या', 'महाप्रसाद व भजन संध्या', 'Mahaprasad & Bhajan Sandhya'))
txt('rkTl3D', tr('आखिरी दिन · सभी भक्त सादर आमंत्रित', 'समारोप दिवस · सर्व भक्त आमंत्रित', 'Closing day · All devotees invited'))
txt('rkMsgH', tr('आज की बात', 'आजचा आध्यात्मिक संदेश', 'Daily spiritual message'))
txt('rkAnnH', tr('ताज़ा सूचनाएँ', 'ताज्या सूचना', 'Latest announcements'))
txt('rkSchedH', tr('दैनिक कार्यक्रम तालिका', 'दैनिक कार्यक्रम वेळापत्रक', 'Interactive daily schedule'))
txt('rkVenueH', tr('स्थान, मार्ग, पार्किंग और सुविधाएँ', 'स्थळ, मार्ग, पार्किंग व सुविधा', 'Venue, directions, parking & accessibility'))
txt('rkMediaH', tr('सीधा प्रसारण एवं रिकॉर्डिंग', 'थेट प्रक्षेपण व रेकॉर्डिंग', 'Livestream & recordings'))
txt('rkKalashH', tr('कलश यात्रा रजिस्ट्रेशन', 'कलश यात्रा नोंदणी', 'Kalash Yatra registration'))
txt('rkKalashP', tr(
  '21 जनवरी 2027, शाम 4:00 बजे (IST) से शुरू। जुड़ने के लिए नीचे अपना नाम-नंबर भरें।',
  '21 जानेवारी 2027, सायंकाळी 4:00 वाजल्यापासून. सहभागासाठी खाली तपशील भरा.',
  'Starts 21 January 2027 at 4:00 PM IST. Register your participation below.'
))
txt('rkVolH', tr('सेवा में जुड़ें (वॉलंटियर)', 'स्वयंसेवक नोंदणी', 'Volunteer registration'))
txt('rkVolP', tr(
  'कलश यात्रा, जल, मार्गदर्शन, वरिष्ठ सहायता या महाप्रसाद सेवा में सहयोग करें।',
  'कलश यात्रा, पाणी, मार्गदर्शन, ज्येष्ठ सहाय्य किंवा महाप्रसाद सेवेत सहभागी व्हा.',
  'Support procession guidance, drinking water, senior assistance, or Mahaprasad seva.'
))
txt('rkFaqH', tr('अक्सर पूछे जाने वाले प्रश्न (FAQ)', 'नेहमीचे प्रश्न (FAQ)', 'Frequently asked questions'))

txt('rkSchedKicker', tr('21–31 जनवरी 2027 · नालासोपारा पूर्व', '21–31 जानेवारी 2027 · नालासोपारा पूर्व', '21–31 Jan 2027 · Nalasopara East'))
txt('rkVenueKicker', tr('पता, मार्ग और सहायता', 'पत्ता, मार्ग व सहाय्य', 'Address, routes & helpdesk'))
txt('rkKalashKicker', tr('21 जनवरी 2027 · शाम 4:00 बजे', '21 जानेवारी 2027 · सायं. 4:00 वाजता', '21 Jan 2027 · 4:00 PM IST'))
txt('rkVolKicker', tr('जय ॐ सेवा संस्था · निस्वार्थ सेवा', 'जय ॐ सेवा संस्था · निस्वार्थ सेवा', 'Jai Om Seva Sanstha · Selfless seva'))
txt('rkFaqKicker', tr('श्रद्धालुओं के सामान्य सवाल', 'भक्तांचे सामान्य प्रश्न', 'Common devotee questions'))
txt('rkFaqHelpTxt', tr('अन्य किसी जानकारी के लिए हमसे सीधे संपर्क करें।', 'इतर माहितीसाठी कृपया थेट संपर्क साधा.', 'For any other enquiries, call our team directly.'))

txt('kfNameL', tr('पूरा नाम', 'पूर्ण नाव', 'Full name'))
txt('kfPhoneL', tr('मोबाइल नंबर', 'मोबाईल क्रमांक', 'Mobile number'))
txt('kfMembersL', tr('परिवार के सदस्य', 'कुटुंबातील सदस्य', 'Family members'))
txt('kfAreaL', tr('क्षेत्र / पता (वैकल्पिक)', 'परिसर / पत्ता (ऐच्छिक)', 'Locality / area (optional)'))
txt('kfConsentL', tr('मेरा नाम और नंबर केवल आयोजकों द्वारा संपर्क के लिए सुरक्षित रखा जाए।', 'माझे नाव आणि क्रमांक फक्त आयोजकांशी संपर्कासाठी वापरले जावेत.', 'Use my name and phone solely for organiser coordination.'))
txt('kfSubmit', tr('जुड़ें / भेजें', 'नोंदणी पाठवा', 'Submit registration'))

txt('vfNameL', tr('पूरा नाम', 'पूर्ण नाव', 'Full name'))
txt('vfPhoneL', tr('मोबाइल नंबर', 'मोबाईल क्रमांक', 'Mobile number'))
txt('vfRoleL', tr('सेवा का काम', 'सेवेचे क्षेत्र', 'Preferred seva area'))
txt('vfNotesL', tr('कब आ सकते हैं / नोट (जरूरी नहीं)', 'उपलब्धता / टीप (ऐच्छिक)', 'Availability / notes (optional)'))
txt('vfConsentL', tr('सेवा के लिए संपर्क करने हेतु मेरा नाम-नंबर सुरक्षित रखा जाए।', 'मी सेवा समन्वयासाठी तपशील देण्यास सहमत आहे.', 'I consent to sharing my details for volunteer coordination.'))
txt('vfSubmit', tr('सेवा के लिए भेजें', 'सेवा नोंदणी पाठवा', 'Register as volunteer'))
const roleSelect = $id('vfRole')
const roleOpts = [
  ['general', tr('सामान्य सेवा', 'सामान्य सेवा', 'General seva')],
  ['crowd', tr('भीड़ एवं मार्गदर्शन', 'गर्दी व मार्गदर्शन', 'Guidance & queue support')],
  ['prasad', tr('महाप्रसाद सेवा', 'महाप्रसाद सेवा', 'Mahaprasad seva')],
  ['water', tr('जल सेवा', 'जल सेवा', 'Drinking water seva')],
  ['elder-care', tr('वरिष्ठ नागरिक सहायता', 'ज्येष्ठ नागरिक सहाय्य', 'Senior citizen assistance')],
  ['tech', tr('मीडिया / तकनीकी', 'मीडिया / तांत्रिक', 'Media / technical')],
]
roleSelect.replaceChildren(...roleOpts.map(([v, label]) => {
  const o = document.createElement('option')
  o.value = v
  o.textContent = label
  return o
}))

// Interactive stepper synced to #kfMembers
const kfStepper = $id('kfStepper')
const kfMembers = $id('kfMembers')
if (kfStepper && kfMembers) {
  const syncStepper = val => {
    kfMembers.value = String(val)
    ;[...kfStepper.children].forEach(btn => btn.classList.toggle('is-on', btn.dataset.val === String(val)))
  }
  ;[...kfStepper.children].forEach(btn => {
    btn.onclick = () => syncStepper(btn.dataset.val)
  })
  $id('kalashForm')?.addEventListener('reset', () => setTimeout(() => syncStepper('1'), 0))
}

// Interactive seva role grid synced to #vfRole
const vfRoleGrid = $id('vfRoleGrid')
if (vfRoleGrid && roleSelect) {
  const syncRole = val => {
    roleSelect.value = val
    ;[...vfRoleGrid.children].forEach(btn => btn.classList.toggle('is-on', btn.dataset.val === val))
  }
  vfRoleGrid.replaceChildren(...roleOpts.map(([v, label], i) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'rkx-role-btn' + (i === 0 ? ' is-on' : '')
    btn.dataset.val = v
    btn.textContent = label
    btn.onclick = () => syncRole(v)
    return btn
  }))
  $id('volForm')?.addEventListener('reset', () => setTimeout(() => syncRole('general'), 0))
}

// Copy-to-clipboard helpline handlers
const copyToast = $id('rkxCopyToast')
document.querySelectorAll('[data-rkx-copy]').forEach(btn => {
  btn.onclick = async () => {
    const num = btn.dataset.rkxCopy
    try {
      await navigator.clipboard.writeText(num)
      if (copyToast) copyToast.textContent = tr('नंबर कॉपी हो गया: ', 'क्रमांक कॉपी झाला: ', 'Copied: ') + num
    } catch {
      if (copyToast) copyToast.textContent = num
    }
    setTimeout(() => { if (copyToast) copyToast.textContent = '' }, 2600)
  }
})

const waText = tr(
  'श्री रामकथा 2027 · नालासोपारा पूर्व | 21 जनवरी कलश यात्रा (शाम 4 बजे), 22–30 जनवरी श्री रामकथा, 31 जनवरी महाप्रसाद और भजन संध्या। जय ॐ सेवा संस्था।',
  'श्रीरामकथा 2027 · नालासोपारा पूर्व | 21 जानेवारी कलश यात्रा (सायं. 4 पासून), 22–30 जानेवारी श्रीरामकथा, 31 जानेवारी महाप्रसाद व भजन संध्या. जय ॐ सेवा संस्था.',
  'Shri Ramkatha 2027 · Nalasopara East | 21 Jan Kalash Yatra (4 PM IST), 22–30 Jan Shri Ramkatha, 31 Jan Mahaprasad & Bhajan Sandhya. Jai Om Seva Sanstha.'
)
$id('rkWaBtn').href = 'https://wa.me/?text=' + encodeURIComponent(waText + ' ' + location.origin + '/ramkatha.html')

// Daily spiritual messages (IST rotation)
const messages = [
  {
    hi: 'जनसेवा ही सबसे बड़ी प्रभु सेवा है; निस्वार्थ भाव से किया गया कार्य मन को शांत और समाज को मजबूत बनाता है।',
    mr: 'जनसेवा हीच खरी ईश्वरसेवा आहे; निस्वार्थ भावाने केलेले कार्य समाजाला बळ देते.',
    en: 'Serving people is the highest form of devotion; selfless action steadies the mind and strengthens the community.',
  },
  {
    hi: 'राम नाम का स्मरण धैर्य, करुणा और सत्य के मार्ग पर चलने की शक्ति देता है।',
    mr: 'रामनामाचे स्मरण संयम, करुणा आणि सत्याच्या मार्गावर चालण्याचे बळ देते.',
    en: 'Remembrance of Ram nurtures patience, compassion, and steadiness on the path of truth.',
  },
  {
    hi: 'छोटे-से-छोटा सहयोग जब श्रद्धा और एकता के साथ जुड़ता है, तो वह बड़ा परिवर्तन लाता है।',
    mr: 'छोटे सहकार्यदेखील श्रद्धा आणि एकतेने जोडले गेले की मोठा बदल घडवते.',
    en: 'Even a small act of care, when joined with faith and unity, uplifts an entire neighbourhood.',
  },
  {
    hi: 'आस्था में विनम्रता और सेवा में निरंतरता — यही जय ॐ सेवा संस्था का संकल्प है।',
    mr: 'श्रद्धेत नम्रता आणि सेवेत सातत्य — हाच जय ॐ सेवा संस्थेचा संकल्प आहे.',
    en: 'Humility in faith and consistency in service define the resolve of Jai Om Seva Sanstha.',
  },
]

function todayISTString() {
  return new Date(Date.now() + IST_OFFSET).toISOString().slice(0, 10)
}

function updateCountdown() {
  const now = Date.now()
  const target = now < KALASH_MS ? KALASH_MS : KATHA_START_MS
  const diff = Math.max(0, target - now)
  const d = Math.floor(diff / 86_400_000)
  const h = Math.floor((diff % 86_400_000) / 3_600_000)
  const m = Math.floor((diff % 3_600_000) / 60_000)
  const s = Math.floor((diff % 60_000) / 1000)
  txt('cdDays', String(d).padStart(2, '0'))
  txt('cdHours', String(h).padStart(2, '0'))
  txt('cdMins', String(m).padStart(2, '0'))
  txt('cdSecs', String(s).padStart(2, '0'))

  const today = todayISTString()
  if (today < '2027-01-21') {
    txt('rkNowText', tr('अभी आप राम नाम जप की प्रैक्टिस कर सकते हैं।', 'कार्यक्रम सुरू होण्यापूर्वी रामनाम जप सराव सुरू आहे.', 'Pre-event preparation and daily Ram Naam Jap practice are active.'))
    txt('rkNextText', tr('अगला कार्यक्रम: 21 जनवरी 2027, शाम 4:00 बजे (IST) — भव्य कलश यात्रा।', 'पुढील मुख्य सोहळा: 21 जानेवारी 2027, सायं. 4:00 वाजता — भव्य कलश यात्रा.', 'Next major event: 21 January 2027, 4:00 PM IST — Kalash Yatra.'))
  } else if (today === '2027-01-21') {
    txt('rkNowText', tr('आज: भव्य कलश यात्रा (शाम 4:00 बजे IST से), नालासोपारा पूर्व।', 'आज: भव्य कलश यात्रा (सायं. 4:00 पासून), नालासोपारा पूर्व.', 'Today: Kalash Yatra (from 4:00 PM IST), Nalasopara East.'))
    txt('rkNextText', tr('अगला: 22 जनवरी 2027 — श्री रामकथा शुरू।', 'पुढील: 22 जानेवारी 2027 — श्रीरामकथा प्रारंभ.', 'Next: 22 January 2027 — Nine-day Shri Ramkatha begins.'))
  } else if (today >= '2027-01-22' && today <= '2027-01-30') {
    const dayNum = Number(today.slice(8, 10)) - 21
    txt('rkNowText', tr(`आज: श्री रामकथा · दिन ${dayNum} / 9।`, `आज: श्रीरामकथा · दिवस ${dayNum} / 9.`, `Today: Shri Ramkatha · Day ${dayNum} of 9.`))
    txt('rkNextText', tr('अगला कार्यक्रम: 31 जनवरी 2027 — महाप्रसाद और भजन संध्या।', 'पुढील मुख्य सोहळा: 31 जानेवारी 2027 — महाप्रसाद व भजन संध्या.', 'Next major event: 31 January 2027 — Mahaprasad & Bhajan Sandhya.'))
  } else if (today === MAHA_DAY) {
    txt('rkNowText', tr('आज: महाप्रसाद और भजन संध्या — आखिरी दिन।', 'आज: महाप्रसाद व भजन संध्या — समारोप दिवस.', 'Today: Mahaprasad & Bhajan Sandhya — Closing day.'))
    txt('rkNextText', tr('सभी भक्तों का हार्दिक स्वागत है।', 'सर्व भक्तांचे हार्दिक स्वागत आहे.', 'All devotees are warmly invited.'))
  } else {
    txt('rkNowText', tr('श्री रामकथा 2027 का कार्यक्रम संपन्न हो चुका है।', 'श्रीरामकथा 2027 चा सोहळा संपन्न झाला आहे.', 'Shri Ramkatha 2027 has concluded.'))
    txt('rkNextText', tr('उपलब्ध रिकॉर्डिंग और फोटो गैलरी देखें।', 'उपलब्ध रेकॉर्डिंग व फोटो गॅलरी पहा.', 'Explore available recordings and the photo gallery.'))
  }
}
updateCountdown()
setInterval(updateCountdown, 1000)

// Daily message fallback (overridden by DB dailyMessage if configured)
const daySeed = Number(todayISTString().replace(/-/g, '')) % messages.length
txt('rkMsgText', messages[daySeed][lang])
txt('rkMsgMeta', tr('जय ॐ सेवा संस्था · ', 'जय ॐ सेवा संस्था · ', 'Jai Om Seva Sanstha · ') + todayISTString() + ' IST')

// Interactive Daily Schedule with SVG Emblems, Phase Kicker & Step Tracker
const schedSvgs = {
  kalash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9h8M7 11c-2.5 2-2.5 7 1 9.5h8c3.5-2.5 3.5-7.5 1-9.5"/><path d="M12 3c2 1.5 2.5 3.5 0 6-2.5-2.5-2-4.5 0-6z"/><path d="M7.5 7.5 10 9M16.5 7.5 14 9"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h7M9 11h5"/></svg>',
  diya: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2 2.4 2.5 4.4 0 7-2.5-2.6-2-4.6 0-7z"/><path d="M4 14h16c0 4-3.6 6-8 6s-8-2-8-6z"/><path d="M12 10v4"/></svg>',
  lotus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4c2.8 3.2 3 7.2 0 11-3-3.8-2.8-7.8 0-11z"/><path d="M12 15c-4-1.2-6.5-4.4-6.5-8 2.8.8 5.2 3.2 6.5 8zm0 0c4-1.2 6.5-4.4 6.5-8-2.8.8-5.2 3.2-6.5 8z"/><path d="M3 15c2.2 3.5 5.8 5 9 5s6.8-1.5 9-5"/></svg>',
  prasad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M5 14h14M6 14a6 6 0 0 1 12 0"/><path d="M3 18h18M7 18l1 3h8l1-3"/></svg>',
}
const schedule = [
  {
    id: '21', icon: 'kalash',
    label: tr('21 जन', '21 जाने', '21 Jan'),
    sub: tr('शुभारंभ', 'प्रारंभ', 'Launch'),
    phase: tr('पहला चरण · कलश यात्रा', 'पहिला टप्पा · कलश यात्रा', 'Phase 1 · Procession'),
    time: tr('शाम 4:00 बजे IST से', 'सायं. 4:00 पासून', 'From 4:00 PM IST'),
    title: tr('भव्य कलश यात्रा', 'भव्य कलश यात्रा', 'Grand Kalash Yatra'),
    desc: tr('शाम 4:00 बजे IST से शुरू। नालासोपारा पूर्व।', 'सायंकाळी 4:00 वाजल्यापासून. नालासोपारा पूर्व.', 'Starts from 4:00 PM IST in Nalasopara East.'),
  },
  {
    id: '22-24', icon: 'book',
    label: tr('22–24 जन', '22–24 जाने', '22–24 Jan'),
    sub: tr('दिन 1–3', 'दिवस 1–3', 'Days 1–3'),
    phase: tr('कथा प्रारंभ · बालकांड', 'कथा प्रारंभ', 'Katha Days 1–3'),
    time: tr('समय जल्द घोषित होगा', 'वेळ लवकरच जाहीर', 'Timing TBA'),
    title: tr('श्री रामकथा · दिन 1 से 3', 'श्रीरामकथा · दिवस 1 ते 3', 'Shri Ramkatha · Days 1–3'),
    desc: tr('पूज्य श्री राजन जी महाराज के साथ श्री रामकथा। समय तय होने पर यहाँ बताया जाएगा।', 'पूज्य श्री राजन जी महाराज यांच्या मुखातून श्रीरामकथा.', 'Nine-day Shri Ramkatha by Pujya Shri Rajan Ji Maharaj. Daily timings to be announced.'),
  },
  {
    id: '25-27', icon: 'diya',
    label: tr('25–27 जन', '25–27 जाने', '25–27 Jan'),
    sub: tr('दिन 4–6', 'दिवस 4–6', 'Days 4–6'),
    phase: tr('मध्य चरण · भक्ति एवं भजन', 'मध्य टप्पा · भजन संकीर्तन', 'Katha Days 4–6'),
    time: tr('समय जल्द घोषित होगा', 'वेळ लवकरच जाहीर', 'Timing TBA'),
    title: tr('श्री रामकथा · दिन 4 से 6', 'श्रीरामकथा · दिवस 4 ते 6', 'Shri Ramkatha · Days 4–6'),
    desc: tr('कथा और भजन। टीम बुज़ुर्गों और परिवारों के लिए बैठने का इंतज़ाम करने की कोशिश कर रही है।', 'कथा प्रसंग आणि संकीर्तन.', 'Sacred Katha narration and devotional bhajans.'),
  },
  {
    id: '28-30', icon: 'lotus',
    label: tr('28–30 जन', '28–30 जाने', '28–30 Jan'),
    sub: tr('दिन 7–9', 'दिवस 7–9', 'Days 7–9'),
    phase: tr('समापन चरण · संकीर्तन', 'कथा समारोपाकडे', 'Katha Days 7–9'),
    time: tr('समय जल्द घोषित होगा', 'वेळ लवकरच जाहीर', 'Timing TBA'),
    title: tr('श्री रामकथा · दिन 7 से 9', 'श्रीरामकथा · दिवस 7 ते 9', 'Shri Ramkatha · Days 7–9'),
    desc: tr('कथा के आखिरी तीन दिन। समय और बाकी जानकारी जल्द बताएँगे।', 'कथा समारोपाकडे वाटचाल.', 'Concluding days of the nine-day musical Katha.'),
  },
  {
    id: '31', icon: 'prasad',
    label: tr('31 जन', '31 जाने', '31 Jan'),
    sub: tr('समापन', 'समारोप', 'Closing'),
    phase: tr('महाप्रसाद और भजन संध्या', 'महाप्रसाद व भजन संध्या', 'Closing Day'),
    time: tr('समय जल्द घोषित होगा', 'वेळ लवकरच जाहीर', 'Timing TBA'),
    title: tr('महाप्रसाद और भजन संध्या', 'महाप्रसाद व भजन संध्या', 'Mahaprasad & Bhajan Sandhya'),
    desc: tr('आखिरी दिन: महाप्रसाद और भजन संध्या। समय जल्द बताएँगे।', 'समारोप दिवस: महाप्रसाद व भजन संध्या.', 'Closing day: Mahaprasad & Bhajan Sandhya. Timing to be confirmed by organisers.'),
  },
]
const tabsEl = $id('rkSchedTabs')
const panelEl = $id('rkSchedPanel')
function selectSched(idx) {
  [...tabsEl.children].forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)))
  const item = schedule[idx]
  panelEl.replaceChildren()
  const card = document.createElement('div')
  card.className = 'rkx-panel-card'
  const art = document.createElement('div')
  art.className = 'rkx-phase-art'
  art.setAttribute('aria-hidden', 'true')
  art.innerHTML = schedSvgs[item.icon] || schedSvgs.book
  const body = document.createElement('div')
  const meta = document.createElement('div')
  meta.className = 'rkx-phase-meta'
  meta.textContent = item.phase
  const h = document.createElement('strong')
  h.className = 'rkx-phase-title'
  h.textContent = item.title
  const p = document.createElement('p')
  p.className = 'rkx-phase-desc'
  p.textContent = item.desc
  body.append(meta, h, p)
  card.append(art, body)

  const foot = document.createElement('div')
  foot.className = 'rkx-phase-foot'
  const timeInfo = document.createElement('div')
  timeInfo.className = 'rkx-time-info'
  timeInfo.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  const timeTxt = document.createElement('span')
  timeTxt.textContent = item.time
  timeInfo.append(timeTxt)

  const dots = document.createElement('div')
  dots.className = 'rkx-dots'
  dots.setAttribute('aria-hidden', 'true')
  schedule.forEach((_, i) => {
    const dot = document.createElement('span')
    if (i === idx) dot.className = 'is-on'
    dots.append(dot)
  })
  foot.append(timeInfo, dots)
  panelEl.append(card, foot)
}
schedule.forEach((s, idx) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 's-tab'
  b.setAttribute('role', 'tab')
  const mainSpan = document.createElement('span')
  mainSpan.textContent = s.label
  const subSpan = document.createElement('span')
  subSpan.className = 'rkx-tab-sub'
  subSpan.textContent = s.sub
  b.append(mainSpan, subSpan)
  b.onclick = () => selectSched(idx)
  tabsEl.append(b)
})
selectSched(0)

// Calendar .ics download
if ($id('rkCalBtn')) $id('rkCalBtn').onclick = () => {
  const ics = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jai Om Seva Sanstha//Shri Ramkatha 2027//HI','CALSCALE:GREGORIAN',
    'BEGIN:VEVENT','UID:kalash-yatra-2027@jaiomseva','DTSTAMP:20261229T000000Z','DTSTART:20270121T103000Z','DTEND:20270121T133000Z','SUMMARY:Kalash Yatra - Shri Ramkatha 2027','LOCATION:Nalasopara East','DESCRIPTION:Jai Om Seva Sanstha. Enquiries: +917769998917, +918087926626','END:VEVENT',
    'BEGIN:VEVENT','UID:ramkatha-2027@jaiomseva','DTSTAMP:20261229T000000Z','DTSTART;VALUE=DATE:20270122','DTEND;VALUE=DATE:20270131','SUMMARY:Shri Ramkatha 2027 - Pujya Shri Rajan Ji Maharaj','LOCATION:Nalasopara East','DESCRIPTION:Nine-day musical Shri Ramkatha organised by Amit Omprakash Dube, Jai Om Seva Sanstha.','END:VEVENT',
    'BEGIN:VEVENT','UID:mahaprasad-2027@jaiomseva','DTSTAMP:20261229T000000Z','DTSTART;VALUE=DATE:20270131','DTEND;VALUE=DATE:20270201','SUMMARY:Mahaprasad & Bhajan Sandhya - Shri Ramkatha 2027','LOCATION:Nalasopara East','DESCRIPTION:Closing Mahaprasad and Bhajan Sandhya.','END:VEVENT',
    'END:VCALENDAR',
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

// Render configurable venue info & announcements honestly (never invent coordinates/URLs)
function renderEventConfig(cfg = {}, announcements = []) {
  const venueList = $id('rkVenueList')
  venueList.replaceChildren()
  const venueIcons = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="14" r=".7" fill="currentColor"/><circle cx="15" cy="14" r=".7" fill="currentColor"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 14l1.5-5h11L19 14"/><rect x="3" y="14" width="18" height="5" rx="1.5"/><circle cx="7.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5.5" r="2"/><path d="M9 11l3-1 3 1M12 10v5l-2.5 5M12 15l2.5 5"/></svg>',
  }
  const addLi = (icon, label, value) => {
    const li = document.createElement('li')
    li.className = 'rkx-venue-tile'
    const ico = document.createElement('div')
    ico.className = 'rkx-venue-ico'
    ico.setAttribute('aria-hidden', 'true')
    ico.innerHTML = venueIcons[icon] || venueIcons.pin
    const textWrap = document.createElement('div')
    const strong = document.createElement('strong')
    strong.textContent = label
    const span = document.createElement('span')
    span.textContent = value
    textWrap.append(strong, span)
    li.append(ico, textWrap)
    venueList.append(li)
  }
  addLi('pin', tr('स्थान', 'स्थळ', 'Venue'), cfg.venueAddress || tr('नालासोपारा पूर्व (मैप की लोकेशन जल्द आएगी)', 'नालासोपारा पूर्व (अचूक स्थळ लवकरच जाहीर होईल)', 'Nalasopara East (exact ground pin will be published once confirmed)'))
  addLi('train', tr('स्टेशन से रास्ता', 'रेल्वे मार्गदर्शन', 'Nearest rail'), cfg.railInfo || tr('नालासोपारा स्टेशन से आने का रास्ता जल्द यहाँ दिखेगा।', 'नालासोपारा रेल्वे स्थानकावरून मार्गदर्शन पुष्टीनंतर जोडले जाईल.', 'Route guidance from Nalasopara station will be added once confirmed.'))
  addLi('car', tr('पार्किंग', 'पार्किंग', 'Parking'), cfg.parkingInfo || tr('पार्किंग की जानकारी तय होते ही यहाँ दिखेगी।', 'पार्किंगची माहिती लवकरच अद्यतन केली जाईल.', 'Parking details will be updated once confirmed by organisers.'))
  addLi('help', tr('बुज़ुर्गों के लिए मदद', 'ज्येष्ठ व सुलभता', 'Senior & accessibility'), cfg.accessibilityInfo || tr('बुज़ुर्गों को बैठने या चलने में मदद चाहिए तो हमारी टीम से बात करें या नीचे दिए नंबर पर कॉल करें।', 'ज्येष्ठ नागरिक सहाय्यासाठी स्वयंसेवक किंवा संपर्क क्रमांकावर संपर्क साधा.', 'For senior citizen seating or mobility assistance, please contact volunteers or call the organiser numbers below.'))

  txt('rkTimingNote', cfg.dailyTimings || tr('रोज़ की कथा का समय तय होते ही यहाँ दिखेगा।', 'दैनिक कथेची वेळ पुष्टीनंतर येथे दिसेल.', 'Confirmed daily Katha timings will appear here once announced.'))

  const venueActions = $id('rkVenueActions')
  venueActions.replaceChildren()
  if (cfg.mapsUrl && cfg.mapsUrl.startsWith('https://')) {
    const a = document.createElement('a')
    a.className = 's-btn'
    a.href = cfg.mapsUrl
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = tr('Google Maps दिशा-निर्देश', 'Google Maps मार्ग', 'Google Maps directions')
    venueActions.append(a)
  }

  const mediaActions = $id('rkMediaActions')
  mediaActions.replaceChildren()
  if (cfg.livestreamUrl && cfg.livestreamUrl.startsWith('https://')) {
    const a = document.createElement('a')
    a.className = 's-btn saffron'
    a.href = cfg.livestreamUrl
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = tr('YouTube लाइव देखें', 'YouTube थेट पहा', 'Watch YouTube livestream')
    mediaActions.append(a)
  }
  if (cfg.recordingUrl && cfg.recordingUrl.startsWith('https://')) {
    const a = document.createElement('a')
    a.className = 's-btn secondary'
    a.href = cfg.recordingUrl
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = tr('रिकॉर्डिंग देखें', 'रेकॉर्डिंग पहा', 'Watch recordings')
    mediaActions.append(a)
  }
  $id('rkMediaCard').hidden = mediaActions.children.length === 0

  if (cfg.dailyMessage) {
    txt('rkMsgText', cfg.dailyMessage)
  }

  const annList = $id('rkAnnList')
  annList.replaceChildren()
  if (Array.isArray(announcements) && announcements.length) {
    announcements.forEach(ann => {
      const box = document.createElement('div')
      box.className = 'adm-ann'
      const h = document.createElement('strong')
      h.style.color = '#6e160a'
      h.textContent = (lang === 'mr' && ann.title_mr) || (lang === 'en' && ann.title_en) || ann.title_hi
      const p = document.createElement('p')
      p.style.margin = '4px 0 0'
      p.textContent = (lang === 'mr' && ann.body_mr) || (lang === 'en' && ann.body_en) || ann.body_hi
      box.append(h, p)
      annList.append(box)
    })
    $id('rkAnnCard').hidden = false
  } else {
    $id('rkAnnCard').hidden = true
  }
}

renderEventConfig({}, [])
fetch('/api/event-info', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : null))
  .then(d => { if (d) renderEventConfig(d.config || {}, d.announcements || []) })
  .catch(() => {})

// Registrations (honest backend response — never fake success when DB is unconfigured)
async function submitReg(endpoint, payload, statusEl, btn) {
  btn.disabled = true
  statusEl.className = 's-status'
  statusEl.textContent = tr('भेजा जा रहा है…', 'पाठवले जात आहे…', 'Submitting…')
  try {
    const r = await fetch('/api/' + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout?.(15000),
    })
    const isJson = (r.headers.get('content-type') || '').includes('application/json')
    if (r.ok && isJson) {
      statusEl.className = 's-status ok'
      statusEl.textContent = tr('रजिस्ट्रेशन हो गया। जय श्री राम!', 'नोंदणी प्राप्त झाली. जय श्री राम!', 'Registration received. Jai Shri Ram!')
      return true
    }
    if (r.status === 409) {
      statusEl.textContent = tr('यह मोबाइल नंबर पहले से जुड़ा है।', 'हा मोबाईल क्रमांक आधीच नोंदणीकृत आहे.', 'This mobile number is already registered.')
    } else if (r.status === 503 || (r.ok && !isJson)) {
      statusEl.textContent = tr('ऑनलाइन रजिस्ट्रेशन अभी शुरू नहीं हुआ है। कृपया +91 77699 98917 पर कॉल करें।', 'ऑनलाइन नोंदणी सध्या उपलब्ध नाही. कृपया +91 77699 98917 वर संपर्क साधा.', 'Online registration is not yet connected. Please call +91 77699 98917.')
    } else if (r.status === 429) {
      statusEl.textContent = tr('कृपया थोड़ी देर बाद दोबारा कोशिश करें।', 'कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.', 'Too many attempts. Please try again shortly.')
    } else {
      statusEl.textContent = tr('कृपया सही नाम और भारतीय मोबाइल नंबर भरें।', 'कृपया योग्य नाव व मोबाईल क्रमांक भरा.', 'Please enter a valid name and Indian mobile number.')
    }
    return false
  } catch {
    statusEl.textContent = tr('इंटरनेट चेक करके फिर कोशिश करें।', 'नेटवर्क त्रुटी. पुन्हा प्रयत्न करा.', 'Network error. Please try again.')
    return false
  } finally {
    btn.disabled = false
  }
}

$id('kalashForm').onsubmit = async e => {
  e.preventDefault()
  const ok = await submitReg('kalash-register', {
    name: $id('kfName').value.trim(),
    phone: $id('kfPhone').value.trim(),
    members: Number($id('kfMembers').value),
    area: $id('kfArea').value.trim(),
    consent: $id('kfConsent').checked,
  }, $id('kfStatus'), $id('kfSubmit'))
  if (ok) e.target.reset()
}

$id('volForm').onsubmit = async e => {
  e.preventDefault()
  const ok = await submitReg('volunteer-register', {
    name: $id('vfName').value.trim(),
    phone: $id('vfPhone').value.trim(),
    role: $id('vfRole').value,
    notes: $id('vfNotes').value.trim(),
    consent: $id('vfConsent').checked,
  }, $id('vfStatus'), $id('vfSubmit'))
  if (ok) e.target.reset()
}

if(location.hash==='#inviteCardSection')location.replace('/invite.html'+location.search)
// FAQ
const faqs = [
  {
    q: tr('क्या कथा में एंट्री फ्री है?', 'कथेसाठी प्रवेश विनामूल्य आहे का?', 'Is entry to Shri Ramkatha free?'),
    a: tr('हाँ, श्री रामकथा और महाप्रसाद सभी श्रद्धालुओं के लिए फ्री हैं।', 'होय, श्रीरामकथा आणि महाप्रसाद सर्वांसाठी विनामूल्य आहेत.', 'Yes, entry to Shri Ramkatha and Mahaprasad is open to all devotees.'),
  },
  {
    q: tr('कलश यात्रा कब और कहाँ से होगी?', 'कलश यात्रा कधी आणि कोठून सुरू होईल?', 'When does the Kalash Yatra begin?'),
    a: tr('21 जनवरी 2027 को शाम 4:00 बजे (IST) से नालासोपारा पूर्व में। कहाँ से शुरू होगा, यह जल्द बताएँगे।', '21 जानेवारी 2027 सायं. 4:00 वाजता नालासोपारा पूर्व येथे. अचूक ठिकाण लवकरच जाहीर होईल.', '21 January 2027 from 4:00 PM IST in Nalasopara East. Exact assembly point will be shared once confirmed.'),
  },
  {
    q: tr('एक करोड़ राम नाम जप कैसे गिने जाते हैं?', 'एक कोटी रामनाम जप कसे मोजले जातात?', 'How does the one crore Ram Naam Jap count work?'),
    a: tr('108 बार टैप करने पर एक माला पूरी होती है। 22–30 जनवरी 2027 के बीच सिंक हुए जाप ही सामूहिक संकल्प कुल में जुड़ते हैं।', '108 वेळा स्पर्श केल्यावर एक माळ पूर्ण होते. 22–30 जानेवारी दरम्यान सिंक झालेले जप संकल्पात मोजले जातात.', '108 taps complete one Mala. Only verified, synced event-window Jap (22–30 Jan 2027 IST) count toward the collective one-crore total.'),
  },
  {
    q: tr('वरिष्ठ नागरिकों के लिए सहायता कैसे मिलेगी?', 'ज्येष्ठ नागरिकांसाठी मदत कशी मिळेल?', 'How can senior citizens request assistance?'),
    a: tr('आयोजन स्थल पर स्वयंसेवकों से मिलें या +91 77699 98917 / +91 80879 26626 पर संपर्क करें।', 'स्थळावरील स्वयंसेवकांना भेटा किंवा +91 77699 98917 / +91 80879 26626 वर कॉल करा.', 'Please speak with onsite volunteers or call +91 77699 98917 / +91 80879 26626.'),
  },
]
const faqList = $id('rkFaqList')
faqs.forEach(({ q, a }, i) => {
  const d = document.createElement('details')
  if (i === 0) d.open = true
  const s = document.createElement('summary')
  const num = document.createElement('span')
  num.className = 'rkx-faq-num'
  num.setAttribute('aria-hidden', 'true')
  num.textContent = String(i + 1).padStart(2, '0')
  const qSpan = document.createElement('span')
  qSpan.textContent = q
  const plus = document.createElement('span')
  plus.className = 'rkx-faq-plus'
  plus.setAttribute('aria-hidden', 'true')
  plus.textContent = '+'
  s.append(num, qSpan, plus)
  const p = document.createElement('p')
  p.textContent = a
  d.append(s, p)
  faqList.append(d)
})

// Event progress is server-confirmed (Postgres or live Firestore). Never mix practice with the collective pledge.
;(() => {
  // Spawn subtle ambient gold particles on hero (respecting reduced motion)
  const pWrap = document.getElementById('rkParticles')
  if (pWrap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement('i')
      dot.style.left = ((i * 29 + 7) % 96) + '%'
      dot.style.setProperty('--rk-dur', (6 + (i % 6)) + 's')
      dot.style.setProperty('--rk-delay', '-' + (i * 0.7).toFixed(2) + 's')
      dot.style.setProperty('--rk-drift', ((i % 2 ? 1 : -1) * (10 + (i % 5) * 6)) + 'px')
      pWrap.append(dot)
    }
  }

  // Smooth scroll-reveal for cards
  const cards = [...document.querySelectorAll('main .s-card')]
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    )
    cards.forEach(c => io.observe(c))
  }

  // Poster lightbox & share buttons (03-Katha-invite)
  const posterOpenBtn = $id('rkPosterOpenBtn')
  const posterDlg = $id('rkPosterDlg')
  if (posterOpenBtn && posterDlg) {
    posterOpenBtn.onclick = () => { if (!posterDlg.open) posterDlg.showModal() }
  }
  const posterShareBtn = $id('rkPosterShareBtn')
  if (posterShareBtn) {
    posterShareBtn.onclick = async () => {
      const shareUrl = location.origin + '/ramkatha.html'
      if (navigator.share) {
        try { await navigator.share({ title: pageTitle, text: waText, url: shareUrl }); return } catch (e) { if (e?.name === 'AbortError') return }
      }
      if (navigator.clipboard) {
        try { await navigator.clipboard.writeText(waText + ' ' + shareUrl) } catch {}
      }
      location.href = 'https://wa.me/?text=' + encodeURIComponent(waText + ' ' + shareUrl)
    }
  }

  const sub = $id('rkSkSub')
  const meter = $id('rkSkProgress')
  if (!sub || !meter) return
  const sankalpTitle = tr('एक करोड़ राम नाम जप', 'एक कोटी रामनाम जप', 'One crore Ram Naam Jap')
  txt('rkSkTitle',sankalpTitle)
  const fallback = tr('२२–३० जनवरी • 1 माला = 108 जप', '२२–३० जानेवारी • १०८ जपांची एक माळ', '22–30 Jan • 108 Jap per Mala')
  sub.textContent = fallback
  let fsApi = null

  function paintTotals(data) {
    const { event, practice } = data || {}
    if (!Number.isSafeInteger(event) && !Number.isSafeInteger(practice)) return false
    const total = (Number.isSafeInteger(event) ? event : 0)
    sub.textContent = tr('सभी का जप', 'सर्वांचा जप', 'Total Jap') + ': ' + total.toLocaleString('en-IN') + ' / 1,00,00,000'
    meter.hidden = false
    meter.value = Math.min(1e7, total)
    meter.setAttribute('aria-label', sankalpTitle)
    return true
  }

  async function initFirestoreLive() {
    if (fsApi) return fsApi
    const cfgRes = await fetch('/firebase-applet-config.json', { cache: 'no-store' })
    if (!cfgRes.ok) return null
    const cfg = await cfgRes.json()
    const mod = await import('./jap-auth.js')
    const api = mod.login(cfg, () => {}, lang)
    if (!api.hasFirestore) return null
    fsApi = api
    api.subscribeGlobals(paintTotals, () => {})
    return api
  }

  async function update() {
    if (document.hidden || fsApi) return
    try {
      const r = await fetch('/api/jap?op=total', { cache: 'no-store' })
      if (r.ok) {
        const data = await r.json()
        if (paintTotals(data)) return
      }
      const api = await initFirestoreLive()
      if (api) {
        const data = await api.readGlobals()
        if (paintTotals(data)) return
      }
      sub.textContent = fallback
      meter.hidden = true
    } catch {
      sub.textContent = fallback
      meter.hidden = true
    }
  }
  update()
  setInterval(update, 15000)
  document.addEventListener('visibilitychange', update)
})()


