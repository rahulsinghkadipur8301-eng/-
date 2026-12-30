const IST_OFFSET = 19_800_000
const KALASH_MS = Date.parse('2027-01-21T16:00:00+05:30')
const KATHA_START_MS = Date.parse('2027-01-22T00:00:00+05:30')
const MAHA_DAY = '2027-01-31'

const pageTitle = tr('श्री रामकथा 2027', 'श्रीरामकथा 2027', 'Shri Ramkatha 2027')
applyDocumentMeta(pageTitle + ' | ' + title)

const $id = id => document.getElementById(id)
const txt = (id, v) => { const el = $id(id); if (el) el.textContent = v }

txt('rkKicker', tr('जय ॐ सेवा संस्था · नालासोपारा पूर्व', 'जय ॐ सेवा संस्था · नालासोपारा पूर्व', 'Jai Om Seva Sanstha · Nalasopara East'))
txt('rkTitle', tr('संगीतमय श्री रामकथा 2027', 'संगीतमय श्रीरामकथा 2027', 'Musical Shri Ramkatha 2027'))
txt('rkSub', tr(
  'पूज्य श्री राजन जी महाराज के श्रीमुख से। आयोजक: अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था।',
  'पूज्य श्री राजन जी महाराज यांच्या मुखातून. आयोजक: अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था.',
  'By Pujya Shri Rajan Ji Maharaj. Organised by Amit Omprakash Dube, Jai Om Seva Sanstha.'
))
txt('cdDaysL', tr('दिन', 'दिवस', 'Days'))
txt('cdHoursL', tr('घंटे', 'तास', 'Hours'))
txt('cdMinsL', tr('मिनट', 'मिनिटे', 'Mins'))
txt('cdSecsL', tr('सेकंड', 'सेकंद', 'Secs'))
txt('rkJapCta', tr('राम नाम जप से जुड़ें', 'रामनाम जपात सहभागी व्हा', 'Join Ram Naam Jap'))
txt('rkCalBtn', tr('कैलेंडर (.ics)', 'कॅलेंडर (.ics)', 'Save Calendar (.ics)'))
txt('rkNowH', tr('आज का कार्यक्रम एवं अगला अवसर', 'आजचा कार्यक्रम व पुढील सोहळा', "Today's programme & next event"))
txt('rkMsgH', tr('आज का आध्यात्मिक संदेश', 'आजचा आध्यात्मिक संदेश', 'Daily spiritual message'))
txt('rkAnnH', tr('ताज़ा सूचनाएँ', 'ताज्या सूचना', 'Latest announcements'))
txt('rkSchedH', tr('दैनिक कार्यक्रम तालिका', 'दैनिक कार्यक्रम वेळापत्रक', 'Interactive daily schedule'))
txt('rkVenueH', tr('स्थान, मार्ग, पार्किंग और सुविधाएँ', 'स्थळ, मार्ग, पार्किंग व सुविधा', 'Venue, directions, parking & accessibility'))
txt('rkMediaH', tr('सीधा प्रसारण एवं रिकॉर्डिंग', 'थेट प्रक्षेपण व रेकॉर्डिंग', 'Livestream & recordings'))
txt('rkKalashH', tr('कलश यात्रा पंजीकरण', 'कलश यात्रा नोंदणी', 'Kalash Yatra registration'))
txt('rkKalashP', tr(
  '21 जनवरी 2027, शाम 4:00 बजे (IST) से प्रारंभ। सहभागिता हेतु नीचे अपना विवरण दर्ज करें।',
  '21 जानेवारी 2027, सायंकाळी 4:00 वाजल्यापासून. सहभागासाठी खाली तपशील भरा.',
  'Starts 21 January 2027 at 4:00 PM IST. Register your participation below.'
))
txt('rkVolH', tr('स्वयंसेवक (सेवा) पंजीकरण', 'स्वयंसेवक नोंदणी', 'Volunteer registration'))
txt('rkVolP', tr(
  'कलश यात्रा, जल, मार्गदर्शन, वरिष्ठ सहायता या महाप्रसाद सेवा में सहयोग करें।',
  'कलश यात्रा, पाणी, मार्गदर्शन, ज्येष्ठ सहाय्य किंवा महाप्रसाद सेवेत सहभागी व्हा.',
  'Support procession guidance, drinking water, senior assistance, or Mahaprasad seva.'
))
txt('rkCardH', tr('व्यक्तिगत आमंत्रण पत्रक डाउनलोड करें', 'वैयक्तिक आमंत्रण पत्रक डाउनलोड करा', 'Personalised invitation card'))
txt('rkCardP', tr(
  'अपना नाम लिखकर श्री रामकथा 2027 का सुंदर आमंत्रण पत्रक (PNG) बनाएं और परिवार संग साझा करें।',
  'तुमचे नाव लिहून श्रीरामकथा 2027 चे आमंत्रण पत्रक (PNG) तयार करा व कुटुंबीयांसोबत शेअर करा.',
  'Enter your name to generate and download a personalised PNG invitation card.'
))
txt('rkFaqH', tr('अक्सर पूछे जाने वाले प्रश्न (FAQ)', 'नेहमीचे प्रश्न (FAQ)', 'Frequently asked questions'))

txt('kfNameL', tr('पूरा नाम', 'पूर्ण नाव', 'Full name'))
txt('kfPhoneL', tr('मोबाइल नंबर (+91)', 'मोबाईल क्रमांक (+91)', 'Mobile number (+91)'))
txt('kfMembersL', tr('परिवार के सदस्य', 'कुटुंबातील सदस्य', 'Family members'))
txt('kfAreaL', tr('क्षेत्र / पता (वैकल्पिक)', 'परिसर / पत्ता (ऐच्छिक)', 'Locality / area (optional)'))
txt('kfConsentL', tr('मेरा नाम और नंबर केवल आयोजकों द्वारा संपर्क के लिए सुरक्षित रखा जाए।', 'माझे नाव आणि क्रमांक फक्त आयोजकांशी संपर्कासाठी वापरले जावेत.', 'Use my name and phone solely for organiser coordination.'))
txt('kfSubmit', tr('पंजीकरण भेजें', 'नोंदणी पाठवा', 'Submit registration'))

txt('vfNameL', tr('पूरा नाम', 'पूर्ण नाव', 'Full name'))
txt('vfPhoneL', tr('मोबाइल नंबर (+91)', 'मोबाईल क्रमांक (+91)', 'Mobile number (+91)'))
txt('vfRoleL', tr('सेवा का क्षेत्र', 'सेवेचे क्षेत्र', 'Preferred seva area'))
txt('vfNotesL', tr('उपलब्धता / टिप्पणी (वैकल्पिक)', 'उपलब्धता / टीप (ऐच्छिक)', 'Availability / notes (optional)'))
txt('vfConsentL', tr('मैं सेवा समन्वय के लिए अपना विवरण साझा करने की सहमति देता/देती हूँ।', 'मी सेवा समन्वयासाठी तपशील देण्यास सहमत आहे.', 'I consent to sharing my details for volunteer coordination.'))
txt('vfSubmit', tr('सेवा पंजीकरण भेजें', 'सेवा नोंदणी पाठवा', 'Register as volunteer'))
txt('invNameL', tr('आपका नाम (पत्रक पर अंकित होगा)', 'तुमचे नाव (पत्रकावर दिसेल)', 'Your name (shown on card)'))
$id('invName').placeholder = tr('उदा. श्री राजेश शर्मा', 'उदा. श्री राजेश शर्मा', 'e.g. Shri Rajesh Sharma')
txt('invGenBtn', tr('आमंत्रण पत्रक बनाएँ', 'आमंत्रण पत्रक तयार करा', 'Generate card'))
txt('invDlBtn', tr('PNG डाउनलोड करें', 'PNG डाउनलोड करा', 'Download PNG'))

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

const waText = tr(
  'श्री रामकथा 2027 · नालासोपारा पूर्व | 21 जनवरी कलश यात्रा (शाम 4 बजे), 22–30 जनवरी श्री रामकथा, 31 जनवरी महाप्रसाद एवं भजन संध्या। जय ॐ सेवा संस्था।',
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
    txt('rkNowText', tr('कार्यक्रम प्रारंभ होने से पूर्व अभ्यास सत्र (राम नाम जप) सक्रिय है।', 'कार्यक्रम सुरू होण्यापूर्वी रामनाम जप सराव सुरू आहे.', 'Pre-event preparation and daily Ram Naam Jap practice are active.'))
    txt('rkNextText', tr('अगला मुख्य अवसर: 21 जनवरी 2027, शाम 4:00 बजे (IST) — भव्य कलश यात्रा।', 'पुढील मुख्य सोहळा: 21 जानेवारी 2027, सायं. 4:00 वाजता — भव्य कलश यात्रा.', 'Next major event: 21 January 2027, 4:00 PM IST — Kalash Yatra.'))
  } else if (today === '2027-01-21') {
    txt('rkNowText', tr('आज: भव्य कलश यात्रा (शाम 4:00 बजे IST से), नालासोपारा पूर्व।', 'आज: भव्य कलश यात्रा (सायं. 4:00 पासून), नालासोपारा पूर्व.', 'Today: Kalash Yatra (from 4:00 PM IST), Nalasopara East.'))
    txt('rkNextText', tr('अगला: 22 जनवरी 2027 — संगीतमय श्री रामकथा प्रारंभ।', 'पुढील: 22 जानेवारी 2027 — संगीतमय श्रीरामकथा प्रारंभ.', 'Next: 22 January 2027 — Nine-day Shri Ramkatha begins.'))
  } else if (today >= '2027-01-22' && today <= '2027-01-30') {
    const dayNum = Number(today.slice(8, 10)) - 21
    txt('rkNowText', tr(`आज: श्री रामकथा · दिवस ${dayNum} / 9।`, `आज: श्रीरामकथा · दिवस ${dayNum} / 9.`, `Today: Shri Ramkatha · Day ${dayNum} of 9.`))
    txt('rkNextText', tr('अगला मुख्य अवसर: 31 जनवरी 2027 — महाप्रसाद एवं भजन संध्या।', 'पुढील मुख्य सोहळा: 31 जानेवारी 2027 — महाप्रसाद व भजन संध्या.', 'Next major event: 31 January 2027 — Mahaprasad & Bhajan Sandhya.'))
  } else if (today === MAHA_DAY) {
    txt('rkNowText', tr('आज: महाप्रसाद एवं भजन संध्या — समापन दिवस।', 'आज: महाप्रसाद व भजन संध्या — समारोप दिवस.', 'Today: Mahaprasad & Bhajan Sandhya — Closing day.'))
    txt('rkNextText', tr('सभी भक्तों का हार्दिक स्वागत है।', 'सर्व भक्तांचे हार्दिक स्वागत आहे.', 'All devotees are warmly invited.'))
  } else {
    txt('rkNowText', tr('श्री रामकथा 2027 का कार्यक्रम संपन्न हो चुका है।', 'श्रीरामकथा 2027 चा सोहळा संपन्न झाला आहे.', 'Shri Ramkatha 2027 has concluded.'))
    txt('rkNextText', tr('उपलब्ध रिकॉर्डिंग एवं छायाचित्र दीर्घा देखें।', 'उपलब्ध रेकॉर्डिंग व छायाचित्र दालन पहा.', 'Explore available recordings and the photo gallery.'))
  }
}
updateCountdown()
setInterval(updateCountdown, 1000)

// Daily message fallback (overridden by DB dailyMessage if configured)
const daySeed = Number(todayISTString().replace(/-/g, '')) % messages.length
txt('rkMsgText', messages[daySeed][lang])
txt('rkMsgMeta', tr('जय ॐ सेवा संस्था · ', 'जय ॐ सेवा संस्था · ', 'Jai Om Seva Sanstha · ') + todayISTString() + ' IST')

// Interactive Daily Schedule
const schedule = [
  { id: '21', label: tr('21 जन', '21 जाने', '21 Jan'), title: tr('भव्य कलश यात्रा', 'भव्य कलश यात्रा', 'Kalash Yatra'), desc: tr('शाम 4:00 बजे IST से प्रारंभ। नालासोपारा पूर्व।', 'सायंकाळी 4:00 वाजल्यापासून. नालासोपारा पूर्व.', 'Starts from 4:00 PM IST in Nalasopara East.') },
  { id: '22-24', label: tr('22–24 जन', '22–24 जाने', '22–24 Jan'), title: tr('श्री रामकथा · दिवस 1 से 3', 'श्रीरामकथा · दिवस 1 ते 3', 'Shri Ramkatha · Days 1–3'), desc: tr('पूज्य श्री राजन जी महाराज के श्रीमुख से संगीतमय श्री रामकथा। दैनिक समय पुष्टि के बाद साझा होगा।', 'पूज्य श्री राजन जी महाराज यांच्या मुखातून संगीतमय श्रीरामकथा.', 'Nine-day musical Shri Ramkatha by Pujya Shri Rajan Ji Maharaj. Daily timings to be announced.') },
  { id: '25-27', label: tr('25–27 जन', '25–27 जाने', '25–27 Jan'), title: tr('श्री रामकथा · दिवस 4 से 6', 'श्रीरामकथा · दिवस 4 ते 6', 'Shri Ramkatha · Days 4–6'), desc: tr('कथा प्रसंग एवं संकीर्तन। वरिष्ठ नागरिकों व परिवारों के लिए सुलभ बैठने की व्यवस्था के प्रयास।', 'कथा प्रसंग आणि संकीर्तन.', 'Sacred Katha narration and devotional bhajans.') },
  { id: '28-30', label: tr('28–30 जन', '28–30 जाने', '28–30 Jan'), title: tr('श्री रामकथा · दिवस 7 से 9', 'श्रीरामकथा · दिवस 7 ते 9', 'Shri Ramkatha · Days 7–9'), desc: tr('कथा विश्राम की ओर। दैनिक समय और विशेष प्रसंग आयोजक सूचनाओं में अद्यतन होंगे।', 'कथा समारोपाकडे वाटचाल.', 'Concluding days of the nine-day musical Katha.') },
  { id: '31', label: tr('31 जन', '31 जाने', '31 Jan'), title: tr('महाप्रसाद एवं भजन संध्या', 'महाप्रसाद व भजन संध्या', 'Mahaprasad & Bhajan Sandhya'), desc: tr('समापन दिवस: महाप्रसाद एवं भजन संध्या। समय की पुष्टि शीघ्र की जाएगी।', 'समारोप दिवस: महाप्रसाद व भजन संध्या.', 'Closing day: Mahaprasad & Bhajan Sandhya. Timing to be confirmed by organisers.') },
]
const tabsEl = $id('rkSchedTabs')
const panelEl = $id('rkSchedPanel')
function selectSched(idx) {
  [...tabsEl.children].forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)))
  const item = schedule[idx]
  panelEl.innerHTML = ''
  const h = document.createElement('strong')
  h.style.cssText = 'display:block;color:#6e160a;font-size:17px;margin-bottom:4px'
  h.textContent = item.title
  const p = document.createElement('p')
  p.style.margin = '0'
  p.textContent = item.desc
  panelEl.append(h, p)
}
schedule.forEach((s, idx) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 's-tab'
  b.setAttribute('role', 'tab')
  b.textContent = s.label
  b.onclick = () => selectSched(idx)
  tabsEl.append(b)
})
selectSched(0)

// Calendar .ics download
$id('rkCalBtn').onclick = () => {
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
  const addLi = (label, value) => {
    const li = document.createElement('li')
    const strong = document.createElement('strong')
    strong.textContent = label + ': '
    li.append(strong, document.createTextNode(value))
    venueList.append(li)
  }
  addLi(tr('स्थान', 'स्थळ', 'Venue'), cfg.venueAddress || tr('नालासोपारा पूर्व (सटीक कथा स्थल पिन पुष्टि के बाद अद्यतन होगा)', 'नालासोपारा पूर्व (अचूक स्थळ लवकरच जाहीर होईल)', 'Nalasopara East (exact ground pin will be published once confirmed)'))
  addLi(tr('रेलवे मार्ग', 'रेल्वे मार्गदर्शन', 'Nearest rail'), cfg.railInfo || tr('नालासोपारा रेलवे स्टेशन से पहुँच मार्ग पुष्टि के बाद जोड़ा जाएगा।', 'नालासोपारा रेल्वे स्थानकावरून मार्गदर्शन पुष्टीनंतर जोडले जाईल.', 'Route guidance from Nalasopara station will be added once confirmed.'))
  addLi(tr('पार्किंग', 'पार्किंग', 'Parking'), cfg.parkingInfo || tr('पार्किंग क्षेत्र की जानकारी आयोजकों द्वारा पुष्टि के बाद यहाँ दिखेगी।', 'पार्किंगची माहिती लवकरच अद्यतन केली जाईल.', 'Parking details will be updated once confirmed by organisers.'))
  addLi(tr('वरिष्ठ एवं सुलभता', 'ज्येष्ठ व सुलभता', 'Senior & accessibility'), cfg.accessibilityInfo || tr('वरिष्ठ नागरिकों और सहायता हेतु कृपया आयोजन स्थल स्वयंसेवकों या दिए गए नंबरों पर संपर्क करें।', 'ज्येष्ठ नागरिक सहाय्यासाठी स्वयंसेवक किंवा संपर्क क्रमांकावर संपर्क साधा.', 'For senior citizen seating or mobility assistance, please contact volunteers or call the organiser numbers below.'))

  txt('rkTimingNote', cfg.dailyTimings || tr('दैनिक कथा समय आयोजकों की पुष्टि के बाद यहाँ अद्यतन होगा।', 'दैनिक कथेची वेळ पुष्टीनंतर येथे दिसेल.', 'Confirmed daily Katha timings will appear here once announced.'))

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
    })
    if (r.ok) {
      statusEl.className = 's-status ok'
      statusEl.textContent = tr('पंजीकरण प्राप्त हुआ। जय श्री राम!', 'नोंदणी प्राप्त झाली. जय श्री राम!', 'Registration received. Jai Shri Ram!')
      return true
    }
    if (r.status === 409) {
      statusEl.textContent = tr('यह मोबाइल नंबर पहले से पंजीकृत है।', 'हा मोबाईल क्रमांक आधीच नोंदणीकृत आहे.', 'This mobile number is already registered.')
    } else if (r.status === 503) {
      statusEl.textContent = tr('ऑनलाइन पंजीकरण सेवा अभी प्रारंभ नहीं हुई है। कृपया +91 77699 98917 पर संपर्क करें।', 'ऑनलाइन नोंदणी सध्या उपलब्ध नाही. कृपया +91 77699 98917 वर संपर्क साधा.', 'Online registration is not yet connected. Please call +91 77699 98917.')
    } else if (r.status === 429) {
      statusEl.textContent = tr('कृपया थोड़ी देर बाद दोबारा कोशिश करें।', 'कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.', 'Too many attempts. Please try again shortly.')
    } else {
      statusEl.textContent = tr('कृपया सही नाम और भारतीय मोबाइल नंबर भरें।', 'कृपया योग्य नाव व मोबाईल क्रमांक भरा.', 'Please enter a valid name and Indian mobile number.')
    }
    return false
  } catch {
    statusEl.textContent = tr('नेटवर्क त्रुटि। कृपया फिर कोशिश करें।', 'नेटवर्क त्रुटी. पुन्हा प्रयत्न करा.', 'Network error. Please try again.')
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

// Personalized Downloadable Invitation Card (client-side canvas)
const invCanvas = $id('invCanvas')
const invDlBtn = $id('invDlBtn')
$id('invGenBtn').onclick = async () => {
  await document.fonts.ready
  const guest = $id('invName').value.trim() || tr('सम्माननीय भक्तगण', 'आदरणीय भक्तगण', 'Esteemed Devotee')
  const ctx = invCanvas.getContext('2d')
  const W = invCanvas.width, H = invCanvas.height

  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#081830')
  bg.addColorStop(0.5, '#12294d')
  bg.addColorStop(1, '#3b090e')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = '#ffd68a'
  ctx.lineWidth = 10
  ctx.strokeRect(36, 36, W - 72, H - 72)
  ctx.lineWidth = 3
  ctx.strokeRect(58, 58, W - 116, H - 116)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffd68a'
  ctx.font = '700 38px Jai, sans-serif'
  ctx.fillText('जय ॐ सेवा संस्था · नालासोपारा (पूर्व)', W / 2, 165)

  ctx.fillStyle = '#fff8eb'
  ctx.font = '700 84px Eczar, serif'
  ctx.fillText('संगीतमय श्री रामकथा', W / 2, 310)

  ctx.fillStyle = '#ffc477'
  ctx.font = '700 40px Jai, sans-serif'
  ctx.fillText('पूज्य श्री राजन जी महाराज के श्रीमुख से', W / 2, 395)

  // Guest greeting box
  ctx.fillStyle = 'rgba(255,214,138,0.14)'
  ctx.fillRect(110, 485, W - 220, 175)
  ctx.strokeStyle = 'rgba(255,214,138,0.6)'
  ctx.lineWidth = 2
  ctx.strokeRect(110, 485, W - 220, 175)
  ctx.fillStyle = '#e7eef8'
  ctx.font = '600 30px Jai, sans-serif'
  ctx.fillText(tr('सादर आमंत्रण', 'सस्नेह निमंत्रण', 'Cordial Invitation'), W / 2, 545)
  ctx.fillStyle = '#fff8eb'
  ctx.font = '700 48px Eczar, serif'
  ctx.fillText(guest.slice(0, 32), W / 2, 622)

  ctx.fillStyle = '#fff8eb'
  ctx.font = '700 38px Jai, sans-serif'
  ctx.fillText('21 जनवरी 2027 · भव्य कलश यात्रा (शाम 4 बजे से)', W / 2, 780)
  ctx.fillText('22–30 जनवरी 2027 · संगीतमय श्री रामकथा', W / 2, 855)
  ctx.fillText('31 जनवरी 2027 · महाप्रसाद एवं भजन संध्या', W / 2, 930)

  ctx.fillStyle = '#ffc477'
  ctx.font = '700 38px Jai, sans-serif'
  ctx.fillText('आयोजक: अमित ओमप्रकाश दुबे', W / 2, 1080)
  ctx.fillStyle = '#e7eef8'
  ctx.font = '600 32px Jai, sans-serif'
  ctx.fillText('संपर्क: +91 77699 98917  ·  +91 80879 26626', W / 2, 1150)

  ctx.fillStyle = '#ffd68a'
  ctx.font = '700 28px Jai, sans-serif'
  ctx.fillText('जनसेवा ही प्रभु सेवा', W / 2, 1235)

  invCanvas.style.display = 'block'
  invDlBtn.hidden = false
}
invDlBtn.onclick = () => {
  const a = document.createElement('a')
  a.download = 'shri-ramkatha-2027-invitation.png'
  a.href = invCanvas.toDataURL('image/png')
  a.click()
}

// FAQ
const faqs = [
  {
    q: tr('क्या कथा में प्रवेश निःशुल्क है?', 'कथेसाठी प्रवेश विनामूल्य आहे का?', 'Is entry to Shri Ramkatha free?'),
    a: tr('हाँ, श्री रामकथा और महाप्रसाद सभी श्रद्धालुओं के लिए निःशुल्क हैं।', 'होय, श्रीरामकथा आणि महाप्रसाद सर्वांसाठी विनामूल्य आहेत.', 'Yes, entry to Shri Ramkatha and Mahaprasad is open to all devotees.'),
  },
  {
    q: tr('कलश यात्रा कब और कहाँ से होगी?', 'कलश यात्रा कधी आणि कोठून सुरू होईल?', 'When does the Kalash Yatra begin?'),
    a: tr('21 जनवरी 2027 को शाम 4:00 बजे (IST) से नालासोपारा पूर्व में। सटीक प्रारंभ स्थल की पुष्टि शीघ्र साझा की जाएगी।', '21 जानेवारी 2027 सायं. 4:00 वाजता नालासोपारा पूर्व येथे. अचूक ठिकाण लवकरच जाहीर होईल.', '21 January 2027 from 4:00 PM IST in Nalasopara East. Exact assembly point will be shared once confirmed.'),
  },
  {
    q: tr('एक करोड़ राम नाम जप कैसे गिने जाते हैं?', 'एक कोटी रामनाम जप कसे मोजले जातात?', 'How does the one crore Ram Naam Jap count work?'),
    a: tr('108 बार स्पर्श करने पर एक माला पूरी होती है। 22–30 जनवरी 2027 के बीच सिंक हुए जाप ही सामूहिक संकल्प कुल में जुड़ते हैं।', '108 वेळा स्पर्श केल्यावर एक माळ पूर्ण होते. 22–30 जानेवारी दरम्यान सिंक झालेले जप संकल्पात मोजले जातात.', '108 taps complete one Mala. Only verified, synced event-window Jap (22–30 Jan 2027 IST) count toward the collective one-crore total.'),
  },
  {
    q: tr('वरिष्ठ नागरिकों के लिए सहायता कैसे मिलेगी?', 'ज्येष्ठ नागरिकांसाठी मदत कशी मिळेल?', 'How can senior citizens request assistance?'),
    a: tr('आयोजन स्थल पर स्वयंसेवकों से मिलें या +91 77699 98917 / +91 80879 26626 पर संपर्क करें।', 'स्थळावरील स्वयंसेवकांना भेटा किंवा +91 77699 98917 / +91 80879 26626 वर कॉल करा.', 'Please speak with onsite volunteers or call +91 77699 98917 / +91 80879 26626.'),
  },
]
const faqList = $id('rkFaqList')
faqs.forEach(({ q, a }) => {
  const d = document.createElement('details')
  const s = document.createElement('summary')
  s.textContent = q
  const p = document.createElement('p')
  p.textContent = a
  d.append(s, p)
  faqList.append(d)
})

// Event progress is server-confirmed. Never mix practice with the collective pledge.
;(() => {
  const link = document.getElementById('rkJapCta')
  if (!link) return
  const block = document.createElement('div')
  block.style.cssText =
    'display:block;text-align:left;margin:14px 0;padding:15px 18px;border-radius:17px;color:#ffedbd;background:linear-gradient(110deg,#380813,#7f1c1a);box-shadow:inset 0 0 0 1px #dfa95090'
  const sankalpTitle = tr('एक करोड़ राम नाम जप', 'एक कोटी रामनाम जप', 'One crore Ram Naam Jap')
  const ledLabel = tr('बड़ी स्क्रीन (LED)', 'मोठा पडदा (LED)', 'Big screen (LED)')
  block.innerHTML =
    '<a href="jap.html" style="display:block;color:inherit;text-decoration:none">' +
      '<b style="font:700 21px Eczar">' + sankalpTitle + ' ↗</b>' +
      '<div class="rk-sk-sub" style="font-size:14px;margin-top:5px"></div>' +
      '<progress style="width:100%;accent-color:#ffce75;margin-top:6px" max="10000000" hidden></progress>' +
    '</a>' +
    '<div style="margin-top:10px;padding-top:8px;border-top:1px solid #ffdf9a30;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px">' +
      '<a href="jap.html" style="color:#ffd88c;font-weight:600;text-decoration:none">' + tr('जप शुरू करें', 'जप सुरू करा', 'Start Jap') + ' ↗</a>' +
      '<a href="jap.html?screen" style="color:#ffecc0;text-decoration:none;opacity:.9">' + ledLabel + ' ↗</a>' +
    '</div>'
  link.parentElement.before(block)
  link.hidden = true
  link.style.display = 'none'
  const sub = block.querySelector('.rk-sk-sub')
  const meter = block.querySelector('progress')
  const fallback = tr('२२–३० जनवरी • १०८ जप की एक माला', '२२–३० जानेवारी • १०८ जपांची एक माळ', '22–30 Jan • 108 Jap per Mala')
  sub.textContent = fallback
  async function update() {
    if (document.hidden) return
    try {
      const r = await fetch('/api/jap?op=total', { cache: 'no-store' })
      if (!r.ok) throw Error()
      const { event, practice, now } = await r.json()
      if (!Number.isSafeInteger(event) || !Number.isSafeInteger(practice)) throw Error()
      const before = now < KATHA_START_MS
      sub.textContent = before
        ? tr('कथा से पहले अभ्यास', 'कथेपूर्वी सराव', 'Practice before Katha') + ' · ' + practice.toLocaleString('en-IN')
        : event.toLocaleString('en-IN') + ' / 1,00,00,000'
      meter.hidden = before
      meter.value = Math.min(1e7, event)
      meter.setAttribute('aria-label', sankalpTitle)
    } catch {
      sub.textContent = fallback
      meter.hidden = true
    }
  }
  update()
  setInterval(update, 15000)
  document.addEventListener('visibilitychange', update)
})()

