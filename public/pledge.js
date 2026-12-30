/* Display module only. Never sends a count, changes the queue or creates a user. */
window.sankalp=(()=>{
 const q=s=>document.querySelector(s), t=tr, f=n=>n.toLocaleString('en-IN'), goal=10000000
 const compact=matchMedia('(prefers-reduced-motion: reduce)')
 const split=n=>f(Math.floor(n/108))+t(' माला',' माळा',' Malas')+(n%108?' + '+f(n%108)+t(' जप',' जप',' Jap'):'')
 if(new URLSearchParams(location.search).has('screen'))return null
 document.body.classList.add('devotion')
 const text=(s,v)=>q(s).textContent=v
 const heading=t('एक करोड़ राम नाम जप','एक कोटी रामनाम जप','One crore Ram Naam Jap')
 const kathaDates=t('२२–३० जनवरी २०२७','२२–३० जानेवारी २०२७','22–30 Jan 2027')
 const totalLabel=t('सामूहिक जप','सामूहिक जप','Together')
 const leftLabel=t('शेष जप','उर्वरित जप','Jap left')
 const goalLabel=t('संकल्प','संकल्प','Goal')
 const remaining=t('शेष','उर्वरित','Left')
 const full=t('संकल्प पूर्ण','संकल्प पूर्ण','Goal reached')
 const pending=t('पुष्टि बाकी','पुष्टी बाकी','Waiting')
 const pause=t('संदेश रोकें','संदेश थांबवा','Pause messages')
 const play=t('संदेश चलाएँ','संदेश सुरू करा','Play messages')
 const root=q('main')
 const raj=t('पूज्य राजन जी महाराज','पूज्य राजन जी महाराज','Pujya Rajan Ji Maharaj')
 const invitation=t('श्री रामकथा','श्रीरामकथा','Shri Ramkatha')
 const city=t('नालासोपारा, महाराष्ट्र','नालासोपारा, महाराष्ट्र','Nalasopara, Maharashtra')
 const amit=t('अमित ओमप्रकाश दुबे जी','अमित ओमप्रकाश दुबे जी','Amit Omprakash Dube Ji')
 const organizer=t('आयोजक · जय ॐ सेवा संस्था','आयोजक · जय ॐ सेवा संस्था','Organiser · Jai Om Seva Sanstha')
 const head=q('header')
 const event=q('#kathaLink')
 head.prepend(event)
 head.querySelector('strong').remove()
 event.innerHTML='<span class="sky"></span><span class="raj" role="img" aria-label="'+raj+'"></span><span class="mast"><small class="v17-loc-pill">✦ '+city+' ✦</small><b>'+invitation+'</b><em>'+raj+'</em><span class="v17-mast-date">'+kathaDates+'</span></span>'
 const signature=document.createElement('a')
 signature.className='sign';signature.href='index.html'
 signature.innerHTML='<span class="amit" role="img" aria-label="'+amit+'"></span><span><small>'+organizer+'</small><b>'+amit+'</b></span><span class="seal">❧</span>'
 root.insertBefore(signature,q('nav'))
 const section=q('main section')
 section.removeAttribute('aria-live')
 section.innerHTML='<div class="eyebrow">'+heading+'</div><button id="board"><span>'+totalLabel+'<b id="total" data-testid="shared-total">—</b></span><span id="percent"></span><span>'+leftLabel+'<b id="left">—</b></span></button><div class="meter" role="progressbar" aria-label="'+heading+'" aria-valuemin="0" aria-valuemax="10000000"><i></i></div><div id="syncLine"></div><div id="stories"><button id="nextWord"><strong></strong><small></small></button><button id="peace"></button></div>'
 if(q('#board'))q('#board').onclick=()=>{if(q('#pledge'))q('#pledge').click()}
 const shrine=document.createElement('div');shrine.className='sanctum'
 root.insertBefore(shrine,q('#ring'));shrine.append(q('#ring'))
 const rays=Array.from({length:54},(_,i)=>'<path transform="rotate('+i*360/54+' 200 200)" d="M200 30Q183 4 200 -22Q217 4 200 30M200 14L200 -12"/>').join('')
 const filigree='<svg class="wheel" aria-hidden="true" viewBox="0 0 400 400">'+rays+'</svg>'
 const pillars='<svg class="arch" aria-hidden="true" viewBox="0 0 400 350" preserveAspectRatio="none"><defs><g id="halfArch"><path d="M14 350V178Q-6 157 24 133Q11 94 55 81Q56 50 100 46Q145 37 200 3" fill="none"/><path d="M19 350V178Q0 156 30 134Q16 99 60 85Q60 55 100 51Q145 42 200 9" fill="none"/><path d="M0 181H27V186H0M0 198H21V201H0M8 205V350M0 310H28V317H0"/><path d="M12 8H108Q55 19 26 65Q12 45 12 8Z" fill="none"/><path d="M24 19Q49 24 27 48Q14 25 67 19Q39 40 24 19Z" fill="none"/></g></defs><use href="#halfArch"/><use href="#halfArch" transform="translate(400 0) scale(-1 1)"/></svg>'
 const diya='<svg viewBox="0 0 80 160" class="deep" aria-hidden="true"><path d="M40 0V60M40 46L9 104M40 46L71 104" stroke="#f4cd85" stroke-dasharray="1 4" stroke-linecap="round" stroke-width="2"/><path fill="#ecae4c" d="M40 34L46 43L40 51L34 43ZM5 103Q40 113 75 103Q40 147 5 103M30 126H50L55 131H25ZM40 133L44 141L40 148L36 141Z"/><path class="wick" fill="#fff5ba" d="M40 103Q25 100 40 69Q56 100 40 103Z"/></svg>'
 shrine.insertAdjacentHTML('afterbegin','<div class="sanctum-rays" aria-hidden="true"></div><div class="ring-aura" aria-hidden="true"></div>'+pillars+diya+diya+filigree+Array.from({length:36},(_,j)=>'<i aria-hidden="true" style="left:'+(j*37%100)+'%;top:'+(j*29%100)+'%;animation-delay:-'+(j*.43)+'s"></i>').join(''))
 const aura=q('.wheel')
 const story=q('#stories')
 shrine.after(story)
 const board=q('#board'),pct=q('#percent'),bar=q('.meter'),sync=q('#syncLine')
 let total=null, idx=0, paused=compact.matches, timer, prior=-1, mine=0, phase='', lastMode='',paintId, connected=false
 const words=()=>[
  [t('एक संकल्प, करोड़ों राम नाम','एक संकल्प, कोटी रामनाम','One pledge, a crore of prayers'),t('श्री रामकथा के संग, हर घर में राम नाम','श्रीरामकथेसोबत घरोघरी रामनाम','Chant together during Shri Ramkatha')],
  [t('पूज्य राजन जी महाराज के श्रीमुख से','पूज्य राजन जी महाराज यांच्या श्रीमुखातून','By Pujya Rajan Ji Maharaj'),t('संगीतमय श्री रामकथा','संगीतमय श्रीरामकथा','Musical Shri Ramkatha')+' • '+kathaDates],
  [t('आयोजक · अमित ओमप्रकाश दुबे','आयोजक · अमित ओमप्रकाश दुबे','Organiser · Amit Omprakash Dube'),t('नालासोपारा, महाराष्ट्र','नालासोपारा, महाराष्ट्र','Nalasopara, Maharashtra')],
  [total==null?goalLabel+' · '+split(goal):total>=goal?full:remaining+' · '+split(goal-total),total==null?t('एक माला में 108 राम नाम','एका माळेत 108 रामनाम','108 recitations complete one Mala'):totalLabel+' · '+split(total)],
  [t('मेरी साधना','माझी साधना','My practice')+' · '+split(mine),t('हर मनके के साथ श्री राम का स्मरण','प्रत्येक मण्यासोबत श्रीरामाचे स्मरण','Remember Shri Ram with each bead')]
 ]
 let slide=q('#nextWord')
 function display(change){
   if(!slide)return
   const [a,b]=words()[idx]
   slide.querySelector('strong').textContent=a;slide.querySelector('small').textContent=b
   if(change&&!paused&&slide.animate)slide.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'})
 }
 function flip(){idx=(idx+1)%words().length;display(true)}
 function run(){
  clearInterval(timer)
  const dlg=q('dialog')
  const hold=paused||document.hidden||!!(dlg&&dlg.open)
  root.classList.toggle('still',hold)
  if(!hold)timer=setInterval(flip,4200)
  const btn=q('#peace')
  if(btn){btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="'+(paused?'M6 3L21 12L6 21Z':'M6 4H10V20H6ZM14 4H18V20H14Z')+'"/></svg>';btn.ariaLabel=paused?play:pause;btn.setAttribute('aria-pressed',String(paused))}
 }
 if(slide)slide.onclick=()=>{flip();run()}
 if(q('#peace'))q('#peace').onclick=()=>{paused=!paused;run()}
 compact.onchange=()=>{paused=compact.matches;run()}
 document.addEventListener('visibilitychange',run)
 if(q('dialog'))new MutationObserver(run).observe(q('dialog'),{attributes:true,attributeFilter:['open']})
 display();run()
 function showMalaCompleteToast(){
  const existing=shrine.querySelector('.mala-toast')
  if(existing)existing.remove()
  const el=document.createElement('div')
  el.className='mala-toast'
  el.setAttribute('role','status')
  el.textContent=t('॥ एक माला पूर्ण ॥ जय श्री राम','॥ एक माळ पूर्ण ॥ जय श्री राम','॥ One Mala complete ॥ Jai Shri Ram')
  shrine.append(el)
  setTimeout(()=>el.remove(),2300)
 }
 function renderNumber(n){
  text('#total',f(n)); text('#left',f(Math.max(0,goal-n)))
 }
 function animateCount(n,old){
  cancelAnimationFrame(paintId)
  if(paused||compact.matches||old==null)return renderNumber(n)
  const start=performance.now(),from=old||0
  function frame(ts){const p=Math.min(1,Math.max(0,(ts-start)/760));renderNumber(Math.round(from+(n-from)*(1-(1-p)**3)));if(p<1)paintId=requestAnimationFrame(frame)}
  paintId=requestAnimationFrame(frame)
 }
 function update(data){
  mine=data.sum;phase=data.phase;connected=data.online&&!data.local
  const ev = Number.isSafeInteger(data.event)&&data.event>=0?data.event:null
  const pr = Number.isSafeInteger(data.practice)&&data.practice>=0?data.practice:0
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
  const status=data.local?t('केवल इस फ़ोन पर','फक्त या फोनवर','Device only'):connected?t('● लाइव','● थेट','● Live'):n===null?pending:t('अंतिम अपडेट','शेवटची नोंद','Last known')
  const extra=data.local
    ?t('अभ्यास सत्र · संकल्प में नहीं जुड़ता','सराव सत्र · संकल्पात मोजला जात नाही','Practice only · excluded from goal')
    :phase==='after'?t('कथा समाप्त','कथा समाप्त','Katha ended'):phase==='practice'?t('२२–३० जनवरी २०२७ · अभ्यास अलग','२२–३० जानेवारी २०२७ · सराव वेगळा','22–30 Jan 2027 · Practice separate'):t('श्री रामकथा महासंकल्प','श्रीरामकथा महासंकल्प','Collective Sankalp')
  const mode=status+'  ·  '+extra
  if(mode!==lastMode){sync.textContent=mode;lastMode=mode}
  if(mine&&mine!==prior&&prior!==-1){
   const bloom=mine%108===0
   if(!paused&&aura.animate){
    aura.animate([{filter:'brightness(1)'},{filter:'brightness('+(bloom?2.8:1.5)+')'},{filter:'brightness(1)'}],bloom?1400:340)
   }
   if(bloom){
    showMalaCompleteToast()
    idx=4;run()
   }
  }
  prior=mine;display(false)
 }
 function detail(){
  const row=(a,b)=>'<div class="statLine"><span>'+a+'</span><b>'+b+'</b></div>'
  return '<div class="statList"><small>'+lastMode+'</small>'+row(goalLabel, f(goal)+t(' जप',' जप',' Jap'))+row(t('माला लक्ष्य','माळांचे लक्ष्य','Mala goal'),split(goal))+row(totalLabel,total==null?pending:split(total))+row(remaining,total==null?pending:split(Math.max(0,goal-total)))+row(t('मेरे जप','माझे जप','My Jap'),f(mine))+'</div>'
 }
 return {update,detail}
})()
