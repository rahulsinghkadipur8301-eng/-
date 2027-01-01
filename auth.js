import { initializeApp, getApps } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
  reauthenticateWithPhoneNumber,
  signInAnonymously,
  signInWithPopup,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  signOut,
} from 'firebase/auth'
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  addDoc,
} from 'firebase/firestore'

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
}

let firestoreConnectionTested = false

function makeFirestoreErrorHandler(auth) {
  return function handleFirestoreError(error, operationType, path) {
    const code = error?.code || ''
    const message = error instanceof Error ? error.message : String(error)
    if (code === 'unavailable' || /the client is offline/i.test(message)) {
      console.warn('Firestore temporarily unavailable', operationType, code || 'offline')
      throw error
    }
    const errInfo = {
      error: message,
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
        isAnonymous: auth.currentUser?.isAnonymous,
        tenantId: auth.currentUser?.tenantId,
        providerInfo:
          auth.currentUser?.providerData?.map(provider => ({
            providerId: provider.providerId,
            email: provider.email,
          })) || [],
      },
      operationType,
      path,
    }
    console.error('Firestore Error:', JSON.stringify(errInfo))
    throw error
  }
}

function phaseForDay(d) {
  return d < '2027-01-22' ? 'practice' : d <= '2027-01-30' ? 'event' : 'after'
}

export function normalizePhone10(raw) {
  const digits = String(raw || '').replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? digits : ''
}

export function maskPhoneIN(raw) {
  const p = normalizePhone10(raw)
  if (!p) return ''
  return '+91 XXXXX X' + p.slice(6)
}

function cleanName(raw, fallback = 'Ram Bhakt') {
  return String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 70) || fallback
}

function timestampToMs(ts) {
  if (!ts) return 0
  if (typeof ts.toMillis === 'function') return ts.toMillis()
  if (typeof ts.seconds === 'number') return ts.seconds * 1000
  return 0
}

export function mapAuthError(err, lang = 'hi') {
  const code = err?.code || ''
  const msgs = {
    'auth/invalid-api-key': {
      hi: 'कनेक्शन सेटिंग में दिक्कत है। थोड़ी देर बाद फिर कोशिश करें।',
      mr: 'जोडणी सेटिंगमध्ये अडचण आहे. थोड्या वेळाने पुन्हा प्रयत्न करा.',
      en: 'Connection setup issue. Please try again later.',
    },
    'auth/invalid-phone-number': {
      hi: 'सही 10 अंकों का मोबाइल नंबर डालें।',
      mr: 'योग्य 10 अंकी मोबाईल नंबर टाका.',
      en: 'Please enter a valid 10-digit mobile number.',
    },
    'auth/too-many-requests': {
      hi: 'अभी बहुत बार कोशिश हुई है। थोड़ी देर बाद फिर कोशिश करें।',
      mr: 'आत्ता खूप वेळा प्रयत्न झाले आहेत. थोड्या वेळाने पुन्हा प्रयत्न करा.',
      en: 'Too many attempts right now. Please wait a bit and try again.',
    },
    'auth/quota-exceeded': {
      hi: 'अभी SMS भेजने की सीमा पूरी हो गई है। थोड़ी देर बाद फिर कोशिश करें या बिना नंबर के जप करें।',
      mr: 'आत्ता SMS मर्यादा पूर्ण झाली आहे. थोड्या वेळाने पुन्हा प्रयत्न करा किंवा नंबरशिवाय जप करा.',
      en: 'SMS limit reached for now. Please try again later or chant without a number.',
    },
    'auth/invalid-verification-code': {
      hi: 'गलत OTP है। फिर कोशिश करें।',
      mr: 'चुकीचा OTP आहे. पुन्हा प्रयत्न करा.',
      en: 'Wrong OTP. Please try again.',
    },
    'auth/code-expired': {
      hi: 'OTP का समय खत्म हो गया। नया OTP मंगाएं।',
      mr: 'OTP ची वेळ संपली. नवीन OTP मागवा.',
      en: 'OTP expired. Please request a new OTP.',
    },
    'auth/captcha-check-failed': {
      hi: 'सुरक्षा जांच पूरी नहीं हुई। फिर कोशिश करें।',
      mr: 'सुरक्षा तपासणी पूर्ण झाली नाही. पुन्हा प्रयत्न करा.',
      en: 'Security check did not finish. Please try again.',
    },
    'auth/network-request-failed': {
      hi: 'इंटरनेट चेक करें और फिर कोशिश करें।',
      mr: 'इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.',
      en: 'Please check your internet connection and try again.',
    },
    'auth/credential-already-in-use': {
      hi: 'यह नंबर पहले से जुड़ा है। सीधे इस नंबर से OTP लेकर जुड़ें।',
      mr: 'हा नंबर आधीच जोडलेला आहे. थेट OTP घेऊन जोडा.',
      en: 'This number is already linked. Please sign in directly with OTP.',
    },
    'auth/operation-not-allowed': {
      hi: 'SMS OTP अभी चालू नहीं है। अभी आप बिना नंबर के जप कर सकते हैं।',
      mr: 'SMS OTP आत्ता सुरू नाही. सध्या तुम्ही नंबरशिवाय जप करू शकता.',
      en: 'SMS OTP is not enabled yet. You can chant without a number for now.',
    },
    'auth/billing-not-enabled': {
      hi: 'SMS OTP अभी तैयार हो रहा है। अभी आप बिना नंबर के जप कर सकते हैं।',
      mr: 'SMS OTP आत्ता तयार होत आहे. सध्या तुम्ही नंबरशिवाय जप करू शकता.',
      en: 'SMS OTP is not ready yet. You can chant without a number for now.',
    },
    'auth/unauthorized-domain': {
      hi: 'इस वेबसाइट से OTP अभी जुड़ नहीं पाया। थोड़ी देर बाद फिर कोशिश करें।',
      mr: 'या वेबसाइटवरून OTP आत्ता जोडता आला नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.',
      en: 'OTP is not authorised on this domain yet. Please try again later.',
    },
  }
  const hit = msgs[code]
  if (hit) return hit[lang] || hit.hi
  if (lang === 'en') return 'Could not verify right now. Please try again or chant without a number.'
  if (lang === 'mr') return 'वेरिफिकेशन पूर्ण झाले नाही. पुन्हा प्रयत्न करा किंवा नंबरशिवाय जप करा.'
  return 'वेरिफिकेशन पूरा नहीं हो पाया। फिर कोशिश करें या बिना नंबर के जप करें।'
}

export function login(config, cb, language) {
  const app = getApps().length ? getApps()[0] : initializeApp(config)
  const auth = getAuth(app)
  const dbId = config.firestoreDatabaseId
  let db
  try {
    db = dbId
      ? initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, dbId)
      : initializeFirestore(app, { experimentalAutoDetectLongPolling: true })
  } catch {
    db = dbId ? getFirestore(app, dbId) : getFirestore(app)
  }
  if (language) auth.languageCode = language

  if (!firestoreConnectionTested) {
    firestoreConnectionTested = true
    ;(async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'))
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.warn('Firestore client is offline; continuing until connectivity returns.')
        } else if (error?.code === 'unavailable') {
          console.warn('Firestore backend temporarily unavailable; operating in offline mode until reconnected.')
        }
      }
    })()
  }

  const ready = setPersistence(auth,browserLocalPersistence).catch(()=>console.warn('Local persistence unavailable')).then(()=>auth.authStateReady())
  const handleFirestoreError = makeFirestoreErrorHandler(auth)
  function identity(){
    return auth.currentUser?.uid || ''
  }
  async function rankKey(create=false){
    const user=auth.currentUser
    if(!user)return ''
    const ref=doc(db,'rankKeys',user.uid)
    if(!create)return (await getDoc(ref)).data()?.key||''
    return runTransaction(db,async tx=>{
      const old=await tx.get(ref)
      if(old.exists())return old.data().key
      const key=crypto.randomUUID()
      tx.set(ref,{key})
      tx.set(doc(db,'rankOwners',key),{uid:user.uid})
      return key
    })
  }
  if (typeof cb === 'function') onAuthStateChanged(auth, cb)

  let activeRecaptcha = null

  function clearRecaptcha() {
    if (activeRecaptcha) {
      try {
        activeRecaptcha.clear()
      } catch {}
      activeRecaptcha = null
    }
  }

  function setupRecaptcha(containerEl) {
    clearRecaptcha()
    activeRecaptcha = new RecaptchaVerifier(auth, containerEl, { size: 'invisible' })
    return activeRecaptcha
  }

  let sendingOtp = false

  async function sendPhoneOtp(phone10, containerEl) {
    if (sendingOtp) {
      const e = new Error('OTP send already in progress')
      e.code = 'auth/too-many-requests'
      throw e
    }
    const clean = normalizePhone10(phone10)
    if (!clean) {
      const e = new Error('Invalid phone')
      e.code = 'auth/invalid-phone-number'
      throw e
    }
    sendingOtp = true
    try {
      const verifier = setupRecaptcha(containerEl)
      if (auth.currentUser?.isAnonymous) {
        await window.flushGuest?.()
        const ticket = crypto.randomUUID()
        await profile('ticket', { ticket, destination: '+91' + clean })
        sessionStorage.japTransfer = ticket
      }
      return await signInWithPhoneNumber(auth, '+91' + clean, verifier)
    } finally {
      sendingOtp = false
    }
  }

  async function linkPhoneOtp(phone10, containerEl) {
    const clean = normalizePhone10(phone10)
    if (!clean) {
      const e = new Error('Invalid phone')
      e.code = 'auth/invalid-phone-number'
      throw e
    }
    if (!auth.currentUser) throw new Error('No anonymous session')
    const verifier = setupRecaptcha(containerEl)
    return linkWithPhoneNumber(auth.currentUser, '+91' + clean, verifier)
  }

  async function confirmPhoneOtp(confirmationResult, code) {
    const cleanCode = String(code || '').replace(/\D/g, '')
    if (cleanCode.length !== 6) {
      const e = new Error('Invalid code')
      e.code = 'auth/invalid-verification-code'
      throw e
    }
    return confirmationResult.confirm(cleanCode)
  }

  async function signInAnonFirebase() {
    await ready
    if(auth.currentUser?.isAnonymous)return {user:auth.currentUser}
    return signInAnonymously(auth)
  }

  async function readGlobals() {
    const path = 'counters/global'
    try {
      const snap = await getDoc(doc(db, 'counters', 'global'))
      const data = snap.exists() ? snap.data() : {}
      return {
        event: Number.isSafeInteger(data.eventTotal) ? data.eventTotal : 0,
        practice: Number.isSafeInteger(data.practiceTotal) ? data.practiceTotal : 0,
        now: Date.now(),
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path)
    }
  }

  function subscribeGlobals(onData, onErr) {
    const path = 'counters/global'
    return onSnapshot(
      doc(db, 'counters', 'global'),
      snap => {
        const data = snap.exists() ? snap.data() : {}
        onData({
          event: Number.isSafeInteger(data.eventTotal) ? data.eventTotal : 0,
          practice: Number.isSafeInteger(data.practiceTotal) ? data.practiceTotal : 0,
          now: Date.now(),
        })
      },
      err => {
        if (onErr) onErr(err)
        else handleFirestoreError(err, OperationType.GET, path)
      }
    )
  }

  async function loadMemberDays(memberId) {
    const path = `japMembers/${memberId}/days`
    try {
      const q = query(collection(db, 'japMembers', memberId, 'days'), where('memberId', '==', memberId), limit(365))
      const snap = await getDocs(q)
      const days = {}
      const acks = {}
      snap.forEach(d => {
        const row = d.data()
        const cnt = Number.isSafeInteger(row.count) ? row.count : 0
        days[d.id] = cnt
        acks[d.id] = cnt
      })
      return { days, acks }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path)
    }
  }

  let profileApiUnavailable = false

  function istToday(ms = Date.now()) {
    return new Date(ms + 19800000).toISOString().slice(0, 10)
  }

  function safeInt(v) {
    const n = Math.floor(Number(v))
    return Number.isSafeInteger(n) && n >= 0 ? n : 0
  }

  function computeLocalMilestones(p, today) {
    const days = p.days && typeof p.days === 'object' ? p.days : {}
    p.completedMalas = Math.floor(safeInt(p.totalJap) / 108)
    let t = Date.parse(today) - (safeInt(days[today]) ? 0 : 86400000)
    let streak = 0
    while (safeInt(days[new Date(t).toISOString().slice(0, 10)])) {
      streak++
      t -= 86400000
    }
    p.streak = streak
    const earned = []
    if (p.totalJap >= 108) earned.push('first-mala')
    if (p.totalJap >= 1008) earned.push('naam-sadhak')
    if (p.totalJap >= 10800) earned.push('ram-bhakt')
    if (streak >= 7) earned.push('streak-7')
    if (streak >= 30) earned.push('streak-30')
    if (p.totalJap >= 100000) earned.push('laksh-jap')
    if (p.totalJap >= 1000000) earned.push('mahasadhana')
    p.achievements = earned
  }

  function ensureDeviceId() {
    try {
      let id = localStorage.getItem('jaiDevice')
      if (!id || !/^[a-zA-Z0-9_-]{8,128}$/.test(id)) {
        id = crypto.randomUUID()
        localStorage.setItem('jaiDevice', id)
      }
      return id
    } catch {
      return 'web-' + Date.now().toString(36)
    }
  }

  async function clientProfileTxn(op, fields = {}) {
    const u = auth.currentUser
    if (!u) throw Error('Signed out')
    const uid = u.uid
    const guest = !!u.isAnonymous
    const phone = guest ? '' : String(u.phoneNumber || '')
    const device = ensureDeviceId()
    const now = Date.now()
    const today = istToday(now)
    const ref = doc(db, 'japProfiles', uid)
    const cursorRef = doc(db, 'japProfiles', uid, 'devices', device)
    const globalRef = doc(db, 'counters', 'global')

    return runTransaction(db, async tx => {
      const pSnap = await tx.get(ref)
      const cSnap = await tx.get(cursorRef)
      const exists = pSnap.exists()
      let p = exists ? { ...pSnap.data() } : null
      const ack = cSnap.exists() && cSnap.data()?.acks && typeof cSnap.data().acks === 'object'
        ? { ...cSnap.data().acks }
        : {}

      if (!p) {
        const incomingName = typeof fields.name === 'string' ? fields.name.trim().slice(0, 70) : ''
        if (!guest && !/\p{L}/u.test(incomingName) && op === 'restore') {
          return { needsName: true }
        }
        p = {
          uid,
          phone,
          guest,
          name: guest ? '' : (incomingName || 'Ram Bhakt'),
          createdAt: now,
          lastLogin: now,
          days: {},
          totalJap: 0,
          eventJap: 0,
          practiceJap: 0,
          completedMalas: 0,
          streak: 0,
          achievements: [],
          prefs: {
            goal: 1,
            language: 'hi',
            sound: false,
            vibration: true,
            rank: false,
            sankalp: 11,
            startSum: 0,
          },
        }
      }

      if (!exists) {
        p.uid = uid
        p.guest = guest
        p.phone = phone
        p.createdAt = now
      }
      p.days = p.days && typeof p.days === 'object' ? { ...p.days } : {}
      p.totalJap = safeInt(p.totalJap)
      p.eventJap = safeInt(p.eventJap)
      p.practiceJap = safeInt(p.practiceJap)

      if (op === 'join' && !guest && !exists && typeof fields.name === 'string' && /\p{L}/u.test(fields.name.trim())) {
        p.name = fields.name.trim().slice(0, 70)
      }

      let cursorDirty = false
      if (op === 'count') {
        const d = String(fields.day || '')
        const upto = safeInt(fields.upto)
        if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today && upto > 0 && upto <= 600000) {
          const delta = upto - safeInt(ack[d])
          if (delta > 0 && delta <= 32) {
            const gSnap = await tx.get(globalRef)
            const g = gSnap.exists() ? gSnap.data() : {}
            const evt = d >= '2027-01-22' && d <= '2027-01-30'
            const prac = d < '2027-01-22'
            p.days[d] = safeInt(p.days[d]) + delta
            p.totalJap += delta
            if (prac) p.practiceJap += delta
            else if (evt) p.eventJap += delta
            ack[d] = upto
            cursorDirty = true
            tx.set(globalRef, {
              eventTotal: safeInt(g.eventTotal) + (evt ? delta : 0),
              practiceTotal: safeInt(g.practiceTotal) + (prac ? delta : 0),
              updatedAt: serverTimestamp(),
            })
          }
        }
      }

      if (op === 'settings' && fields.prefs && typeof fields.prefs === 'object') {
        const v = fields.prefs
        p.prefs = p.prefs && typeof p.prefs === 'object'
          ? { ...p.prefs }
          : { goal: 1, language: 'hi', sound: false, vibration: true, rank: false, sankalp: 11, startSum: 0 }
        if (Number.isInteger(v.goal) && v.goal >= 1 && v.goal <= 1000) p.prefs.goal = v.goal
        if (['hi', 'mr', 'en'].includes(v.language)) p.prefs.language = v.language
        if (typeof v.sound === 'boolean') p.prefs.sound = v.sound
        if (typeof v.vibration === 'boolean') p.prefs.vibration = v.vibration
        if (typeof v.rank === 'boolean' && !guest) p.prefs.rank = v.rank
        if (Number.isInteger(v.sankalp) && v.sankalp > 0 && v.sankalp <= 100000) {
          p.prefs.sankalp = v.sankalp
          p.prefs.startSum = p.totalJap
        }
      }

      if (op === 'correct' && !guest && typeof fields.name === 'string' && /\p{L}/u.test(fields.name.trim())) {
        p.name = fields.name.trim().slice(0, 70)
      }

      p.lastLogin = now
      computeLocalMilestones(p, today)
      if (op !== 'ticket') {
        tx.set(ref, p)
        if (cursorDirty) tx.set(cursorRef, { acks: ack })
      }
      return {
        ...p,
        memberId: uid,
        isNewMember: !exists,
        phone: guest ? '' : '+91 •••••• ' + phone.slice(-4),
        acks: ack,
      }
    })
  }

  async function profile(op, fields = {}) {
    const u = auth.currentUser
    if (!u) throw Error('Signed out')
    const device = ensureDeviceId()
    if (!profileApiUnavailable) {
      try {
        const token = await u.getIdToken()
        const result = await fetch('/api/profile', {
          method: 'POST',
          cache: 'no-store',
          headers: {
            Authorization: 'Bearer ' + token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...fields, op, device }),
        })
        if (u.uid !== identity()) throw Error('Session changed')
        if (result.status === 401) {
          await signOut(auth)
          throw Error('Session expired')
        }
        const errBody = !result.ok ? await result.json().catch(() => ({})) : null
        const isPermanentAdminUnavailable =
          result.status === 503 ||
          (result.status === 403 && errBody?.error === 'admin_permission_denied')
        if (isPermanentAdminUnavailable) {
          profileApiUnavailable = true
        } else if (!result.ok) {
          throw Object.assign(Error('Profile unavailable'), { status: result.status, code: errBody?.error })
        } else {
          const data = await result.json()
          if (data.uid && data.uid !== u.uid) throw Error('Profile mismatch')
          if (data.uid && !data.guest && ['join', 'restore'].includes(op)) {
            sessionStorage.removeItem('japTransfer')
          }
          return data
        }
      } catch (err) {
        if (err?.message === 'Session changed' || err?.message === 'Session expired' || err?.message === 'Profile mismatch' || (err?.status && err.status !== 503)) {
          throw err
        }
        profileApiUnavailable = true
      }
    }

    const fallback = await clientProfileTxn(op, fields)
    if (fallback?.uid && !fallback.guest && ['join', 'restore'].includes(op)) {
      sessionStorage.removeItem('japTransfer')
    }
    return fallback
  }

  async function getMember(id) {
    if (identity() !== id) throw Error('Profile mismatch')
    return profile('restore', { ticket: sessionStorage.japTransfer })
  }

  async function upsertMember({ name, phone }) {
    await ready
    if (!phone && !auth.currentUser) await signInAnonFirebase()
    if (phone && normalizePhone10(auth.currentUser?.phoneNumber) !== normalizePhone10(phone)) {
      throw Error('Phone mismatch')
    }
    const result = await profile('join', {
      name: name?.trim(),
      ticket: sessionStorage.japTransfer,
    })
    if (!result.uid) throw Error('Valid name required')
    return result
  }

  async function recordMemberCount(id, d, upto) {
    if (id !== identity()) throw Error('Profile mismatch')
    return profile('count', { day: d, upto })
  }

  async function recheck(container) {
    const u = auth.currentUser
    if (!u?.phoneNumber) throw Error('Phone required')
    return reauthenticateWithPhoneNumber(u, u.phoneNumber, setupRecaptcha(container))
  }

  const updateMemberName = async () => {
    throw Error('Reauthentication required')
  }

  const deleteGuestMember = async () => {
    throw Error('History is protected')
  }

  async function getPublicLeaderboard(period = 'all', maxItems = 10) {
    try {
      const field = period === 'today' ? 'todayJap' : 'totalJap'
      const snap = await getDocs(
        query(collection(db, 'publicRanks'), orderBy(field, 'desc'), limit(maxItems))
      )
      const rows = []
      snap.forEach(d => {
        const x = d.data()
        if (x.consent !== true) return
        rows.push({
          id: d.id,
          displayName: cleanName(x.displayName, 'राम भक्त'),
          totalJap: Number(x.totalJap || 0),
          completedMalas: Number(x.completedMalas || Math.floor(Number(x.totalJap || 0) / 108)),
          todayJap: Number(x.todayJap || 0),
          day: String(x.day || ''),
          verified: !!x.verified,
        })
      })
      return rows
    } catch {
      return []
    }
  }

  async function upsertLeaderboardEntry(entryId, { displayName, totalJap, todayJap, day, verified = false, consent = true }) {
    if (!entryId || !/^[a-zA-Z0-9_-]{6,64}$/.test(entryId)) return
    if(entryId!==identity())throw Error('Account changed')
    entryId=await rankKey(true)
    const ref = doc(db, 'publicRanks', entryId)
    if (!consent) {
      await deleteDoc(ref).catch(() => {})
      return
    }
    const cleanTotal = Math.max(0, Math.min(10000000, Math.floor(Number(totalJap || 0))))
    const cleanToday = Math.max(0, Math.min(600000, Math.floor(Number(todayJap || 0))))
    await setDoc(
      ref,
      {
        displayName: cleanName(displayName, 'राम भक्त'),
        totalJap: cleanTotal,
        completedMalas: Math.floor(cleanTotal / 108),
        todayJap: cleanToday,
        day: String(day || ''),
        verified: !!verified,
        consent: true,
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    )
  }

  async function withdrawLeaderboardConsent(entryId) {
    if (!entryId) return
    const key=entryId===identity()?await rankKey():entryId
    if(key)await deleteDoc(doc(db,'publicRanks',key))
  }

  async function saveCertificateRecord({ certId, displayName, totalJap, completedMalas, milestoneMalas, issuedDate, verified = false }) {
    if (!certId || !/^RNJ-[A-Z0-9-]{8,40}$/.test(certId)) throw new Error('Invalid certId')
    const ref = doc(db, 'certificates', certId)
    await setDoc(ref, {
      certId,
      displayName: cleanName(displayName, 'राम भक्त'),
      totalJap: Math.max(0, Math.floor(Number(totalJap || 0))),
      completedMalas: Math.max(0, Math.floor(Number(completedMalas || 0))),
      milestoneMalas: Math.max(1, Math.floor(Number(milestoneMalas || 1))),
      issuedDate: String(issuedDate || ''),
      verified: !!verified,
      status: 'valid',
      createdAt: serverTimestamp(),
    })
  }

  async function getCertificateById(certId) {
    if (!certId || !/^RNJ-[A-Z0-9-]{8,40}$/.test(certId)) return null
    const snap = await getDoc(doc(db, 'certificates', certId))
    if (!snap.exists()) return null
    return snap.data()
  }

  async function listAllCertificates() {
    const snap = await getDocs(query(collection(db, 'certificates'), limit(500)))
    const rows = []
    snap.forEach(d => rows.push({ id: d.id, ...d.data(), createdAtMs: timestampToMs(d.data().createdAt) }))
    rows.sort((a, b) => b.createdAtMs - a.createdAtMs)
    return rows
  }

  async function revokeCertificate(certId) {
    if (!certId) return
    await updateDoc(doc(db, 'certificates', certId), { status: 'revoked' })
  }

  async function recordActivityMilestone({ displayName, milestoneMalas, day }) {
    if (!displayName || !milestoneMalas) return
    try {
      await addDoc(collection(db, 'activityFeed'), {
        displayName: cleanName(displayName, 'राम भक्त'),
        milestoneMalas: Math.max(1, Math.floor(Number(milestoneMalas))),
        day: String(day || ''),
        createdAt: serverTimestamp(),
      })
    } catch {}
  }

  async function getRecentActivity(maxItems = 8) {
    try {
      const snap = await getDocs(query(collection(db, 'activityFeed'), orderBy('createdAt', 'desc'), limit(maxItems)))
      const rows = []
      snap.forEach(d => rows.push({ id: d.id, ...d.data(), createdAtMs: timestampToMs(d.data().createdAt) }))
      return rows
    } catch {
      return []
    }
  }

  async function sendPresenceHeartbeat(sessionId, page = 'jap') {
    if (!sessionId || !/^[a-zA-Z0-9_-]{8,48}$/.test(sessionId)) return
    try {
      await setDoc(doc(db, 'presence', sessionId), {
        sessionId,
        page: String(page).slice(0, 16),
        lastSeenMs: Date.now(),
        updatedAt: serverTimestamp(),
      })
    } catch {}
  }

  async function countRecentPresence(windowMs = 120000) {
    try {
      const cutoff = Date.now() - windowMs
      const snap = await getDocs(query(collection(db, 'presence'), where('lastSeenMs', '>=', cutoff), limit(500)))
      return snap.size
    } catch {
      return null
    }
  }

  async function listAnnouncements() {
    try {
      const snap = await getDocs(query(collection(db, 'announcements'), limit(30)))
      const rows = []
      snap.forEach(d => rows.push({ id: d.id, ...d.data(), createdAtMs: timestampToMs(d.data().createdAt) }))
      rows.sort((a, b) => b.createdAtMs - a.createdAtMs)
      return rows
    } catch {
      return []
    }
  }

  async function createAnnouncement({ title, body }) {
    return addDoc(collection(db, 'announcements'), {
      title: String(title || '').trim().slice(0, 120),
      body: String(body || '').trim().slice(0, 500),
      active: true,
      createdAt: serverTimestamp(),
    })
  }

  async function deleteAnnouncement(id) {
    if (!id) return
    await deleteDoc(doc(db, 'announcements', id))
  }

  async function listAllMembers() {
    const path = 'japMembers'
    try {
      const snap = await getDocs(query(collection(db, 'japMembers'), limit(1000)))
      const rows = []
      snap.forEach(item => {
        const d = item.data()
        const totalJap = Number(d.totalJap || 0)
        rows.push({
          memberId: d.memberId || item.id,
          name: d.name || '',
          phone: d.phone || '',
          isGuest: !!d.isGuest,
          totalJap,
          eventJap: Number(d.eventJap || 0),
          practiceJap: Number(d.practiceJap || 0),
          completedMalas: Number(d.completedMalas ?? Math.floor(totalJap / 108)),
          updatedAtMs: timestampToMs(d.updatedAt),
        })
      })
      rows.sort((a, b) => b.totalJap - a.totalJap || b.updatedAtMs - a.updatedAtMs)
      return rows
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path)
    }
  }

  async function listAllRegistrations() {
    const path = 'registrations'
    try {
      const snap = await getDocs(query(collection(db, 'registrations'), limit(1000)))
      const rows = []
      snap.forEach(item => {
        const d = item.data()
        rows.push({
          id: item.id,
          kind: d.kind || 'kalash',
          full_name: d.fullName || '',
          phone: d.phone || '',
          members: Number(d.members || 1),
          role: d.role || '',
          area: d.area || '',
          notes: d.notes || '',
          status: d.status || 'pending',
          createdAtMs: timestampToMs(d.createdAt),
        })
      })
      rows.sort((a, b) => b.createdAtMs - a.createdAtMs)
      return rows
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path)
    }
  }

  async function updateRegistrationStatus(regId, nextStatus) {
    if (!regId || !['pending', 'confirmed', 'cancelled'].includes(nextStatus)) return
    const path = `registrations/${regId}`
    try {
      await updateDoc(doc(db, 'registrations', regId), { status: nextStatus })
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path)
    }
  }

  async function appendAuditLog(action, detail = '') {
    try {
      await addDoc(collection(db, 'auditLogs'), {
        action: String(action || '').slice(0, 80),
        detail: String(detail || '').slice(0, 240),
        actorEmail: String(auth.currentUser?.email || ''),
        createdAt: serverTimestamp(),
      })
    } catch {}
  }

  async function listAuditLogs(maxItems = 50) {
    try {
      const snap = await getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(maxItems)))
      const rows = []
      snap.forEach(d => rows.push({ id: d.id, ...d.data(), createdAtMs: timestampToMs(d.data().createdAt) }))
      return rows
    } catch {
      return []
    }
  }

  async function signInGoogle() {
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    return signInWithPopup(auth, provider)
  }

  return {
    signInGoogle, ready, identity, rankKey,
    leave: () => signOut(auth),
    clear: () => {},
    currentUser: () => auth.currentUser,
    hasFirestore: true,
    sendPhoneOtp,
    linkPhoneOtp,
    confirmPhoneOtp,
    signInAnonFirebase,
    clearRecaptcha,
    mapAuthError,
    readGlobals,
    subscribeGlobals,
    profile,
    recheck,
    getMember,
    upsertMember,
    updateMemberName,
    recordMemberCount,
    deleteGuestMember,
    getPublicLeaderboard,
    upsertLeaderboardEntry,
    withdrawLeaderboardConsent,
    recordActivityMilestone,
    getRecentActivity,
    saveCertificateRecord,
    getCertificateById,
    listAllCertificates,
    revokeCertificate,
    sendPresenceHeartbeat,
    countRecentPresence,
    listAnnouncements,
    createAnnouncement,
    deleteAnnouncement,
    listAllMembers,
    listAllRegistrations,
    updateRegistrationStatus,
    appendAuditLog,
    listAuditLogs,
  }
}
