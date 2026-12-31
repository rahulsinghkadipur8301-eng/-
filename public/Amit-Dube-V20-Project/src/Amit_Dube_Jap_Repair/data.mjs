import pg from 'pg'
export const pool=new pg.Pool({max:Number(process.env.POOL_SIZE||6),connectionTimeoutMillis:4000,idleTimeoutMillis:30000,statement_timeout:6500,...(process.env.DATABASE_URL?{connectionString:process.env.DATABASE_URL}:{})})
pool.on('error',()=>console.error('database pool disconnected'))
export const today=(t=Date.now())=>new Date(t+19800000).toISOString().slice(0,10)
export const validDay=(d,t=Date.now())=>/^\d{4}-\d\d-\d\d$/.test(d)&&[today(t),today(t-86400000)].includes(d)
export const save=(uid,phone,name)=>pool.query('INSERT INTO devotees(uid,phone,display_name) VALUES($1,$2,$3) ON CONFLICT(uid) DO NOTHING',[uid,phone,name])
export const write=async(uid,device,d,n)=>Number((await pool.query('SELECT contribute($1,$2,$3,$4) ack',[uid,device,d,n])).rows[0].ack)
export async function profile(uid,phone,device){
 const r=await pool.query(`SELECT a.display_name AS name,to_char(b.d,'YYYY-MM-DD') AS d,b.n,s.upto FROM devotees a LEFT JOIN days b USING(uid) LEFT JOIN streams s ON s.uid=a.uid AND s.d=b.d AND s.device=$3 WHERE a.uid=$1 AND a.phone=$2 ORDER BY b.d DESC`,[uid,phone,device])
 if(!r.rowCount)return null
 const days={},acks={};for(const row of r.rows)if(row.d){days[row.d]=+row.n;acks[row.d]=+row.upto||0}
 return {name:r.rows[0].name,days,acks}
}
export async function totals(){const r=await pool.query("SELECT coalesce(sum(n) filter(where d between date '2027-01-22' and date '2027-01-30'),0) event, coalesce(sum(n) filter(where d < date '2027-01-22'),0) practice FROM shards")
return {event:+r.rows[0].event,practice:+r.rows[0].practice}}
