// Isolated, process-local provider doubles. Never load production credentials.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.DATABASE_URL='postgres://localhost:1/demo'
delete process.env.PANEL_SERVICE_ACCOUNT
process.env.ADMIN_PANEL_ENABLED='1'
const {pool}=await import('./data.mjs')
const {resources}=await import('./panel.mjs')
const {serve}=await import('./server.mjs')
const {default:config}=await import('./web-config.cjs')
const {db,auth}=resources(config())
const action=[]
pool.query=async (text,args)=>{
 if(text.includes('UPDATE registrations')){action.push(args);return {rows:[{id:1,status:args[1]}]}}
 if(text.includes('FROM shards'))return {rows:[{event:'4',practice:'9',after:'0'}]}
 if(text.includes('count(*)'))return {rows:[{count:'3'}]}
 if(text.includes('FROM registrations'))return {rows:[{id:1,phone:'9876543210',status:'pending',full_name:'Test'}]}
 if(text.includes('event_config'))return {rows:[]}
 throw Error('Unexpected data source')
}
auth.verifyIdToken=async (token,revoked)=>{
 assert.equal(revoked,true)
 if(token==='invalid')throw Error()
 return {uid:'demo',email_verified:true,auth_time:Math.floor(Date.now()/1000),firebase:{sign_in_provider:'google.com',sign_in_second_factor:token==='valid'?'totp':'',second_factor_identifier:'factor'}}
}
const doc={id:'demo',data:()=>({name:'Sample',phone:'9876543210',isGuest:false,totalJap:27,eventJap:0,practiceJap:27})}
let record={enabled:true,factor:'factor'}
const q={orderBy(){return this},limit(){return this},where(){return this},offset(){return this},get:async()=>({docs:[doc]}),count:()=>({get:async()=>({data:()=>({count:3})})}),add:async a=>action.push(a),doc:id=>({id,get:async()=>({data:()=>record})})}
db.collection=()=>q
db.collectionGroup=()=>{throw Error('missing index')}
db.doc=()=>({get:async()=>({data:()=>({eventTotal:108,practiceTotal:12})})})
db.batch=()=>({update:(_,data)=>action.push(data),create:(_,data)=>action.push(data),commit:async()=>{}})
test('isolated HTTP session, Firestore, SQL and write contracts',async()=>{
 const s=serve();await new Promise(r=>s.listen(0,'127.0.0.1',r))
 async function call(path,token='valid',body,status=200){
 const res=await fetch('http://127.0.0.1:'+s.address().port+'/api/admin/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})
 assert.equal(res.status,status,path);return res.json()
 }
 try{
 await call('overview','invalid',null,401)
 await call('members','google',null,403)
 await call('status','google',{source:'sql',id:'1',status:'confirmed'},403)
 assert.equal(action.length,0)
 const info=await call('overview')
 assert.equal(info.event,108);assert.equal(info.pg.event,4);assert.equal(info.today,null)
 for(const path of ['members','sql-registrations']){
 const r=await call(path);assert.equal(r.items[0].phone,'••••••3210');assert(!JSON.stringify(r).includes('9876543210'))
 }
 await call('status','valid',{source:'fire',id:'demo',status:'confirmed'})
 assert.equal(action[0].status,'confirmed')
 await call('status','valid',{source:'sql',id:'1',status:'cancelled'})
 assert(action.some(o=>o[1]==='cancelled'))
 record={enabled:false,until:Date.now()+60000}
 assert.equal((await call('session','google')).mode,'enroll')
 await call('members','google',null,403)
 await call('members','valid',null,403)
 }finally{await new Promise(r=>s.close(r));await db.terminate();await pool.end()}
})
