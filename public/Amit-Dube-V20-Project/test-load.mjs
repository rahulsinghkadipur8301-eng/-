import assert from 'node:assert/strict'
import http from 'node:http'

// Isolated local HTTP concurrency benchmark simulating batched idempotent writes + duplicate retries
// + 99,99,999 -> 1,00,00,000 -> 1,00,00,001 goal transition.
// NOTE: Uses an in-memory transactional store. Explicitly NOT a live PostgreSQL / Vercel benchmark.

const GOAL = 10_000_000
const BATCH = 10
const DAY = '2027-01-22'

function createStore() {
  const streams = new Map()
  const shards = new Map()
  return {
    contribute(uid, dev, d, upto) {
      if (!Number.isSafeInteger(upto) || upto <= 0) throw new Error('range')
      const key = `${uid}|${dev}|${d}`
      const oldN = streams.get(key) || 0
      if (upto <= oldN) return { n: oldN, duplicate: true }
      const delta = upto - oldN
      if (delta > 32 || upto > 600_000) throw new Error('delta')
      streams.set(key, upto)
      shards.set(d, (shards.get(d) || 0) + delta)
      return { n: upto, duplicate: false, delta }
    },
    total(d) {
      return shards.get(d) || 0
    },
    seed(d, val) {
      shards.set(d, val)
    },
  }
}

function percentile(sorted, p) {
  if (!sorted.length) return 0
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)
  return sorted[idx]
}

async function runBenchmark(users) {
  const store = createStore()
  const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/count') {
      let body = ''
      req.on('data', chunk => { body += chunk })
      req.on('end', () => {
        try {
          const { uid, dev, upto } = JSON.parse(body)
          const r = store.contribute(uid, dev, DAY, upto)
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ ok: true, n: r.n, total: store.total(DAY) }))
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: err.message }))
        }
      })
      return
    }
    res.writeHead(404)
    res.end()
  })

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const port = server.address().port
  const base = `http://127.0.0.1:${port}`
  const agent = new http.Agent({ keepAlive: true, maxSockets: Math.min(users, 256) })

  const post = payload =>
    new Promise((resolve, reject) => {
      const data = JSON.stringify(payload)
      const start = performance.now()
      const req = http.request(
        `${base}/api/count`,
        {
          method: 'POST',
          agent,
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data),
          },
        },
        res => {
          res.resume()
          res.on('end', () => {
            resolve({ status: res.statusCode, ms: performance.now() - start })
          })
        }
      )
      req.on('error', reject)
      req.end(data)
    })

  const latencies = []
  let errors = 0
  const started = performance.now()

  try {
    // Each virtual user sends one initial batch (10) AND one duplicate retry (10) simultaneously
    const tasks = []
    for (let i = 0; i < users; i++) {
      const payload = { uid: `vu-${i}`, dev: `dev-${i % 4}`, upto: BATCH }
      tasks.push(
        post(payload)
          .then(r => {
            latencies.push(r.ms)
            if (r.status !== 200) errors++
          })
          .catch(() => { errors++ })
      )
      // Duplicate idempotent retry
      tasks.push(
        post(payload)
          .then(r => {
            latencies.push(r.ms)
            if (r.status !== 200) errors++
          })
          .catch(() => { errors++ })
      )
    }

    await Promise.all(tasks)
    const elapsedMs = performance.now() - started
    const totalReqs = users * 2
    const rps = Math.round((totalReqs / elapsedMs) * 1000)
    const expectedSum = users * BATCH
    const actualSum = store.total(DAY)

    assert.equal(errors, 0, `${users} VU benchmark had ${errors} errors`)
    assert.equal(actualSum, expectedSum, `sum mismatch: expected ${expectedSum}, got ${actualSum}`)

    latencies.sort((a, b) => a - b)
    console.log(
      `[LOAD-LOCAL] VUs=${users} reqs=${totalReqs} (50% dup retries) RPS=${rps} ` +
      `p50=${percentile(latencies, 50).toFixed(1)}ms ` +
      `p95=${percentile(latencies, 95).toFixed(1)}ms ` +
      `p99=${percentile(latencies, 99).toFixed(1)}ms ` +
      `errors=${errors} exactSum=${actualSum}`
    )
  } finally {
    agent.destroy()
    await new Promise(resolve => server.close(resolve))
  }
}

function runCroreBoundaryCheck() {
  const store = createStore()
  store.seed(DAY, GOAL - 1)
  assert.equal(store.total(DAY), 9_999_999)
  store.contribute('u-cross', 'd1', DAY, 1)
  assert.equal(store.total(DAY), 10_000_000)
  // Replay does not double-count
  store.contribute('u-cross', 'd1', DAY, 1)
  assert.equal(store.total(DAY), 10_000_000)
  // Overflow past 1 crore keeps counting truthfully
  store.contribute('u-cross', 'd1', DAY, 2)
  assert.equal(store.total(DAY), 10_000_001)
  console.log('[LOAD-LOCAL] 99,99,999 -> 1,00,00,000 -> 1,00,00,001 atomic idempotent boundary PASS')
}

console.log('=== Isolated Local Staging Concurrency Benchmark (NOT live PostgreSQL / Vercel) ===')
for (const vus of [100, 500, 1000]) {
  await runBenchmark(vus)
}
runCroreBoundaryCheck()
