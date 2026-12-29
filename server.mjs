import { createServer } from 'node:http'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { initializeApp, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { totals, profile, save, write, removeAccount, validDay, dbConfigured } from './data.mjs'
import { IN_PHONE_RE, UUID_V4_RE, isHttpsUrl, isValidDisplayName } from './domain.mjs'

function parseFirebaseWebConfig() {
  const raw = process.env.FIREBASE_WEB_CONFIG
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !parsed.projectId) return null
    return parsed
  } catch {
    return null
  }
}

const web = parseFirebaseWebConfig()
if (web && !getApps().length) {
  initializeApp({ projectId: web.projectId })
}

const canonicalHttpsUrl = isHttpsUrl(process.env.CANONICAL_ORIGIN)
  ? new URL(process.env.CANONICAL_ORIGIN).origin
  : null

const posterArchiveAfter = process.env.POSTER_ARCHIVE_AFTER_IST || '2027-01-31T23:59:59.999+05:30'

const publicDir = path.resolve('public')
const files = new Map()
for (const entry of readdirSync(publicDir)) {
  const full = path.join(publicDir, entry)
  if (full.startsWith(publicDir + path.sep) && statSync(full).isFile()) {
    files.set(entry, readFileSync(full))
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

export function serve(verify = async token => getAuth().verifyIdToken(token)) {
  return createServer(async (req, res) => {
    const out = (status, v = {}) => {
      res.writeHead(status, {
        'Content-Type': 'application/json;charset=utf-8',
        'Cache-Control': 'private,no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      })
      res.end(JSON.stringify(v))
    }

    try {
      const reqUrl = new URL(req.url || '/', 'http://localhost')
      const rawPath = reqUrl.pathname.slice(1)
      const p = rawPath || 'index.html'

      if (!p.startsWith('api/')) {
        if (!files.has(p)) return out(404, { error: 'Not found' })
        const ext = p.split('.').pop()?.toLowerCase() || ''
        const cacheHeader = p === 'sw.js' || p.endsWith('.html') ? 'no-cache' : 'public,max-age=3600'
        res.writeHead(200, {
          'Content-Type': mimeTypes[ext] || 'application/octet-stream',
          'Cache-Control': cacheHeader,
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
        })
        return res.end(files.get(p))
      }

      if (p === 'api/health') {
        return out(200, {
          ok: true,
          authConfigured: Boolean(web),
          dbConfigured,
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
          ...(web.messagingSenderId ? { messagingSenderId: web.messagingSenderId } : {}),
          ...(canonicalHttpsUrl ? { canonicalOrigin: canonicalHttpsUrl } : {}),
          posterArchiveAfter,
        })
      }

      if (!web || !dbConfigured) {
        return out(503, { error: 'Service unavailable' })
      }

      if (p === 'api/total') {
        if (Date.now() > until) {
          until = Date.now() + 1500
          memo = totals().catch(e => {
            until = 0
            throw e
          })
        }
        return out(200, { ...(await memo), now: Date.now() })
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
      if (!uid || user.firebase?.sign_in_provider !== 'phone' || !IN_PHONE_RE.test(phone || '')) {
        return out(403, { error: 'Phone verification required' })
      }

      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 2000) return out(413, { error: 'Payload too large' })
      }

      const data = JSON.parse(body || '{}')
      const { device, d, n, name } = data

      if (p === 'api/delete-account') {
        if (data.confirmDelete !== true) return out(400, { error: 'Confirmation required' })
        await removeAccount(uid, phone)
        return out(200, { deleted: true })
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
      const code = e?.code
      if (code === '23505') return out(409, { error: 'Phone already registered' })
      if (code === 'P0003') return out(429, { error: 'Rate limited' })
      if (code === 'P0002' || e instanceof SyntaxError) return out(400, { error: 'Invalid request' })
      return out(503, { error: 'Service unavailable' })
    }
  })
}
