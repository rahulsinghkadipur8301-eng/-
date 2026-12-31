const $ = s => document.querySelector(s)
const t = tr
const fmt = n => Number(n).toLocaleString('en-IN')
const goal = 10000000
const led = location.search.includes('screen')
let local = location.protocol === 'file:' || new URLSearchParams(location.search).has('preview')

let auth = null
let person = null
let memberId = ''
let online = false
let serverConfig = null
let shared = {}
let offset = 0
let busy = false
let last = -500
let sound = false

let error = ''
let apiMode = 'auto'
let unsubGlobals = null, lastGlobal = 0, nextFlush

const device = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(localStorage.jaiDevice||'') ? localStorage.jaiDevice : crypto.randomUUID()
localStorage.jaiDevice = device

const getOrCreateGuestId = () => {
  let id = localStorage.getItem('jaiGuestMemberId') || ''
  if (!/^guest_[a-zA-Z0-9_-]{8,48}$/.test(id)) {
    const raw = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2))
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 28)
    id = 'guest_' + raw
    localStorage.setItem('jaiGuestMemberId', id)
  }
  return id
}

const normalizePhone10 = raw => {
  const d = String(raw || '').replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(d) ? d : ''
}

const cache = () => (local ? 'device-practice-v1' : 'queue-' + (memberId || 'visitor'))
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(cache()) || '{}')
  } catch {
    return {}
  }
}

let restoring = !local && !led
let restoreFailed = false
let changes = Promise.resolve()
let currentProfileLoad = null, loadingUid = ''
const storeKey = uid => uid + ':' + device

function idb(uid, update) {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(Error('no-idb'))
    const open = indexedDB.open('jap-v261', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('users')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('users', 'readwrite')
      const store = tx.objectStore('users')
      const key = storeKey(uid)
      const get = store.get(key)
      let row
      get.onsuccess = () => {
        row = get.result || { queue: {} }
        if (update) {
          update(row)
          store.put(row, key)
        }
      }
      tx.oncomplete = () => {
        db.close()
        resolve(row)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}

function cacheProfile(mem) {
  if (!mem?.uid) return
  return idb(mem.uid, row => {
    if (!row.profile || Number(mem.totalJap || 0) >= Number(row.profile.totalJap || 0)) {
      row.profile = mem
    }
  }).catch(() => {})
}
window.cacheJapProfile = cacheProfile
window.japPendingChanges = () => changes

function askNameInApp() {
  return new Promise(resolve => {
    modal(
      '<h2>' + t('आपका पूरा नाम', 'तुमचे पूर्ण नाव', 'Your full name') + '</h2>' +
      '<p class="v17-dlg-sub">' + t('आपकी साधना को सुरक्षित रखने के लिए अपना नाम दर्ज करें।', 'तुमची साधना जतन करण्यासाठी नाव लिहा.', 'Enter your name to save your Sadhana profile.') + '</p>' +
      '<input id="v261NameInput" type="text" maxlength="70" autocomplete="name" placeholder="' + t('पूरा नाम', 'पूर्ण नाव', 'Full name') + '" style="width:100%;padding:12px;border-radius:12px;border:1px solid #d9a4417a;background:#2b0414;color:#fff2cc;margin:10px 0">' +
      '<button type="button" id="v261NameSave" class="primary" style="width:100%">' + t('आगे बढ़ें', 'पुढे जा', 'Continue') + '</button>'
    )
    const dlg = $('dialog')
    const input = $('#v261NameInput')
    const btn = $('#v261NameSave')
    let done = false
    const finish = val => {
      if (done) return
      done = true
      resolve(val)
    }
    if (btn) {
      btn.onclick = () => {
        const val = String(input?.value || '').trim()
        if (val.length < 2) return input?.focus()
        dlg?.close()
        finish(val)
      }
    }
    dlg?.addEventListener('close', () => finish(''), { once: true })
    input?.focus()
  })
}

async function adopt(mem) {
  if (local || !mem?.uid || auth?.identity() !== mem.uid) return
  const row = await idb(mem.uid).catch(() => null)
  if (local || auth.identity() !== mem.uid) return
  memberId = mem.uid
  if (row?.profile?.totalJap > mem.totalJap) mem = row.profile
  person = mem
  const q = read()
  const legacyId = mem.guest ? 'guest_' + memberId : auth.currentUser()?.phoneNumber?.slice(3)
  const oldKey = 'queue-' + legacyId
  if (mem.legacyImported && legacyId && localStorage.getItem(oldKey) && !localStorage.getItem('migrated:' + memberId)) {
    try {
      const before = JSON.parse(localStorage.getItem(oldKey))
      for (const [k, n] of Object.entries(before)) {
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(k) &&
          Number.isSafeInteger(n) &&
          n > 0 &&
          n <= 600000 &&
          k <= day() &&
          k >= new Date(mem.createdAt - 86400000).toISOString().slice(0, 10)
        ) {
          q[k] = Math.max(q[k] || 0, (mem.acks?.[k] || 0) + Math.max(0, n - (mem.days?.[k] || 0)))
        }
      }
      localStorage.setItem(cache(), JSON.stringify(q))
      await idb(memberId, r => {
        Object.assign(r.queue, q)
      })
      localStorage.setItem('migrated:' + memberId, '1')
      localStorage.removeItem(oldKey)
    } catch {}
  }
  if (local || auth.identity() !== mem.uid) return
  for (const [k, n] of Object.entries(row?.queue || {})) q[k] = Math.max(q[k] || 0, n)
  localStorage.setItem(cache(), JSON.stringify(q))
  localStorage.jaiMemberId = memberId
  const pref = mem.prefs || {}
  localStorage.removeItem('jaiMemberPhone')
  localStorage.removeItem('jaiMemberName')
  localStorage.setItem('jaiConsent:'+memberId, pref.rank && !mem.guest ? '1':'0')
  if (pref.goal) localStorage.setItem('sankalp-daily-v1:' + cache(), String(pref.goal))
  if (typeof pref.vibration === 'boolean') localStorage.setItem('jaiVibeEnabled', pref.vibration ? '1' : '0')
  if (pref.sankalp) {
    localStorage.setItem('jaiPersonalSankalp:' + memberId, JSON.stringify({ targetMalas: pref.sankalp, startSum: pref.startSum || 0 }))
  }
  if (pref.language && pref.language !== lang && localStorage.language !== pref.language) {
    localStorage.language = pref.language
    location.reload()
    return
  }
  await cacheProfile(mem)
  try {
    localStorage.setItem('jaiLastProfileMeta', JSON.stringify({
      uid: mem.uid,
      name: mem.name || '',
      guest: !!mem.guest,
      days: mem.days || {},
      acks: mem.acks || {},
      totalJap: Number(mem.totalJap || 0),
    }))
  } catch {}
  restoreFailed = false
  paint()
}

window.saveJapPrefs = async prefs => {
  if (local || !person?.uid) return false
  const uid = memberId
  try {
    const res = await auth.profile('settings', { prefs })
    if (uid !== memberId || !person) return false
    person.prefs = res.prefs
    localStorage.setItem('jaiConsent:'+uid,res.prefs?.rank && !person.guest ? '1':'0')
    await cacheProfile(person)
    return true
  } catch {
    return false
  }
}

window.flushGuest = async () => {
  if (!person?.guest || local) return
  await changes
  for (let i = 0; i < 100 && my().pending; i++) {
    if (busy) {
      await new Promise(r => setTimeout(r, 150))
      continue
    }
    await runSyncLocked()
    if (!online) break
  }
  if (my().pending) throw Error('Pending Jap')
}

async function restoreUser() {
  if (!auth?.identity() || local || led) return
  const uid = auth.identity()
  if (currentProfileLoad && uid===loadingUid) return currentProfileLoad
  loadingUid = uid
  restoring = true
  currentProfileLoad = (async () => {
    try {
      if (!navigator.onLine) throw Error('offline')
      let mem = await auth.getMember(uid)
      if (uid!==auth.identity() || local) return
      if (mem?.needsName) {
        const name = await askNameInApp()
        if (!name || uid!==auth.identity() || local) throw Error('Name required')
        mem = await auth.profile('join', { name, ticket: sessionStorage.japTransfer })
      }
      if (!mem?.uid) throw Error('Profile unavailable')
      await adopt(mem)
    } catch {
      if (uid!==auth.identity() || local) return
      const saved = await idb(uid).catch(() => null)
      if (!navigator.onLine && saved?.profile && uid === auth.identity()) await adopt(saved.profile)
      else restoreFailed = !!auth.identity()
    } finally {
      if (loadingUid===uid) {restoring = false; currentProfileLoad = null}
      paint()
    }
  })()
  return currentProfileLoad
}

const day = () => new Date(Date.now() + offset + 19800000).toISOString().slice(0, 10)
const phase = d => (d < '2027-01-22' ? 'practice' : d <= '2027-01-30' ? 'event' : 'after')
const phaseLabel = p =>
  p === 'practice'
    ? t('राम नाम जप', 'रामनाम जप', 'Ram Naam Jap')
    : p === 'event'
      ? t('कथा', 'कथा', 'Katha')
      : t('उत्तर', 'नंतर', 'Post-event')

const guestName = t('बिना नाम के जप', 'नावाशिवाय जप', 'Anonymous Jap')
if (!window.sankalp && $('#kathaLink')) {
  $('#kathaLink').textContent = t('श्री रामकथा  •  २२–३० जनवरी २०२७', 'श्रीरामकथा  •  २२–३० जानेवारी २०२७', 'Ramkatha  •  22–30 Jan 2027') + ' '
}
const startLabel = t('जप करें', 'जप करा', 'Start Jap')
const ramLabel = t('जप करें', 'जप करा', 'Chant Ram')
const historyLabel = t('मेरी साधना', 'माझा जप', 'My Jap')
const again = t('फिर कोशिश करें', 'पुन्हा प्रयत्न करा', 'Please try again')
const titleJap = t('श्री राम नाम जप', 'श्री रामनाम जप', 'Shri Ram Naam Jap')

applyDocumentMeta(titleJap + ' | ' + title)
if (!window.sankalp && $('header strong')) $('header strong').textContent = titleJap
$('header a:not(#kathaLink)')?.setAttribute('aria-label', t('होम', 'होम', 'Home'))
$('#sound')?.setAttribute('aria-label', t('आवाज़', 'आवाज', 'Sound'))
$('#ring')?.setAttribute('aria-label', t('श्री राम नाम जप — एक टच, एक जप', 'श्रीरामनाम जप — एक टच, एक जप', 'Ram Naam Jap — one tap, one Jap'))
if ($('#screen h2')) $('#screen h2').textContent = titleJap
if ($('#screenPrompt')) $('#screenPrompt').textContent = t('स्कैन करें और जप में जुड़ें', 'स्कॅन करा आणि जपात या', 'Scan to join the Jap')
if ($('#screen a')) $('#screen a').textContent = startLabel
if ($('#full')) $('#full').textContent = t('बड़ी स्क्रीन', 'मोठी स्क्रीन', 'Full screen')
if (!window.sankalp && $('.eyebrow')) $('.eyebrow').textContent = t('एक करोड़ राम नाम जप', 'एक कोटी रामनाम जप', '1 Crore Ram Naam Jap')
if ($('#roundLabel')) $('#roundLabel').textContent = t('इस माला में', 'या माळेत', 'This round')
if ($('#malaUnit')) $('#malaUnit').textContent = t('पूरी माला', 'पूर्ण माळा', 'Malas Done')
const setNavText = (sel, txt) => {
  const el = $(sel)
  if (el) el.textContent = txt
}
setNavText('#history span', historyLabel)
setNavText('#leaders span', t('टॉप राम भक्त', 'टॉप राम भक्त', 'Leaders'))
setNavText('#pledge span', t('संकल्प', 'संकल्प', 'Goal'))
setNavText('#share span', t('साझा करें', 'शेअर करा', 'Share'))
$('dialog form[method="dialog"] button')?.setAttribute('aria-label', t('बंद करें', 'बंद करा', 'Close'))

// Decorate #tap into a bigger circular glowing medallion with animated Rudraksha-lotus SVG emblem
const tapBtn = $('#tap')
if (tapBtn) {
  tapBtn.innerHTML =
    '<svg class="tap-lotus" viewBox="0 0 32 32" aria-hidden="true">' +
    '<path fill="none" stroke="currentColor" stroke-width="1.6" d="M16 22Q6 14 16 3Q26 14 16 22ZM16 25Q3 24 4 10Q10 10 12 14M16 25Q29 24 28 10Q22 10 20 14M2 17Q5 30 16 25Q27 30 30 17"/>' +
    '</svg>' +
    '<span class="tap-label">' + ramLabel + '</span>'
}

function setTapLabel(text) {
  const lbl = $('#tap .tap-label')
  if (lbl) lbl.textContent = text
  else if ($('#tap')) $('#tap').textContent = text
}

function modal(html) {
  const art = $('article')
  const dlg = $('dialog')
  if (!art || !dlg) return
  art.innerHTML = html
  if (art.querySelector('#pfOtpForm')) {
    const back=document.createElement('button')
    back.type='button'
    back.className='join-back'
    back.setAttribute('aria-label',t('वापस','मागे','Back'))
    back.textContent='←'
    back.onclick=enter
    art.prepend(back)
  }
  if (!dlg.open) dlg.showModal()
  dlg.scrollTop = 0
}

function message(s, heading) {
  modal((heading ? '<h2></h2>' : '') + '<p id="msgText"></p>')
  if (heading && $('article h2')) $('article h2').textContent = heading
  if ($('#msgText')) $('#msgText').textContent = s
}

function animate(el, n) {
  if (!el) return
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

function spawnFloatingRam(x, y) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  const el = document.createElement('span')
  el.className = 'ram-float'
  el.setAttribute('aria-hidden', 'true')
  el.textContent = 'राम'
  const drift = Math.round((Math.random() - 0.5) * 34)
  el.style.setProperty('--rx', Math.round(x) + 'px')
  el.style.setProperty('--ry', Math.round(y) + 'px')
  el.style.setProperty('--rdrift', drift + 'px')
  document.body.append(el)
  setTimeout(() => el.remove(), reduced ? 420 : 1200)
}

function spawnMalaCelebration(onFinish) {
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  const existing = document.querySelector('.mala-celebration')
  if (existing) existing.remove()
  const wrap = document.createElement('div')
  wrap.className = 'mala-celebration'
  wrap.setAttribute('role', 'status')
  wrap.setAttribute('aria-live', 'polite')

  if (!reduced) {
    const w1 = document.createElement('i')
    w1.className = 'cel-wave'
    const w2 = document.createElement('i')
    w2.className = 'cel-wave w2'
    wrap.append(w1, w2)

    const phrases = ['राम', 'राम राम', 'जय श्री राम', 'राम', 'राम राम', 'श्री राम']
    const count = 28
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25
      const radius = Math.min(window.innerWidth, window.innerHeight) * (0.28 + (i % 4) * 0.14)
      const cx = Math.round(Math.cos(ang) * radius)
      const cy = Math.round(Math.sin(ang) * radius)
      const rot = Math.round((Math.random() - 0.5) * 28)
      const s = document.createElement('span')
      s.className = 'cel-ram'
      s.textContent = phrases[i % phrases.length]
      s.style.setProperty('--cx', cx + 'px')
      s.style.setProperty('--cy', cy + 'px')
      s.style.setProperty('--crot', rot + 'deg')
      s.style.setProperty('--cdur', (2.0 + (i % 5) * 0.22).toFixed(2) + 's')
      s.style.setProperty('--cdel', ((i % 6) * 0.06).toFixed(2) + 's')
      wrap.append(s)
    }

    for (let j = 0; j < 26; j++) {
      const p = document.createElement('b')
      p.className = 'cel-petal'
      p.style.left = ((j * 37) % 100) + '%'
      p.style.setProperty('--px', Math.round((Math.random() - 0.5) * 140) + 'px')
      p.style.setProperty('--pdur', (2.2 + (j % 4) * 0.35).toFixed(2) + 's')
      p.style.setProperty('--pdel', ((j % 7) * 0.09).toFixed(2) + 's')
      wrap.append(p)
    }
  }

  document.body.append(wrap)
  const finish = () => {
    wrap.remove()
    const dlg = $('dialog')
    if (dlg.open) dlg.addEventListener('close', onFinish, {once:true})
    else onFinish()
  }
  const animations = [...wrap.querySelectorAll('.cel-ram')].flatMap(el=>el.getAnimations())
  if (!reduced && animations.length) {
    Promise.race([Promise.allSettled(animations.map(a=>a.finished)),new Promise(resolve=>setTimeout(resolve,4100))]).then(finish)
  } else setTimeout(finish,reduced?150:3300)
}

function my() {
  const days = { ...(person?.days || {}) }
  let pending = 0
  if (person) {
    for (const [d, n] of Object.entries(read())) {
      const p = Math.max(0, Number(n) - (person.acks?.[d] || 0))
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
  if (!led && !$('dialog')?.open) {
    message(
      t(
        'एक करोड़ राम नाम जप का सामूहिक संकल्प पूर्ण हुआ। सभी आगे के जाप सेव हो रहे हैं। जय श्री राम।',
        'एक कोटी रामनाम जप संकल्प पूर्ण झाला. पुढील सर्व जप जतन केले जात आहेत. जय श्री राम.',
        'The collective one crore Ram Naam Jap goal has been reached. All further contributions continue to be saved. Jai Shri Ram.'
      ),
      t('संकल्प पूर्ण · जय श्री राम', 'संकल्प पूर्ण · जय श्री राम', 'Goal Reached · Jai Shri Ram')
    )
  }
}

function paint() {
  document.documentElement.classList.toggle('sadhanaWaiting', restoring && !local && !led)
  const { sum, pending } = my()
  const currentDay = day()
  const currentPhase = phase(currentDay)
  const isPracticePhase = currentPhase === 'practice'
  if (window.challenge) window.challenge.refresh(my().days, currentDay, person ? cache() : 'visitor')
  if (window.sankalp) {
    window.sankalp.update({ sum, phase: currentPhase, local, online, event: shared.event, practice: shared.practice })
  } else if ($('#total')) {
    const combined = Number.isSafeInteger(shared.event) ? shared.event : null
    const n = local ? null : combined
    if (local) $('#total').textContent = t('स्थानीय', 'स्थानिक', 'Local')
    else if (n != null) animate($('#total'), n)
    else $('#total').textContent = t('प्रतीक्षा', 'प्रतीक्षा', 'Waiting')
    if ($('#target')) $('#target').hidden = n == null
    if ($('.meter')) $('.meter').hidden = n == null
    const state = local ? t('ऑफलाइन', 'ऑफलाइन', 'Offline') : online ? t('● लाइव', '● थेट', '● Live') : navigator.onLine ? t('● कनेक्शन हो रहा है', '● जोडणी सुरू आहे', 'Connecting') : t('ऑफलाइन', 'ऑफलाइन', 'Offline')
    if ($('#status')) $('#status').textContent = state + (local ? '' : ' · ' + t('एक करोड़ जप का संकल्प', 'श्रीरामकथा महासंकल्प', 'Collective Sankalp'))
    if ($('#refresh')) {
      $('#refresh').textContent = local
        ? t('स्थानीय जाप • संकल्प में नहीं जुड़ता', 'स्थानिक जप • संकल्पात मोजला जात नाही', 'Local Jap • excluded from goal')
        : !online
          ? t('सर्वर की अपडेट बाकी है', 'सर्व्हरची पुष्टी बाकी', 'Server confirmation pending')
          : t('आपका योगदान', 'तुमचे योगदान', 'Your contribution') + ' · ' + fmt(Object.entries(person?.days || {}).reduce((v, [, x]) => v + Number(x || 0), 0))
    }
    const pct = n == null ? 0 : Math.min((n / goal) * 100, 100)
    if ($('.meter i')) $('.meter i').style.width = pct + '%'
    $('.meter')?.setAttribute('aria-valuenow', pct.toFixed(2))
    if ($('#percent')) $('#percent').textContent = n == null ? '' : pct.toFixed(2) + '%'
  }
  const bead = sum ? ((sum - 1) % 108) + 1 : 0
  const round = Math.floor(sum / 108)
  animate($('#bead'), bead)
  animate($('#round'), round)
  $('#round')?.classList.toggle('lit', sum >= 108)

  document.body.dataset.count = String(sum)
  document.body.dataset.bead = String(bead)
  document.body.dataset.round = String(round)
  document.body.dataset.phase = currentPhase

  if (!led && typeof window.advance === 'function') window.advance(sum)

  if (person && !local) {
    const yesterdayIST = new Date(Date.now() + offset + 19800000 - 86400000).toISOString().slice(0, 10)
    const expired = Object.entries(read()).some(([d, v]) => Number(v) > (person.acks?.[d] || 0) && d < yesterdayIST)
    if (expired) {
      error = t('पुराने जाप केवल इस फ़ोन पर सहेजे गए हैं', 'पूर्वीचे जप फक्त या फोनवर जतन आहेत', 'Expired entries kept on this device')
    }
  }

  
  if ($('#roundLabel')) {
    $('#roundLabel').textContent = t('इस माला में', 'या माळेत', 'This round')
  }
  setTapLabel(person ? ramLabel : startLabel)
  if ($('#note')) {
    $('#note').textContent =
      error ||
      (pending && !local && (!online || pending > 30)
        ? t('सिंक बाकी', 'सिंक बाकी', 'Pending sync') + ' · ' + fmt(pending)
        : sum && sum % 108 === 0
          ? t('माला पूरी · जय श्री राम', 'माळ पूर्ण · जय श्री राम', 'Mala complete · Jai Shri Ram')
          : t('कहीं भी टैप करें · एक जप', 'एक टच · एक जप', 'One tap · One Jap'))
  }

  if (!local && typeof shared.event === 'number') {
    const combinedTotal = shared.event
    maybeCelebrateGoal(combinedTotal)
    window.japPlatform?.maybeCelebrateOneCrore(combinedTotal, modal)
  }
}

async function request(route, data) {
  const opts = { cache: 'no-store', signal: AbortSignal.timeout?.(12000) }
  if (data) {
    opts.method = 'POST'
    opts.headers = { 'Content-Type': 'application/json' }
    opts.body = JSON.stringify({ ...data, device })
  }
  const r = await fetch('/api/jap?op=' + route, opts)
  if (!r.ok) throw r.status
  return r.json()
}

const useFirestore = () => apiMode === 'firestore' && !!auth?.hasFirestore

async function joinAnonymously(warnEl) {
  try {
    if (!auth) await reconnect()
    if (!auth?.hasFirestore) {
      if (warnEl) warnEl.textContent = t('कनेक्ट हो रहा है। थोड़ी देर रुकें या नीचे से स्थानीय जप चुनें।', 'जोडले जात आहे. कृपया थांबा किंवा स्थानिक जप निवडा.', 'Connecting. Please wait or chant locally on this phone.')
      return
    }
    apiMode = 'firestore'
    const gid = getOrCreateGuestId()
    const mem = await auth.upsertMember({ name: guestName, guestId: gid })
    memberId = mem.memberId
    person = mem
    localStorage.setItem('jaiMemberId', memberId)
    $('dialog')?.close()
    paint()
    showFirstTimeGuideIfNeeded()
    sync()
  } catch {
    if (warnEl) warnEl.textContent = again
  }
}

function showFirstTimeGuideIfNeeded() {
  if (led || localStorage.getItem('jaiFirstGuideDone') === '1') return
  const sanctum = $('.sanctum')
  if (!sanctum || sanctum.querySelector('.v19-first-guide')) return
  const tip = document.createElement('div')
  tip.className = 'v19-first-guide'
  tip.setAttribute('aria-hidden', 'true')
  tip.innerHTML =
    '<span class="v19-guide-hand">👆</span>' +
    '<span>' + t('हर बार राम नाम बोलकर यहाँ एक बार टच करें।', 'प्रत्येक वेळी रामनाम म्हणून इथे एकदा टच करा.', 'Say Ram Naam and tap here once.') + '</span>'
  sanctum.append(tip)
}

function dismissFirstTimeGuide() {
  if (localStorage.getItem('jaiFirstGuideDone') !== '1') {
    localStorage.setItem('jaiFirstGuideDone', '1')
  }
  document.querySelector('.v19-first-guide')?.remove()
}

function showResumeBannerIfReturning() {
  if (led || !person || person.guest || local) return
  if (sessionStorage.getItem('jaiResumeDismissed') === '1') return
  const { sum } = my()
  if (sum <= 0) return
  const bead = ((sum - 1) % 108) + 1
  if (document.querySelector('.v19-resume-banner')) return
  const sec = document.querySelector('main section')
  if (!sec) return
  const bar = document.createElement('div')
  bar.className = 'v19-resume-banner'
  bar.setAttribute('role', 'status')
  const txt = document.createElement('span')
  txt.textContent = t(
    'जय श्री राम, ' + (person.name || '') + ' जी! आपका पिछला जप ' + fmt(bead) + ' / 108',
    'जय श्री राम, ' + (person.name || '') + ' जी! तुमचा आधीचा जप ' + fmt(bead) + ' / 108',
    'Jai Shri Ram, ' + (person.name || '') + '! Last Jap ' + fmt(bead) + ' / 108'
  )
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = t('जप जारी रखें', 'जप सुरू ठेवा', 'Continue')
  btn.onclick = () => {
    sessionStorage.setItem('jaiResumeDismissed', '1')
    bar.remove()
  }
  bar.append(txt, btn)
  sec.append(bar)
}

function showMalaCompleteModal(completedMalas) {
  if (led || $('dialog')?.open) return
  modal(
    '<div class="v19-mala-done">' +
      '<div class="v19-mala-ico" aria-hidden="true">🙏</div>' +
      '<h2>' + t('जय श्री राम! आपकी ' + fmt(completedMalas) + ' माला पूरी हुई।', 'जय श्री राम! तुमची ' + fmt(completedMalas) + ' माळ पूर्ण झाली.', 'Jai Shri Ram! ' + fmt(completedMalas) + ' Mala complete.') + '</h2>' +
      '<p>' + t('मन शांत रखें और अगला संकल्प बढ़ाएं।', 'मन शांत ठेवा आणि पुढची माळ सुरू करा.', 'Keep going with devotion.') + '</p>' +
      '<div class="v19-mala-btns">' +
        '<button type="button" id="v19NextMala" class="primary">' + t('अगली माला शुरू करें', 'पुढची माळ सुरू करा', 'Start next Mala') + '</button>' +
        '<button type="button" id="v19SeeMyJap">' + t('मेरा जप देखें', 'माझा जप पहा', 'View my Jap') + '</button>' +
      '</div>' +
    '</div>'
  )
  if ($('#v19NextMala')) $('#v19NextMala').onclick = () => $('dialog')?.close()
  if ($('#v19SeeMyJap')) $('#v19SeeMyJap').onclick = () => $('#history')?.click()
}

function registration() {
  if (window.japPlatform?.openOtpModal) {
    return window.japPlatform.openOtpModal({
      modal,
      $,
      auth,
      reconnect: async () => { await reconnect(); return auth },
      local,
      clockOffset: offset,
      soundEnabled: sound,
      onAnon: () => joinAnonymously($('#pfOtpErr')),
      prepare: adopt,
      onJoined: mem => {
        if (memberId !== mem.uid || auth?.identity() !== mem.uid) return
        apiMode = 'firestore'
        $('dialog')?.close()
        paint()
        showFirstTimeGuideIfNeeded()
        sync()
      },
    })
  }
}

function enter() {
  const canSign = !!auth?.hasFirestore && !local
  const diyaHead = '<div class="v17-dlg-head" aria-hidden="true"><svg viewBox="0 0 220 56"><path d="M10 48Q110 6 210 48" fill="none" stroke="#cf9640" stroke-width="1" stroke-dasharray="3 4"/><path d="M84 40Q110 52 136 40Q122 33 110 35Q98 33 84 40Z" fill="#e8a43b" stroke="#ffe5a5" stroke-width="1.2"/><path d="M110 34Q102 22 110 10Q118 22 110 34Z" fill="#fff6be"/></svg></div>'
  modal(
    diyaHead +
    '<h2>' + t('श्री राम नाम जप से जुड़ें', 'रामनाम जपात सहभागी व्हा', 'Join Ram Naam Jap') + '</h2>' +
    '<p class="v17-dlg-sub">' + t('आप कैसे जुड़ना चाहेंगे?', 'तुमचा जप सेव्ह करण्यासाठी खालीलपैकी एक निवडा.', 'Choose an option below to start chanting.') + '</p>' +
    '<div class="v17-join-stack">' +
      '<button type="button" id="member" class="v17-join-card is-gold"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="M4 21v-2a8 7 0 0 1 16 0v2ZM16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0"/></svg><strong>' + t('नाम और मोबाइल से जुड़ें', 'मोबाईल नंबरने जोडा', 'Join with Mobile Number') + '</strong><small>' + t('OTP से आपका जप हर फोन पर सुरक्षित रहेगा', 'OTP ने तुमचा जप प्रत्येक फोनवर सुरक्षित राहील', 'Save verified history & certificates via OTP') + '</small></button>' +
      '<button type="button" id="guest" class="v17-join-card"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="M5 21a7 7 0 0 1 14 0M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M1 19q0-5 5-6M23 19q0-5-5-6M6 6a3 3 0 1 0 0 5M18 6a3 3 0 1 1 0 5"/></svg><strong>' + t('बिना नाम के जप करें', 'नावाशिवाय जप करा', 'Chant without name') + '</strong><small>' + t('नाम या नंबर नहीं चाहिए — तुरंत शुरू करें', 'नाव किंवा नंबर नको — लगेच सुरू करा', 'No name or phone needed — start instantly') + '</small></button>' +
      '<button type="button" id="practice" class="v17-join-card"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><path d="M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 19h4"/></svg><strong>' + t('सिर्फ इस फोन पर जप', 'फक्त या फोनवर जप', 'Chant on this phone only') + '</strong><small>' + t('इस फ़ोन पर सुरक्षित • ऑनलाइन जुड़कर सिंक करें', 'या फोनवर सुरक्षित • ऑनलाइन जोडून सिंक करा', 'Saved on this device • sync when online') + '</small></button>' +
    '</div>' +
    '<p id="warn" role="status"></p>'
  )
  if (!local && auth?.currentUser()?.phoneNumber && !person) {
    $('#member').textContent = t('प्रोफ़ाइल फिर से लोड करें','प्रोफाइल पुन्हा लोड करा','Retry profile sync')
    $('#guest').hidden=true
  }
  const warnEl = $('#warn')
  const warn = () => {
    if (warnEl) warnEl.textContent = t('कनेक्शन नहीं हुआ। फिर कोशिश करें।', 'थेट डेटाबेस जोडणी सुरू आहे.', 'Connecting to live database. Please wait a moment or chant locally.')
  }
  if (!canSign && !local && warnEl) {
    warn()
    const retry = document.createElement('button')
    retry.type = 'button'
    retry.id = 'retryJap'
    retry.dataset.testid = 'retry-connect'
    retry.textContent = t('फिर कोशिश करें', 'पुन्हा जोडा', 'Retry connection')
    retry.onclick = async () => {
      retry.disabled = true
      await reconnect()
      retry.disabled = false
      if (auth?.hasFirestore && !local) enter()
      else warn()
    }
    warnEl.after(retry)
  }
  if ($('#member')) {
    $('#member').onclick = async () => {
      if (!auth?.currentUser()?.phoneNumber || person) return registration()
      const btn = $('#member')
      btn.disabled=true
      warnEl.textContent=t('प्रोफ़ाइल लोड हो रही है…','प्रोफाइल लोड होत आहे…','Loading profile…')
      await restoreUser()
      if (person && auth.identity()===person.uid) $('dialog')?.close()
      else if (btn.isConnected && auth.identity()) {btn.disabled=false;warn()}
      else if (!$('dialog')?.open || btn.isConnected) enter()
    }
  }
  if ($('#guest')) {
    $('#guest').onclick = async () => {
      const gBtn = $('#guest')
      if (gBtn) gBtn.disabled = true
      await joinAnonymously(warnEl)
      if (gBtn) gBtn.disabled = false
    }
  }
  if ($('#practice')) {
    $('#practice').onclick = () => {
      local = true
      try { localStorage.setItem('jaiLocalMode', '1') } catch {}
      unsubGlobals?.();unsubGlobals=null
      person = { memberId: '', guest: true, name: guestName, phone: '', days: {}, acks: {} }
      $('dialog')?.close()
      paint()
      showFirstTimeGuideIfNeeded()
    }
  }
}

async function runSyncLocked() {
  if (local || busy || !navigator.onLine || document.hidden || Date.now() < (sync.retry || 0)) return
  busy = true
  try {
    if (auth?.hasFirestore) {
      apiMode = 'firestore'
      // Never block queued counts on the global counter.
      if (!unsubGlobals && Date.now()-lastGlobal>30000) {
        lastGlobal=Date.now()
        auth.readGlobals().then(data=>{if(!local && data){shared=data; online=true; paint()}}).catch(()=>{})
      }
      if (person && memberId && !local) {
        const queue = read()
        const yesterdayIST = new Date(Date.now() + offset + 19800000 - 86400000).toISOString().slice(0, 10)
        const d = Object.keys(queue)
          .sort()
          .find(k => Number(queue[k]) > (person.acks?.[k] || 0) && k >= yesterdayIST)
        if (d) {
          const upto = Math.min(Number(queue[d]), (person.acks?.[d] || 0) + 32)
          const updated = await auth.recordMemberCount(memberId, d, upto)
          if (updated && person && updated.memberId===memberId) {
            const prevMalas = Number(person.completedMalas || Math.floor(Number(person.totalJap || 0) / 108))
            online=true
            person = updated
            cacheProfile(person)
            const nextMalas = Number(person.completedMalas || Math.floor(Number(person.totalJap || 0) / 108))
            // The profile transaction is the only writer of publicRanks.
            if (!person.guest && person.prefs?.rank && nextMalas > prevMalas && auth.recordActivityMilestone && (nextMalas === 1 || nextMalas % 11 === 0 || nextMalas % 108 === 0)) {
              auth.recordActivityMilestone({
                displayName: person.guest ? t('राम भक्त', 'राम भक्त', 'Ram Bhakt') : person.name,
                milestoneMalas: nextMalas,
                day: d,
              })
            }
          }
          error = ''
        }
      }
      sync.fail = 0
      return
    }
    const result = await request('total')
    if (local) return
    if (![result.now, result.event, result.practice].every(Number.isSafeInteger)) throw Error('invalid totals')
    shared = result
    offset = shared.now - Date.now()
    online = true
    sync.fail = 0
  } catch {
    online = false
    sync.fail = Math.min(4, (sync.fail || 0) + 1)
    sync.retry = Date.now() + 2000 * 2 ** sync.fail + Math.floor(Math.random() * 600)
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

function count(evtOrX, maybeY) {
  if (led || performance.now() - last < 150) return
  if (!person) return enter()
  last = performance.now()

  // Compute exact tap coordinates for floating "राम"
  let fx = window.innerWidth / 2
  let fy = window.innerHeight * 0.45
  if (typeof evtOrX === 'number' && typeof maybeY === 'number') {
    fx = evtOrX
    fy = maybeY
  } else if (evtOrX && typeof evtOrX.clientX === 'number' && (evtOrX.clientX > 0 || evtOrX.clientY > 0)) {
    fx = evtOrX.clientX
    fy = evtOrX.clientY
  } else if ($('#tap')) {
    const r = $('#tap').getBoundingClientRect()
    fx = r.left + r.width / 2
    fy = r.top + r.height / 2
  }

  const queue = read()
  const d = day()
  queue[d] = Math.max(Number(queue[d] || 0), person.acks?.[d] || 0) + 1
  try {
    localStorage.setItem(cache(), JSON.stringify(queue))
  } catch {
    message(again)
    return
  }

  const nextSum = my().sum
  dismissFirstTimeGuide()
  document.querySelector('.v19-resume-banner')?.remove()
  if (memberId && !local) {
    const savedDay = d
    const savedVal = queue[d]
    const owner = memberId
    changes = changes.then(() => idb(owner, row => { row.queue[savedDay] = savedVal })).catch(() => {})
  }
  if (!memberId) window.japPlatform?.idbPutDay?.(d, queue[d])
  paint()
  // Floating "राम" spark & ripple are spawned once inside motion-utsav.js (fallback only when reduced/absent)
  if (!document.querySelector('.ut-jap-gfx')) spawnFloatingRam(fx, fy)
  if (nextSum > 0 && nextSum % 108 === 0) {
    spawnMalaCelebration(() => showMalaCompleteModal(Math.floor(nextSum / 108)))
  }
  if (localStorage.getItem('jaiVibeEnabled') !== '0') {
    navigator.vibrate?.(nextSum % 108 === 0 ? [28, 35, 45] : 10)
  }
  if (sound) ramVoice.play()
  if (!local && online && !nextFlush) nextFlush=setTimeout(()=>{nextFlush=null;sync()},1600)
}

// Tap button counts with button center coordinates
if ($('#tap')) {
  $('#tap').onclick = e => {
    const r = $('#tap').getBoundingClientRect()
    count(r.left + r.width / 2, r.top + 8)
    e.stopPropagation()
  }
}

// Touch/click ANYWHERE inside .sanctum (including #ring, arches, pillars, diyas, courtyard) counts ONCE!
const bindSanctumTap = () => {
  const sanctum = $('.sanctum')
  const ringEl = $('#ring')
  if (ringEl) {
    ringEl.onclick = e => {
      e.stopPropagation()
      count(e)
    }
  }
  if (sanctum) {
    sanctum.onclick = e => {
      if (e.target.closest('button:not(#ring), a')) return
      count(e)
    }
  }
}
bindSanctumTap()

// Use the same recorded, pre-mixed word for each accepted Jap. No speech engine or microphone.
const ramVoice = (() => {
 const btn=$('#sound')
 const url=document.querySelector('meta[name="ram-voice"]')?.content
 let audio, timer, epoch=0
 // Load complete PCM data from the same-origin PWA cache before the first gesture.
 // A blob URL allows the media element to seek locally without HTTP range requests.
 let playable = url
 if (btn && url && !led) {
   fetch(url).then(async response=>{
     if (!response.ok) return
     const bytes = await response.arrayBuffer()
     if (new DataView(bytes).getUint32(0)!==0x52494646) return
     playable = URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}))
   }).catch(()=>{}) // the original URL remains usable
 }
 function set(on){
   sound=on;epoch++
   btn?.setAttribute('aria-pressed',String(on))
   btn?.setAttribute('aria-label',on?t('आवाज़ बंद करें','आवाज बंद करा','Mute'):t('आवाज़ चालू करें','आवाज सुरू करा','Enable sound'))
   $('#waves')?.setAttribute('d',on?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M16 15L22 9')
   if(!on&&audio){audio.pause();try{audio.currentTime=0}catch{}}
 }
 function fail(){
   set(false)
   let msg=$('#ramSoundHelp')
   if(!msg){msg=document.createElement('div');msg.id='ramSoundHelp';msg.setAttribute('role','status');document.body.appendChild(msg)}
   msg.textContent=t('राम की रिकॉर्डिंग अभी उपलब्ध नहीं है।','राम ध्वनिमुद्रण उपलब्ध नाही.','The Ram recording is unavailable.')
   msg.hidden=false;clearTimeout(timer);timer=setTimeout(()=>msg.hidden=true,3200)
 }
 if(btn)btn.onclick=()=>{
  if(sound)return set(false)
  if(!url)return fail()
  try{
    if(!audio){audio=new Audio();audio.preload='auto';audio.setAttribute('playsinline','');audio.src=playable;audio.load()}
    else if(audio.error || audio.src!==playable){audio.src=playable;audio.load()}
    set(true)
  }catch{fail()}
 }
 function play(){
  if(!sound||!audio)return
  const id=++epoch
  try{
   // Reuse one media element. Fast taps restart the word instead of queuing a long echo tail.
   if(audio.readyState)audio.currentTime=0
   audio.play()?.catch(err=>{if(epoch===id&&err.name!=='AbortError')fail()})
  }catch{fail()}
 }
 window.addEventListener('pagehide',()=>set(false))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)set(false)})
 return {play}
})()
function confirmSignOut(pending) {
  modal(
    '<h2>' + t('लॉग आउट करें?', 'बाहेर पडण्याची खात्री', 'Confirm sign out') + '</h2>' +
    '<p>' +
    t(
      'कुछ जाप (' + fmt(pending) + ') अभी सर्वर पर सिंक नहीं हुए हैं। लॉग आउट करने से पहले उन्हें सिंक होने दें या फिर जारी रखें।',
      'काही जप (' + fmt(pending) + ') अजून सिंक झालेले नाहीत. तरीही बाहेर पडायचे का?',
      fmt(pending) + ' Jap are not yet synced. Keep this tab open to sync, or sign out anyway.'
    ) +
    '</p>' +
    '<div class="btn-group">' +
    '<button type="button" id="cancelOut">' + t('रद्द करें', 'रद्द करा', 'Cancel') + '</button>' +
    '<button type="button" id="confirmOut" class="danger">' + t('लॉग आउट करें', 'बाहेर पडा', 'Sign out') + '</button>' +
    '</div>'
  )
  if ($('#cancelOut')) $('#cancelOut').onclick = () => $('dialog')?.close()
  if ($('#confirmOut')) {
    $('#confirmOut').onclick = () => {
      person = null
      memberId = ''
      localStorage.removeItem('jaiMemberId');localStorage.removeItem('jaiMemberName');localStorage.removeItem('jaiMemberPhone');localStorage.removeItem('jaiLastProfileMeta');localStorage.removeItem('jaiLocalMode');if(!local)auth?.leave().catch(()=>message(again))
      $('dialog')?.close()
      paint()
    }
  }
}

if ($('#leaders')) {
  $('#leaders').onclick = () => {
    window.japPlatform?.openLeaderboard({ modal, $, auth, memberId, person, my })
  }
}

if ($('#history')) {
  $('#history').onclick = () => {
    if (!person) return enter()
    if (typeof window.openSadhana === 'function') return window.openSadhana()
    if (window.japPlatform?.openDashboard) {
      return window.japPlatform.openDashboard({
        modal,
        $,
        person,
        memberId,
        auth,
        my,
        local,
        offset,
        onOpenOtp: () => registration(),
        onNameUpdated: updated => {
          person = { ...person, name: updated.name }
          paint()
        },
        onSignOut: pend => {
          if (!local && pend > 0) return confirmSignOut(pend)
          person = null
          memberId = ''
          localStorage.removeItem('jaiMemberId');localStorage.removeItem('jaiMemberName');localStorage.removeItem('jaiMemberPhone');localStorage.removeItem('jaiLastProfileMeta');localStorage.removeItem('jaiLocalMode');if(!local)auth?.leave().catch(()=>message(again))
          $('dialog')?.close()
          paint()
        },
      })
    }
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

    const phoneRow = !person.guest && person.phone ? '<br><small style="color:#ffdca3">' + person.phone + '</small>' : ''
    modal(
      '<h2 id="histName"></h2>' +
      '<p>' +
      fmt(sum) + ' ' + t('कुल जाप', 'एकूण जप', 'total Jap') +
      ' · ' + fmt(Math.floor(sum / 108)) + ' ' + t('पूर्ण माला', 'पूर्ण माळा', 'completed Mala') +
      phoneRow +
      '<br>' + t('कथा योगदान', 'कथा योगदान', 'Event contribution') + ': ' + fmt(event) +
      (!local ? '<br>' + t('सिंक बाकी', 'सिंक बाकी', 'Pending sync') + ': ' + fmt(pending) : '') +
      '</p>' +
      rowsHtml +
      '<div class="btn-group">' +
      (!local && !person.guest && sum > 0
        ? '<button type="button" id="dlCert">' + t('प्रमाणपत्र डाउनलोड', 'प्रमाणपत्र डाउनलोड', 'Download certificate') + '</button>'
        : '') +
      '<button type="button" id="leave">' + t('लॉग आउट', 'बाहेर पडा', 'Sign out') + '</button>' +
      '</div>'
    )
    if ($('#histName')) $('#histName').textContent = person.guest ? guestName : person.name
    const certBtn = $('#dlCert')
    if (certBtn) {
      certBtn.onclick = async () => {
        await document.fonts.ready
        const verifiedSum = my().sum
        const verifiedMalas = Math.floor(verifiedSum / 108)
        const c = document.createElement('canvas')
        c.width = 1200; c.height = 850
        const g = c.getContext('2d')
        const grad = g.createLinearGradient(0, 0, 1200, 850)
        grad.addColorStop(0, '#2a0414'); grad.addColorStop(1, '#580d1e')
        g.fillStyle = grad; g.fillRect(0, 0, 1200, 850)
        g.strokeStyle = '#ffd68a'; g.lineWidth = 10; g.strokeRect(32, 32, 1136, 786)
        g.lineWidth = 2; g.strokeRect(52, 52, 1096, 746)
        g.textAlign = 'center'
        g.fillStyle = '#ffd68a'; g.font = '700 32px Jai, sans-serif'
        g.fillText('जय ॐ सेवा संस्था · नालासोपारा (पूर्व)', 600, 130)
        g.fillStyle = '#fff8eb'; g.font = '700 62px Eczar, serif'
        g.fillText(t('राम नाम जप साधना प्रमाणपत्र', 'रामनाम जप साधना प्रमाणपत्र', 'Ram Naam Jap Certificate'), 600, 235)
        g.fillStyle = '#e7eef8'; g.font = '600 28px Jai, sans-serif'
        g.fillText(t('राम नाम जप प्रगति', 'रामनाम जप प्रगती', 'Devotional Jap Progress'), 600, 315)
        g.fillStyle = '#ffc477'; g.font = '700 54px Eczar, serif'
        g.fillText(String(person.name).slice(0, 36), 600, 415)
        g.fillStyle = '#fff8eb'; g.font = '700 40px Jai, sans-serif'
        g.fillText(fmt(verifiedSum) + ' ' + t('जाप', 'जप', 'Jap') + '  ·  ' + fmt(verifiedMalas) + ' ' + t('पूर्ण माला', 'पूर्ण माळा', 'Completed Malas'), 600, 515)
        g.fillStyle = '#e7eef8'; g.font = '500 24px Jai, sans-serif'
        g.fillText(t('श्री रामकथा 2027 · पूज्य श्री राजन जी महाराज', 'श्रीरामकथा 2027 · पूज्य श्री राजन जी महाराज', 'Shri Ramkatha 2027 · Pujya Shri Rajan Ji Maharaj'), 600, 625)
        g.fillStyle = '#ffd68a'; g.font = '600 22px Jai, sans-serif'
        g.fillText(day() + ' IST  ·  ' + t('आयोजक: अमित ओमप्रकाश दुबे', 'आयोजक: अमित ओमप्रकाश दुबे', 'Organiser: Amit Omprakash Dube'), 600, 710)
        const a = document.createElement('a')
        a.download = 'ram-naam-jap-certificate.png'
        a.href = c.toDataURL('image/png')
        a.click()
      }
    }
    if ($('#leave')) {
      $('#leave').onclick = () => {
        if (!local && pending > 0) return confirmSignOut(pending)
        person = null
        memberId = ''
        localStorage.removeItem('jaiMemberId');localStorage.removeItem('jaiMemberName');localStorage.removeItem('jaiMemberPhone');localStorage.removeItem('jaiLastProfileMeta');localStorage.removeItem('jaiLocalMode');if(!local)auth?.leave().catch(()=>message(again))
        $('dialog')?.close()
        paint()
      }
    }
  }
}

if ($('#pledge')) {
  $('#pledge').onclick = () => {
    if (window.japPlatform?.openSankalp) {
      return window.japPlatform.openSankalp({
        modal,
        $,
        sum: my().sum,
        sankalpDetailHtml: window.sankalp?.detail() || '',
        languagesHtml: languages,
        bindLang,
        onOpenLeaderboard: () => window.japPlatform?.openLeaderboard({ modal, $, auth, memberId, person, my }),
      })
    }
    modal(
      '<h2>' + ($('.eyebrow')?.textContent || titleJap) + '</h2>' + (window.sankalp?.detail() || '') +
      '<p>' +
      t(
        '22–30 जनवरी 2027 · भारतीय समय (IST)। 108 जप से एक माला पूरी होती है। केवल सिंक हुए कथा जप मुख्य लक्ष्य में जुड़ते हैं।',
        '22–30 जानेवारी 2027 · भारतीय वेळ (IST). 108 जप म्हणजे एक माळ. फक्त सिंक झालेले कथाकाळातील जप संकल्पात मोजले जातात.',
        '22–30 January 2027 IST. 108 Jap complete one Mala. Only synced event Jap count towards the one crore goal.'
      ) +
      '</p>' +
      languages +
      '<div class="btn-group">' +
      '<a href="live.html">' + t('बड़ी स्क्रीन (LED)', 'मोठा पडदा (LED)', 'Big screen (LED)') + '</a>' +
      '</div>'
    )
    bindLang()
  }
}

function getCanonicalJapUrl() {
  if (serverConfig?.canonicalOrigin) return serverConfig.canonicalOrigin.replace(/\/+$/, '') + '/jap.html'
  if (location.protocol.startsWith('http')) return new URL('jap.html', location.origin + '/').href
  return 'https://amit-dube.vercel.app/jap.html'
}

function qr(url) {
  const q = qrcode(0, 'M')
  q.addData(url)
  q.make()
  return q.createImgTag(6, 24, 'QR')
}

if ($('#share')) {
  $('#share').onclick = () => {
    const targetUrl = 'https://amit-dube.vercel.app/jap.html'
    const diyaHead = '<div class="v17-dlg-head" aria-hidden="true"><svg viewBox="0 0 220 56"><path d="M10 48Q110 6 210 48" fill="none" stroke="#cf9640" stroke-width="1" stroke-dasharray="3 4"/><path d="M84 40Q110 52 136 40Q122 33 110 35Q98 33 84 40Z" fill="#e8a43b" stroke="#ffe5a5" stroke-width="1.2"/><path d="M110 34Q102 22 110 10Q118 22 110 34Z" fill="#fff6be"/></svg></div>'
    modal(
      diyaHead +
      '<h2>' + titleJap + '</h2>' +
      '<p class="v17-dlg-sub">' + t('जुड़ने के लिए स्कैन करें', 'स्कॅन करून एक कोटी रामनाम जप संकल्पात सहभागी व्हा', 'Scan to join the 1 Crore Ram Naam Jap pledge') + '</p>' +
      '<div class="v17-qr-frame v19-qr-corners"><span class="qc tl"></span><span class="qc tr"></span><span class="qc bl"></span><span class="qc br"></span>' + qr(targetUrl) + '</div>' +
      '<p id="qrUrlText" class="v17-share-url"></p>' +
      '<div class="v17-share-btns">' +
        '<button type="button" id="copyJapUrl" class="primary">' + t('लिंक कॉपी करें', 'लिंक कॉपी करा', 'Copy link') + '</button>' +
        '<a class="v17-wa-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' +
        encodeURIComponent(t('अमित दुबे • श्री रामकथा, नालासोपारा | २२–३० जनवरी २०२७ • एक करोड़ राम नाम जप में जुड़ें', 'अमित दुबे • श्रीरामकथा, नालासोपारा | २२–३० जानेवारी २०२७ • एक कोटी रामनाम जपात सहभागी व्हा', 'Amit Dube • Nalasopara Ramkatha | 22–30 Jan 2027 • Join the one crore Ram Naam Jap pledge') + ' ' + targetUrl) +
        '">WhatsApp</a>' +
      '</div>'
    )
    if ($('#qrUrlText')) $('#qrUrlText').textContent = targetUrl
    if ($('#copyJapUrl')) {
      $('#copyJapUrl').onclick = async () => {
        try {
          await navigator.clipboard.writeText(targetUrl)
          $('#copyJapUrl').textContent = t('कॉपी हो गया ✓', 'कॉपी झाले ✓', 'Copied ✓')
        } catch {}
      }
    }
  }
}

if (led) {
  document.body.classList.add('led')
  const renderLedQr = () => {
    const targetUrl = getCanonicalJapUrl()
    if ($('#code')) $('#code').innerHTML = targetUrl ? qr(targetUrl) : ''
    if ($('#screenNote')) $('#screenNote').textContent = ''
  }
  renderLedQr()
  if ($('#full')) {
    $('#full').onclick = () =>
      document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.()
  }
}

if (!local && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {})
}

let connection
function reconnect(){
  if(local||auth)return Promise.resolve(auth)
  if(!connection)connection=initializeJap().finally(()=>{connection=null})
  return connection
}
async function initializeJap() {
  try {
    const valid=c=>c?.apiKey && c?.appId && c?.projectId==='gen-lang-client-0902016057' && c?.firestoreDatabaseId==='ai-studio-b0448c73-0ffa-421e-baaf-f24d3b06a5c9'
    let c=await fetch('./firebase-applet-config.json',{cache:'no-store',signal:AbortSignal.timeout?.(6500)}).then(r=>r.ok?r.json():null).catch(()=>null)
    if(!valid(c) && !navigator.onLine)c=(await import('./jap-auth.js')).offlineConfig
    if(!valid(c))c=await request('config')
    if(!valid(c))throw Error('Missing Firebase settings')
    if (c) {
      serverConfig = c
      if (led && $('#code')) {
        const targetUrl = getCanonicalJapUrl()
        if (targetUrl) $('#code').innerHTML = qr(targetUrl)
      }
      if (c.apiKey && c.projectId) {
        const next=(await import('./jap-auth.js')).login(c,()=>{
          if(auth && !local && !auth.identity()){
            const previous=memberId
            if(previous)idb(previous,row=>{delete row.profile}).catch(()=>{})
            localStorage.removeItem('jaiMemberId')
            localStorage.removeItem('jaiMemberPhone')
            localStorage.removeItem('jaiMemberName')
            localStorage.removeItem('jaiLastProfileMeta')
            sessionStorage.removeItem('japTransfer')
            if($('#pfSync'))$('dialog')?.close()
          }
          if(auth && !local && auth.identity() && !$('#pfCode') && !$('#pfSync') && !$('#pfOtpForm') && memberId!==auth.identity()) {
            queueMicrotask(()=>{if(!local && !person && auth.identity()) restoreUser()})
          }
          if(auth && person && !local && memberId!==auth.identity()){
            memberId='';person=null;restoreFailed=false
            if (!auth.identity()) localStorage.removeItem('jaiMemberId')
            if(!auth.identity()||!$('#pfCode'))$('dialog')?.close()
            paint()
          }
        },lang)
        await next.ready
        if(local)return
        auth=next
        if (auth.hasFirestore) {
          apiMode = 'firestore'
          const watch=()=>{
            if (document.hidden || local || unsubGlobals) return
            unsubGlobals=auth.subscribeGlobals(data=>{
              lastGlobal=Date.now()
              shared=data
              offset=shared.now-Date.now()
              online=navigator.onLine
              paint()
            },()=>{unsubGlobals=null;lastGlobal=0})
          }
          const stop=()=>{unsubGlobals?.();unsubGlobals=null}
          document.addEventListener('visibilitychange',()=>document.hidden?stop():watch())
          window.addEventListener('pagehide',stop)
          window.addEventListener('pageshow',watch)
          window.addEventListener('online',watch)
          watch()
          // Restore only the authenticated identity
          if (auth.identity() && !person) await restoreUser()
          sync.retry = 0
          sync.fail = 0
          sync()
        }
      }
    }
  } catch (err) {console.warn('Jap initialization unavailable',err?.code||err?.name)}
}

// Hydrate cached session immediately so returning to jap.html (online or offline) shows prior counts with zero 0/108 flash or Join loop
if (!local && !led) {
  try {
    const cachedMeta = JSON.parse(localStorage.getItem('jaiLastProfileMeta') || 'null')
    if (cachedMeta && cachedMeta.uid && (!cachedMeta.guest || localStorage.getItem('jaiMemberId') === cachedMeta.uid)) {
      memberId = cachedMeta.uid
      person = { memberId: cachedMeta.uid, uid: cachedMeta.uid, guest: !!cachedMeta.guest, name: cachedMeta.name || guestName, phone: '', days: cachedMeta.days || {}, acks: cachedMeta.acks || {}, totalJap: Number(cachedMeta.totalJap || 0) }
      restoring = false
    } else if (localStorage.getItem('jaiLocalMode') === '1' || (!navigator.onLine && localStorage.getItem('device-practice-v1'))) {
      local = true
      person = { memberId: '', guest: true, name: guestName, phone: '', days: {}, acks: {} }
      restoring = false
    }
  } catch {}
}
if (local && !led && !person) person = { memberId:'', guest:true, name:guestName, phone:'', days:{}, acks:{} }
reconnect().finally(()=>{restoring=false;paint();sync()})
addEventListener('online', async () => {
  await reconnect()
  if (auth?.identity() && !local && !$('dialog[open]')) await restoreUser()
})
if (!local) setInterval(() => { if (!document.hidden) reconnect() }, 30000)

addEventListener('offline',()=>{online=false;paint()})
addEventListener('storage', paint)
addEventListener('online', sync)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !local && auth?.identity() && !busy && !$('dialog[open]')) restoreUser()
  sync()
})
paint()
sync()
if (!local) setInterval(sync, 4500 + Math.random() * 900)
if (!local && !led) {
  const sessionKey = localStorage.getItem('jaiPresenceId') || (() => {
    const id = 'p_' + Math.random().toString(36).slice(2, 14) + Date.now().toString(36)
    localStorage.setItem('jaiPresenceId', id)
    return id
  })()
  const beat = () => {
    if (!local && !document.hidden && navigator.onLine && auth?.sendPresenceHeartbeat) auth.sendPresenceHeartbeat(sessionKey, 'jap')
  }
  setTimeout(beat, 2500)
  setInterval(beat, 60000)
}
