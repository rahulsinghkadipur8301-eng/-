import {getFirestore} from 'firebase-admin/firestore'
import {randomUUID} from 'node:crypto'
const requireValue=(ok,status=400)=>{if(!ok)throw Object.assign(Error('profile request rejected'),{status})}
const indian=/^\+91[6-9]\d{9}$/
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const nameOK=n=>typeof n==='string' && /^[\p{L}\p{M} .’'-]{2,70}$/u.test(n) && /\p{L}/u.test(n)
const date=n=>new Date(n+19800000).toISOString().slice(0,10)
const sum=m=>Object.values(m).reduce((a,b)=>a+b,0)
const number=n=>Number.isSafeInteger(n)&&n>=0?n:0
function add(p,d,n){
 p.days[d]=(p.days[d]||0)+n
 p.totalJap+=n
 if(d<'2027-01-22')p.practiceJap+=n
 else if(d<='2027-01-30')p.eventJap+=n
}
function milestones(p,today){
 p.completedMalas=Math.floor(p.totalJap/108)
 let t=Date.parse(today)-(p.days[today]?0:86400000)
 p.streak=0
 while(p.days[new Date(t).toISOString().slice(0,10)]){p.streak++;t-=86400000}
 p.achievements=[1,11,108,1008].filter(n=>p.completedMalas>=n)
}
export async function profileTxn(db,user,b,now=Date.now()){
 const uid=user.uid, guest=user.firebase?.sign_in_provider==='anonymous',phone=guest?'':user.phone_number
 requireValue(/^[a-zA-Z0-9_-]{1,128}$/.test(uid)&& (guest||indian.test(phone)),403)
 const {op,device}=b,today=date(now)
 requireValue(uuid.test(device)&&['restore','join','count','settings','ticket','correct'].includes(op))
 const ref=db.doc('japProfiles/'+uid),cursor=ref.collection('devices').doc(device)
 const fresh=user.firebase?.sign_in_provider==='phone'&&user.auth_time*1000>=now-300000
 return db.runTransaction(async tx=>{
  const read=async r=>(await tx.get(r)).data()
  let p=await read(ref)
  const ack=(await read(cursor))?.acks||{}
  const key=guest?null:db.doc('japPhones/'+phone.slice(1))
  const binding=key?await read(key):null
  requireValue(!binding||binding.uid===uid,409)
  requireValue(!p?.mergedInto && (!p||p.phone===phone),409)
  const writes=[]
  if(!p){
   requireValue(['restore','join'].includes(op),409)
   const oldId=guest?'guest_'+uid:phone.slice(3)
   let legacy=db.doc('japMembers/'+oldId),old=await read(legacy)
   if(!old){legacy=db.doc('devotees/'+uid);old=await read(legacy)}
   requireValue(!old?.uid||old.uid===uid||old.uid===oldId,409)
   if(!old&&!guest&&!nameOK(b.name))return {needsName:true}
   const name=guest?'':nameOK(old?.name)?old.name:b.name
   if(!guest&&!nameOK(name))return {needsName:true}
   p={uid,phone,guest,name,createdAt:old?.createdAt?.toMillis?.()||now,days:{},totalJap:0,eventJap:0,practiceJap:0,
    prefs:{goal:1,language:'hi',sound:false,rank:false,sankalp:11,startSum:0},rankId:randomUUID()}
   if(old){
    for(const row of (await tx.get(legacy.collection('days'))).docs){
     if(/^\d{4}-\d\d-\d\d$/.test(row.id))add(p,row.id,number(row.data().count))
    }
    for(const k of ['totalJap','practiceJap','eventJap'])p[k]=Math.max(p[k],number(old[k]))
    p.legacyImported=true
   }
  }
  if(key&&!binding)writes.push([key,{uid}])
  if(op==='ticket'){
   requireValue(guest&&indian.test(b.destination)&&uuid.test(b.ticket))
   writes.push([db.doc('japTransfers/'+b.ticket),{from:uid,destination:b.destination,expires:now+900000}])
  }
  if(!guest&&b.ticket&&uuid.test(b.ticket)&&['join','restore'].includes(op)){
   const tr=db.doc('japTransfers/'+b.ticket),permit=await read(tr)
   if(permit&&!permit.used&&permit.expires>=now&&permit.destination===phone&&permit.from!==uid){
    const gr=db.doc('japProfiles/'+permit.from),g=await read(gr)
    if(g?.guest&&!g.mergedInto){
     for(const [d,c] of Object.entries(g.days))p.days[d]=(p.days[d]||0)+c
     for(const k of ['totalJap','practiceJap','eventJap'])p[k]+=g[k]
     writes.push([gr,{...g,mergedInto:uid}],[tr,{used:true}])
    }
   }
  }
  if(op==='count'){
   const {day:d,upto}=b
   requireValue(typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&date(Date.parse(d))===d&&d<=today&&d>=date(p.createdAt-86400000))
   requireValue(Number.isSafeInteger(upto)&&upto>0&&upto<=600000)
   const delta=upto-(ack[d]||0)
   if(delta>0){
    requireValue(delta<=32&&(p.days[d]||0)+delta<=600000)
    const global=db.doc('counters/global'),g=await read(global)||{}
    const evt=d>='2027-01-22'&&d<='2027-01-30'
    add(p,d,delta);ack[d]=upto
    writes.push([cursor,{acks:ack}],[global,{...g,eventTotal:number(g.eventTotal)+(evt?delta:0),practiceTotal:number(g.practiceTotal)+(d<'2027-01-22'?delta:0),updatedAt:new Date(now)}])
   }
  }
  if(op==='settings'){
   const v=b.prefs||{}
   if([1,3,5,11,21].includes(v.goal))p.prefs.goal=v.goal
   if(['hi','mr','en'].includes(v.language))p.prefs.language=v.language
   if(typeof v.sound==='boolean')p.prefs.sound=v.sound
   if(typeof v.rank==='boolean'&&!guest)p.prefs.rank=v.rank
   if(Number.isInteger(v.sankalp)&&v.sankalp>0&&v.sankalp<=100000){p.prefs.sankalp=v.sankalp;p.prefs.startSum=p.totalJap}
  }
  if(op==='correct'){
   requireValue(!guest&&fresh,403)
   if(b.requestPhoneReview)writes.push([db.doc('japReviews/'+uid),{uid,requestedAt:now,status:'pending'}])
   else {requireValue(nameOK(b.name));p.name=b.name}
  }
  p.lastLogin=Math.max(p.lastLogin||0,user.auth_time*1000)
  milestones(p,today)
  const rank=db.doc('publicRanks/'+p.rankId)
  if(p.prefs.rank)writes.push([rank,{displayName:p.name,totalJap:p.totalJap,completedMalas:p.completedMalas,day:today,todayJap:p.days[today]||0,verified:true,consent:true,updatedAt:new Date(now)}])
  else if(op==='settings'&&b.prefs?.rank===false)tx.delete(rank)
  for(const [r,v] of writes)tx.set(r,v)
  tx.set(ref,p)
  return {...p,memberId:uid,phone:guest?'':'+91 •••••• '+phone.slice(-4),acks:ack}
 })
}
export async function profileRoute(req,out,web,admin,body){
 try {
  requireValue(req.method==='POST',405)
  const token=/^Bearer (\S+)$/.exec(req.headers.authorization||'')?.[1]
  requireValue(token,401)
  const user=await admin.verifyIdToken(token,true).catch(()=>null)
  requireValue(user,401)
  const data=await profileTxn(getFirestore(web.firestoreDatabaseId),user,await body(req))
  return out(200,data)
 }catch(e){return out(e.status||503,{error:'profile_unavailable'})}
}
