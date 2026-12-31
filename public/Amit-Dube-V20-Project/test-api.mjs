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
    assert.equal(typeof health.dbReachable, 'boolean')
    assert.equal(typeof health.authConfigured, 'boolean')

    // 2. API routes never return HTML index fallback
    const unknownApi = await fetch(`${base}/api/does-not-exist`)
    assert.ok(unknownApi.status === 404 || unknownApi.status === 503, `unexpected status ${unknownApi.status}`)
    const unknownApiBody = await unknownApi.text()
    assert.ok(!unknownApiBody.trimStart().toLowerCase().startsWith('<!doctype'), 'API returned HTML')
    assert.doesNotThrow(() => JSON.parse(unknownApiBody))

    // 3. Config & /api/jap?op=config endpoints return valid JSON (null when auth unconfigured)
    for (const cfgUrl of [`${base}/api/config`, `${base}/api/jap?op=config`]) {
      const cfgRes = await fetch(cfgUrl)
      assert.equal(cfgRes.status, 200, `${cfgUrl} failed`)
      assert.match(cfgRes.headers.get('content-type') || '', /application\/json/)
      await cfgRes.json()
    }

    const badOpRes = await fetch(`${base}/api/jap?op=unknown`)
    assert.equal(badOpRes.status, 404)
    assert.match(badOpRes.headers.get('content-type') || '', /application\/json/)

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
    for (const route of ['/', '/jap', '/ramkatha', '/gallery', '/seva', '/admin', '/invite', '/invitation', '/live', '/verify']) {
      const res = await fetch(`${base}${route}`)
      assert.equal(res.status, 200, `route ${route} failed`)
      assert.match(res.headers.get('content-type') || '', /text\/html/, `route ${route} wrong mime`)
      const html = await res.text()
      assert.match(html, /translate="no"/, `route ${route} missing translate="no"`)
    }

    // 6. PWA manifest, new Rudraksha/dawn assets & service worker checks
    const manifestRes = await fetch(`${base}/manifest.webmanifest`)
    assert.equal(manifestRes.status, 200)
    const manifest = await manifestRes.json()
    assert.ok(manifest.name && manifest.start_url)

    for (const asset of ['rudraksha.webp', 'dawn.webp', 'parivar.webp', 'poster.webp', 'portrait.webp', 'jap-auth.js', 'auth.js', 'mala.js', 'pledge.js', 'challenge.js', 'platform.js', 'live.html', 'live.js', 'verify.html', 'verify.js', 'invite.html', 'invitation.html', 'invite.js', 'invite.css']) {
      const assetRes = await fetch(`${base}/${asset}`)
      assert.equal(assetRes.status, 200, `missing asset ${asset}`)
    }

    const fbCfgRes = await fetch(`${base}/firebase-applet-config.json`)
    assert.equal(fbCfgRes.status, 200, 'missing /firebase-applet-config.json')
    const fbCfg = await fbCfgRes.json()
    assert.ok(fbCfg.projectId && fbCfg.apiKey, 'invalid firebase-applet-config.json')

    const swRes = await fetch(`${base}/sw.js`)
    assert.equal(swRes.status, 200)
    assert.match(swRes.headers.get('cache-control') || '', /no-cache/)
    const swText = await swRes.text()
    assert.match(swText,/amit-dube-v20-[a-f0-9]{12}/)
    const cached=JSON.parse(swText.match(/const files = (.*);/)[1])
    for(const file of ['darshan.css','ui-04-home.png','ui-01-jap.png','ui-ram-darbar.png','ui-diya.png','ui-05B-poster.png']){
      assert.ok(cached.includes(file),file+' must be cached')
      const res=await fetch(base+'/'+file)
      assert.equal(res.status,200)
      assert.match(res.headers.get('content-type'),file.endsWith('.png')?/image\/png/:/text\/css/)
      await res.arrayBuffer()
    }
    assert.ok(swText.includes("startsWith('/api/')"), 'SW must bypass /api/')
    assert.ok(swText.includes("/firebase-applet-config.json"), 'SW must bypass firebase-applet-config.json')
    assert.ok(swText.includes("/Kit/"), 'SW must bypass /Kit/')
    assert.ok(swText.includes('"rudraksha.webp"') && swText.includes('"dawn.webp"'), 'SW missing new Jap assets')
    assert.ok(swText.includes('"invite.js"') && swText.includes('"invite.css"') && swText.includes('"invite.html"') && swText.includes('"invitation.html"'), 'SW missing invitation assets')
    assert.ok(swText.includes('"platform.js"') && swText.includes('"live.html"') && swText.includes('"live.js"') && swText.includes('"verify.html"') && swText.includes('"verify.js"'), 'SW missing platform/live/verify assets')
    assert.ok(swText.includes('"jap-auth.js"') && swText.includes('"pledge.js"') && swText.includes('"challenge.js"'), 'SW missing new Jap scripts')
    assert.ok(!swText.includes('"assets"'), 'SW must not include assets directory')
    assert.ok(!swText.includes('"Kit"'), 'SW must not precache Kit directory')

    // 7. Missing static file returns JSON 404 (never index.html)
    const missRes = await fetch(`${base}/nonexistent-asset.webp`)
    assert.equal(missRes.status, 404)
    assert.match(missRes.headers.get('content-type') || '', /application\/json/)

    // 8. When DB is not configured in sandbox, DB-backed & readiness endpoints return honest 503 (never fake counts/writes/readiness)
    if (!health.dbConfigured) {
      assert.equal(health.dbReachable, false)
      const readyRes = await fetch(`${base}/api/jap?op=ready`)
      assert.equal(readyRes.status, 503, '/api/jap?op=ready should return 503 when unconfigured')
      const readyBody = await readyRes.json()
      assert.equal(readyBody.ok, false)
      assert.equal(readyBody.schema, false)
      assert.equal(typeof readyBody.config, 'boolean')
      assert.equal(readyBody.dbConfigured, false)
      assert.equal(readyBody.dbReachable, false)

      for (const totalUrl of [`${base}/api/total`, `${base}/api/jap?op=total`]) {
        const totalRes = await fetch(totalUrl)
        assert.equal(totalRes.status, 503, `${totalUrl} should return 503 when DB unconfigured`)
      }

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

    console.log('HTTP route, /api/jap, assets & honest-unconfigured-env checks PASS')
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
}

// Simulate Vercel serverless bundle where public/ does not exist in CWD
async function runServerlessNoPublicImportCheck() {
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const path = await import('node:path')
  const { execFileSync } = await import('node:child_process')

  const repoRoot = process.cwd()
  const serverUrl = new URL(`file://${path.join(repoRoot, 'server.mjs')}`).href
  const japHandlerUrl = new URL(`file://${path.join(repoRoot, 'api', 'jap.mjs')}`).href
  const emptyDir = mkdtempSync(path.join(tmpdir(), 'amit-dube-nopub-'))
  try {
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import(${JSON.stringify(serverUrl)}).then(() => import(${JSON.stringify(japHandlerUrl)})).then(() => console.log('no-public-import-ok'))`,
      ],
      { cwd: emptyDir, stdio: 'pipe' }
    )
    console.log('Serverless import check without public/ directory PASS')
  } finally {
    rmSync(emptyDir, { recursive: true, force: true })
  }
}

// In-memory contract simulation mirroring schema.sql contribute() and contribute_guest() semantics
// (explicitly NOT a live PostgreSQL load test)
function runContributeContractSimulation() {
  const streams = new Map()
  const days = new Map()
  const guestDays = new Map()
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

  function contributeGuest(uid, d, upto) {
    if (!Number.isSafeInteger(upto) || upto <= 0) throw Object.assign(new Error('range'), { code: 'P0002' })
    const gKey = `${uid}|${d}`
    const oldN = guestDays.get(gKey) || 0
    if (upto <= oldN) return oldN
    const delta = upto - oldN
    if (delta > 32 || upto > 600000) throw Object.assign(new Error('range'), { code: 'P0002' })
    guestDays.set(gKey, upto)
    shards.set(d, (shards.get(d) || 0) + delta)
    return upto
  }

  const day = '2027-01-22'
  // Cross-device + duplicate replay check (registered)
  assert.equal(contribute('u1', 'dev-a', day, 10), 10)
  assert.equal(contribute('u1', 'dev-a', day, 10), 10)
  assert.equal(contribute('u1', 'dev-a', day, 7), 10)
  assert.equal(contribute('u1', 'dev-b', day, 20), 20)
  assert.equal(days.get(`u1|${day}`), 30)

  // Anonymous guest check (separate guest_jap table, shared shard totals)
  assert.equal(contributeGuest('anon-1', day, 12), 12)
  assert.equal(contributeGuest('anon-1', day, 12), 12)
  assert.equal(contributeGuest('anon-1', day, 5), 12)
  assert.equal(guestDays.get(`anon-1|${day}`), 12)
  assert.equal(shards.get(day), 42)

  // Range guard (>32 delta)
  assert.throws(() => contribute('u1', 'dev-a', day, 50), e => e.code === 'P0002')
  assert.throws(() => contributeGuest('anon-1', day, 50), e => e.code === 'P0002')

  // 100 synthetic accounts × 10 incremental writes (cumulative 30 per account = 3000)
  for (let i = 0; i < 100; i++) {
    for (let k = 1; k <= 10; k++) {
      contribute(`sim-${i}`, 'dev-1', day, k * 3)
      contribute(`sim-${i}`, 'dev-1', day, k * 3)
    }
  }
  assert.equal(shards.get(day), 3042)

  // Mala & 1-crore goal boundary checks (108 / 109 / 216 / 217)
  assert.equal(malaProgress(108).completedMalas, 1)
  assert.equal(malaProgress(108).isCompleteRing, true)
  assert.equal(malaProgress(109).beadInRound, 1)
  assert.equal(malaProgress(216).completedMalas, 2)
  assert.equal(malaProgress(216).isCompleteRing, true)
  assert.equal(malaProgress(217).beadInRound, 1)
  assert.equal(goalProgress(9_999_999, GOAL_TOTAL).reached, false)
  assert.equal(goalProgress(10_000_000, GOAL_TOTAL).reached, true)
  assert.equal(goalProgress(10_000_001, GOAL_TOTAL).count, 10_000_001)
  assert.equal(goalProgress(10_000_001, GOAL_TOTAL).fillPercent, 100)

  console.log('In-memory contribute() + contribute_guest() idempotency, replay, range & 1-crore boundary simulation PASS (not live Postgres)')
}

await runHttpChecks()
await runServerlessNoPublicImportCheck()
runContributeContractSimulation()
