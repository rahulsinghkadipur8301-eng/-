import {handler} from './api/jap.mjs'
import {totals,pool,today} from './data.mjs'
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
if(!process.env.DATABASE_URL?.includes('@127.0.0.1:25432/'))throw Error('disposable test only')
const uid=randomUUID()
const s=createServer(handler(async t=>({uid:uid+t,phone_number:'+917000000123',firebase:{sign_in_provider:t==='guest'?'anonymous':t==='bad'?'other':'phone'}})))
await new Promise(r=>s.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+s.address().port+'/api/jap?op='
const device=randomUUID(),d=today()
const post=(token,op,b={})=>fetch(base+op,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({device,d,...b})})
const before=await totals()
const data={name:'Test',consent:true}
assert.equal((await post('guest','register',data)).status,403)
assert.equal((await post('bad','me')).status,403)
assert.equal((await post('phone','register',data)).status,200)
assert.equal((await post('second','register',data)).status,409)
for(const t of ['guest','phone']){
 const group=await Promise.all(Array.from({length:15},()=>post(t,'count',{n:8})))
 for(const r of group)assert.equal((await r.json()).days[d],8)
 assert.equal((await post(t,'count',{n:99})).status,400)
 assert.equal((await post(t,'count',{n:9,d:'1900-01-01'})).status,410)
}
const restored=await (await post('phone','me',{device:randomUUID()})).json()
assert.equal(restored.days[d],8)
const after=await (await fetch(base+'total')).json()
assert.equal(after.practice+after.event-before.practice-before.event,16)
console.log('Phone and guest, replay, rate bounds, duplicate phone, date expiry, history, atomic aggregate PASS (test identities)')
s.close();await pool.end()
