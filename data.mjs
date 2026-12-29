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
pool.on('error', () => console.error('database pool disconnected'))

export const today = todayIST
export { validDay }

export const save = (uid, phone, name) =>
  pool.query(
    'INSERT INTO devotees(uid,phone,display_name) VALUES($1,$2,$3) ON CONFLICT(uid) DO NOTHING',
    [uid, phone, name]
  )

export const write = async (uid, device, d, n) =>
  Number((await pool.query('SELECT contribute($1,$2,$3,$4) ack', [uid, device, d, n])).rows[0].ack)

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
