import {pool,totals,write,profile,save,validDay} from '../data.mjs'
import {initializeApp,getApps} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
function config(){
 const {apiKey,authDomain,appId,projectId}=JSON.parse(process.env.FIREBASE_WEB_CONFIG||'{}')
 if(!apiKey||!projectId||!appId||!authDomain)throw Error('missing web config')
 return {apiKey,authDomain,appId,projectId}
}
async function verify(token){
 const {projectId}=config()
 const app=getApps().find(a=>a.name==='jap')||initializeApp({projectId},'jap')
 return getAuth(app).verifyIdToken(token)
}
let memo,until=0
export function handler(check=verify){
return async function jap(req,res){
 const out=(status,data={})=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'private, no-store'});res.end(JSON.stringify(data))}
 try{
 const op=new URL(req.url,'https://localhost').searchParams.get('op')
 if(!process.env.DATABASE_URL)return out(503,{error:'storage_unconfigured'})
 if(req.method==='GET'&&op==='config')return out(200,config())
 if(req.method==='GET'&&op==='total'){
 if(Date.now()>until){until=Date.now()+1500;memo=totals().catch(e=>{until=0;throw e})}
 return out(200,{...await memo,now:Date.now()})}
 if(!['me','register','count'].includes(op))return out(404)
 if(req.method!=='POST'||!/^application\/json\b/i.test(req.headers['content-type']||''))return out(405)
 const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
 if(!token)return out(401)
 let u;try{u=await check(token)}catch(e){return out(e.code?.startsWith('auth/')?401:503)}
 const guest=u.firebase?.sign_in_provider==='anonymous'
 const uid=u.uid,phone=u.phone_number
 if(!uid||(!guest&&(u.firebase?.sign_in_provider!=='phone'||!/^\+91[6-9]\d{9}$/.test(phone))))return out(403)
 let body=req.body
 if(body===undefined){body='';req.setEncoding('utf8');for await(const part of req){body+=part;if(body.length>1500)return out(413)}}
 if(typeof body==='string')body=JSON.parse(body)
 if(!body||JSON.stringify(body).length>1500)return out(400)
 const {device,d,n,name}=body
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(device))return out(400)
 if(op==='count'){
 if(!Number.isSafeInteger(n)||n<=0||typeof d!=='string')return out(400)
 if(!validDay(d))return out(410)
 }
 if(guest){
 if(op==='register')return out(403)
 if(op==='count')await pool.query('SELECT contribute_guest($1,$2,$3)',[uid,d,n])
 const r=await pool.query("SELECT to_char(d,'YYYY-MM-DD') d,upto FROM guest_jap WHERE uid=$1 ORDER BY d DESC",[uid])
 const days=Object.fromEntries(r.rows.map(x=>[x.d,+x.upto]))
 return out(200,{guest:true,days,acks:days})
 }
 if(op==='register'){
 if(typeof name!=='string'||name.length>70||!/[\p{L}]/u.test(name)||body.consent!==true)return out(400)
 await save(uid,phone,name.normalize().trim())}
 let person=await profile(uid,phone,device)
 if(!person)return out(404)
 if(op==='count'){await write(uid,device,d,n);person=await profile(uid,phone,device)}
 return out(200,person)
 }catch(e){console.error('Jap request',e.code||e.name);return out(e.code==='23505'?409:e.code==='P0003'?429:e.code==='P0002'||e instanceof SyntaxError?400:503)}
}}
export default handler()
