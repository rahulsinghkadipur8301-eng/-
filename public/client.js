const $ = s => document.querySelector(s)
const t = tr
const fmt = n => Number(n).toLocaleString('en-IN')
const goal = 10000000
const led = location.search.includes('screen')
let local = location.protocol === 'file:' || new URLSearchParams(location.search).has('preview')

let user = null
let auth = null
let person = null
let online = false
let serverConfig = null
let shared = {}
let offset = 0
let lastRefreshAt = 0
let busy = false
let last = -500
let sound = false
let ctx = null
let selectedName = ''
let pendingLogin = false
let error = ''
let resendTimer = null

const device = localStorage.jaiDevice || crypto.randomUUID()
localStorage.jaiDevice = device

const cache = () => (local ? 'device-practice-v1' : 'queue-' + user.uid)
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(cache()) || '{}')
  } catch {
    return {}
  }
}
const day = () => new Date(Date.now() + offset + 19800000).toISOString().slice(0, 10)
const phase = d => (d < '2027-01-22' ? 'practice' : d <= '2027-01-30' ? 'event' : 'after')
const phaseLabel = p =>
  p === 'practice'
    ? t('अभ्यास', 'सराव', 'Practice')
    : p === 'event'
      ? t('कथा', 'कथा', 'Katha')
      : t('उत्तर', 'नंतर', 'Post-event')

const guestName = t('अनाम जप', 'अनाम जप', 'Anonymous Jap')
if (!window.sankalp) $('#kathaLink').textContent = t('श्री रामकथा  •  २२–३० जनवरी २०२७', 'श्रीरामकथा  •  २२–३० जानेवारी २०२७', 'Ramkatha  •  22–30 Jan 2027') + '  ↗'
const startLabel = t('जप शुरू करें', 'जप सुरू करा', 'Start Jap')
const ramLabel = t('श्री राम', 'श्री राम', 'Shri Ram')
const historyLabel = t('मेरी साधना', 'माझी साधना', 'History')
const again = t('फिर कोशिश करें', 'पुन्हा प्रयत्न करा', 'Please try again')
const titleJap = t('श्री राम नाम जप', 'श्री रामनाम जप', 'Shri Ram Naam Jap')

applyDocumentMeta(titleJap + ' | ' + title)
if (!window.sankalp) $('header strong').textContent = titleJap
$('header a:not(#kathaLink)').setAttribute('aria-label', t('मुखपृष्ठ', 'मुख्यपृष्ठ', 'Home'))
$('#sound').setAttribute('aria-label', t('ध्वनि', 'ध्वनी', 'Sound'))
$('#ring').setAttribute('aria-label', t('श्री राम नाम जप — एक स्पर्श, एक जाप', 'श्रीरामनाम जप — एक स्पर्श, एक जप', 'Ram Naam Jap — one tap, one Jap'))
$('#screen h2').textContent = titleJap
$('#screenPrompt').textContent = t('स्कैन करें और जप में जुड़ें', 'स्कॅन करून जपात सहभागी व्हा', 'Scan to join the Jap')
$('#screen a').textContent = startLabel
$('#full').textContent = t('पूर्ण स्क्रीन', 'पूर्ण स्क्रीन', 'Full screen')
if (!window.sankalp) $('.eyebrow').textContent = t('सामूहिक संकल्प · १ करोड़ जाप', 'सामूहिक संकल्प · १ कोटी जप', 'Shared goal · 1 crore Jap')
$('#roundLabel').textContent = t('इस माला में', 'या माळेत', 'This round')
$('#malaUnit').textContent = t('माला', 'माळा', 'Mala')
$('#history').textContent = historyLabel
$('#pledge').textContent = t('संकल्प', 'संकल्प', 'Goal')
$('#share').textContent = t('साझा करें', 'शेअर करा', 'Share')
$('dialog form[method="dialog"] button').setAttribute('aria-label', t('बंद करें', 'बंद करा', 'Close'))

function modal(html) {
  $('article').innerHTML = html
  if (!$('dialog').open) $('dialog').showModal()
  $('dialog').scrollTop = 0
}

function message(s, heading) {
  modal((heading ? '<h2></h2>' : '') + '<p id="msgText"></p>')
  if (heading) $('article h2').textContent = heading
  $('#msgText').textContent = s
}

function animate(el, n) {
  const formatted = fmt(n)
  if (el.textContent === formatted) return
  el.textContent = formatted
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches && el.animate) {
    el.animate(
      [
        { transform: 'translateY(4px)', opacity: 0.65 },
        { transform: 'none', opacity: 1 },
      ],
      220
    )
  }
}

function my() {
  const days = { ...(person?.days || {}) }
  let pending = 0
  if (person) {
    for (const [d, n] of Object.entries(read())) {
      const p = Math.max(0, Number(n) - (person.acks[d] || 0))
      days[d] = (days[d] || 0) + p
      pending += p
    }
  }
  const sum = Object.values(days).reduce((a, b) => a + Number(b || 0), 0)
  const event = Object.entries(days).reduce((a, [d, n]) => a + (phase(d) === 'event' ? Number(n || 0) : 0), 0)
  return { sum, days, pending, event }
}

function maybeCelebrateGoal(eventTotal) {
  if (local || !Number.isFinite(eventTotal) || eventTotal < goal) return
  if (localStorage.getItem('jai-goal-celebrated-v1') === '1') return
  localStorage.setItem('jai-goal-celebrated-v1', '1')
  if (!led && !$('dialog').open) {
    message(
      t(
        'एक करोड़ राम नाम जप का सामूहिक संकल्प पूर्ण हुआ। सभी आगे के जाप सहेजे जा रहे हैं। जय श्री राम।',
        'एक कोटी रामनाम जप संकल्प पूर्ण झाला. पुढील सर्व जप जतन केले जात आहेत. जय श्री राम.',
        'The collective one crore Ram Naam Jap goal has been reached. All further contributions continue to be saved. Jai Shri Ram.'
      ),
      t('संकल्प पूर्ण · जय श्री राम', 'संकल्प पूर्ण · जय श्री राम', 'Goal Reached · Jai Shri Ram')
    )
  }
}

function paint() {
  const { sum, pending } = my()
  const currentDay = day()
  const currentPhase = phase(currentDay)
  const isPracticePhase = currentPhase === 'practice'
  if (window.challenge) window.challenge.refresh(my().days, currentDay, person ? cache() : 'visitor')
  if (window.sankalp) {
    window.sankalp.update({ sum, phase: currentPhase, local, online, event: shared.event })
  } else {
    const n = local ? null : shared.event
    if (local) $('#total').textContent = t('अभ्यास', 'सराव', 'Practice')
    else if (n != null) animate($('#total'), n)
    else $('#total').textContent = isPracticePhase ? t('२२ जनवरी से', '२२ जानेवारीपासून', 'From 22 Jan') : t('प्रतीक्षा', 'प्रतीक्षा', 'Waiting')
    $('#target').hidden = n == null
    $('.meter').hidden = n == null
    const state = local ? t('इस फ़ोन पर', 'या फोनवर', 'Device only') : online ? t('● लाइव', '● थेट', '● Live') : navigator.onLine ? t('कनेक्शन लंबित', 'जोडणी बाकी', 'Connecting') : t('ऑफ़लाइन', 'ऑफलाइन', 'Offline')
    $('#status').textContent = state + (local ? '' : ' · ' + phaseLabel(currentPhase))
    $('#refresh').textContent = local
      ? t('स्थानीय अभ्यास • संकल्प में नहीं जुड़ता', 'स्थानिक सराव • संकल्पात मोजला जात नाही', 'Local practice • excluded from goal')
      : !online
        ? t('सर्वर की पुष्टि बाकी है', 'सर्व्हरची पुष्टी बाकी', 'Server confirmation pending')
        : isPracticePhase
          ? t('सामूहिक अभ्यास', 'सामूहिक सराव', 'Group practice') + '  ' + fmt(shared.practice) + ' · ' + t('लक्ष्य से अलग', 'स्वतंत्र', 'separate')
          : t('आपका योगदान', 'तुमचे योगदान', 'Your contribution') + ' · ' + fmt(Object.entries(person?.days || {}).reduce((v, [d, x]) => v + (phase(d) === 'event' ? x : 0), 0))
    const pct = n == null ? 0 : Math.min((n / goal) * 100, 100)
    $('.meter i').style.width = pct + '%'
    $('.meter').setAttribute('aria-valuenow', pct.toFixed(2))
    $('#percent').textContent = n == null ? '' : pct.toFixed(2) + '%'
  }
  const bead = sum ? ((sum - 1) % 108) + 1 : 0
  const round = Math.floor(sum / 108)
  animate($('#bead'), bead)
  animate($('#round'), round)
  $('#round').classList.toggle('lit', sum >= 108)

  document.body.dataset.count = String(sum)
  document.body.dataset.bead = String(bead)
  document.body.dataset.round = String(round)
  document.body.dataset.phase = currentPhase

  if (!led && typeof window.advance === 'function') window.advance(sum)

  if (person && !local) {
    const yesterdayIST = new Date(Date.now() + offset + 19800000 - 86400000).toISOString().slice(0, 10)
    const expired = Object.entries(read()).some(([d, v]) => Number(v) > (person.acks[d] || 0) && d < yesterdayIST)
    if (expired) {
      error = t('पुराने जाप केवल इस फ़ोन पर सहेजे गए हैं', 'पूर्वीचे जप फक्त या फोनवर जतन आहेत', 'Expired entries kept on this device')
    }
  }

  const modePrefix = local ? t('अभ्यास', 'सराव', 'Practice') : person?.guest ? guestName : ''
  $('#roundLabel').textContent = (modePrefix ? modePrefix + ' · ' : '') + t('इस माला में', 'या माळेत', 'This round')
  $('#tap').textContent = person ? ramLabel : startLabel
  $('#note').textContent =
    error ||
    (pending && !local && (!online || pending > 30)
      ? t('सिंक बाकी', 'सिंक बाकी', 'Pending sync') + ' · ' + fmt(pending)
      : sum && sum % 108 === 0
        ? t('माला पूर्ण · जय श्री राम', 'माळ पूर्ण · जय श्री राम', 'Mala complete · Jai Shri Ram')
        : t('एक स्पर्श · एक जाप', 'एक स्पर्श · एक जप', 'One tap · One Jap'))

  if (!local && typeof shared.event === 'number') {
    maybeCelebrateGoal(shared.event)
  }
}

async function request(route, data) {
  const owner = user
  const opts = { cache: 'no-store', signal: AbortSignal.timeout(12000) }
  if (data) {
    opts.method = 'POST'
    opts.headers = {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (await owner.getIdToken()),
    }
    opts.body = JSON.stringify({ ...data, device })
  }
  const r = await fetch(route === 'delete-account' ? '/api/delete-account' : '/api/jap?op=' + route, opts)
  if (!r.ok) throw r.status
  const value = await r.json()
  if (data && owner !== user) throw 401
  return value
}

function mapAuthError(err) {
  const code = err?.code || ''
  if (code === 'auth/invalid-verification-code')
    return t('गलत OTP। कृपया सही 6-अंकों का कोड भरें।', 'चुकीचा OTP. कृपया योग्य 6-अंकी कोड भरा.', 'Invalid OTP. Please enter the 6-digit code.')
  if (code === 'auth/code-expired')
    return t('OTP की समयसीमा समाप्त हो गई। नया OTP भेजें।', 'OTP कालबाह्य झाला. नवीन OTP पाठवा.', 'OTP expired. Please resend a new code.')
  if (code === 'auth/too-many-requests' || code === 'auth/quota-exceeded')
    return t('बहुत अधिक अनुरोध। कृपया थोड़ी देर बाद कोशिश करें।', 'अधिक विनंत्या झाल्या आहेत. कृपया थोड्या वेळाने प्रयत्न करा.', 'Too many requests or SMS quota reached. Please try again later.')
  if (code === 'auth/invalid-phone-number')
    return t('कृपया सही भारतीय मोबाइल नंबर (+91) भरें।', 'कृपया योग्य भारतीय मोबाईल क्रमांक (+91) भरा.', 'Please enter a valid Indian mobile number (+91).')
  if (code === 'auth/captcha-check-failed')
    return t('सुरक्षा जाँच पूरी नहीं हुई। कृपया फिर कोशिश करें।', 'सुरक्षा पडताळणी पूर्ण झाली नाही. पुन्हा प्रयत्न करा.', 'Security verification failed. Please retry.')
  if (code === 'auth/network-request-failed')
    return t('इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें।', 'इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.', 'Check your internet connection and retry.')
  return again
}

function clearResendTimer() {
  if (resendTimer) {
    clearInterval(resendTimer)
    resendTimer = null
  }
}

function showOtpModal(phone10) {
  clearResendTimer()
  let seconds = 60
  modal(
    '<h2>SMS OTP</h2>' +
    '<form id="join">' +
    '<p>' + t('भेजे गए 6-अंकों का OTP कोड दर्ज करें।', 'पाठवलेला 6-अंकी OTP कोड भरा.', 'Enter the 6-digit OTP sent to your phone.') + '</p>' +
    '<input id="otp" required pattern="[0-9]{6}" maxlength="6" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit OTP">' +
    '<output></output>' +
    '<button type="submit">' + t('पुष्टि करें', 'पडताळा', 'Verify') + '</button>' +
    '<button type="button" id="resendBtn" class="secondary-btn" disabled></button>' +
    '</form>'
  )
  const resendBtn = $('#resendBtn')
  const tick = () => {
    if (seconds > 0) {
      resendBtn.disabled = true
      resendBtn.textContent = t('दोबारा भेजें (', 'पुन्हा पाठवा (', 'Resend in ') + seconds + 's' + (lang === 'en' ? '' : ')')
      seconds--
    } else {
      clearResendTimer()
      resendBtn.disabled = false
      resendBtn.textContent = t('OTP दोबारा भेजें', 'OTP पुन्हा पाठवा', 'Resend OTP')
    }
  }
  tick()
  resendTimer = setInterval(tick, 1000)

  resendBtn.onclick = () => {
    clearResendTimer()
    registration(phone10)
  }

  $('#join').onsubmit = async e => {
    e.preventDefault()
    const btn = $('#join button[type="submit"]')
    btn.disabled = true
    try {
      await auth.confirm($('#otp').value.trim())
      clearResendTimer()
    } catch (err) {
      btn.disabled = false
      $('#join output').textContent = mapAuthError(err)
    }
  }
}

function registration(prefillPhone = '') {
  clearResendTimer()
  modal(
    '<h2>' + startLabel + '</h2>' +
    '<form id="join">' +
    '<label>' + t('पूरा नाम', 'पूर्ण नाव', 'Full name') + '<input id="name" required maxlength="70" autocomplete="name"></label>' +
    '<label>' + t('मोबाइल नंबर', 'मोबाईल क्रमांक', 'Mobile') + ' (+91)<input id="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="17" required value="' + prefillPhone + '"></label>' +
    '<p>' +
    (local
      ? t(
          'यह केवल इस फ़ोन पर स्थानीय अभ्यास है। सामूहिक संकल्प में जुड़ने के लिए लाइव वेबसाइट खोलें।',
          'हा फक्त या फोनवरील स्थानिक सराव आहे. सामूहिक संकल्पात सहभागी होण्यासाठी लाइव्ह वेबसाइट उघडा.',
          'This is local practice on this device only. Open the live website to contribute to the collective pledge.'
        )
      : t(
          'नाम, नंबर और जप इतिहास आपके खाते में सुरक्षित रखने और दूसरे फ़ोन पर दिखाने के लिए सहेजे जाएंगे। Google को नंबर सत्यापन और दुरुपयोग रोकने (reCAPTCHA) के लिए मिलेगा। SMS शुल्क लग सकता है।',
          'नाव, क्रमांक व जप इतिहास खात्यात साठवून इतर फोनवर उपलब्ध होतील. पडताळणी व गैरवापर टाळण्यासाठी (reCAPTCHA) क्रमांक Google ला दिला जाईल. SMS शुल्क लागू शकते.',
          'Your name, number and Jap history are stored to restore your account across phones. Google processes your number for SMS verification and reCAPTCHA abuse prevention. SMS charges may apply.'
        )) +
    '</p>' +
    '<label class="consent-row"><input id="consent" type="checkbox" required><span>' + t('मैं सहमत हूँ', 'मी सहमत आहे', 'I agree') + '</span></label>' +
    '<div id="captcha" style="overflow:auto;margin:8px 0"></div>' +
    '<output></output>' +
    '<button type="submit">' + (local ? startLabel : t('OTP भेजें', 'OTP पाठवा', 'Send OTP')) + '</button>' +
    '</form>'
  )
  const form = $('#join')
  form.onsubmit = async e => {
    e.preventDefault()
    const rawPhone = $('#phone').value.replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '')
    const name = $('#name').value.trim()
    if (!/\p{L}/u.test(name) || !/^[6-9]\d{9}$/.test(rawPhone)) {
      form.querySelector('output').textContent = t('नाम और सही नंबर भरें', 'नाव आणि योग्य क्रमांक भरा', 'Enter a name and valid Indian mobile')
      return
    }
    if (local) {
      person = { name, acks: {}, days: {} }
      $('dialog').close()
      paint()
      return
    }
    const submitBtn = form.querySelector('button[type="submit"]')
    submitBtn.disabled = true
    try {
      auth.clear()
      await auth.send('+91' + rawPhone)
      selectedName = name
      showOtpModal(rawPhone)
    } catch (err) {
      submitBtn.disabled = false
      form.querySelector('output').textContent = mapAuthError(err)
    }
  }
}

async function hydrate(u) {
  if (local) return
  user = u
  person = null
  if (!u && $('dialog').open && !$('#guest') && !$('#join')) $('dialog').close()
  paint()
  if (!u) return
  pendingLogin = true
  try {
    person = await request('me', {})
  } catch (e) {
    if (e === 404 && selectedName) {
      try {
        person = await request('register', { name: selectedName, consent: true })
      } catch (regErr) {
        if (regErr === 409) {
          message(
            t('यह मोबाइल नंबर पहले से किसी अन्य खाते से जुड़ा है।', 'हा मोबाईल क्रमांक आधीच दुसऱ्या खात्याशी जोडलेला आहे.', 'This mobile number is already registered with another account.')
          )
        } else {
          message(again)
        }
      }
    } else if (e === 404) {
      await auth.leave()
      registration()
    } else {
      message(again)
    }
  } finally {
    pendingLogin = false
    selectedName = ''
  }
  if (person) {
    $('dialog').close()
    paint()
    sync()
  }
}

function enter() {
  if (pendingLogin) return
  if (user && !person) return hydrate(user)
  const canSign = !!auth && !local
  modal(
    '<h2>' + startLabel + '</h2>' +
    '<p>' + t('अमित दुबे द्वारा आयोजित श्री रामकथा • नालासोपारा', 'अमित दुबे आयोजित श्रीरामकथा • नालासोपारा', 'Ramkatha hosted by Amit Dube • Nalasopara') + '</p>' +
    '<button id="member">' + t('नाम और मोबाइल से जुड़ें', 'नाव व मोबाइलने सहभागी व्हा', 'Name & verified mobile') + '</button>' +
    '<p>' + t('OTP से किसी भी फ़ोन पर अपना इतिहास पाएँ।', 'OTP ने कोणत्याही फोनवर इतिहास पहा.', 'Use OTP to restore your history on another phone.') + '</p>' +
    '<button id="guest">' + guestName + '</button>' +
    '<p>' + t('नाम या नंबर नहीं। पहचान इस ब्राउज़र तक सीमित है। लॉग आउट पर इतिहास खो सकता है।', 'नाव किंवा नंबर नाही. इतिहास या ब्राउझरपुरता आहे. लॉग आउट केल्यास तो गमावू शकता.', 'No name or phone. A random ID stores synced history. Signing out can lose access.') + '</p>' +
    '<button id="practice">' + t('केवल इस फ़ोन पर अभ्यास', 'फक्त या फोनवर सराव', 'Practice on this device') + '</button>' +
    '<p id="warn" role="status"></p>'
  )
  const warn = () => {
    $('#warn').textContent = t('लाइव सेवा उपलब्ध नहीं। स्थानीय अभ्यास अलग रहेगा।', 'थेट सेवा उपलब्ध नाही. सराव स्वतंत्र राहील.', 'Live sign-in unavailable. Device practice stays separate.')
  }
  if (!canSign) {
    warn()
    $('#member').disabled = $('#guest').disabled = true
    const check = setInterval(() => {
      if (!$('#guest') || !$('dialog').open) return clearInterval(check)
      if (auth && !local) {
        $('#member').disabled = $('#guest').disabled = false
        $('#warn').textContent = ''
        clearInterval(check)
      }
    }, 500)
  }
  $('#member').onclick = () => (auth && !local ? registration() : warn())
  $('#guest').onclick = async () => {
    if (!auth || local) return warn()
    try {
      await auth.guest()
    } catch {
      if ($('#warn')) warn()
    }
  }
  $('#practice').onclick = () => {
    local = true
    person = { guest: true, name: guestName, days: {}, acks: {} }
    $('dialog').close()
    paint()
  }
}

async function runSyncLocked() {
  if (local || busy || document.hidden || Date.now() < (sync.retry || 0)) return
  busy = true
  try {
    const result = await request('total')
    if (local) return
    if (![result.now, result.event, result.practice].every(Number.isSafeInteger)) throw Error('invalid totals')
    shared = result
    offset = shared.now - Date.now()
    lastRefreshAt = shared.now
    online = true
    if (person && !local) {
      const queue = read()
      const yesterdayIST = new Date(Date.now() + offset + 19800000 - 86400000).toISOString().slice(0, 10)
      const d = Object.keys(queue)
        .sort()
        .find(k => Number(queue[k]) > (person.acks[k] || 0) && k >= yesterdayIST)
      if (d) {
        person = await request('count', { d, n: Math.min(Number(queue[d]), (person.acks[d] || 0) + 32) })
        error = ''
      } else if (Date.now() - (sync.last || 0) > 20000) {
        person = await request('me', {})
        sync.last = Date.now()
      }
    }
    sync.fail = 0
  } catch (e) {
    online = false
    sync.fail = Math.min(4, (sync.fail || 0) + 1)
    sync.retry = Date.now() + 2000 * 2 ** sync.fail + Math.floor(Math.random() * 600)
    if (e === 401) {
      person = null
      await auth?.leave()
    } else if (e === 410) {
      error = t('पुराने दिन का जाप केवल इस फ़ोन पर सहेजा है।', 'पूर्वीच्या दिवसाचे जप फक्त या फोनवर आहेत.', 'Expired day entry kept locally on this device.')
    }
  } finally {
    busy = false
    paint()
  }
}

function sync() {
  if (navigator.locks?.request) {
    navigator.locks.request('jai-om-sync-lock', { ifAvailable: true }, async lock => {
      if (!lock) return
      await runSyncLocked()
    }).catch(() => {})
  } else {
    runSyncLocked()
  }
}

function count() {
  if (led || performance.now() - last < 160) return
  if (!person) return enter()
  last = performance.now()
  const queue = read()
  const d = day()
  queue[d] = Math.max(Number(queue[d] || 0), person.acks[d] || 0) + 1
  try {
    localStorage.setItem(cache(), JSON.stringify(queue))
  } catch {
    message(again)
    return
  }
  paint()
  navigator.vibrate?.(10)
  if (sound) {
    try {
      ctx ??= new AudioContext()
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = my().sum % 108 ? 540 : 820
      g.gain.value = 0.05
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4)
      o.connect(g).connect(ctx.destination)
      o.start()
      o.stop(ctx.currentTime + 0.45)
    } catch {}
  }
}

$('#tap').onclick = count
$('#ring').onclick = count
$('#sound').onclick = () => {
  sound = !sound
  $('#sound').setAttribute('aria-pressed', String(sound))
  $('#waves').setAttribute('d', sound ? 'M16 8Q20 12 16 16M19 5Q26 12 19 19' : 'M16 9L22 15M16 15L22 9')
}

function confirmSignOut(pending) {
  modal(
    '<h2>' + t('लॉग आउट की पुष्टि', 'बाहेर पडण्याची खात्री', 'Confirm sign out') + '</h2>' +
    '<p>' +
    t(
      'कुछ जाप (' + fmt(pending) + ') अभी सर्वर पर सिंक नहीं हुए हैं। लॉग आउट करने से पहले उन्हें सिंक होने दें या फिर जारी रखें।',
      'काही जप (' + fmt(pending) + ') अजून सिंक झालेले नाहीत. तरीही बाहेर पडायचे का?',
      fmt(pending) + ' Jap are not yet synced to the server. Keep this tab open to sync, or sign out anyway.'
    ) +
    '</p>' +
    '<div class="btn-group">' +
    '<button type="button" id="cancelOut">' + t('रद्द करें', 'रद्द करा', 'Cancel') + '</button>' +
    '<button type="button" id="confirmOut" class="danger">' + t('लॉग आउट करें', 'बाहेर पडा', 'Sign out') + '</button>' +
    '</div>'
  )
  $('#cancelOut').onclick = () => $('dialog').close()
  $('#confirmOut').onclick = async () => {
    if (!local) await auth?.leave()
    person = null
    $('dialog').close()
    paint()
  }
}

function confirmDeleteAccount() {
  modal(
    '<h2>' + t('खाता हटाएँ', 'खाते हटवा', 'Delete account') + '</h2>' +
    '<p>' +
    t(
      'आपका नाम, मोबाइल नंबर लिंक और व्यक्तिगत जप इतिहास स्थायी रूप से हट जाएगा। सामूहिक गणना कुल में पहले सिंक हुए जाप सुरक्षित रहेंगे।',
      'तुमचे नाव, मोबाईल क्रमांक लिंक आणि वैयक्तिक जप इतिहास कायमस्वरूपी हटवला जाईल.',
      'Your profile, verified phone record, and personal Jap history will be permanently deleted from the database. Previously synced anonymous totals remain unaffected.'
    ) +
    '</p>' +
    '<output id="delOut" style="display:block;color:#ffcb8e;margin:6px 0"></output>' +
    '<div class="btn-group">' +
    '<button type="button" id="cancelDel">' + t('रद्द करें', 'रद्द करा', 'Cancel') + '</button>' +
    '<button type="button" id="doDel" class="danger">' + t('स्थायी रूप से हटाएँ', 'कायमस्वरूपी हटवा', 'Delete permanently') + '</button>' +
    '</div>'
  )
  $('#cancelDel').onclick = () => $('dialog').close()
  $('#doDel').onclick = async () => {
    $('#doDel').disabled = true
    try {
      await request('delete-account', { confirmDelete: true })
      localStorage.removeItem(cache())
      await auth?.leave()
      person = null
      message(t('आपका खाता हटा दिया गया है।', 'तुमचे खाते हटवले गेले आहे.', 'Your account has been deleted.'))
      paint()
    } catch {
      $('#doDel').disabled = false
      $('#delOut').textContent = again
    }
  }
}

$('#history').onclick = () => {
  if (!person) return enter()
  const { days, sum, event, pending } = my()
  const sortedAsc = Object.entries(days).filter(([, n]) => Number(n) > 0).sort(([a], [b]) => a.localeCompare(b))
  let accum = 0
  const enriched = sortedAsc.map(([d, rawN]) => {
    const n = Number(rawN)
    const prevMalas = Math.floor(accum / 108)
    accum += n
    const cumMalas = Math.floor(accum / 108)
    return { d, n, dayMalas: cumMalas - prevMalas, cumMalas, phase: phase(d) }
  })

  const rowsHtml = enriched.length
    ? '<div class="hist-list">' +
      enriched
        .slice()
        .reverse()
        .map(
          r =>
            '<div class="hist-row"><div>' +
            r.d +
            '<small>' +
            phaseLabel(r.phase) +
            ' · ' +
            t('कुल माला: ', 'एकूण माळा: ', 'Cumulative: ') +
            fmt(r.cumMalas) +
            '</small></div><b>' +
            fmt(r.n) +
            ' · +' +
            fmt(r.dayMalas) +
            ' ' +
            t('माला', 'माळा', 'Mala') +
            '</b></div>'
        )
        .join('') +
      '</div>'
    : '<p>' + t('अभी कोई जाप दर्ज नहीं है।', 'अजून कोणताही जप नोंदलेला नाही.', 'No Jap recorded yet.') + '</p>'

  modal(
    '<h2 id="histName"></h2>' +
    '<p>' +
    fmt(sum) + ' ' + t('कुल जाप', 'एकूण जप', 'total Jap') +
    ' · ' + fmt(Math.floor(sum / 108)) + ' ' + t('पूर्ण माला', 'पूर्ण माळा', 'completed Mala') +
    '<br>' + t('कथा योगदान', 'कथा योगदान', 'Event contribution') + ': ' + fmt(event) +
    (!local ? '<br>' + t('सिंक बाकी', 'सिंक बाकी', 'Pending sync') + ': ' + fmt(pending) : '') +
    '</p>' +
    rowsHtml +
    '<div class="btn-group">' +
    (!local && !person.guest && Object.values(person.days || {}).reduce((a, b) => a + Number(b || 0), 0) > 0
      ? '<button type="button" id="dlCert">' + t('प्रमाणपत्र डाउनलोड', 'प्रमाणपत्र डाउनलोड', 'Download certificate') + '</button>'
      : '') +
    '<button type="button" id="leave">' + t('लॉग आउट', 'बाहेर पडा', 'Sign out') + '</button>' +
    (!local && !person.guest ? '<button type="button" id="delAcc" class="danger">' + t('खाता हटाएँ', 'खाते हटवा', 'Delete account') + '</button>' : '') +
    '</div>'
  )
  $('#histName').textContent = person.guest ? guestName : person.name
  const certBtn = $('#dlCert')
  if (certBtn) {
    certBtn.onclick = async () => {
      await document.fonts.ready
      const verifiedSum = Object.values(person.days || {}).reduce((a, b) => a + Number(b || 0), 0)
      const verifiedMalas = Math.floor(verifiedSum / 108)
      const c = document.createElement('canvas')
      c.width = 1200; c.height = 850
      const g = c.getContext('2d')
      const grad = g.createLinearGradient(0, 0, 1200, 850)
      grad.addColorStop(0, '#081830'); grad.addColorStop(1, '#3c0b0e')
      g.fillStyle = grad; g.fillRect(0, 0, 1200, 850)
      g.strokeStyle = '#ffd68a'; g.lineWidth = 10; g.strokeRect(32, 32, 1136, 786)
      g.lineWidth = 2; g.strokeRect(52, 52, 1096, 746)
      g.textAlign = 'center'
      g.fillStyle = '#ffd68a'; g.font = '700 32px Jai, sans-serif'
      g.fillText('जय ॐ सेवा संस्था · नालासोपारा (पूर्व)', 600, 130)
      g.fillStyle = '#fff8eb'; g.font = '700 62px Eczar, serif'
      g.fillText(t('राम नाम जप साधना प्रमाणपत्र', 'रामनाम जप साधना प्रमाणपत्र', 'Ram Naam Jap Certificate'), 600, 235)
      g.fillStyle = '#e7eef8'; g.font = '600 28px Jai, sans-serif'
      g.fillText(t('सत्यापित साधना प्रगति', 'पडताळलेली साधना प्रगती', 'Verified Devotional Progress'), 600, 315)
      g.fillStyle = '#ffc477'; g.font = '700 54px Eczar, serif'
      g.fillText(String(person.name).slice(0, 36), 600, 415)
      g.fillStyle = '#fff8eb'; g.font = '700 40px Jai, sans-serif'
      g.fillText(fmt(verifiedSum) + ' ' + t('जाप', 'जप', 'Jap') + '  ·  ' + fmt(verifiedMalas) + ' ' + t('पूर्ण माला', 'पूर्ण माळा', 'Completed Malas'), 600, 515)
      g.fillStyle = '#e7eef8'; g.font = '500 24px Jai, sans-serif'
      g.fillText(t('संगीतमय श्री रामकथा 2027 · पूज्य श्री राजन जी महाराज', 'संगीतमय श्रीरामकथा 2027 · पूज्य श्री राजन जी महाराज', 'Shri Ramkatha 2027 · Pujya Shri Rajan Ji Maharaj'), 600, 625)
      g.fillStyle = '#ffd68a'; g.font = '600 22px Jai, sans-serif'
      g.fillText(day() + ' IST  ·  ' + t('आयोजक: अमित ओमप्रकाश दुबे', 'आयोजक: अमित ओमप्रकाश दुबे', 'Organiser: Amit Omprakash Dube'), 600, 710)
      const a = document.createElement('a')
      a.download = 'ram-naam-jap-certificate.png'
      a.href = c.toDataURL('image/png')
      a.click()
    }
  }
  $('#leave').onclick = async () => {
    if (local) {
      person = null
      $('dialog').close()
      paint()
      return
    }
    if (pending && !local) {
      confirmSignOut(pending)
      return
    }
    if (!local) await auth?.leave()
    person = null
    $('dialog').close()
    paint()
  }
  const delBtn = $('#delAcc')
  if (delBtn) delBtn.onclick = confirmDeleteAccount
}

$('#pledge').onclick = () => {
  modal(
    '<h2>' + $('.eyebrow').textContent + '</h2>' + (window.sankalp?.detail() || '') +
    '<p>' +
    t(
      '22–30 जनवरी 2027 · भारतीय समय (IST)। अभ्यास पहले अलग गिना जाता है। 108 जाप से एक माला पूरी होती है। केवल सिंक हुए कथा जाप लक्ष्य में जुड़ते हैं। अगले दिन के अंत तक सिंक करें।',
      '22–30 जानेवारी 2027 · भारतीय वेळ (IST). सराव वेगळा मोजला जातो. 108 जप म्हणजे एक माळ. फक्त सिंक झालेले कथाकाळातील जप संकल्पात मोजले जातात. पुढील दिवस संपण्यापूर्वी सिंक करा.',
      '22–30 January 2027 IST. Practice before the event is counted separately. 108 Jap complete one Mala. Only synced event Jap count towards the one crore goal. Submit queued offline days by the end of the next IST day.'
    ) +
    '</p>' +
    languages +
    '<div class="btn-group">' +
    '<a href="?screen">' + t('बड़ी स्क्रीन (LED)', 'मोठा पडदा (LED)', 'Big screen (LED)') + '</a>' +
    '</div>'
  )
  bindLang()
}

function getCanonicalJapUrl() {
  if (serverConfig?.canonicalOrigin) return serverConfig.canonicalOrigin + '/jap.html'
  if (location.protocol === 'https:') return new URL('jap.html', location.href).href
  return ''
}

function qr(url) {
  const q = qrcode(0, 'M')
  q.addData(url)
  q.make()
  return q.createImgTag(6, 24, 'QR')
}

$('#share').onclick = () => {
  const targetUrl = getCanonicalJapUrl()
  if (!targetUrl) {
    return message(
      t(
        'QR कोड केवल परिनियोजित HTTPS वेबसाइट पर उपलब्ध होगा।',
        'QR कोड फक्त लाइव्ह HTTPS वेबसाइटवर उपलब्ध असेल.',
        'QR code is generated only for the deployed HTTPS Jap page, never for local previews.'
      )
    )
  }
  modal(
    '<h2>' + titleJap + '</h2>' +
    qr(targetUrl) +
    '<div class="btn-group"><a class="primary" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' +
    encodeURIComponent(t('अमित दुबे • श्री रामकथा, नालासोपारा | २२–३० जनवरी २०२७ • एक करोड़ राम नाम जप में जुड़ें', 'अमित दुबे • श्रीरामकथा, नालासोपारा | २२–३० जानेवारी २०२७ • एक कोटी रामनाम जपात सहभागी व्हा', 'Amit Dube • Nalasopara Ramkatha | 22–30 Jan 2027 • Join the one crore Ram Naam Jap pledge') + ' ' + targetUrl) +
    '">WhatsApp</a></div>'
  )
}

if (led) {
  document.body.classList.add('led')
  const renderLedQr = () => {
    const targetUrl = getCanonicalJapUrl()
    if (targetUrl) {
      $('#code').innerHTML = qr(targetUrl)
      $('#screenNote').textContent = ''
    } else {
      $('#code').innerHTML = ''
      $('#screenNote').textContent = t(
        'QR कोड तभी दिखेगा जब HTTPS डोमेन सेट किया जाएगा।',
        'HTTPS डोमेन सेट केल्यावरच QR कोड दिसेल.',
        'QR code appears once the canonical HTTPS domain is configured.'
      )
    }
  }
  renderLedQr()
  $('#full').onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
}

if (!local && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {})
}
let initializing = false
async function reconnect() {
  if (local || auth || initializing || (serverConfig && led)) return
  initializing = true
  await request('config')
    .then(async c => {
      if (c) {
        serverConfig = c
        if (led) {
          const targetUrl = getCanonicalJapUrl()
          if (targetUrl) {
            $('#code').innerHTML = qr(targetUrl)
            $('#screenNote').textContent = ''
          }
        } else if (c.apiKey && c.projectId) {
          auth = (await import('./jap-auth.js')).login(c, hydrate, lang)
        }
      }
    })
    .catch(() => {})
    .finally(() => {
      initializing = false
    })
}
reconnect()
addEventListener('online', reconnect)
if (!local) setInterval(() => { if (!document.hidden) reconnect() }, 30000)

addEventListener('storage', paint)
addEventListener('online', sync)
document.addEventListener('visibilitychange', sync)
paint()
sync()
if (!local) setInterval(sync, 4000 + Math.random() * 900)
