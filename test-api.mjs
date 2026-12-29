import assert from 'node:assert/strict'
import { serve } from './server.mjs'
import { GOAL_TOTAL, goalProgress, malaProgress } from './domain.mjs'

async function runHttpChecks() {
  const server = serve(async token => {
    if (token === 'invalid') throw new Error('bad token')
    if (token === 'user') return { uid: 'u1', phone_number: '+919876543210', firebase: { sign_in_provider: 'phone' } }
    if (token === 'admin') return { uid: 'a1', phone_number: '+919999999999', admin: true, firebase: { sign_in_provider: 'phone' } }
    throw new Error('unknown')
  })

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`

  try {
    // 1. Health endpoint reflects real env configuration
    const healthRes = await fetch(`${base}/api/health`)
    assert.equal(healthRes.status, 200)
    assert.match(healthRes.headers.get('content-type') || '', /application\/json/)
    const health = await healthRes.json()
    assert.equal(health.ok, true)
    assert.equal(typeof health.dbConfigured, 'boolean')
    assert.equal(typeof health.authConfigured, 'boolean')

    // 2. API routes never return HTML index fallback
    const unknownApi = await fetch(`${base}/api/does-not-exist`)
    assert.ok(unknownApi.status === 404 || unknownApi.status === 503, `unexpected status ${unknownApi.status}`)
    const unknownApiBody = await unknownApi.text()
    assert.ok(!unknownApiBody.trimStart().toLowerCase().startsWith('<!doctype'), 'API returned HTML')
    assert.doesNotThrow(() => JSON.parse(unknownApiBody))

    // 3. Config endpoint returns valid JSON (null when auth unconfigured)
    const cfgRes = await fetch(`${base}/api/config`)
    assert.equal(cfgRes.status, 200)
    assert.match(cfgRes.headers.get('content-type') || '', /application\/json/)
    await cfgRes.json()

    // 4. Event info returns clean JSON with no leaked phone numbers
    const eventRes = await fetch(`${base}/api/event-info`)
    assert.equal(eventRes.status, 200)
    const eventText = await eventRes.text()
    const eventInfo = JSON.parse(eventText)
    assert.equal(typeof eventInfo.dbConfigured, 'boolean')
    assert.ok(eventInfo.config && typeof eventInfo.config === 'object')
    assert.ok(Array.isArray(eventInfo.announcements))
    assert.ok(!/\+91\d{10}/.test(eventText), 'phone number leaked in /api/event-info')

    // 5. All primary and clean routes return 200 text/html
    for (const route of ['/', '/jap', '/ramkatha', '/gallery', '/seva', '/admin']) {
      const res = await fetch(`${base}${route}`)
      assert.equal(res.status, 200, `route ${route} failed`)
      assert.match(res.headers.get('content-type') || '', /text\/html/, `route ${route} wrong mime`)
      const html = await res.text()
      assert.match(html, /translate="no"/, `route ${route} missing translate="no"`)
    }

    // 6. PWA manifest & service worker checks
    const manifestRes = await fetch(`${base}/manifest.webmanifest`)
    assert.equal(manifestRes.status, 200)
    const manifest = await manifestRes.json()
    assert.ok(manifest.name && manifest.start_url)

    const swRes = await fetch(`${base}/sw.js`)
    assert.equal(swRes.status, 200)
    assert.match(swRes.headers.get('cache-control') || '', /no-cache/)
    const swText = await swRes.text()
    assert.ok(swText.includes("startsWith('/api/')"), 'SW must bypass /api/')
    assert.ok(!swText.includes('"assets"'), 'SW must not include assets directory')

    // 7. Missing static file returns JSON 404 (never index.html)
    const missRes = await fetch(`${base}/nonexistent-asset.webp`)
    assert.equal(missRes.status, 404)
    assert.match(missRes.headers.get('content-type') || '', /application\/json/)

    // 8. When DB is not configured in sandbox, DB-backed endpoints return honest 503 (never fake counts/writes)
    if (!health.dbConfigured) {
      const totalRes = await fetch(`${base}/api/total`)
      assert.equal(totalRes.status, 503)

      const kalashRes = await fetch(`${base}/api/kalash-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test User', phone: '9876543210', members: 1, consent: true }),
      })
      assert.equal(kalashRes.status, 503)

      const volRes = await fetch(`${base}/api/volunteer-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test User', phone: '9876543210', role: 'general', consent: true }),
      })
      assert.equal(volRes.status, 503)

      const adminRes = await fetch(`${base}/api/admin/overview`, {
        headers: { Authorization: 'Bearer admin' },
      })
      assert.equal(adminRes.status, 503)
    }

    console.log('HTTP route & honest-unconfigured-env checks PASS')
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
}

// In-memory contract simulation mirroring schema.sql contribute() semantics
// (explicitly NOT a live PostgreSQL load test)
function runContributeContractSimulation() {
  const streams = new Map()
  const days = new Map()
  const shards = new Map()

  function contribute(uid, device, d, upto) {
    if (!Number.isSafeInteger(upto) || upto <= 0) throw Object.assign(new Error('range'), { code: 'P0002' })
    const sKey = `${uid}|${device}|${d}`
    const oldN = streams.get(sKey) || 0
    if (upto <= oldN) return oldN // idempotent replay / retry guard
    const delta = upto - oldN
    if (delta > 32 || upto > 600000) throw Object.assign(new Error('range'), { code: 'P0002' })
    streams.set(sKey, upto)
    const dKey = `${uid}|${d}`
    days.set(dKey, (days.get(dKey) || 0) + delta)
    shards.set(d, (shards.get(d) || 0) + delta)
    return upto
  }

  const day = '2027-01-22'
  // Cross-device + duplicate replay check
  assert.equal(contribute('u1', 'dev-a', day, 10), 10)
  assert.equal(contribute('u1', 'dev-a', day, 10), 10) // duplicate replay -> no double count
  assert.equal(contribute('u1', 'dev-a', day, 7), 10)  // stale retry -> no double count
  assert.equal(contribute('u1', 'dev-b', day, 20), 20) // second device adds independently
  assert.equal(days.get(`u1|${day}`), 30)
  assert.equal(shards.get(day), 30)

  // Range guard (>32 delta)
  assert.throws(() => contribute('u1', 'dev-a', day, 50), e => e.code === 'P0002')
  // 100 synthetic accounts × 10 incremental writes (cumulative 30 per account = 3000)
  for (let i = 0; i < 100; i++) {
    for (let k = 1; k <= 10; k++) {
      contribute(`sim-${i}`, 'dev-1', day, k * 3)
      contribute(`sim-${i}`, 'dev-1', day, k * 3) // replay same write
    }
  }
  assert.equal(shards.get(day), 3030)

  // Mala & 1-crore goal boundary checks
  assert.equal(malaProgress(108).completedMalas, 1)
  assert.equal(malaProgress(108).isCompleteRing, true)
  assert.equal(malaProgress(109).beadInRound, 1)
  assert.equal(goalProgress(9_999_999, GOAL_TOTAL).reached, false)
  assert.equal(goalProgress(10_000_000, GOAL_TOTAL).reached, true)
  assert.equal(goalProgress(10_000_001, GOAL_TOTAL).count, 10_000_001)
  assert.equal(goalProgress(10_000_001, GOAL_TOTAL).fillPercent, 100)

  console.log('In-memory contribute() idempotency, replay, range & 1-crore boundary simulation PASS (not live Postgres)')
}

await runHttpChecks()
runContributeContractSimulation()
