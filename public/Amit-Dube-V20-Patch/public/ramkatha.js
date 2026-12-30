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
  'पूज्य श्री राजन जी महाराज के श्रीमुख से',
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
txt('rkLedLink', tr('बड़ी स्क्रीन (LED) ↗', 'मोठा पडदा (LED) ↗', 'Big screen (LED) ↗'))
txt('rkDirectInviteTxt', tr('व्यक्तिगत आमंत्रण बनाएँ ↗', 'वैयक्तिक आमंत्रण बनवा ↗', 'Create Personal Invite ↗'))
txt('rkPosterHead', tr('आप सादर आमंत्रित हैं', 'सस्नेह निमंत्रण', 'Cordial Invitation'))
txt('rkPosterOpenBtn', tr('पूरा पोस्टर देखें', 'पूर्ण पोस्टर पहा', 'View Full Poster'))
txt('rkPosterDlBtn', tr('डाउनलोड करें', 'डाउनलोड करा', 'Download'))
txt('rkPosterShareBtn', tr('शेयर करें', 'शेअर करा', 'Share'))
txt('rkCalBtn', tr('कैलेंडर (.ics)', 'कॅलेंडर (.ics)', 'Calendar (.ics)'))
txt('rkNowH', tr('आज का कार्यक्रम', 'कार्यक्रम तपशील', 'Programme Details'))
txt('rkNextLabel', tr('अगला कार्यक्रम', 'पुढील मुख्य सोहळा', 'Next Major Event'))
txt('rkNextTitle', tr('भव्य कलश यात्रा', 'भव्य कलश यात्रा', 'Grand Kalash Yatra'))
const timelineHeading=document.createElement('h2')
timelineHeading.textContent=tr('कार्यक्रम तालिका','कार्यक्रम सूची','Schedule')
timelineHeading.style.cssText='text-align:center;color:#690716;font:700 clamp(20px,5.5vw,30px)/1.3 Eczar;margin:15px auto'
$id('rkTimelineList').before(timelineHeading)
txt('rkTl1T', tr('भव्य कलश यात्रा', 'भव्य कलश यात्रा', 'Kalash Yatra'))
txt('rkTl1D', tr('शाम 4:00 बजे (IST) से प्रारंभ · नालासोपारा पूर्व', 'सायं. 4:00 पासून · नालासोपारा पूर्व', 'Starts 4:00 PM IST · Nalasopara East'))
txt('rkTl2T', tr('श्री रामकथा', 'श्रीरामकथा', 'Shri Ramkatha'))
txt('rkTl2D', tr('नौ दिवसीय आयोजन · पूज्य राजन जी महाराज', 'नऊ दिवसीय आयोजन · पूज्य राजन जी महाराज', '9-day Katha · Pujya Rajan Ji Maharaj'))
txt('rkTl3T', tr('महाप्रसाद एवं भजन संध्या', 'महाप्रसाद व भजन संध्या', 'Mahaprasad & Bhajan Sandhya'))
txt('rkTl3D', tr('समापन दिवस · सभी भक्त सादर आमंत्रित', 'समारोप दिवस · सर्व भक्त आमंत्रित', 'Closing day · All devotees invited'))
txt('rkMsgH', tr('आज का आध्यात्मिक संदेश', 'आजचा आध्यात्मिक संदेश', 'Daily spiritual message'))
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
txt('rkCardH', tr('अपना व्यक्तिगत आमंत्रण पत्र बनाएँ', 'आपले वैयक्तिक आमंत्रण पत्र तयार करा', 'Create your personalised invitation'))
txt('rkCardP', tr(
  'अपना शुभ नाम लिखकर 2000×3000 उच्च-गुणवत्ता वाला श्री रामकथा 2027 आमंत्रण पत्र (PNG) बनाएँ। यह पूरी तरह आपके फ़ोन/कंप्यूटर पर ही बनता है।',
  'तुमचे शुभ नाव लिहून 2000×3000 उच्च-दर्जाचे श्रीरामकथा 2027 आमंत्रण पत्र तयार करा.',
  'Enter your name to create a high-resolution 2000×3000 personalised invitation card locally on your device.'
))
txt('rkFaqH', tr('अक्सर पूछे जाने वाले प्रश्न (FAQ)', 'नेहमीचे प्रश्न (FAQ)', 'Frequently asked questions'))

txt('kfNameL', tr('पूरा नाम', 'पूर्ण नाव', 'Full name'))
txt('kfPhoneL', tr('मोबाइल नंबर (+91)', 'मोबाईल क्रमांक (+91)', 'Mobile number (+91)'))
txt('kfMembersL', tr('परिवार के सदस्य', 'कुटुंबातील सदस्य', 'Family members'))
txt('kfAreaL', tr('क्षेत्र / पता (वैकल्पिक)', 'परिसर / पत्ता (ऐच्छिक)', 'Locality / area (optional)'))
txt('kfConsentL', tr('मेरा नाम और नंबर केवल आयोजकों द्वारा संपर्क के लिए सुरक्षित रखा जाए।', 'माझे नाव आणि क्रमांक फक्त आयोजकांशी संपर्कासाठी वापरले जावेत.', 'Use my name and phone solely for organiser coordination.'))
txt('kfSubmit', tr('जुड़ें / भेजें', 'नोंदणी पाठवा', 'Submit registration'))

txt('vfNameL', tr('पूरा नाम', 'पूर्ण नाव', 'Full name'))
txt('vfPhoneL', tr('मोबाइल नंबर (+91)', 'मोबाईल क्रमांक (+91)', 'Mobile number (+91)'))
txt('vfRoleL', tr('सेवा का काम', 'सेवेचे क्षेत्र', 'Preferred seva area'))
txt('vfNotesL', tr('कब आ सकते हैं / नोट (जरूरी नहीं)', 'उपलब्धता / टीप (ऐच्छिक)', 'Availability / notes (optional)'))
txt('vfConsentL', tr('सेवा के लिए संपर्क करने हेतु मेरा नाम-नंबर सुरक्षित रखा जाए।', 'मी सेवा समन्वयासाठी तपशील देण्यास सहमत आहे.', 'I consent to sharing my details for volunteer coordination.'))
txt('vfSubmit', tr('सेवा के लिए भेजें', 'सेवा नोंदणी पाठवा', 'Register as volunteer'))
txt('invNameL', tr('अपना नाम लिखें', 'तुमचे शुभ नाव लिहा', 'Enter your auspicious name'))
$id('invName').placeholder = tr('उदा. श्री राजेश शर्मा', 'उदा. श्री राजेश शर्मा', 'e.g. Shri Rajesh Sharma')
txt('invGenBtn', tr('आमंत्रण पत्र बनाएँ', 'आमंत्रण पत्र तयार करा', 'Create invitation'))
txt('invDlBtn', tr('आमंत्रण डाउनलोड करें', 'आमंत्रण डाउनलोड करा', 'Download invitation'))
txt('invWaBtn', tr('WhatsApp पर शेयर करें', 'WhatsApp वर शेअर करा', 'Share on WhatsApp'))
txt('invCopyBtn', tr('लिंक कॉपी करें', 'आमंत्रण लिंक कॉपी करा', 'Copy invitation link'))
txt('invResetBtn', tr('पुनः बनाएँ', 'पुन्हा तयार करा', 'Reset'))
txt('invJapLink', tr('राम नाम जप करें', 'रामनाम जप करा', 'Start Ram Jap'))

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
    txt('rkNextText', tr('अगला कार्यक्रम: 21 जनवरी 2027, शाम 4:00 बजे (IST) — भव्य कलश यात्रा।', 'पुढील मुख्य सोहळा: 21 जानेवारी 2027, सायं. 4:00 वाजता — भव्य कलश यात्रा.', 'Next major event: 21 January 2027, 4:00 PM IST — Kalash Yatra.'))
  } else if (today === '2027-01-21') {
    txt('rkNowText', tr('आज: भव्य कलश यात्रा (शाम 4:00 बजे IST से), नालासोपारा पूर्व।', 'आज: भव्य कलश यात्रा (सायं. 4:00 पासून), नालासोपारा पूर्व.', 'Today: Kalash Yatra (from 4:00 PM IST), Nalasopara East.'))
    txt('rkNextText', tr('अगला: 22 जनवरी 2027 — श्री रामकथा शुरू।', 'पुढील: 22 जानेवारी 2027 — श्रीरामकथा प्रारंभ.', 'Next: 22 January 2027 — Nine-day Shri Ramkatha begins.'))
  } else if (today >= '2027-01-22' && today <= '2027-01-30') {
    const dayNum = Number(today.slice(8, 10)) - 21
    txt('rkNowText', tr(`आज: श्री रामकथा · दिवस ${dayNum} / 9।`, `आज: श्रीरामकथा · दिवस ${dayNum} / 9.`, `Today: Shri Ramkatha · Day ${dayNum} of 9.`))
    txt('rkNextText', tr('अगला कार्यक्रम: 31 जनवरी 2027 — महाप्रसाद एवं भजन संध्या।', 'पुढील मुख्य सोहळा: 31 जानेवारी 2027 — महाप्रसाद व भजन संध्या.', 'Next major event: 31 January 2027 — Mahaprasad & Bhajan Sandhya.'))
  } else if (today === MAHA_DAY) {
    txt('rkNowText', tr('आज: महाप्रसाद एवं भजन संध्या — समापन दिवस।', 'आज: महाप्रसाद व भजन संध्या — समारोप दिवस.', 'Today: Mahaprasad & Bhajan Sandhya — Closing day.'))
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

// Interactive Daily Schedule
const schedule = [
  { id: '21', label: tr('21 जन', '21 जाने', '21 Jan'), title: tr('भव्य कलश यात्रा', 'भव्य कलश यात्रा', 'Kalash Yatra'), desc: tr('शाम 4:00 बजे IST से प्रारंभ। नालासोपारा पूर्व।', 'सायंकाळी 4:00 वाजल्यापासून. नालासोपारा पूर्व.', 'Starts from 4:00 PM IST in Nalasopara East.') },
  { id: '22-24', label: tr('22–24 जन', '22–24 जाने', '22–24 Jan'), title: tr('श्री रामकथा · दिवस 1 से 3', 'श्रीरामकथा · दिवस 1 ते 3', 'Shri Ramkatha · Days 1–3'), desc: tr('पूज्य श्री राजन जी महाराज के श्रीमुख से श्री रामकथा। समय तय होने पर यहाँ बताया जाएगा।', 'पूज्य श्री राजन जी महाराज यांच्या मुखातून श्रीरामकथा.', 'Nine-day Shri Ramkatha by Pujya Shri Rajan Ji Maharaj. Daily timings to be announced.') },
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

// Personalized Animated & Downloadable Invitation Card (local-only 2000x3000 canvas)
const invCanvas = $id('invCanvas')
const rkPatra = $id('rkPatra')
const invNameInput = $id('invName')
const invGenBtn = $id('invGenBtn')
const invDlBtn = $id('invDlBtn')
const invWaBtn = $id('invWaBtn')
const invCopyBtn = $id('invCopyBtn')
const pausePatraBtn = $id('pausePatra')
const invResetBtn = $id('invResetBtn')
const invStatus = $id('invStatus')

const reducedInvite = matchMedia('(prefers-reduced-motion: reduce)').matches
if (reducedInvite && rkPatra) rkPatra.classList.add('paused')
if (pausePatraBtn) {
  pausePatraBtn.setAttribute('aria-pressed', String(reducedInvite))
  pausePatraBtn.textContent = reducedInvite
    ? tr('गति चलाएँ', 'गती सुरू करा', 'Play motion')
    : tr('गति रोकें', 'गती थांबवा', 'Pause motion')
}

function getInviteUrl(name) {
  const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 50)
  return location.origin + '/invite.html' + (clean ? '?name=' + encodeURIComponent(clean) : '')
}

function updateInviteLinks(name) {
  const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 50)
  const link = getInviteUrl(clean)
  const shareText = clean
    ? tr(
        `प्रिय ${clean} जी, आप सपरिवार श्री रामकथा 2027 में सादर आमंत्रित हैं। 21 जनवरी कलश यात्रा (शाम 4 बजे), 22–30 जनवरी कथा, 31 जनवरी महाप्रसाद एवं भजन संध्या। जय ॐ सेवा संस्था, नालासोपारा पूर्व। `,
        `प्रिय ${clean} जी, आपण सपरिवार श्रीरामकथा 2027 साठी सस्नेह निमंत्रित आहात. 21 जानेवारी कलश यात्रा, 22–30 जानेवारी कथा, 31 जानेवारी महाप्रसाद व भजन संध्या. `,
        `Dear ${clean}, you and your family are warmly invited to Shri Ramkatha 2027 (21–31 Jan 2027, Nalasopara East). Jai Om Seva Sanstha. `
      )
    : tr(
        '॥ श्री रामकथा 2027 · सादर आमंत्रण ॥ 21 जनवरी कलश यात्रा (शाम 4 बजे), 22–30 जनवरी श्री रामकथा, 31 जनवरी महाप्रसाद एवं भजन संध्या। जय ॐ सेवा संस्था, नालासोपारा पूर्व। ',
        '॥ श्रीरामकथा 2027 · सस्नेह निमंत्रण ॥ 21 जानेवारी कलश यात्रा, 22–30 जानेवारी कथा, 31 जानेवारी महाप्रसाद व भजन संध्या. ',
        'Shri Ramkatha 2027 · Cordial Invitation (21–31 Jan 2027, Nalasopara East). Jai Om Seva Sanstha. '
      )
  if (invWaBtn) invWaBtn.href = 'https://wa.me/?text=' + encodeURIComponent(shareText + link)
  return link
}

async function makeCard(showMessage = false) {
  const name = invNameInput ? invNameInput.value.trim() : ''
  updateInviteLinks(name)
  if (!window.invitation || !invCanvas || !rkPatra) return
  try {
    await window.invitation.render(invCanvas, name)
    window.invitation.animate(rkPatra)
    if (invDlBtn) invDlBtn.hidden = false
    if (showMessage && invStatus) {
      invStatus.className = 's-status ok'
      invStatus.textContent = name
        ? tr('आपका व्यक्तिगत आमंत्रण पत्र तैयार है।', 'तुमचे वैयक्तिक आमंत्रण पत्र तयार आहे.', 'Your personalised invitation card is ready.')
        : tr('आमंत्रण पत्र तैयार है। अपना नाम लिखकर फिर बना सकते हैं।', 'आमंत्रण पत्र तयार आहे.', 'Invitation card is ready.')
    }
  } catch {
    if (invStatus) {
      invStatus.className = 's-status'
      invStatus.textContent = tr('कार्ड बनाने में दिक्कत आई। कृपया फिर कोशिश करें।', 'पत्रक तयार करताना त्रुटी आली.', 'Could not render invitation card.')
    }
  }
}

if (invGenBtn) invGenBtn.onclick = () => makeCard(true)
if (invDlBtn) invDlBtn.onclick = async () => {
  if (invCanvas.width < 1365) await makeCard(false)
  const clean = (invNameInput?.value || '').trim().replace(/[^\p{L}\p{N}_-]+/gu, '-').slice(0, 30)
  const a = document.createElement('a')
  a.download = 'shri-ramkatha-2027' + (clean ? '-' + clean : '') + '.png'
  a.href = invCanvas.toDataURL('image/png')
  document.body.append(a)
  a.click()
  a.remove()
}
if (invCopyBtn) invCopyBtn.onclick = async () => {
  const url = updateInviteLinks(invNameInput?.value || '')
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(url)
      if (invStatus) {
        invStatus.className = 's-status ok'
        invStatus.textContent = tr('आमंत्रण लिंक कॉपी हो गया है।', 'आमंत्रण लिंक कॉपी झाली आहे.', 'Invitation link copied.')
      }
      return
    } catch {}
  }
  if (invStatus) {
    invStatus.className = 's-status'
    invStatus.textContent = url
  }
}
if (pausePatraBtn) pausePatraBtn.onclick = () => {
  if (!rkPatra) return
  const paused = rkPatra.classList.toggle('paused')
  pausePatraBtn.setAttribute('aria-pressed', String(paused))
  pausePatraBtn.textContent = paused
    ? tr('गति चलाएँ', 'गती सुरू करा', 'Play motion')
    : tr('गति रोकें', 'गती थांबवा', 'Pause motion')
}
if (invResetBtn) invResetBtn.onclick = () => {
  if (invNameInput) invNameInput.value = ''
  if (invStatus) invStatus.textContent = ''
  makeCard(false)
}
makeCard(false)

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


