import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
process.env.FIREBASE_WEB_CONFIG='{"projectId":"local-qa"}'
if(!process.env.DATABASE_URL?.includes('@127.0.0.1:25432/'))throw Error('isolated local test db required')
const {pool,today}=await import('./data.mjs')
await pool.query(readFileSync('schema.sql','utf8'))
const {serve}=await import('./server.mjs')
const svc=serve(async t=>{if(t==='invalid')throw Error();return {uid:t,phone_number:'+919'+t.padStart(9,'0'),firebase:{sign_in_provider:'phone'}}})
await new Promise(r=>svc.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+svc.address().port+'/api/'
const post=(api,t,data)=>fetch(base+api,{method:'POST',body:JSON.stringify(data),headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'}})
const a=randomUUID(),b=randomUUID(),d=today()
assert.equal((await post('me','invalid',{device:a})).status,401)
for(let i=1;i<=120;i++)assert.equal((await post('register',i,{name:'Test',device:a,consent:true})).status,200)
for(let n of [24,48])await post('count',1,{device:a,d,n})
assert.equal((await (await post('me',1,{device:b})).json()).days[d],48)
assert.equal((await (await post('me',2,{device:b})).json()).days[d],undefined)
console.log('HTTP local fixture: new phone restore, account isolation, bad token rejection PASS')
let t=performance.now(),ms=[],errors=0
await Promise.all(Array.from({length:100},async(_,i)=>{for(let k=1;k<=10;k++){const st=performance.now(),r=await post('count',i+2,{device:b,d,n:k*3});await r.text();if(!r.ok)errors++;ms.push(performance.now()-st)}}))
console.log('HTTP 100 concurrent synthetic accounts, 1000 writes, errors',errors,'requests/s',Math.round(1000000/(performance.now()-t)),'p95 ms',Math.round(ms.sort((a,b)=>a-b)[949]))
assert.equal(errors,0)
assert.equal(+(await pool.query("select sum(n) n from days where uid ~ '^[0-9]+$'")).rows[0].n,3048)
console.log('Total 3048 PASS');svc.close();await pool.end()
