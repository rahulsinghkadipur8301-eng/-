window.challenge=(()=>{
 if(!window.sankalp)return null
 const q=s=>document.querySelector(s),t=tr,f=n=>n.toLocaleString('en-IN')
 const diyaHeader='<div class="v17-dlg-head" aria-hidden="true"><svg viewBox="0 0 220 56"><defs><radialGradient id="dGlowC" cx="50%" cy="62%" r="45%"><stop offset="0%" stop-color="#fff4b5"/><stop offset="50%" stop-color="#f3a52c" stop-opacity=".75"/><stop offset="100%" stop-color="#f3a52c" stop-opacity="0"/></radialGradient></defs><path d="M10 48Q110 6 210 48" fill="none" stroke="#cf9640" stroke-width="1" stroke-dasharray="3 4"/><circle cx="110" cy="30" r="24" fill="url(#dGlowC)"/><path d="M84 40Q110 52 136 40Q122 33 110 35Q98 33 84 40Z" fill="#e8a43b" stroke="#ffe5a5" stroke-width="1.2"/><path d="M110 34Q102 22 110 10Q118 22 110 34Z" fill="#fff6be"/></svg></div>'
 const lotusRingSvg=(pct)=>'<div class="v17-goal-ring"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="56" fill="rgba(43,4,18,.55)" stroke="rgba(255,229,165,.2)" stroke-width="9"/><circle cx="70" cy="70" r="56" fill="none" stroke="#f3a52c" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(2*Math.PI*56).toFixed(1)+'" stroke-dashoffset="'+(2*Math.PI*56*(1-Math.min(1,pct))).toFixed(1)+'" transform="rotate(-90 70 70)"/><path d="M70 46c7 8 9 18 0 28-9-10-7-20 0-28zm0 28c-10-3-16-11-16-19 7 2 13 8 16 19zm0 0c10-3 16-11 16-19-7 2-13 8-16 19zm0 0c-13 2-22-1-27-8 8-2 18 0 27 8zm0 0c13 2 22-1 27-8-8-2-18 0-27 8z" fill="#ffe5a5" stroke="#c88329" stroke-width="1.4"/></svg><div class="v17-goal-pct">'+Math.round(Math.min(100,pct*100))+'%</div></div>'
 const title=t('आज का जप','आजचा जप','Today’s Jap')

 // Build 3-column stats bar directly under the mala matching 01-jap-108: इस माला में | पूरी माला | आज का जप
 const personalRow=q('.personal')
 const statsBar=document.createElement('div')
 statsBar.className='v17-jap-stats'
 statsBar.setAttribute('data-testid','personal-stats')
 const beadEl=q('#bead'),roundEl=q('#round'),roundLblEl=q('#roundLabel')
 const btn=document.createElement('button')
 btn.id='quest'
 btn.type='button'
 btn.className='v17-stat-cell v17-stat-goal'
 btn.title=t('आज का दैनिक लक्ष्य','आजचे दैनिक ध्येय','Today’s daily goal')
 btn.innerHTML='<span class="v17-stat-lbl">'+title+'</span><b class="v17-stat-val">0 / 108</b><i class="v17-stat-bar"></i>'

 const cell1=document.createElement('div')
 cell1.className='v17-stat-cell'
 cell1.title=t('चालू माला में कुल मनके','चालू माळेतील मणी','Current bead position in Mala')
 cell1.innerHTML='<span class="v17-stat-lbl" id="roundLabel">'+t('इस माला में','या माळेत','This Mala')+'</span><span class="v17-stat-val"><b id="bead">0</b> / 108</span>'
 const cell2=document.createElement('div')
 cell2.className='v17-stat-cell'
 cell2.title=t('अब तक पूर्ण मालाएँ','आतापर्यंत पूर्ण माळा','Total completed Malas')
 cell2.innerHTML='<span class="v17-stat-lbl" id="malaUnit">'+t('पूरी माला','पूर्ण माळा','Malas Done')+'</span><span class="v17-stat-val"><b id="round">0</b></span>'

 if(beadEl)beadEl.id=''
 if(roundEl)roundEl.id=''
 if(roundLblEl)roundLblEl.id=''
 statsBar.append(cell1,cell2,btn)
 const orgRow=q('.v19-organiser-cta')
 if(personalRow)personalRow.replaceWith(statsBar)
 else if(orgRow)orgRow.before(statsBar)
 else q('#tap')?.before(statsBar)

 // Place #tap inside the right slot of .v19-organiser-cta if pledge.js created it
 const rightSlot=q('.v19-cta-right')
 const tapBtn=q('#tap')
 if(tapBtn && !rightSlot){
   const actions=document.createElement('div')
   actions.className='acts v17-acts-solo'
   tapBtn.before(actions)
   actions.append(tapBtn)
 }

 const options=[1,3,5,11,21]
 let key='',choice=1,n=0,best=0,streak=0,today='',initial=true
 const incoming=Number(new URLSearchParams(location.search).get('malas'))
 const bestTitle=t('पिछला रिकॉर्ड','आधीचा रेकॉर्ड','Best day')
 const remaining=t('जप बाकी','जप बाकी','Jap left')
 const done=t('लक्ष्य पूरा','लक्ष्य पूर्ण','Goal met')
 const roundWord=t('माला','माळा','Mala')
 const suffix=t('जप','जप','Jap')
 const beat=t('नया रिकॉर्ड','नवा रेकॉर्ड','New best')
 const flower=(big=false)=>{
   if(q('main').classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches)return
   const box=q('.sanctum')
   if(!box)return
   for(let j=0;j<(big?20:8);j++){
     const x=document.createElement('b')
     x.className='petal';x.ariaHidden='true'
     x.style.cssText='left:'+(j*41%98)+'%;--drop:'+box.clientHeight+'px;animation-delay:'+((j*13%11)/18)+'s'
     box.append(x);setTimeout(()=>x.remove(),2800)
   }
 }
 function draw(){
   const goal=choice*108
   btn.querySelector('.v17-stat-val').textContent=n>=goal?done:f(n)+' / '+f(goal)
   btn.classList.toggle('won',n>=goal)
   btn.querySelector('.v17-stat-bar').style.width=Math.min(100,100*n/goal)+'%'
   if(q('#goalDetail')){
     q('#goalDetail').textContent=n>=goal?done+'  ✦  '+f(n)+' '+suffix:f(goal-n)+' '+remaining
     q('#challengeProgress').max=goal;q('#challengeProgress').value=Math.min(n,goal)
     const ringHost=q('#v17GoalRingHost')
     if(ringHost){
       const detail=q('#goalDetail'); ringHost.innerHTML=lotusRingSvg(n/goal)
       const value=ringHost.querySelector('.v17-goal-pct')
       value.textContent=f(n)+' / '+f(goal)
       value.append(detail)
     }
     document.querySelectorAll('[data-goal]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.goal)===choice))
     const share=t('आज मेरे साथ राम नाम जप करें','आज माझ्यासोबत रामनाम जप करा','Join my Ram Naam Jap today')+' • '+f(choice)+' '+roundWord+' ('+f(goal)+' '+suffix+')'
     const link=location.protocol==='https:'?new URL('jap.html?malas='+choice,location.href).href:'https://amit-dube.vercel.app/jap.html?malas='+choice
     q('#inviteGoal').href='https://wa.me/?text='+encodeURIComponent(share+' '+link)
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
   const hint=t('आज के जप पिछले रिकॉर्ड से आगे ले जाएं।','आज आधीचा रेकॉर्ड पार करा.','Beat your previous best today.')
   const delta=best&&n<=best?f(best+1-n)+' '+t('जप में नया रिकॉर्ड','जपांत नवा रेकॉर्ड','Jap to a new best'):best?beat:hint
   const c=options.includes(incoming)?'<button id="acceptGoal">'+t('दोस्त का लक्ष्य चुनें','मित्राचे लक्ष्य निवडा','Accept challenge')+' · '+incoming+' '+roundWord+'</button>':''
   const goal=choice*108
   modal(diyaHeader+'<div class="challenge"><h2>'+title+'</h2><p>'+t('हर दिन • भारतीय समय (IST)','दररोज • भारतीय वेळ','Resets at midnight IST')+'</p><div id="v17GoalRingHost">'+lotusRingSvg(n/goal)+'</div>'+c+'<div class="choices">'+options.map(i=>'<button data-goal="'+i+'">'+i+'</button>').join('')+'</div><small>'+t('माला चुनें • 1 माला = 108 जप','माळा निवडा • 1 माळ = 108 जप','Choose Malas • 108 Jap each')+'</small><h3 id="goalDetail"></h3><progress id="challengeProgress" aria-label="'+title+'"></progress><div class="records"><span>'+t('आज','आज','Today')+'<b>'+f(n)+'</b></span><span>'+bestTitle+'<b>'+f(best)+'</b></span><span>'+t('लगातार दिन','सलग दिवस','Day streak')+'<b>'+streak+'</b></span></div><p>'+delta+'</p><a id="inviteGoal" class="v17-wa-btn" target="_blank" rel="noopener noreferrer">'+t('दोस्त को बुलाएँ','मित्राला पाठवा','Share challenge')+'</a></div>')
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
