import { initializeApp, getApps } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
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
  limit,
  onSnapshot,
  runTransaction,
  serverTimestamp,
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
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid || null,
        email: auth.currentUser?.email || null,
        emailVerified: auth.currentUser?.emailVerified ?? null,
        isAnonymous: auth.currentUser?.isAnonymous ?? null,
        providerInfo:
          auth.currentUser?.providerData?.map(p => ({
            providerId: p.providerId,
            email: p.email,
          })) || [],
      },
      operationType,
      path,
    }
    console.error('Firestore Error:', JSON.stringify(errInfo))
    throw new Error(JSON.stringify(errInfo))
  }
}

function phaseForDay(d) {
  return d < '2027-01-22' ? 'practice' : d <= '2027-01-30' ? 'event' : 'after'
}

export function normalizePhone10(raw) {
  const digits = String(raw || '').replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? digits : ''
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

export function login(config, cb, language) {
  const app = getApps().length ? getApps()[0] : initializeApp(config)
  const auth = getAuth(app)
  const db = config.firestoreDatabaseId
    ? getFirestore(app, config.firestoreDatabaseId)
    : getFirestore(app)
  if (language) auth.languageCode = language

  const handleFirestoreError = makeFirestoreErrorHandler(auth)

  if (typeof window !== 'undefined') {
    getDocFromServer(doc(db, 'test', 'connection')).catch(error => {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.')
      }
    })
  }

  if (typeof cb === 'function') onAuthStateChanged(auth, cb)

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
    const memberId = isGuest ? String(guestId || '').trim() : phone10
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
        // Count every live synced Ram Naam Jap immediately toward the 1-crore collective Sankalp
        const incEvent = delta
        const incPractice = 0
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

  async function signInGoogle() {
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    return signInWithPopup(auth, provider)
  }

  return {
    signInGoogle,
    leave: () => signOut(auth),
    clear: () => {},
    currentUser: () => auth.currentUser,
    hasFirestore: true,
    readGlobals,
    subscribeGlobals,
    getMember,
    upsertMember,
    recordMemberCount,
    deleteGuestMember,
    listAllMembers,
    listAllRegistrations,
    updateRegistrationStatus,
  }
}
