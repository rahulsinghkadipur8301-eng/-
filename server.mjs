import { createServer } from 'node:http'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { initializeApp, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import {
  totals,
  profile,
  save,
  write,
  writeGuest,
  guestProfile,
  removeAccount,
  validDay,
  dbConfigured,
  checkDbHealth,
  checkSchemaReadiness,
  saveRegistration,
  listRegistrations,
  updateRegistrationStatus,
  listAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getEventConfigMap,
  setEventConfigEntry,
} from './data.mjs'
import { IN_PHONE_RE, UUID_V4_RE, isHttpsUrl, isValidDisplayName, normalizeIndianPhone } from './domain.mjs'

function getWebConfig() {
  const raw = process.env.FIREBASE_WEB_CONFIG
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && parsed.projectId) return parsed
    } catch {}
  }
  try {
    const cfgPath = path.resolve('firebase-applet-config.json')
    const parsed = JSON.parse(readFileSync(cfgPath, 'utf8'))
    if (parsed && typeof parsed === 'object' && parsed.projectId && parsed.apiKey) return parsed
  } catch {}
  return null
}

function getFirebaseAuth() {
  const web = getWebConfig()
  if (!web) throw new Error('Firebase auth not configured')
  if (!getApps().length) {
    initializeApp({ projectId: web.projectId })
  }
  return getAuth()
}

const canonicalHttpsUrl = isHttpsUrl(process.env.CANONICAL_ORIGIN)
  ? new URL(process.env.CANONICAL_ORIGIN).origin
  : null

const posterArchiveAfter = process.env.POSTER_ARCHIVE_AFTER_IST || '2027-01-31T23:59:59.999+05:30'

const CLEAN_ROUTES = {
  jap: 'jap.html',
  ramkatha: 'ramkatha.html',
  gallery: 'gallery.html',
  seva: 'seva.html',
  admin: 'admin.html',
  invite: 'invite.html',
  invitation: 'invitation.html',
  live: 'live.html',
  verify: 'verify.html',
}

const JAP_OPS = new Map([
  ['ready', 'api/ready'],
  ['config', 'api/config'],
  ['total', 'api/total'],
  ['me', 'api/me'],
  ['register', 'api/register'],
  ['count', 'api/count'],
])

function logEvent(level, event, meta = {}) {
  const payload = { level, event, ts: new Date().toISOString(), ...meta }
  if (level === 'error') console.error(JSON.stringify(payload))
  else console.log(JSON.stringify(payload))
}

const EVENT_CONFIG_KEYS = [
  'venueAddress',
  'mapsUrl',
  'dailyTimings',
  'railInfo',
  'parkingInfo',
  'accessibilityInfo',
  'livestreamUrl',
  'recordingUrl',
  'dailyMessage',
]

const URL_CONFIG_KEYS = new Set(['mapsUrl', 'livestreamUrl', 'recordingUrl'])
const VOLUNTEER_ROLES = new Set(['general', 'crowd', 'prasad', 'water', 'elder-care', 'tech'])
const REG_STATUSES = new Set(['pending', 'confirmed', 'cancelled'])

function envEventDefaults() {
  const pickUrl = v => (isHttpsUrl(v) ? new URL(v).href : '')
  const pickText = (v, max = 800) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  return {
    venueAddress: pickText(process.env.VENUE_ADDRESS),
    mapsUrl: pickUrl(process.env.MAPS_DIRECTIONS_URL),
    dailyTimings: pickText(process.env.DAILY_KATHA_TIMINGS),
    railInfo: pickText(process.env.RAIL_GUIDANCE),
    parkingInfo: pickText(process.env.PARKING_GUIDANCE),
    accessibilityInfo: pickText(process.env.ACCESSIBILITY_GUIDANCE),
    livestreamUrl: pickUrl(process.env.YOUTUBE_LIVESTREAM_URL),
    recordingUrl: pickUrl(process.env.POST_EVENT_RECORDING_URL),
    dailyMessage: '',
  }
}

function parseAllowlist(raw) {
  return new Set(
    (raw || '')
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean)
  )
}

function isAuthorizedAdmin(user) {
  if (!user) return false
  if (user.admin === true) return true
  const phoneAllow = parseAllowlist(process.env.ADMIN_PHONES)
  const emailAllow = parseAllowlist(process.env.ADMIN_EMAILS)
  if (user.phone_number && phoneAllow.has(String(user.phone_number).toLowerCase())) return true
  if (user.email && user.email_verified && emailAllow.has(String(user.email).toLowerCase())) return true
  return false
}

// Simple bounded rate limiter (per key per window)
const rateBuckets = new Map()
function checkRateLimit(key, maxHits = 8, windowMs = 600_000) {
  const now = Date.now()
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets) {
      if (now > v.resetAt) rateBuckets.delete(k)
    }
  }
  const bucket = rateBuckets.get(key)
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (bucket.count >= maxHits) return false
  bucket.count++
  return true
}

const publicDir = path.resolve('public')
const files = new Map()
function loadPublicFiles() {
  files.clear()
  try {
    for (const entry of readdirSync(publicDir)) {
      const full = path.join(publicDir, entry)
      if (full.startsWith(publicDir + path.sep) && statSync(full).isFile()) {
        files.set(entry, readFileSync(full))
      }
    }
  } catch {
    // On serverless platforms (e.g. Vercel), public/ is served from CDN and may not exist in the function bundle.
  }
}

const mimeTypes = {
  html: 'text/html;charset=utf-8',
  css: 'text/css;charset=utf-8',
  js: 'application/javascript;charset=utf-8',
  mjs: 'application/javascript;charset=utf-8',
  webmanifest: 'application/manifest+json;charset=utf-8',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  png: 'image/png',
  woff2: 'font/woff2',
  json: 'application/json;charset=utf-8',
}

let memo = null
let until = 0

function isJsonContentType(header) {
  return typeof header === 'string' && header.toLowerCase().split(';')[0].trim() === 'application/json'
}

async function readJsonBody(req, maxBytes = 4096) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body
  }
  let body = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    body += chunk
    if (body.length > maxBytes) {
      const err = new Error('Payload too large')
      err.status = 413
      throw err
    }
  }
  return JSON.parse(body || '{}')
}

function writeJson(res, status, v = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json;charset=utf-8',
    'Cache-Control': 'private,no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  })
  res.end(JSON.stringify(v))
}

function sanitizeText(val, max = 300) {
  return typeof val === 'string' ? val.normalize().replace(/\s+/g, ' ').trim().slice(0, max) : ''
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim()
  return req.socket?.remoteAddress || 'unknown'
}

export async function handleApiRequest(req, res, verify = async token => getFirebaseAuth().verifyIdToken(token)) {
  const out = (status, v = {}) => writeJson(res, status, v)

  try {
    const web = getWebConfig()
    const reqUrl = new URL(req.url || '/', 'http://localhost')
    let p = reqUrl.pathname.replace(/^\/+/, '').replace(/\/+$/, '')

    if (p === 'api/jap') {
      const op = reqUrl.searchParams.get('op') || ''
      const mappedOp = JAP_OPS.get(op)
      if (!mappedOp) return out(404, { error: 'Not found' })
      p = mappedOp
    }

    if (p === 'api/ready') {
      const configReady = Boolean(web && web.apiKey && web.authDomain && web.projectId && web.appId)
      const readiness = await checkSchemaReadiness()
      const ready = configReady && readiness.reachable && readiness.schemaReady
      return out(ready ? 200 : 503, {
        ok: ready,
        schema: readiness.schemaReady,
        config: configReady,
        dbConfigured,
        dbReachable: readiness.reachable,
        ...(readiness.missing?.length ? { missing: readiness.missing } : {}),
        ...(readiness.errorCode ? { dbErrorCode: readiness.errorCode } : {}),
      })
    }

    if (p === 'api/health') {
      const dbReachable = dbConfigured ? await checkDbHealth().catch(() => false) : false
      return out(200, {
        ok: true,
        authConfigured: Boolean(web),
        dbConfigured,
        dbReachable,
        canonicalOrigin: canonicalHttpsUrl,
        posterArchiveAfter,
      })
    }

    if (p === 'api/config') {
      if (!web) return out(200, null)
      return out(200, {
        apiKey: web.apiKey,
        authDomain: web.authDomain,
        projectId: web.projectId,
        appId: web.appId,
        ...(web.firestoreDatabaseId ? { firestoreDatabaseId: web.firestoreDatabaseId } : {}),
        ...(web.storageBucket ? { storageBucket: web.storageBucket } : {}),
        ...(web.messagingSenderId ? { messagingSenderId: web.messagingSenderId } : {}),
        ...(canonicalHttpsUrl ? { canonicalOrigin: canonicalHttpsUrl } : {}),
        posterArchiveAfter,
      })
    }

    if (p === 'api/event-info') {
      const defaults = envEventDefaults()
      if (!dbConfigured) {
        return out(200, {
          dbConfigured: false,
          config: defaults,
          announcements: [],
        })
      }
      try {
        const [dbConfig, announcements] = await Promise.all([
          getEventConfigMap(),
          listAnnouncements(true),
        ])
        const merged = { ...defaults }
        for (const k of EVENT_CONFIG_KEYS) {
          if (typeof dbConfig[k] === 'string' && dbConfig[k].trim()) {
            merged[k] = URL_CONFIG_KEYS.has(k)
              ? (isHttpsUrl(dbConfig[k]) ? new URL(dbConfig[k]).href : '')
              : dbConfig[k].trim()
          }
        }
        return out(200, {
          dbConfigured: true,
          config: merged,
          announcements,
        })
      } catch {
        return out(200, {
          dbConfigured: false,
          config: defaults,
          announcements: [],
        })
      }
    }

    if (!dbConfigured) {
      return out(503, { error: 'Service unavailable' })
    }

    if (p === 'api/total') {
      if (!web) return out(503, { error: 'Service unavailable' })
      if (Date.now() > until) {
        until = Date.now() + 1500
        memo = totals().catch(e => {
          until = 0
          throw e
        })
      }
      return out(200, { ...(await memo), now: Date.now() })
    }

    // Public Kalash Yatra & Volunteer registrations (DB-backed, rate-limited, no phone exposure)
    if (p === 'api/kalash-register' || p === 'api/volunteer-register') {
      if (req.method !== 'POST' || !isJsonContentType(req.headers['content-type'])) {
        return out(405, { error: 'Method not allowed' })
      }
      const data = await readJsonBody(req, 2048)
      const fullName = sanitizeText(data.name, 70)
      const phone = normalizeIndianPhone(String(data.phone || ''))
      if (!isValidDisplayName(fullName) || !phone || data.consent !== true) {
        return out(400, { error: 'Valid name, Indian mobile number, and consent are required' })
      }
      if (!checkRateLimit(`reg:${clientIp(req)}`, 10) || !checkRateLimit(`regp:${phone}`, 4)) {
        return out(429, { error: 'Too many submissions. Please try again shortly.' })
      }
      const kind = p === 'api/kalash-register' ? 'kalash' : 'volunteer'
      const membersRaw = Number(data.members)
      const members =
        kind === 'kalash' && Number.isInteger(membersRaw) && membersRaw >= 1 && membersRaw <= 10
          ? membersRaw
          : 1
      const roleRaw = sanitizeText(data.role, 32).toLowerCase()
      const role = kind === 'volunteer' && VOLUNTEER_ROLES.has(roleRaw) ? roleRaw : 'general'
      const area = sanitizeText(data.area, 120)
      const notes = sanitizeText(data.notes, 300)
      const row = await saveRegistration({ kind, fullName, phone, members, role, area, notes })
      return out(201, {
        ok: true,
        id: row.id,
        kind: row.kind,
        status: row.status,
      })
    }

    // Admin management routes (reuse existing Firebase Auth + server-side allowlist)
    if (p.startsWith('api/admin/')) {
      if (!web) return out(503, { error: 'Auth not configured' })
      const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
      if (!token) return out(401, { error: 'Missing token' })
      let user
      try {
        user = await verify(token)
      } catch {
        return out(401, { error: 'Invalid token' })
      }
      if (!isAuthorizedAdmin(user)) {
        return out(403, { error: 'Admin access required' })
      }

      if (p === 'api/admin/overview' && req.method === 'GET') {
        const [regs, anns, cfg, jTotals] = await Promise.all([
          listRegistrations(),
          listAnnouncements(false),
          getEventConfigMap(),
          totals().catch(() => null),
        ])
        return out(200, {
          ok: true,
          registrations: regs,
          announcements: anns,
          config: cfg,
          japTotals: jTotals,
        })
      }

      if (req.method !== 'POST' || !isJsonContentType(req.headers['content-type'])) {
        return out(405, { error: 'Method not allowed' })
      }
      const data = await readJsonBody(req, 4096)

      if (p === 'api/admin/announcements') {
        const titleHi = sanitizeText(data.titleHi, 160)
        const bodyHi = sanitizeText(data.bodyHi, 600)
        if (!titleHi || !bodyHi) return out(400, { error: 'Hindi title and message required' })
        const created = await createAnnouncement({
          titleHi,
          titleMr: sanitizeText(data.titleMr, 160),
          titleEn: sanitizeText(data.titleEn, 160),
          bodyHi,
          bodyMr: sanitizeText(data.bodyMr, 600),
          bodyEn: sanitizeText(data.bodyEn, 600),
        })
        return out(201, { ok: true, announcement: created })
      }

      if (p === 'api/admin/announcements/delete') {
        const id = Number(data.id)
        if (!Number.isSafeInteger(id) || id <= 0) return out(400, { error: 'Invalid id' })
        const ok = await deleteAnnouncement(id)
        return out(ok ? 200 : 404, ok ? { ok: true } : { error: 'Not found' })
      }

      if (p === 'api/admin/event-config') {
        for (const key of EVENT_CONFIG_KEYS) {
          if (!(key in data)) continue
          const rawVal = sanitizeText(data[key], 800)
          if (rawVal && URL_CONFIG_KEYS.has(key) && !isHttpsUrl(rawVal)) {
            return out(400, { error: `Invalid HTTPS URL for ${key}` })
          }
          await setEventConfigEntry(key, rawVal)
        }
        return out(200, { ok: true, config: await getEventConfigMap() })
      }

      if (p === 'api/admin/registrations/status') {
        const id = Number(data.id)
        const status = sanitizeText(data.status, 20)
        if (!Number.isSafeInteger(id) || id <= 0 || !REG_STATUSES.has(status)) {
          return out(400, { error: 'Invalid registration update' })
        }
        const updated = await updateRegistrationStatus(id, status)
        return out(updated ? 200 : 404, updated ? { ok: true, registration: updated } : { error: 'Not found' })
      }

      return out(404, { error: 'Not found' })
    }

    if (!web) {
      return out(503, { error: 'Service unavailable' })
    }

    if (req.method !== 'POST' || !isJsonContentType(req.headers['content-type'])) {
      return out(405, { error: 'Method not allowed' })
    }

    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
    if (!token) return out(401, { error: 'Missing token' })

    let user
    try {
      user = await verify(token)
    } catch {
      return out(401, { error: 'Invalid token' })
    }

    const { uid, phone_number: phone } = user || {}
    const provider = user?.firebase?.sign_in_provider
    const isGuest = Boolean(uid) && provider === 'anonymous'
    const isPhone = Boolean(uid) && provider === 'phone' && IN_PHONE_RE.test(phone || '')

    if (!isGuest && !isPhone) {
      return out(403, { error: 'Phone verification or anonymous session required' })
    }

    const data = await readJsonBody(req, 2000)
    const { device, d, n, name } = data

    if (p === 'api/delete-account') {
      if (!isPhone) return out(403, { error: 'Phone verification required' })
      if (data.confirmDelete !== true) return out(400, { error: 'Confirmation required' })
      await removeAccount(uid, phone)
      return out(200, { deleted: true })
    }

    if (isGuest) {
      if (p === 'api/register') return out(403, { error: 'Phone verification required' })
      if (p !== 'api/me' && p !== 'api/count') return out(404, { error: 'Not found' })
      if (p === 'api/count') {
        if (!checkRateLimit(`guest:${clientIp(req)}`, 120, 60_000) || !checkRateLimit(`g:${uid}`, 60, 60_000)) {
          return out(429, { error: 'Rate limited' })
        }
        if (!Number.isSafeInteger(n) || n <= 0 || typeof d !== 'string') {
          return out(400, { error: 'Invalid count payload' })
        }
        if (!validDay(d)) return out(410, { error: 'Submission window expired' })
        await writeGuest(uid, d, n)
      }
      return out(200, await guestProfile(uid))
    }

    if (!UUID_V4_RE.test(device || '')) return out(400, { error: 'Invalid device identifier' })

    if (p === 'api/register') {
      if (!isValidDisplayName(name) || data.consent !== true) {
        return out(400, { error: 'Valid name and consent required' })
      }
      await save(uid, phone, name.normalize().trim())
    } else if (p !== 'api/me' && p !== 'api/count') {
      return out(404, { error: 'Not found' })
    }

    let person = await profile(uid, phone, device)
    if (!person) return out(404, { error: 'Account not found' })

    if (p === 'api/count') {
      if (!Number.isSafeInteger(n) || n <= 0 || typeof d !== 'string') {
        return out(400, { error: 'Invalid count payload' })
      }
      if (!validDay(d)) return out(410, { error: 'Submission window expired' })
      await write(uid, device, d, n)
      person = await profile(uid, phone, device)
    }

    return out(200, person)
  } catch (e) {
    if (e?.status === 413) return out(413, { error: 'Payload too large' })
    const code = e?.code
    if (code === '23505') return out(409, { error: 'Already registered' })
    if (code === 'P0003') return out(429, { error: 'Rate limited' })
    if (code === 'P0002' || e instanceof SyntaxError) return out(400, { error: 'Invalid request' })
    logEvent('error', 'api_request_failed', {
      code: typeof code === 'string' ? code : e?.name || 'unknown',
      path: String(req.url || '').split('?')[0].slice(0, 64),
    })
    return out(503, { error: 'Service unavailable' })
  }
}

export function serve(verify = async token => getFirebaseAuth().verifyIdToken(token)) {
  loadPublicFiles()
  return createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', 'http://localhost')
      const rawPath = reqUrl.pathname.replace(/^\/+/, '').replace(/\/+$/, '')

      if (rawPath === 'api' || rawPath.startsWith('api/')) {
        return handleApiRequest(req, res, verify)
      }

      if (rawPath === 'firebase-applet-config.json') {
        const web = getWebConfig()
        if (!web) return writeJson(res, 404, { error: 'Not found' })
        return writeJson(res, 200, {
          apiKey: web.apiKey,
          authDomain: web.authDomain,
          projectId: web.projectId,
          appId: web.appId,
          ...(web.firestoreDatabaseId ? { firestoreDatabaseId: web.firestoreDatabaseId } : {}),
          ...(web.storageBucket ? { storageBucket: web.storageBucket } : {}),
          ...(web.messagingSenderId ? { messagingSenderId: web.messagingSenderId } : {}),
        })
      }

      const mapped = CLEAN_ROUTES[rawPath] || rawPath || 'index.html'
      if (!files.has(mapped)) {
        return writeJson(res, 404, { error: 'Not found' })
      }
      const ext = mapped.split('.').pop()?.toLowerCase() || ''
      const cacheHeader =
        mapped === 'sw.js' || mapped.endsWith('.html') ? 'no-cache' : 'public,max-age=3600'
      res.writeHead(200, {
        'Content-Type': mimeTypes[ext] || 'application/octet-stream',
        'Cache-Control': cacheHeader,
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      })
      return res.end(files.get(mapped))
    } catch {
      return writeJson(res, 500, { error: 'Server error' })
    }
  })
}
