import test from 'node:test'
import assert from 'node:assert/strict'
import { profileTxn, computeAchievements } from './profile.mjs'

function makeFakeDb(seed = {}) {
  const store = new Map(Object.entries(seed).map(([k, v]) => [k, structuredClone(v)]))
  const docRef = path => ({
    path,
    collection: sub => ({
      doc: id => docRef(`${path}/${sub}/${id}`),
      _prefix: `${path}/${sub}/`,
    }),
  })
  return {
    store,
    doc: path => docRef(path),
    async runTransaction(fn) {
      const staged = new Map()
      const deleted = new Set()
      const tx = {
        async get(target) {
          if (target._prefix) {
            const docs = []
            for (const [k, v] of store.entries()) {
              if (k.startsWith(target._prefix) && !k.slice(target._prefix.length).includes('/')) {
                docs.push({ id: k.slice(target._prefix.length), data: () => structuredClone(v) })
              }
            }
            return { docs }
          }
          const raw = staged.has(target.path) ? staged.get(target.path) : store.get(target.path)
          return { exists: raw !== undefined, data: () => (raw === undefined ? undefined : structuredClone(raw)) }
        },
        set(ref, val) {
          deleted.delete(ref.path)
          staged.set(ref.path, structuredClone(val))
        },
        delete(ref) {
          staged.delete(ref.path)
          deleted.add(ref.path)
        },
      }
      const result = await fn(tx)
      for (const k of deleted) store.delete(k)
      for (const [k, v] of staged.entries()) store.set(k, v)
      return result
    },
  }
}

const now = Date.parse('2026-12-30T10:00:00Z')
const dev1 = '11111111-1111-4111-8111-111111111111'
const dev2 = '22222222-2222-4222-8222-222222222222'
const ticket = '33333333-3333-4333-8333-333333333333'

const phoneUser = (uid = 'u1', phone = '+919876543210', authAgeSec = 60) => ({
  uid,
  phone_number: phone,
  auth_time: Math.floor(now / 1000) - authAgeSec,
  firebase: { sign_in_provider: 'phone' },
})

const guestUser = (uid = 'g1') => ({
  uid,
  auth_time: Math.floor(now / 1000) - 60,
  firebase: { sign_in_provider: 'anonymous' },
})

test('registration asks for name if missing, masks phone, and blocks duplicate phone owner', async () => {
  const db = makeFakeDb()
  const ask = await profileTxn(db, phoneUser('u1'), { op: 'restore', device: dev1 }, now)
  assert.deepEqual(ask, { needsName: true })

  const created = await profileTxn(db, phoneUser('u1'), { op: 'join', device: dev1, name: 'राहुल शर्मा' }, now)
  assert.equal(created.uid, 'u1')
  assert.equal(created.phone, '+91 •••••• 3210')
  assert.equal(created.name, 'राहुल शर्मा')

  await assert.rejects(
    profileTxn(db, phoneUser('u2'), { op: 'join', device: dev2, name: 'अन्य भक्त' }, now),
    e => e.status === 409
  )
})

test('legacy japMembers recovery imports historical day counts once', async () => {
  const db = makeFakeDb({
    'japMembers/9876543210': { name: 'सीता वर्मा', totalJap: 216, practiceJap: 216, eventJap: 0 },
    'japMembers/9876543210/days/2026-12-29': { count: 108 },
    'japMembers/9876543210/days/2026-12-30': { count: 108 },
  })
  const p = await profileTxn(db, phoneUser('u_legacy'), { op: 'restore', device: dev1 }, now)
  assert.equal(p.legacyImported, true)
  assert.equal(p.totalJap, 216)
  assert.equal(p.completedMalas, 2)
  assert.equal(p.streak, 2)
  assert.equal(p.name, 'सीता वर्मा')
})

test('device-scoped count sync is idempotent and supports second device', async () => {
  const db = makeFakeDb()
  await profileTxn(db, phoneUser('u1'), { op: 'join', device: dev1, name: 'राम सेवक' }, now)

  const a = await profileTxn(db, phoneUser('u1'), { op: 'count', device: dev1, day: '2026-12-30', upto: 10 }, now)
  const b = await profileTxn(db, phoneUser('u1'), { op: 'count', device: dev1, day: '2026-12-30', upto: 10 }, now)
  assert.equal(a.totalJap, 10)
  assert.equal(b.totalJap, 10)

  const c = await profileTxn(db, phoneUser('u1'), { op: 'count', device: dev2, day: '2026-12-30', upto: 5 }, now)
  assert.equal(c.totalJap, 15)
  assert.equal(db.store.get('counters/global').practiceTotal, 15)
})

test('guest transfer ticket merges once into verified account', async () => {
  const db = makeFakeDb()
  await profileTxn(db, guestUser('g1'), { op: 'join', device: dev1 }, now)
  await profileTxn(db, guestUser('g1'), { op: 'count', device: dev1, day: '2026-12-30', upto: 21 }, now)
  await profileTxn(db, guestUser('g1'), { op: 'ticket', device: dev1, ticket, destination: '+919876543210' }, now)

  const joined = await profileTxn(db, phoneUser('u1'), { op: 'join', device: dev1, name: 'मोहन दास', ticket }, now)
  assert.equal(joined.totalJap, 21)

  const replay = await profileTxn(db, phoneUser('u1'), { op: 'restore', device: dev1, ticket }, now)
  assert.equal(replay.totalJap, 21)
})

test('settings saves custom daily goal, vibration, language, sound, and public rank consent', async () => {
  const db = makeFakeDb()
  await profileTxn(db, phoneUser('u1'), { op: 'join', device: dev1, name: 'गीता जोशी' }, now)
  const res = await profileTxn(
    db,
    phoneUser('u1'),
    { op: 'settings', device: dev1, prefs: { goal: 10, language: 'mr', sound: true, vibration: false, rank: true } },
    now
  )
  assert.equal(res.prefs.goal, 10)
  assert.equal(res.prefs.language, 'mr')
  assert.equal(res.prefs.sound, true)
  assert.equal(res.prefs.vibration, false)
  assert.equal(res.prefs.rank, true)
  assert.ok(db.store.has('publicRanks/' + res.rankId))

  const off = await profileTxn(db, phoneUser('u1'), { op: 'settings', device: dev1, prefs: { rank: false } }, now)
  assert.equal(off.prefs.rank, false)
  assert.equal(db.store.has('publicRanks/' + res.rankId), false)
})

test('profile name correction and phone review require fresh OTP within 5 min', async () => {
  const db = makeFakeDb()
  await profileTxn(db, phoneUser('u1'), { op: 'join', device: dev1, name: 'अजय कुमार' }, now)

  await assert.rejects(
    profileTxn(db, phoneUser('u1', '+919876543210', 600), { op: 'correct', device: dev1, name: 'अजय सिंह' }, now),
    e => e.status === 403
  )

  const fixed = await profileTxn(
    db,
    phoneUser('u1', '+919876543210', 30),
    { op: 'correct', device: dev1, name: 'अजय सिंह' },
    now
  )
  assert.equal(fixed.name, 'अजय सिंह')

  await profileTxn(
    db,
    phoneUser('u1', '+919876543210', 30),
    { op: 'correct', device: dev1, requestPhoneReview: true },
    now
  )
  assert.equal(db.store.get('japReviews/u1').status, 'pending')
})

test('computeAchievements unlocks all 7 thresholds accurately', () => {
  assert.deepEqual(computeAchievements(100, 3), [])
  assert.deepEqual(computeAchievements(108, 1), ['first-mala'])
  assert.deepEqual(computeAchievements(1008, 7), ['first-mala', 'naam-sadhak', 'streak-7'])
  assert.deepEqual(computeAchievements(1000000, 30), [
    'first-mala',
    'naam-sadhak',
    'ram-bhakt',
    'streak-7',
    'streak-30',
    'laksh-jap',
    'mahasadhana',
  ])
})
