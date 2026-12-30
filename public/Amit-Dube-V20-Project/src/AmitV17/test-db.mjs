import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pool,write,totals,profile,save,today,validDay} from './data.mjs'
import {randomUUID} from 'node:crypto'
if(!process.env.DATABASE_URL?.includes('@127.0.0.1:25432/'))throw Error('Use isolated empty local test database')
await pool.query(readFileSync('schema.sql','utf8'))
assert.equal((await pool.query('select count(*) c from devotees')).rows[0].c,'0')
console.log((await pool.query('show server_version')).rows)
const d='2027-01-22',dev=randomUUID(),two=randomUUID(),p='+919000000000'
assert.equal(today(Date.parse('2027-01-21T18:30:00Z')),d)
assert(validDay('2027-01-30',Date.parse('2027-01-31T12:00Z')))
assert(!validDay('2027-01-30',Date.parse('2027-02-01T00:00Z')))
await save('one',p,'Test')
await assert.rejects(save('duplicate',p,'Test'),{code:'23505'})
await Promise.all([write('one',dev,d,20),write('one',dev,d,20),write('one',two,d,11)])
assert.equal((await profile('one',p,randomUUID())).days[d],31)
assert.equal(await profile('one','+919000000009',two),null)
await write('one',dev,'2027-01-21',2)
assert.deepEqual(await totals(),{event:31,practice:2,after:0})
console.log('Unique phone, second-device history, concurrent duplicate replay, phase isolation, IST boundaries PASS')
await pool.query("insert into devotees(uid,phone,display_name) select 'u'||i,'+918'||lpad(i::text,9,'0'),'test' from generate_series(1,5000) i")
await pool.query("insert into shards values('2027-01-23',0,9999968)")
await write('one',dev,d,21);assert.equal((await totals()).event,10000000)
await write('one',dev,d,22);assert.equal((await totals()).event,10000001)
console.log('Seeded 9,999,999 -> 10,000,000 -> 10,000,001 PASS')
for(const concurrency of [10,50,100]){
 let latency=[],i=0,errors=0,st=performance.now()
 await Promise.all(Array.from({length:concurrency},async()=>{while(i<1500){const q=++i,t=performance.now();try{await write('u'+(q+({10:0,50:1500,100:3000}[concurrency])),randomUUID(),d,4)}catch{errors++}latency.push(performance.now()-t)}}))
 const sec=(performance.now()-st)/1000;latency.sort((a,b)=>a-b)
 console.log({concurrency,requests:1500,errors,batchesPerSecond:Math.round(1500/sec),p95ms:Math.round(latency[1424])})
}
assert.equal((await totals()).event,10018001)
console.log('Aggregate after 4500 batches PASS');await pool.end()
