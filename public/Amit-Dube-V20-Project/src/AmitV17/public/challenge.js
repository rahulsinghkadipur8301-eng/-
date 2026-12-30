window.challenge=(()=>{
 if(!window.sankalp)return null
 const q=s=>document.querySelector(s),t=tr,f=n=>n.toLocaleString('en-IN')
 const image='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 5H24V11Q24 21 16 22Q8 21 8 11ZM8 8H3Q3 18 10 17M24 8H29Q29 18 22 17M16 22V27M10 28H22"/><path fill="currentColor" stroke="none" d="M16 7L17.5 10L21 11L18.5 13.5L19 17L16 15L13 17L13.5 13.5L11 11L14.5 10Z"/></svg>'
 const actions=document.createElement('div')
 actions.className='acts'
 q('#tap').before(actions)
 actions.append(q('#tap'))
 const btn=document.createElement('button')
 btn.id='quest'
 const title=t('आज का लक्ष्य','आजचे ध्येय','Daily goal')
 btn.innerHTML=image+'<span>'+title+'<b></b></span><i></i>'
 actions.append(btn)
 const options=[1,3,5,11,21]
 let key='',choice=1,n=0,best=0,streak=0,today='',initial=true
 const incoming=Number(new URLSearchParams(location.search).get('malas'))
 const bestTitle=t('पिछला सर्वश्रेष्ठ','आधीचा विक्रम','Previous best')
 const remaining=t('जप शेष','जप बाकी','Jap left')
 const done=t('लक्ष्य पूरा','ध्येय पूर्ण','Goal met')
 const roundWord=t('माला','माळा','Mala')
 const suffix=t('जप','जप','Jap')
 const beat=t('नया कीर्तिमान','नवा विक्रम','New best')
 const flower=(big=false)=>{
   if(q('main').classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches)return
   const box=q('.sanctum')
   for(let j=0;j<(big?24:10);j++){
    const x=document.createElement('b')
    x.className='petal';x.ariaHidden='true'
    x.style.cssText='left:'+(j*41%98)+'%;--drop:'+box.clientHeight+'px;animation-delay:'+((j*13%11)/18)+'s'
    box.append(x);setTimeout(()=>x.remove(),3000)
   }
 }
 function draw(){
   const goal=choice*108
   btn.querySelector('b').textContent=n>=goal?done:f(n)+' / '+f(goal)
   btn.classList.toggle('won',n>=goal)
   btn.querySelector('i').style.width=Math.min(100,100*n/goal)+'%'
   if(q('#goalDetail')){
    q('#goalDetail').textContent=n>=goal?done+'  ✦  '+f(n)+' '+suffix:f(goal-n)+' '+remaining
    q('#challengeProgress').max=goal;q('#challengeProgress').value=Math.min(n,goal)
    document.querySelectorAll('[data-goal]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.goal)===choice))
    const share=t('आज मेरे साथ राम नाम जप का संकल्प लें','आज माझ्यासोबत रामनाम जपाचा संकल्प करा','Join my Ram Naam Jap challenge today')+' • '+f(choice)+' '+roundWord+' ('+f(goal)+' '+suffix+')'
    const link=location.protocol==='https:'?new URL('jap.html?malas='+choice,location.href).href:''
    q('#inviteGoal').href='https://wa.me/?text='+encodeURIComponent(share+(link?' '+link:''))
   }
 }
 function refresh(days,d,owner){
   const nextKey='sankalp-daily-v1:'+owner
   if(key!==nextKey||d!==today){
    key=nextKey;today=d;initial=true
    const saved=Number(localStorage.getItem(key))
    const picked=Number(sessionStorage.pendingGoal)
    choice=options.includes(picked)?picked:options.includes(saved)?saved:1
    if(owner!=='visitor'&&options.includes(picked)){localStorage.setItem(key,picked);sessionStorage.removeItem('pendingGoal')}
   }
   const prev=n;n=Number(days[d]||0)
   best=Object.entries(days).reduce((m,[date,v])=>date<d?Math.max(m,v):m,0)
   streak=0
   let cursor=Date.parse(d+'T00:00:00Z')-(n?0:86400000)
   while(Number(days[new Date(cursor).toISOString().slice(0,10)])>0){streak++;cursor-=86400000}
   if(!initial&&n>prev&&((n%108===0)||(n%108===54)||(best&&n===best+1)))flower(n%108===0)
   initial=false;draw()
 }
 btn.onclick=()=>{
   const hint=t('आज के जप पिछले सर्वश्रेष्ठ से आगे ले जाएँ।','आज आधीचा विक्रम पार करा.','Try beating your previous best today.')
   const delta=best&&n<=best?f(best+1-n)+' '+t('जप में नया कीर्तिमान','जपांत नवा विक्रम','Jap to a new best'):best?beat:hint
   const c=options.includes(incoming)?'<button id="acceptGoal">'+t('मित्र का लक्ष्य अपनाएँ','मित्राचे ध्येय स्वीकारा','Accept challenge')+' · '+incoming+' '+roundWord+'</button>':''
   modal('<div class="challenge">'+image+'<h2>'+title+'</h2><p>'+t('हर दिन • भारतीय समय','दररोज • भारतीय वेळ','Resets at midnight IST')+'</p>'+c+'<div class="choices">'+options.map(i=>'<button data-goal="'+i+'">'+i+'</button>').join('')+'</div><small>'+t('माला चुनें • 1 माला = 108 जप','माळा निवडा • 1 माळ = 108 जप','Choose Malas • 108 Jap each')+'</small><h3 id="goalDetail"></h3><progress id="challengeProgress" aria-label="'+title+'"></progress><div class="records"><span>'+t('आज','आज','Today')+'<b>'+f(n)+'</b></span><span>'+bestTitle+'<b>'+f(best)+'</b></span><span>'+t('लगातार दिन','सलग दिवस','Day streak')+'<b>'+streak+'</b></span></div><p>'+delta+'</p><a id="inviteGoal" target="_blank" rel="noopener noreferrer">'+t('मित्र को आमंत्रित करें','मित्राला आमंत्रित करा','Invite a friend')+' ↗</a></div>')
   const choose=x=>{choice=x;if(key.endsWith(':visitor'))sessionStorage.pendingGoal=x;localStorage.setItem(key,x);draw()}
   document.querySelectorAll('[data-goal]').forEach(el=>el.onclick=()=>choose(+el.dataset.goal))
   if(q('#acceptGoal'))q('#acceptGoal').onclick=()=>choose(incoming)
   draw()
 }
 let prompted=false
 return {refresh:(days,date,who)=>{
   refresh(days,date,who)
   if(!prompted&&options.includes(incoming)&&!q('dialog').open){prompted=true;setTimeout(()=>{if(!q('dialog').open)btn.click()},450)}
 }}
})()
