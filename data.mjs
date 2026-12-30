import pg from 'pg'
import { todayIST, validDay } from './domain.mjs'

const cloudSqlName = process.env.CLOUD_SQL_CONNECTION_NAME || ''
const hasCloudSqlSocket = Boolean(cloudSqlName && process.env.SQL_USER && process.env.SQL_DB_NAME)
const hasStructuredSql = Boolean(process.env.SQL_HOST && process.env.SQL_USER && process.env.SQL_DB_NAME)
const hasPgEnv = Boolean(process.env.PGHOST || process.env.PGDATABASE)
export const dbConfigured = Boolean(process.env.DATABASE_URL || hasStructuredSql || hasCloudSqlSocket || hasPgEnv)

const parsedPoolSize = Number(process.env.POOL_SIZE || 6)
const poolConfig = {
  max: Number.isFinite(parsedPoolSize) && parsedPoolSize >= 1 && parsedPoolSize <= 50 ? parsedPoolSize : 6,
  connectionTimeoutMillis: 4000,
  query_timeout: 6500,
  idleTimeoutMillis: 30000,
  statement_timeout: 6500,
  keepAlive: true,
}

const wantsSsl =
  process.env.PGSSLMODE === 'require' ||
  process.env.DATABASE_SSL === 'true' ||
  (typeof process.env.DATABASE_URL === 'string' && /[?&]sslmode=require\b/i.test(process.env.DATABASE_URL))

if (wantsSsl && !hasCloudSqlSocket) {
  poolConfig.ssl = { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' }
}

if (process.env.DATABASE_URL) {
  poolConfig.connectionString = process.env.DATABASE_URL
} else if (hasStructuredSql) {
  poolConfig.host = process.env.SQL_HOST
  poolConfig.user = process.env.SQL_USER
  poolConfig.password = process.env.SQL_PASSWORD
  poolConfig.database = process.env.SQL_DB_NAME
} else if (hasCloudSqlSocket) {
  poolConfig.host = `/cloudsql/${cloudSqlName}`
  poolConfig.user = process.env.SQL_USER
  poolConfig.password = process.env.SQL_PASSWORD
  poolConfig.database = process.env.SQL_DB_NAME
}

export const pool = new pg.Pool(poolConfig)
pool.on('error', err => {
  console.error(JSON.stringify({ level: 'error', event: 'db_pool_error', code: err?.code || err?.name || 'unknown' }))
})

const TRANSIENT_PG_CODES = new Set(['57P01', '57P02', '57P03', '08000', '08003', '08006', '40001', '40P01'])

export async function queryWithRetry(text, params = [], attempts = 2) {
  let lastErr
  for (let i = 0; i < attempts; i++) {
    try {
      return await pool.query(text, params)
    } catch (err) {
      lastErr = err
      const code = err?.code
      if (i + 1 >= attempts || !TRANSIENT_PG_CODES.has(code)) throw err
      await new Promise(resolve => setTimeout(resolve, 120 * (i + 1)))
    }
  }
  throw lastErr
}

export async function checkDbHealth() {
  if (!dbConfigured) return false
  try {
    await queryWithRetry('SELECT 1', [], 2)
    return true
  } catch {
    return false
  }
}

export async function checkSchemaReadiness() {
  if (!dbConfigured) {
    return { reachable: false, schemaReady: false, missing: ['DATABASE_URL'] }
  }
  try {
    await queryWithRetry('SELECT 1', [], 2)
  } catch (err) {
    return { reachable: false, schemaReady: false, missing: [], errorCode: err?.code || err?.name || 'connection_error' }
  }

  const requiredObjects = [
    { label: 'devotees', sql: "SELECT to_regclass('public.devotees') AS id" },
    { label: 'days', sql: "SELECT to_regclass('public.days') AS id" },
    { label: 'streams', sql: "SELECT to_regclass('public.streams') AS id" },
    { label: 'shards', sql: "SELECT to_regclass('public.shards') AS id" },
    { label: 'guest_jap', sql: "SELECT to_regclass('public.guest_jap') AS id" },
    { label: 'registrations', sql: "SELECT to_regclass('public.registrations') AS id" },
    { label: 'announcements', sql: "SELECT to_regclass('public.announcements') AS id" },
    { label: 'event_config', sql: "SELECT to_regclass('public.event_config') AS id" },
    { label: 'contribute(text,uuid,date,bigint)', sql: "SELECT to_regprocedure('public.contribute(text,uuid,date,bigint)') AS id" },
    { label: 'contribute_guest(text,date,bigint)', sql: "SELECT to_regprocedure('public.contribute_guest(text,date,bigint)') AS id" },
  ]

  const missing = []
  try {
    for (const item of requiredObjects) {
      const r = await pool.query(item.sql)
      if (!r.rows[0]?.id) missing.push(item.label)
    }
    return { reachable: true, schemaReady: missing.length === 0, missing }
  } catch (err) {
    return { reachable: true, schemaReady: false, missing, errorCode: err?.code || err?.name || 'schema_check_error' }
  }
}

export const today = todayIST
export { validDay }

export const save = (uid, phone, name) =>
  queryWithRetry(
    'INSERT INTO devotees(uid,phone,display_name) VALUES($1,$2,$3) ON CONFLICT(uid) DO NOTHING',
    [uid, phone, name]
  )

export const write = async (uid, device, d, n) =>
  Number((await queryWithRetry('SELECT contribute($1,$2,$3,$4) ack', [uid, device, d, n])).rows[0].ack)

export const writeGuest = async (uid, d, n) =>
  Number((await queryWithRetry('SELECT contribute_guest($1,$2,$3) ack', [uid, d, n])).rows[0].ack)

export async function guestProfile(uid) {
  const r = await queryWithRetry(
    `SELECT to_char(d,'YYYY-MM-DD') AS d, upto
     FROM guest_jap
     WHERE uid=$1
     ORDER BY d DESC`,
    [uid]
  )
  const days = {}
  for (const row of r.rows) {
    if (row.d) days[row.d] = +row.upto || 0
  }
  return { guest: true, days, acks: { ...days } }
}

export async function profile(uid, phone, device) {
  const r = await queryWithRetry(
    `SELECT a.display_name AS name, to_char(b.d,'YYYY-MM-DD') AS d, b.n, s.upto
     FROM devotees a
     LEFT JOIN days b USING(uid)
     LEFT JOIN streams s ON s.uid=a.uid AND s.d=b.d AND s.device=$3
     WHERE a.uid=$1 AND a.phone=$2
     ORDER BY b.d DESC`,
    [uid, phone, device]
  )
  if (!r.rowCount) return null
  const days = {}
  const acks = {}
  for (const row of r.rows) {
    if (row.d) {
      days[row.d] = +row.n
      acks[row.d] = +row.upto || 0
    }
  }
  return { name: r.rows[0].name, days, acks }
}

export async function removeAccount(uid, phone) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const check = await client.query('SELECT uid FROM devotees WHERE uid=$1 AND phone=$2 FOR UPDATE', [uid, phone])
    if (!check.rowCount) {
      await client.query('ROLLBACK')
      return false
    }
    await client.query('DELETE FROM streams WHERE uid=$1', [uid])
    await client.query('DELETE FROM days WHERE uid=$1', [uid])
    await client.query('DELETE FROM devotees WHERE uid=$1 AND phone=$2', [uid, phone])
    await client.query('COMMIT')
    return true
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

export async function totals() {
  const r = await queryWithRetry(
    `SELECT
       coalesce(sum(n) filter(where d between date '2027-01-22' and date '2027-01-30'), 0) event,
       coalesce(sum(n) filter(where d < date '2027-01-22'), 0) practice,
       coalesce(sum(n) filter(where d > date '2027-01-30'), 0) after
     FROM shards`
  )
  return {
    event: +r.rows[0].event,
    practice: +r.rows[0].practice,
    after: +r.rows[0].after,
  }
}

export async function saveRegistration({ kind, fullName, phone, members, role, area, notes }) {
  const r = await queryWithRetry(
    `INSERT INTO registrations(kind, full_name, phone, members, role, area, notes, consent)
     VALUES($1,$2,$3,$4,$5,$6,$7,true)
     RETURNING id, kind, status, created_at`,
    [kind, fullName, phone, members, role, area, notes]
  )
  return r.rows[0]
}

export async function listRegistrations() {
  const r = await queryWithRetry(
    `SELECT id, kind, full_name, phone, members, role, area, notes, status, created_at
     FROM registrations
     ORDER BY created_at DESC
     LIMIT 500`
  )
  return r.rows
}

export async function updateRegistrationStatus(id, status) {
  const r = await queryWithRetry(
    'UPDATE registrations SET status=$2 WHERE id=$1 RETURNING id, status',
    [id, status]
  )
  return r.rows[0] || null
}

export async function listAnnouncements(onlyActive = true) {
  const r = onlyActive
    ? await queryWithRetry(
        'SELECT id, title_hi, title_mr, title_en, body_hi, body_mr, body_en, active, created_at FROM announcements WHERE active=true ORDER BY created_at DESC LIMIT 30'
      )
    : await queryWithRetry(
        'SELECT id, title_hi, title_mr, title_en, body_hi, body_mr, body_en, active, created_at FROM announcements ORDER BY created_at DESC LIMIT 100'
      )
  return r.rows
}

export async function createAnnouncement({ titleHi, titleMr, titleEn, bodyHi, bodyMr, bodyEn }) {
  const r = await queryWithRetry(
    `INSERT INTO announcements(title_hi, title_mr, title_en, body_hi, body_mr, body_en, active)
     VALUES($1,$2,$3,$4,$5,$6,true)
     RETURNING id, title_hi, title_mr, title_en, body_hi, body_mr, body_en, active, created_at`,
    [titleHi, titleMr, titleEn, bodyHi, bodyMr, bodyEn]
  )
  return r.rows[0]
}

export async function deleteAnnouncement(id) {
  const r = await queryWithRetry('DELETE FROM announcements WHERE id=$1 RETURNING id', [id])
  return r.rowCount > 0
}

export async function getEventConfigMap() {
  const r = await queryWithRetry('SELECT key, value FROM event_config')
  const map = {}
  for (const row of r.rows) map[row.key] = row.value
  return map
}

export async function setEventConfigEntry(key, value) {
  if (!value) {
    await queryWithRetry('DELETE FROM event_config WHERE key=$1', [key])
    return
  }
  await queryWithRetry(
    `INSERT INTO event_config(key, value, updated_at) VALUES($1,$2,now())
     ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=now()`,
    [key, value]
  )
}
