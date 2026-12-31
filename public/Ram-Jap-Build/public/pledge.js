/* Display module only. Never sends a count, changes the queue or creates a user. */
window.sankalp=(()=>{
 const q=s=>document.querySelector(s), t=tr, f=n=>n.toLocaleString('en-IN'), goal=10000000
 const compact=matchMedia('(prefers-reduced-motion: reduce)')
 const split=n=>f(Math.floor(n/108))+t(' माला',' माळा',' Malas')+(n%108?' + '+f(n%108)+t(' जप',' जप',' Jap'):'')
 if(new URLSearchParams(location.search).has('screen'))return null
 document.body.classList.add('devotion')
 const text=(s,v)=>{const el=q(s);if(el)el.textContent=v}
 const heading=t('एक करोड़ राम नाम जप','एक कोटी रामनाम जप','One crore Ram Naam Jap')
 const kathaDates=t('२२–३० जनवरी २०२७','२२–३० जानेवारी २०२७','22–30 Jan 2027')
 const totalLabel=t('सामूहिक जप','कथा जप','Event Jap')
 const leftLabel=t('शेष जप','बाकी जप','Jap left')
 const goalLabel=t('संकल्प','संकल्प','Goal')
 const remaining=t('बाकी','बाकी','Left')
 const full=t('संकल्प पूरा','संकल्प पूर्ण','Goal reached')
 const connecting=t('कनेक्ट हो रहा है','जोडले जात आहे','Connecting')
 const root=q('main')
 const raj=t('पूज्य राजन जी महाराज','पूज्य राजन जी महाराज','Pujya Rajan Ji Maharaj')
 const invitation=t('श्री रामकथा','श्रीरामकथा','Shri Ramkatha')
 const city=t('नालासोपारा, महाराष्ट्र','नालासोपारा, महाराष्ट्र','Nalasopara, Maharashtra')
 const amit=t('अमित ओमप्रकाश दुबे जी','अमित ओमप्रकाश दुबे जी','Amit Omprakash Dube Ji')
 const organizer=t('आयोजक · जय ॐ सेवा संस्था','आयोजक · जय ॐ सेवा संस्था','Organiser · Jai Om Seva Sanstha')
 const head=q('header')
 const event=q('#kathaLink')
 head.prepend(event)
 if(document.documentElement.lang==='hi')head.classList.add('kathaHindi')
 head.querySelector('strong')?.remove()
 event.innerHTML='<span class="sky"></span><span class="raj" role="img" aria-label="'+raj+'"></span><span class="mast"><small class="v17-loc-pill"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 23Q3 13 3 9A9 9 0 1 1 21 9Q21 13 12 23M8 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0"/></svg>' +city+ '</small><b>'+invitation+'</b><em>'+raj+'</em><span class="v17-mast-date"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="17" rx="2"/><path d="M2 10H22M7 2V7M17 2V7M7 14H8M12 14H13M17 14H18M7 18H8M12 18H13"/></svg>'+kathaDates+'</span></span>'
 // Bottom 01-jap-108 portrait band: large Amit Dube on left + vertical gold divider + right lotus CTA
 const ctaRow=document.createElement('div')
 ctaRow.className='v19-organiser-cta'
 const signature=document.createElement('a')
 signature.className='sign v19-sign-left';signature.href='index.html'
 signature.innerHTML='<span class="amit" role="img" aria-label="'+amit+'"></span><span class="v19-sign-meta"><small>'+organizer+'</small><b>'+amit+'</b></span>'
 const ctaSlot=document.createElement('div')
 ctaSlot.className='v19-cta-right'
 const noteEl=q('#note')
 const tapEl=q('#tap')
 if(tapEl)ctaSlot.append(tapEl)
 if(noteEl)ctaSlot.append(noteEl)
 ctaRow.append(signature,ctaSlot)
 ctaRow.append(signature.querySelector('.v19-sign-meta'))
 root.insertBefore(ctaRow,q('nav'))

 const section=q('main section')
 section.removeAttribute('aria-live')
 section.innerHTML=
   '<div class="eyebrow">'+heading+'</div>'+
   '<button id="board" type="button"><span>'+totalLabel+'<b id="total" data-testid="shared-total">—</b></span><span id="percent"></span><span>'+leftLabel+'<b id="left">—</b></span></button>'+
   '<div class="meter" role="progressbar" aria-label="'+heading+'" aria-valuemin="0" aria-valuemax="10000000"><i></i></div>'+
   '<div id="practiceLine" class="v19-practice-line" data-testid="shared-practice"></div>'+
   '<div id="syncLine"></div>'
 if(q('#board'))q('#board').onclick=()=>{if(q('#pledge'))q('#pledge').click()}

 const shrine=document.createElement('div');shrine.className='sanctum'
 root.insertBefore(shrine,q('#ring'));shrine.append(q('#ring'))
 shrine.append(q('.aartiLights'))
 const rays=Array.from({length:54},(_,i)=>'<path transform="rotate('+i*360/54+' 200 200)" d="M200 30Q183 4 200 -22Q217 4 200 30M200 14L200 -12"/>').join('')
 const filigree='<svg class="wheel" aria-hidden="true" viewBox="0 0 400 400">'+rays+'</svg>'
 const pillars='<svg class="arch" aria-hidden="true" viewBox="0 0 400 350" preserveAspectRatio="none"><defs><g id="halfArch"><path d="M14 350V178Q-6 157 24 133Q11 94 55 81Q56 50 100 46Q145 37 200 3" fill="none"/><path d="M19 350V178Q0 156 30 134Q16 99 60 85Q60 55 100 51Q145 42 200 9" fill="none"/><path d="M0 181H27V186H0M0 198H21V201H0M8 205V350M0 310H28V317H0"/><path d="M12 8H108Q55 19 26 65Q12 45 12 8Z" fill="none"/><path d="M24 19Q49 24 27 48Q14 25 67 19Q39 40 24 19Z" fill="none"/></g></defs><use href="#halfArch"/><use href="#halfArch" transform="translate(400 0) scale(-1 1)"/></svg>'
 const diya='<svg viewBox="0 0 80 160" class="deep" aria-hidden="true"><path d="M40 0V60M40 46L9 104M40 46L71 104" stroke="#f4cd85" stroke-dasharray="1 4" stroke-linecap="round" stroke-width="2"/><path fill="#ecae4c" d="M40 34L46 43L40 51L34 43ZM5 103Q40 113 75 103Q40 147 5 103M30 126H50L55 131H25ZM40 133L44 141L40 148L36 141Z"/><path class="wick" fill="#fff5ba" d="M40 103Q25 100 40 69Q56 100 40 103Z"/></svg>'
 shrine.insertAdjacentHTML('afterbegin','<div class="sanctum-rays" aria-hidden="true"></div><div class="ring-aura" aria-hidden="true"></div>'+pillars+diya+diya+filigree+Array.from({length:24},(_,j)=>'<i aria-hidden="true" style="left:'+(j*37%100)+'%;top:'+(j*29%100)+'%;animation-delay:-'+(j*.43)+'s"></i>').join(''))

 const aura=q('.wheel')
 const board=q('#board'),pct=q('#percent'),bar=q('.meter'),sync=q('#syncLine'),prLine=q('#practiceLine')
 let total=null, practiceSeen=null, prior=-1, mine=0, phase='', lastMode='', lastPr='', paintId, connected=false

 function syncMotion(){
   const dlg=q('dialog')
   const hold=compact.matches||document.hidden||!!(dlg&&dlg.open)
   root.classList.toggle('still',hold)
 }
 compact.onchange=syncMotion
 document.addEventListener('visibilitychange',syncMotion)
 if(q('dialog'))new MutationObserver(syncMotion).observe(q('dialog'),{attributes:true,attributeFilter:['open']})
 syncMotion()

 function renderNumber(n){
   text('#total',f(n)); text('#left',f(Math.max(0,goal-n)))
 }
 function animateCount(n,old){
   cancelAnimationFrame(paintId)
   if(compact.matches||old==null)return renderNumber(n)
   const start=performance.now(),from=old||0
   function frame(ts){const p=Math.min(1,Math.max(0,(ts-start)/700));renderNumber(Math.round(from+(n-from)*(1-(1-p)**3)));if(p<1)paintId=requestAnimationFrame(frame)}
   paintId=requestAnimationFrame(frame)
 }
 function update(data){
   mine=data.sum;phase=data.phase;connected=data.online&&!data.local
   const ev = Number.isSafeInteger(data.event)&&data.event>=0?data.event:null
   const pr = Number.isSafeInteger(data.practice)&&data.practice>=0?data.practice:null
   const n = ev!==null ? ev : null
   if(n!==total||prior===-1){
     board.disabled=false
     if(n!==null){
       animateCount(n,total)
       const percent=Math.min(100,n/100000)
       pct.textContent=n>=goal?'100%':(Math.floor(percent*100)/100).toFixed(2)+'%'
       bar.setAttribute('aria-valuenow',Math.min(goal,n))
       bar.querySelector('i').style.width=percent+'%'
     }else{pct.textContent='✦';text('#total','—');text('#left','—');bar.removeAttribute('aria-valuenow');bar.querySelector('i').style.width='0%'}
     total=n
   }
   const prText = data.local
     ? t('सिर्फ इस फोन पर अभ्यास · मुख्य जप में नहीं जुड़ता','फक्त या फोनवर सराव · मुख्य जपात मोजला जात नाही','Device practice only · excluded from event goal')
     : pr!==null
       ? t('सभी का अभ्यास: ','सर्वांचा सराव: ','All practice: ')+f(pr)+t(' जप • ',' जप • ',' Jap • ')+f(Math.floor(pr/108))+t(' माला',' माळा',' Malas')
       : t('सभी का अभ्यास: कनेक्ट हो रहा है…','सर्वांचा सराव: जोडले जात आहे…','All practice: connecting…')
   if(prText!==lastPr && prLine){prLine.textContent=prText;lastPr=prText;practiceSeen=pr}

   const status=data.local?t('ऑफलाइन अभ्यास','ऑफलाइन सराव','Offline practice'):connected?t('● लाइव','● थेट','● Live'):n===null?connecting:t('आखिरी अपडेट','शेवटची नोंद','Last known')
   const extra=data.local
     ?t('इंटरनेट के बिना अभ्यास','इंटरनेटशिवाय सराव','No sync needed')
     :phase==='after'?t('कथा समाप्त','कथा समाप्त','Katha ended'):phase==='practice'?t('अभी अभ्यास चल रहा है। 22 जनवरी से मुख्य जप शुरू होगा।','सध्या सराव सुरू आहे. 22 जानेवारीपासून मुख्य जप सुरू होईल.','Practice active. Main count begins 22 Jan.'):t('श्री रामकथा महासंकल्प','श्रीरामकथा महासंकल्प','Collective Sankalp')
   const mode=data.local?t('स्थानीय अभ्यास','स्थानिक सराव','Local practice'):!connected?t('पुष्टि बाकी','पुष्टी बाकी','Awaiting confirmation'):status
   if(mode!==lastMode && sync){sync.textContent=mode;lastMode=mode}

   if(mine&&mine!==prior&&prior!==-1){
     const bloom=mine%108===0
     if(!compact.matches&&aura?.animate){
       aura.animate([{filter:'brightness(1)'},{filter:'brightness('+(bloom?2.8:1.5)+')'},{filter:'brightness(1)'}],bloom?1300:320)
     }
   }
   prior=mine
 }
 function detail(){
   const row=(a,b)=>'<div class="statLine"><span>'+a+'</span><b>'+b+'</b></div>'
   return '<div class="statList"><small>'+lastMode+'</small>'+
     row(goalLabel, f(goal)+t(' जप',' जप',' Jap'))+
     row(t('माला लक्ष्य','माळांचे लक्ष्य','Mala goal'),split(goal))+
     row(totalLabel,total==null?connecting:split(total))+
     row(remaining,total==null?connecting:split(Math.max(0,goal-total)))+
     row(t('सभी का अभ्यास','सर्वांचा सराव','All practice'),practiceSeen==null?connecting:split(practiceSeen))+
     row(t('मेरा जप','माझा जप','My Jap'),f(mine))+
   '</div>'
 }
 return {update,detail}
})()
