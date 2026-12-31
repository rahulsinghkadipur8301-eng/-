import * as identity from './panel-login.js'
const $=id=>document.getElementById(id)
const lang=['hi','mr','en'].includes(localStorage.language)?localStorage.language:'hi'
document.documentElement.lang=lang
$('lang').value=lang
$('lang').onchange=()=>{localStorage.language=$('lang').value;location.reload()}
const t=(hi,mr,en)=>({hi,mr,en})[lang]
const text=(id,s)=>$(id).textContent=s
function node(tag,value,parent,cls){
 const el=document.createElement(tag)
 if(value!=null)el.textContent=value
 if(cls)el.className=cls
 parent.append(el)
 return el
}
function btn(parent,label,action,cls){
 const b=node('button',label,parent,cls);b.type='button';b.onclick=action;return b
}
const unavailable=t('डेटा उपलब्ध नहीं है','डेटा उपलब्ध नाही','Data unavailable')
const locked=t('Access नहीं मिला। आयोजक से संपर्क करें।','प्रवेश मिळाला नाही. आयोजकांशी संपर्क करा.','Access denied. Contact the organiser.')
const setup=t('Admin सेटअप या कनेक्शन चेक करें।','Admin सेटअप किंवा कनेक्शन तपासा.','Check admin setup and connection.')
const retry=t('कोड और समय चेक करके फिर कोशिश करें।','कोड आणि वेळ तपासून पुन्हा प्रयत्न करा.','Check the code and device time. Try again.')
const date=v=>v?new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})+' IST':'—'
const fmt=n=>Number.isFinite(n)?n.toLocaleString('en-IN'):'—'
text('intro',t('सिर्फ आयोजकों के लिए','फक्त आयोजकांसाठी','Authorised organisers only'))
text('login',t('Google से लॉग इन करें','Google ने लॉग इन करा','Sign in with Google'))
text('codeLabel',t('Google Authenticator का 6 अंकों वाला कोड डालें','Google Authenticator मधील 6 अंकी कोड टाका','Enter your 6-digit Google Authenticator code'))
text('home','← '+t('होम','होम','Home'))
text('refresh','↻ '+t('अपडेट करें','अपडेट करा','Refresh'))
text('verify',t('Verify करें','Verify करा','Verify'))
text('cancel',t('वापस','मागे','Back'))
const tabs={overview:t('डैशबोर्ड','डॅशबोर्ड','Overview'),members:t('जप करने वाले','जप करणारे','Members'),registrations:t('रजिस्ट्रेशन','नोंदणी','Registrations'),ranks:t('टॉप भक्त','टॉप भक्त','Leaderboard'),certificates:t('सर्टिफिकेट','प्रमाणपत्रे','Certificates'),announcements:t('अपडेट्स','सूचना','Announcements'),system:t('सिस्टम','सिस्टम','System'),audit:t('एक्टिविटी','नोंदी','Activity')}
let active=false,session=0,serial=0,timer,heartbeat,tab='overview',page=0,source='sql',filter='',search='',ready=false
const view=$('view')
function clear(){
 serial++;session++;active=false
 clearTimeout(timer);clearInterval(heartbeat)
 view.replaceChildren();$('setup').replaceChildren();$('factor').hidden=true;$('code').value=''
 $('desk').hidden=$('logout').hidden=true;$('gate').hidden=$('login').hidden=false
 text('note','');text('stamp','');text('notice','')
 page=0;filter=search='';tab='overview';source='sql'
}
async function leave(message=''){
 clear();text('notice',message);$('login').disabled=true
 try{await identity.logout()}finally{$('login').disabled=!ready}
}
async function api(path,body){
 const epoch=session
 const token=await identity.token()
 if(epoch!==session)throw Error('stale')
 const r=await fetch('/api/admin/'+path,{cache:'no-store',method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(18000)})
 if(epoch!==session)throw Error('stale')
 if(r.status===401||r.status===403){await leave(locked);throw Error('denied')}
 if(!r.ok)throw Error('unavailable')
 const data=await r.json()
 if(epoch!==session)throw Error('stale')
 return data
}
async function start(mode){
 ready=true
 if(mode==='ready')return
 $('setup').replaceChildren()
 if(mode==='registered')return leave(t('सेटअप हो गया। Owner की मंज़ूरी के बाद फिर लॉग इन करें।','सेटअप झाला. मंजुरीनंतर पुन्हा लॉग इन करा.','Enrollment complete. Sign in after owner approval.'))
 if(mode==='challenge'){
  const names=identity.hints()
  if(names.length>1){
   const pick=node('select',null,$('setup'));pick.id='pick'
   names.forEach((v,i)=>node('option',v+' '+(i+1),pick).value=i)
  }
 }else{
  const s=await api('session')
  if(s.mode==='ok'&&s.expires>Date.now()){
   active=true;$('gate').hidden=true;$('desk').hidden=$('logout').hidden=false
   $('factor').hidden=true;$('setup').replaceChildren()
   timer=setTimeout(()=>leave('Session expired'),Math.min(1800000,s.expires-Date.now()))
   heartbeat=setInterval(checkSession,60000)
   return show('overview')
  }
  if(s.mode!=='enroll')throw Error('denied')
  const url=await identity.enroll()
  const qr=window.qrcode(0,'M');qr.addData(url);qr.make()
  node('p',t('Google Authenticator में स्कैन करें','Google Authenticator मध्ये स्कॅन करा','Scan in Google Authenticator'),$('setup'))
  const image=node('img',null,$('setup'));image.src=qr.createDataURL(5,20);image.alt='Authenticator setup QR';image.style.width='min(100%,250px)'
  const link=node('a',t('इसी फोन पर सेटअप','याच फोनवर सेटअप','Set up on this phone'),$('setup'));link.href=url;link.style.display='block'
 }
 $('login').hidden=true;$('factor').hidden=false;$('code').focus()
}
async function checkSession(){
 if(!active||document.hidden)return
 const current=session
 try{if((await api('session')).mode!=='ok')throw Error()}catch{if(current===session)await leave(locked)}
}
async function attempt(run){
 const epoch=session
 text('notice','');$('login').disabled=$('verify').disabled=true
 try{const mode=await run();if(epoch===session)await start(mode)}
 catch(e){
  if(epoch!==session)return
  if(e.code==='auth/invalid-verification-code'||e.code==='auth/invalid-verification-id'||e.code==='auth/invalid-totp-code')text('notice',retry)
  else await leave(e.code==='auth/popup-closed-by-user'?'':e.code==='auth/too-many-requests'?'Please try again later.':e.message==='denied'?locked:setup)
 }finally{$('login').disabled=!ready;$('verify').disabled=false}
}
$('login').onclick=()=>attempt(identity.login)
$('factor').onsubmit=e=>{e.preventDefault();const value=$('code').value;$('code').value='';attempt(()=>identity.confirm(value,+($('pick')?.value||0)))}
$('logout').onclick=$('cancel').onclick=()=>leave()
window.addEventListener('offline',()=>leave('Offline'))
window.addEventListener('pagehide',clear)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.addEventListener('visibilitychange',()=>{if(active){$('desk').hidden=document.hidden;if(!document.hidden){$('desk').hidden=true;checkSession().then(()=>{if(active&&!document.hidden)$('desk').hidden=false})}}})
for(const [key,label] of Object.entries(tabs))btn($('nav'),label,()=>show(key)).dataset.key=key
function show(key){
 tab=key;page=0;search=filter='';source='sql'
 for(const b of $('nav').children)b.setAttribute('aria-current',String(b.dataset.key===key))
 text('title',tabs[key]);load()
}
$('refresh').onclick=()=>load()
function summary(d){
 const good=Number.isSafeInteger(d.event)
 const hero=node('section',null,view,'hero')
 node('div',t('सामूहिक जप','सामूहिक जप','Event Jap')+' · 22–30 Jan 2027',hero)
 node('b',good?fmt(d.event):unavailable,hero)
 const bar=node('progress',null,hero);bar.max=10000000;if(good)bar.value=Math.min(d.event,bar.max);else bar.hidden=true
 node('div',good?fmt(Math.floor(d.event/108))+' '+t('माला','माळा','malas')+' + '+d.event%108+' Jap  ·  '+(d.event/100000).toFixed(2)+'%':'Firestore',hero)
 const grid=node('div',null,view,'grid')
 for(const [key,val] of [
 [t('बाकी जप','उरलेले जप','Remaining'),good?Math.max(0,10000000-d.event):null],[t('अभ्यास','सराव','Practice'),d.practice],
 [t('फोन खाते','फोन खाती','Phone profiles'),d.phones],[t('गेस्ट खाते','गेस्ट खाती','Guest profiles'),d.guests],
 [t('आज का जप','आजचा जप','Today · synced'),d.today],['Sessions · 2 min',d.active],['Pending · SQL',d.pgPending],['Pending · Firestore',d.pending],['Goal',10000000]]){
 const card=node('article',null,grid);node('small',key,card);node('b',fmt(val),card)
 }
 node('p',t('सिर्फ सिंक हुआ जप दिखता है।','फक्त सिंक झालेले जप दिसतात.','Only synced counts are included.')+'  — '+unavailable,view)
}
function system(d){
 const el=node('article',null,view)
 rows(el,{'Firestore · Jap':fmt(d.event),'Firestore · Practice':fmt(d.practice),'PostgreSQL · Jap':fmt(d.pg?.event),'PostgreSQL · Practice':fmt(d.pg?.practice),'IST':d.day,'MFA':'Google + TOTP','SMS billing':'Firebase Console'})
 if(d.pg&&d.event!=null&&d.pg.event!==d.event)node('p','Different totals · shown separately',el)
 node('h2','Event · 21–31 Jan 2027',view)
 if(d.config)rows(node('article',null,view),d.config);else node('p',unavailable,view)
}
function rows(box,obj){
 const dl=node('dl',null,box)
 for(const [k,v] of Object.entries(obj)){
  if(['id','ref'].includes(k)||v==='')continue
  const line=node('div',null,dl);node('dt',k,line);node('dd',k==='when'?date(v):typeof v==='number'?fmt(v):v??'—',line)
 }
}
const params=()=>'?'+new URLSearchParams({page,filter,search})
function tools(){
 const row=node('div',null,view,'tools')
 if(['announcements','registrations'].includes(tab)){
  for(const [k,label] of [['sql','PostgreSQL · Event'],['fire','Firestore']])btn(row,label,()=>{source=k;page=0;load()},source===k?'primary':'')
 }
 if(['members','registrations'].includes(tab)){
  const pick=node('select',null,row);pick.setAttribute('aria-label','Filter')
  for(const v of (tab==='members'?['','Phone','Guest']:['','pending','confirmed','cancelled']))node('option',v||'All',pick).value=v
  pick.value=filter;pick.onchange=()=>{filter=pick.value;search='';page=0;load()}
 }
 if(tab==='members'){
  const input=node('input',null,row);input.placeholder=t('पूरा नाम','पूर्ण नाव','Exact name');input.value=search;input.maxLength=70
  const find=()=>{search=input.value.trim();filter='';page=0;load()}
  btn(row,'Search',find);input.onkeydown=e=>{if(e.key==='Enter')find()}
 }
 return row
}
async function mutate(path,body){
 if(!confirm(t('यह बदलाव सेव करें?','हा बदल सेव करायचा?','Confirm this change?')))return
 const rev=serial
 view.inert=true
 try{await api(path,{source,...body});if(rev===serial)load()}
 catch{if(active&&rev===serial)text('note','Check the latest data before retrying.')}
 finally{view.inert=false}
}
function post(){
 const form=node('form',null,view,'post')
 const fields=source==='sql'?['title','message','titleMr','bodyMr','titleEn','bodyEn']:['title','message']
 for(const key of fields){
 const input=node(key.startsWith('title')?'input':'textarea',null,form)
 input.name=key;input.placeholder=key+(fields.indexOf(key)<2?' *':'');input.maxLength=key.startsWith('title')?120:500;input.required=fields.indexOf(key)<2
 }
 node('button',t('पोस्ट करें','पोस्ट करा','Publish'),form,'primary')
 form.onsubmit=e=>{e.preventDefault();mutate('post',Object.fromEntries(new FormData(form)))}
}
function card(parent,r,i){
 const box=node('article',null,parent)
 const {name,title,...rest}=r
 node('h3',(tab==='ranks'?'#'+(page*25+i+1)+' · ':'')+(name||title||r.action||r.kind||'—'),box)
 if(tab==='certificates')node('small',r.id,box)
 rows(box,rest)
 if(tab==='members')btn(box,'History · 90',async e=>{
  e.target.disabled=true
  try{const d=await api('history'+params(),{id:r.ref});rows(box,Object.fromEntries(d.items.map(x=>[x.date,x.count+' · '+x.phase])));if(!d.items.length)node('small','No records',box)}
  catch{node('small',unavailable,box)}
 })
 if(tab==='registrations'){
  const p=node('select',null,box);p.setAttribute('aria-label','Status')
  for(const v of ['pending','confirmed','cancelled'])node('option',v,p)
  p.value=r.status;btn(box,'Save',()=>mutate('status',{id:r.id,status:p.value}))
 }
 if(tab==='announcements')btn(box,'Remove',()=>mutate('remove',{id:r.id}))
 if(tab==='certificates'&&r.status==='valid')btn(box,'Revoke',()=>mutate('revoke',{id:r.id,source:'fire'}))
 if(tab==='ranks')btn(box,'Remove from list',()=>mutate('unlist',{id:r.id,source:'fire'}))
}
async function download(items){
 const rev=serial
 try{
 await api('export',{})
 if(rev!==serial)return
 const keys=Object.keys(items[0]).filter(k=>!['ref','id'].includes(k))
 const cell=x=>'"'+String(x??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 const lines=[keys,...items.map(r=>keys.map(k=>k==='when'?date(r[k]):r[k]))]
 const url=URL.createObjectURL(new Blob(['\ufeff'+lines.map(l=>l.map(cell).join(',')).join('\r\n')],{type:'text/csv'}))
 const a=document.createElement('a');a.download=tab+'-'+(page+1)+'.csv';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
 }catch{if(active)text('note',unavailable)}
}
async function load(){
 const rev=++serial
 view.replaceChildren();text('stamp','');text('note','…')
 const dashboard=['overview','system'].includes(tab)
 const row=dashboard?null:tools()
 const prefix=source==='sql'&&['registrations','announcements'].includes(tab)?'sql-':''
 try{
  const result=await api(dashboard?'overview':prefix+tab+params())
  if(rev!==serial||!active)return
  text('note','');text('stamp',date(Date.now()))
  if(dashboard)return tab==='overview'?summary(result):system(result)
  if(tab==='announcements')post()
  if(!result.items.length)node('p',t('कोई रिकॉर्ड नहीं','नोंद नाही','No records'),view)
  if(result.items.length&&['members','registrations'].includes(tab))btn(row,'CSV · Page',()=>download(result.items))
  const cards=node('div',null,view,'cards')
  result.items.forEach((r,i)=>card(cards,r,i))
  const pagination=node('div',null,view,'tools')
  btn(pagination,'←',()=>{page--;load()}).disabled=!page
  node('span',String(page+1),pagination)
  btn(pagination,'→',()=>{page++;load()}).disabled=!result.more
 }catch{if(active&&rev===serial)text('note',unavailable)}
}
attempt(identity.init)
