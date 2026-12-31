import { initializeApp, getApps } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
  signInAnonymously,
  signInWithPopup,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  signOut,
} from 'firebase/auth'
import {
  getFirestore,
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

function makeFirestoreErrorHandler(auth) {
  return function handleFirestoreError(error, operationType, path) {
    console.error('Firestore request failed',operationType,error?.code||'unknown')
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
    'auth/invalid-api-key':{hi:'Firebase सेटिंग जाँचें।',mr:'Firebase सेटिंग तपासा.',en:'Check Firebase web configuration.'},
    'auth/invalid-phone-number': {
      hi: 'कृपया सही 10 अंकों का भारतीय मोबाइल नंबर डालें।',
      mr: 'कृपया योग्य 10-अंकी भारतीय मोबाईल क्रमांक भरा.',
      en: 'Please enter a valid 10-digit Indian mobile number.',
    },
    'auth/too-many-requests': {
      hi: 'बहुत अधिक प्रयास हुए हैं। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
      mr: 'खूप प्रयत्न झाले आहेत. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
      en: 'Too many OTP requests. Please wait a while and try again.',
    },
    'auth/quota-exceeded': {
      hi: 'आज का SMS कोटा पूरा हो गया है। अभी बिना पंजीकरण जाप जारी रखें।',
      mr: 'आजचा SMS कोटा पूर्ण झाला आहे. सध्या नोंदणीशिवाय जप सुरू ठेवा.',
      en: 'SMS quota exceeded. You can continue chanting anonymously for now.',
    },
    'auth/invalid-verification-code': {
      hi: 'OTP गलत है। कृपया 6 अंकों का सही OTP डालें।',
      mr: 'OTP चुकीचा आहे. कृपया 6-अंकी योग्य OTP भरा.',
      en: 'Invalid OTP code. Please check the 6 digits and try again.',
    },
    'auth/code-expired': {
      hi: 'OTP की समय सीमा समाप्त हो गई। कृपया नया OTP मँगवाएँ।',
      mr: 'OTP कालबाह्य झाला. कृपया नवीन OTP मागवा.',
      en: 'OTP expired. Please request a new OTP.',
    },
    'auth/captcha-check-failed': {
      hi: 'सुरक्षा सत्यापन (reCAPTCHA) विफल रहा। कृपया पुनः प्रयास करें।',
      mr: 'सुरक्षा पडताळणी (reCAPTCHA) अयशस्वी झाली.',
      en: 'reCAPTCHA verification failed. Please retry.',
    },
    'auth/network-request-failed': {
      hi: 'इंटरनेट कनेक्शन जाँचें और पुनः प्रयास करें।',
      mr: 'इंटरनेट जोडणी तपासा आणि पुन्हा प्रयत्न करा.',
      en: 'Network error. Please check your connection and try again.',
    },
    'auth/credential-already-in-use': {
      hi: 'यह मोबाइल नंबर पहले से किसी खाते से जुड़ा है। सीधे इस नंबर से OTP लॉग इन करें।',
      mr: 'हा नंबर आधीच दुसऱ्या खात्याशी जोडला आहे. थेट OTP लॉग इन करा.',
      en: 'This phone number is already linked to an account. Please sign in directly with OTP.',
    },
    'auth/operation-not-allowed': {
      hi: 'Firebase Console में Phone SMS OTP अभी चालू नहीं है। अभी नाम/नंबर या बिना पंजीकरण के तुरंत जाप जारी रखें।',
      mr: 'Firebase Console मध्ये Phone SMS OTP अद्याप सुरू नाही. सध्या नाव/नंबर किंवा नोंदणीशिवाय जप सुरू ठेवा.',
      en: 'Phone SMS OTP is not enabled yet in Firebase Console. Continue instantly without OTP or anonymously.',
    },
    'auth/billing-not-enabled': {
      hi: 'SMS OTP के लिए Firebase प्रोजेक्ट में Billing चालू होना आवश्यक है। अभी आप तुरंत बिना OTP के जाप कर सकते हैं।',
      mr: 'SMS OTP साठी Firebase Billing सुरू असणे आवश्यक आहे. सध्या तुम्ही लगेच जप सुरू ठेवू शकता.',
      en: 'SMS OTP requires Firebase Billing to be enabled. You can continue chanting right away.',
    },
    'auth/unauthorized-domain': {
      hi: 'इस डोमेन को Firebase Console → Authorized domains में जोड़ें।',
      mr: 'हा डोमेन Firebase Console → Authorized domains मध्ये जोडा.',
      en: 'Add this domain to Firebase Console → Authorized domains.',
    },
  }
  const hit = msgs[code]
  if (hit) return hit[lang] || hit.hi
  if (lang === 'en') return 'Verification could not be completed. Please try again or continue chanting anonymously.'
  if (lang === 'mr') return 'पडताळणी पूर्ण होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.'
  return 'सत्यापन पूरा नहीं हो सका। कृपया पुनः प्रयास करें या बिना पंजीकरण जाप जारी रखें।'
}

export function login(config, cb, language) {
  const app = getApps().length ? getApps()[0] : initializeApp(config)
  const auth = getAuth(app)
  const db = config.firestoreDatabaseId
    ? getFirestore(app, config.firestoreDatabaseId)
    : getFirestore(app)
  if (language) auth.languageCode = language

  const ready = setPersistence(auth,browserLocalPersistence).catch(()=>console.warn('Local persistence unavailable')).then(()=>auth.authStateReady())
  const handleFirestoreError = makeFirestoreErrorHandler(auth)
  function identity(){
    const u=auth.currentUser
    return u?.isAnonymous?'guest_'+u.uid:normalizePhone10(u?.phoneNumber||'')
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

  async function sendPhoneOtp(phone10, containerEl) {
    const clean = normalizePhone10(phone10)
    if (!clean) {
      const e = new Error('Invalid phone')
      e.code = 'auth/invalid-phone-number'
      throw e
    }
    const verifier = setupRecaptcha(containerEl)
    return signInWithPhoneNumber(auth, '+91' + clean, verifier)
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

  async function getMember(memberId) {
    if (!memberId) return null
    const path = `japMembers/${memberId}`
    try {
      const snap = await getDoc(doc(db, 'japMembers', memberId))
      if (!snap.exists()) return null
      const data = snap.data()
      const { days, acks } = await loadMemberDays(memberId)
      return {
        memberId: data.memberId,
        uid: data.memberId,
        name: data.name,
        phone: data.phone || '',
        guest: !!data.isGuest,
        totalJap: Number(data.totalJap || 0),
        eventJap: Number(data.eventJap || 0),
        practiceJap: Number(data.practiceJap || 0),
        completedMalas: Number(data.completedMalas || Math.floor(Number(data.totalJap || 0) / 108)),
        days,
        acks,
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path)
    }
  }

  async function upsertMember({ name, phone = '', guestId = '' }) {
    const phone10 = normalizePhone10(phone)
    const isGuest = !phone10
    await ready
    if(isGuest && !auth.currentUser?.isAnonymous)await signInAnonFirebase()
    const memberId = identity()
    if(!memberId || (!isGuest && memberId!==phone10))throw Error('Verified phone required')
    if (isGuest && !/^guest_[a-zA-Z0-9_-]{8,48}$/.test(memberId)) {
      throw new Error('Invalid guest ID')
    }
    const displayName = cleanName(name, isGuest ? 'Anonymous Jap' : 'Ram Bhakt')
    const ref = doc(db, 'japMembers', memberId)
    const path = `japMembers/${memberId}`

    try {
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        await setDoc(ref, {
          memberId,
          name: displayName,
          phone: isGuest ? '' : '+91' + phone10,
          isGuest,
          totalJap: 0,
          eventJap: 0,
          practiceJap: 0,
          completedMalas: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      } else if (!isGuest && snap.data().name !== displayName && name && String(name).trim()) {
        await updateDoc(ref, {
          name: displayName,
          updatedAt: serverTimestamp(),
        })
      }
      return await getMember(memberId)
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path)
    }
  }

  async function recordMemberCount(memberId, d, upto) {
    const target = Number(upto)
    if (!memberId || !Number.isSafeInteger(target) || target <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(d)) {
      throw new Error('Invalid count payload')
    }
    const dayRef = doc(db, 'japMembers', memberId, 'days', d)
    const memberRef = doc(db, 'japMembers', memberId)
    const globalRef = doc(db, 'counters', 'global')
    const phase = phaseForDay(d)

    try {
      await runTransaction(db, async tx => {
        const [daySnap, memSnap, globalSnap] = await Promise.all([
          tx.get(dayRef),
          tx.get(memberRef),
          tx.get(globalRef),
        ])
        if (!memSnap.exists()) throw new Error('Member missing')

        const prevDay = daySnap.exists() ? Number(daySnap.data().count || 0) : 0
        if (target <= prevDay) return
        const delta = Math.min(32, target - prevDay)
        const nextDay = prevDay + delta

        if (daySnap.exists()) {
          tx.update(dayRef, { count: nextDay, updatedAt: serverTimestamp() })
        } else {
          tx.set(dayRef, {
            memberId,
            day: d,
            count: nextDay,
            phase,
            updatedAt: serverTimestamp(),
          })
        }

        const m = memSnap.data()
        const incEvent = phase === 'event' ? delta : 0
        const incPractice = phase === 'practice' ? delta : 0
        const nextTotal = Number(m.totalJap || 0) + delta
        const nextMalas = Math.floor(nextTotal / 108)
        tx.update(memberRef, {
          totalJap: nextTotal,
          eventJap: Number(m.eventJap || 0) + incEvent,
          practiceJap: Number(m.practiceJap || 0) + incPractice,
          completedMalas: nextMalas,
          updatedAt: serverTimestamp(),
        })

        if (globalSnap.exists()) {
          const g = globalSnap.data()
          tx.update(globalRef, {
            eventTotal: Number(g.eventTotal || 0) + incEvent,
            practiceTotal: Number(g.practiceTotal || 0) + incPractice,
            updatedAt: serverTimestamp(),
          })
        } else {
          tx.set(globalRef, {
            eventTotal: incEvent,
            practiceTotal: incPractice,
            updatedAt: serverTimestamp(),
          })
        }
      })
      return await getMember(memberId)
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `japMembers/${memberId}/days/${d}`)
    }
  }

  async function deleteGuestMember(memberId) {
    if (!/^guest_[a-zA-Z0-9_-]{8,48}$/.test(String(memberId || ''))) return
    try {
      const q = query(collection(db, 'japMembers', memberId, 'days'), where('memberId', '==', memberId), limit(365))
      const snap = await getDocs(q)
      await Promise.all(snap.docs.map(item => deleteDoc(item.ref)))
      await deleteDoc(doc(db, 'japMembers', memberId))
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `japMembers/${memberId}`)
    }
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
    getMember,
    upsertMember,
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
