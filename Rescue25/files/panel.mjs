import {initializeApp,getApps,cert} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
import {getFirestore,AggregateField,FieldValue,FieldPath} from 'firebase-admin/firestore'
import {dbConfigured,queryWithRetry,totals,getEventConfigMap,updateRegistrationStatus,createAnnouncement,deleteAnnouncement} from './data.mjs'
import {createHash} from 'node:crypto'
export function resources(web){
 let app=getApps().find(a=>a.name==='restricted')
 if(!app){
  const options={projectId:web.projectId}
  if(process.env.PANEL_SERVICE_ACCOUNT)options.credential=cert(JSON.parse(process.env.PANEL_SERVICE_ACCOUNT))
  app=initializeApp(options,'restricted')
 }
 return {auth:getAuth(app),db:web.firestoreDatabaseId?getFirestore(app,web.firestoreDatabaseId):getFirestore(app)}
}
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,14)
export const mask=v=>/^(?:\+91)?[6-9]\d{9}$/.test(String(v))?'••••••'+String(v).slice(-4):'—'
const valid=s=>typeof s==='string'&&/^[\w-]{1,160}$/.test(s)
export function access(user,entry,now=Date.now()){
 const f=user?.firebase,age=now/1000-user?.auth_time
 if(!entry||!valid(user?.uid)||user.email_verified!==true||f?.sign_in_provider!=='google.com'||!Number.isFinite(age)||age< -30||age>=1800)return 'deny'
 if(entry.enabled===true && f.sign_in_second_factor==='totp' && valid(entry.factor) && entry.factor===f.second_factor_identifier)return 'ok'
 if(entry.enabled===false&&!entry.factor&&!f.sign_in_second_factor&&entry.until>now&&age<300)return 'enroll'
 return 'deny'
}
const count=async q=>(await q.count().get()).data().count
const safe=fn=>Promise.resolve().then(fn).catch(()=>null)
const sql=async(q,p=[])=>{if(!dbConfigured)throw Error('SQL offline');return (await queryWithRetry(q,p)).rows}
const n=v=>Number.isSafeInteger(v)&&v>=0?v:null
const statuses=['pending','confirmed','cancelled']
const clean=(v,len)=>typeof v==='string'?v.trim().slice(0,len):''
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())
export async function overview(db){
 const members=db.collection('japMembers')
 const [global,guests,phones,active,pending,pgPending,pg,config,today]=await Promise.all([
 safe(async()=>db.doc('counters/global').get().then(x=>x.data()||null)),
 safe(()=>count(members.where('isGuest','==',true))),safe(()=>count(members.where('isGuest','==',false))),
 safe(()=>count(db.collection('presence').where('updatedAt','>=',new Date(Date.now()-120000)))),
 safe(()=>count(db.collection('registrations').where('status','==','pending'))),
 safe(async()=>Number((await sql("SELECT count(*) FROM registrations WHERE status='pending'"))[0].count)),
 dbConfigured?safe(totals):null,dbConfigured?safe(getEventConfigMap):null,
 safe(async()=> (await db.collectionGroup('days').where('day','==',day()).where('memberId','>', '').aggregate({total:AggregateField.sum('count')}).get()).data().total)])
 return {today:n(today),event:n(global?.eventTotal),practice:n(global?.practiceTotal),guests,phones,active,pending,pgPending,pg,config,day:day(),at:Date.now()}
}
const pages={members:['japMembers','updatedAt'],ranks:['publicRanks','totalJap'],certificates:['certificates','createdAt'],registrations:['registrations','createdAt'],announcements:['announcements','createdAt'],audit:['auditLogs','createdAt']}
function format(page,id,v){
 const when=v.createdAt?.toMillis?.()||v.updatedAt?.toMillis?.()||null
 switch(page){
 case 'members':return {ref:hash(id),name:v.isGuest?'Guest':v.name,phone:mask(v.phone),type:v.isGuest?'Guest':'Phone',event:n(v.eventJap),practice:n(v.practiceJap),total:n(v.totalJap),when}
 case 'ranks':return v.consent===true?{id,name:v.displayName,total:n(v.totalJap),today:v.day===day()?n(v.todayJap):0,malas:n(v.completedMalas),when}:null
 case 'certificates':return {id,name:v.displayName,malas:n(v.milestoneMalas),status:v.status,when}
 case 'registrations':return {id,kind:v.kind,name:v.fullName,phone:mask(v.phone),people:v.members,role:v.role,area:v.area,status:v.status,when}
 case 'announcements':return {id,title:v.title,message:v.body,when}
 case 'audit':return {action:v.action,actor:v.actor||'Legacy',result:v.result||'Legacy',when}
 }
}
async function list(db,page,offset,filter,search){
 const [key,sort]=pages[page]
 let q=db.collection(key)
 if(page==='members'&&search)q=q.where('name','==',search)
 else if(page==='members'&&['Guest','Phone'].includes(filter))q=q.where('isGuest','==',filter==='Guest')
 else if(page==='registrations'&&statuses.includes(filter))q=q.where('status','==',filter)
 else q=q.orderBy(sort,'desc')
 const docs=(await q.offset(offset).limit(26).get()).docs
 const items=docs.slice(0,25).map(d=>format(page,d.id,d.data())).filter(Boolean)
 return {items,more:docs.length>25,docs}
}
export async function panel({web,req,out,path,url,readJsonBody,isJsonContentType}){
 const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]
 if(!token)return out(401,{error:'login'})
 try{
 const {auth,db}=resources(web)
 const u=await auth.verifyIdToken(token,true).catch(()=>null)
 if(!valid(u?.uid))return out(401,{error:'login'})
 const mode=access(u,(await db.collection('panelAccess').doc(u.uid).get()).data())
 const get=req.method==='GET',ok=v=>out(200,v),bad=()=>out(400,{error:'invalid'})
 if(mode==='enroll'&&path==='session'&&get)return ok({mode})
 if(mode!=='ok')return out(403,{error:'denied'})
 const audit=(action,result)=>({action,result,actor:hash(u.uid),createdAt:FieldValue.serverTimestamp()})
 const param=k=>url.searchParams.get(k)||''
 const offset=Number(param('page'))*25
 if(!Number.isSafeInteger(offset)||offset<0||offset>100000||param('search').length>70)return bad()
 if(get){
  if(path==='session')return ok({mode,expires:u.auth_time*1000+1800000})
  if(path==='overview')return ok(await overview(db))
  if(Object.hasOwn(pages,path)){
   const {items,more}=await list(db,path,offset,param('filter'),param('search'))
   return ok({items,more})
  }
  if(path==='sql-registrations'){
   const status=param('filter')
   if(status&&!statuses.includes(status))return bad()
   const rows=await sql("SELECT id,kind,full_name,phone,members,role,area,status,created_at FROM registrations WHERE ($1::text='' OR status=$1) ORDER BY created_at DESC,id DESC LIMIT 26 OFFSET $2",[status,offset])
   return ok({more:rows.length>25,items:rows.slice(0,25).map(r=>({id:String(r.id),kind:r.kind,name:r.full_name,phone:mask(r.phone),people:r.members,role:r.role,area:r.area,status:r.status,when:r.created_at}))})
  }
  if(path==='sql-announcements'){
   const rows=await sql('SELECT id,title_hi,body_hi,created_at FROM announcements WHERE active=true ORDER BY created_at DESC,id DESC LIMIT 26 OFFSET $1',[offset])
   return ok({more:rows.length>25,items:rows.slice(0,25).map(r=>({id:String(r.id),title:r.title_hi,message:r.body_hi,when:r.created_at}))})
  }
  return out(404,{error:'missing'})
 }
 if(req.method!=='POST'||!isJsonContentType(req.headers['content-type']))return bad()
 const body=await readJsonBody(req,4096)
 const {id,status}=body
 if(path==='history'){
   const {docs}=await list(db,'members',offset,param('filter'),param('search'))
   const d=docs.find(x=>hash(x.id)===id)
   if(!d)return bad()
   const days=await d.ref.collection('days').orderBy(FieldPath.documentId(),'desc').limit(90).get()
   return ok({items:days.docs.map(x=>({date:x.id,count:n(x.data().count),phase:x.data().phase}))})
 }
 if(path==='export'){await db.collection('auditLogs').add(audit('masked_csv','requested'));return ok({ok:true})}
 const title=clean(body.title,120),message=clean(body.message,500)
 if(path==='post'&&(!title||!message))return bad()
 if(path==='status'&&!statuses.includes(status))return bad()
 if(path!=='post'&&!valid(id))return bad()
 if(body.source==='sql'){
  if(!['post','remove','status'].includes(path)||!dbConfigured)return bad()
  if(path!=='post'&&(!/^\d+$/.test(id)||!Number.isSafeInteger(+id)||+id<=0))return bad()
  const log=db.collection('auditLogs'),action='sql_'+path
  await log.add(audit(action,'requested'))
  const result=path==='post'?await createAnnouncement({titleHi:title,bodyHi:message,titleMr:clean(body.titleMr,120),titleEn:clean(body.titleEn,120),bodyMr:clean(body.bodyMr,500),bodyEn:clean(body.bodyEn,500)}):path==='remove'?await deleteAnnouncement(+id):await updateRegistrationStatus(+id,status)
  await log.add(audit(action,result?'saved':'not found'))
  return result?ok({ok:true}):out(404,{error:'missing'})
 }
 if(body.source!=='fire')return bad()
 const batch=db.batch()
 if(path==='status')batch.update(db.collection('registrations').doc(id),{status})
 else if(path==='revoke')batch.update(db.collection('certificates').doc(id),{status:'revoked'})
 else if(path==='post')batch.create(db.collection('announcements').doc(),{title,body:message,active:true,createdAt:FieldValue.serverTimestamp()})
 else if(path==='remove')batch.delete(db.collection('announcements').doc(id))
 else if(path==='unlist')batch.delete(db.collection('publicRanks').doc(id))
 else return out(404,{error:'missing'})
 batch.create(db.collection('auditLogs').doc(),audit(path,'saved'))
 await batch.commit()
 return ok({ok:true})
 }catch{return out(503,{error:'unavailable'})}
}
