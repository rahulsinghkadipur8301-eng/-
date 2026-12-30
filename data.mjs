import pg from 'pg'
import { todayIST, validDay } from './domain.mjs'

const hasStructuredSql = Boolean(process.env.SQL_HOST && process.env.SQL_USER && process.env.SQL_DB_NAME)
const hasPgEnv = Boolean(process.env.PGHOST || process.env.PGDATABASE)
export const dbConfigured = Boolean(process.env.DATABASE_URL || hasStructuredSql || hasPgEnv)

const poolConfig = {
  max: Number(process.env.POOL_SIZE || 6),
  connectionTimeoutMillis: 4000,
  idleTimeoutMillis: 30000,
  statement_timeout: 6500,
  keepAlive: true,
}

const wantsSsl =
  process.env.PGSSLMODE === 'require' ||
  process.env.DATABASE_SSL === 'true' ||
  (typeof process.env.DATABASE_URL === 'string' && /[?&]sslmode=require\b/i.test(process.env.DATABASE_URL))

if (wantsSsl) {
  poolConfig.ssl = { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' }
}

if (process.env.DATABASE_URL) {
  poolConfig.connectionString = process.env.DATABASE_URL
} else if (hasStructuredSql) {
  poolConfig.host = process.env.SQL_HOST
  poolConfig.user = process.env.SQL_USER
  poolConfig.password = process.env.SQL_PASSWORD
  poolConfig.database = process.env.SQL_DB_NAME
}

export const pool = new pg.Pool(poolConfig)
pool.on('error', err => console.error('database pool disconnected', err?.code || ''))

export async function checkDbHealth() {
  if (!dbConfigured) return false
  try {
    await pool.query('SELECT 1')
    return true
  } catch {
    return false
  }
}

export const today = todayIST
export { validDay }

export const save = (uid, phone, name) =>
  pool.query(
    'INSERT INTO devotees(uid,phone,display_name) VALUES($1,$2,$3) ON CONFLICT(uid) DO NOTHING',
    [uid, phone, name]
  )

export const write = async (uid, device, d, n) =>
  Number((await pool.query('SELECT contribute($1,$2,$3,$4) ack', [uid, device, d, n])).rows[0].ack)

export const writeGuest = async (uid, d, n) =>
  Number((await pool.query('SELECT contribute_guest($1,$2,$3) ack', [uid, d, n])).rows[0].ack)

export async function guestProfile(uid) {
  const r = await pool.query(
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
  const r = await pool.query(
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
  const r = await pool.query(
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
  const r = await pool.query(
    `INSERT INTO registrations(kind, full_name, phone, members, role, area, notes, consent)
     VALUES($1,$2,$3,$4,$5,$6,$7,true)
     RETURNING id, kind, status, created_at`,
    [kind, fullName, phone, members, role, area, notes]
  )
  return r.rows[0]
}

export async function listRegistrations() {
  const r = await pool.query(
    `SELECT id, kind, full_name, phone, members, role, area, notes, status, created_at
     FROM registrations
     ORDER BY created_at DESC
     LIMIT 500`
  )
  return r.rows
}

export async function updateRegistrationStatus(id, status) {
  const r = await pool.query(
    'UPDATE registrations SET status=$2 WHERE id=$1 RETURNING id, status',
    [id, status]
  )
  return r.rows[0] || null
}

export async function listAnnouncements(onlyActive = true) {
  const r = onlyActive
    ? await pool.query(
        'SELECT id, title_hi, title_mr, title_en, body_hi, body_mr, body_en, active, created_at FROM announcements WHERE active=true ORDER BY created_at DESC LIMIT 30'
      )
    : await pool.query(
        'SELECT id, title_hi, title_mr, title_en, body_hi, body_mr, body_en, active, created_at FROM announcements ORDER BY created_at DESC LIMIT 100'
      )
  return r.rows
}

export async function createAnnouncement({ titleHi, titleMr, titleEn, bodyHi, bodyMr, bodyEn }) {
  const r = await pool.query(
    `INSERT INTO announcements(title_hi, title_mr, title_en, body_hi, body_mr, body_en, active)
     VALUES($1,$2,$3,$4,$5,$6,true)
     RETURNING id, title_hi, title_mr, title_en, body_hi, body_mr, body_en, active, created_at`,
    [titleHi, titleMr, titleEn, bodyHi, bodyMr, bodyEn]
  )
  return r.rows[0]
}

export async function deleteAnnouncement(id) {
  const r = await pool.query('DELETE FROM announcements WHERE id=$1 RETURNING id', [id])
  return r.rowCount > 0
}

export async function getEventConfigMap() {
  const r = await pool.query('SELECT key, value FROM event_config')
  const map = {}
  for (const row of r.rows) map[row.key] = row.value
  return map
}

export async function setEventConfigEntry(key, value) {
  if (!value) {
    await pool.query('DELETE FROM event_config WHERE key=$1', [key])
    return
  }
  await pool.query(
    `INSERT INTO event_config(key, value, updated_at) VALUES($1,$2,now())
     ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=now()`,
    [key, value]
  )
}

