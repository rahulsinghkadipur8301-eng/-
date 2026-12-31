// Private dashboard. The history button is the only entry point.
function openSadhana(month=day().slice(0,7),settings=false){
 if(!person)return enter()
 const fixture=window.sadhanaExample
 const record=fixture||person, verified=!record.guest
 const copy=(h,m,e)=>t(h,m,e)
 const locale={hi:'hi-IN',mr:'mr-IN',en:'en-IN'}[lang]
 const text=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const today=day(), date=new Date(month+'-01T00:00:00Z')
 const {sum,days,pending}=fixture?{sum:fixture.totalJap,days:fixture.days,pending:0}:my()
 const pref=record.prefs||{}
 const goalN=108*(Number(localStorage.getItem('sankalp-daily-v1:'+cache()))||pref.goal||1)
 const count=days[today]||0, malas=Math.floor(sum/108)
 const pct=Math.min(100,Math.floor(100*count/goalN))
 const labelDate=(d,opts)=>d.toLocaleDateString(locale,{...opts,timeZone:'UTC'})
 const shift=n=>new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+n,1)).toISOString().slice(0,7)
 let streak=0,cursor=Date.parse(today)-(count?0:86400000)
 while(days[new Date(cursor).toISOString().slice(0,10)]){streak++;cursor-=86400000}
 const keys=Object.keys(days).filter(d=>d.startsWith(month)&&days[d]>0).sort()
 const monthly=keys.reduce((s,k)=>s+days[k],0)
 const lock='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>'
 const mala=copy('माला','माळा','Malas'),jap=copy('जप','जप','Jap')
 const title=copy('मेरी साधना','माझी साधना','My practice')
 const back=copy('वापस','मागे','Back')
 const edit=copy('सेटिंग्स','सेटिंग्ज','Settings')
 const first=new Date(Date.parse(month+'-01')).getUTCDay()
 const cells=Array.from({length:new Date(Date.parse(shift(1)+'-01')-86400000).getUTCDate()},(_,i)=>{
   const d=month+'-'+String(i+1).padStart(2,'0')
   return '<button type="button" data-date="'+d+'" class="'+(days[d]?'active ':'')+(d===today?'now':'')+'" aria-label="'+d+' · '+(days[d]||0)+' '+jap+'">'+(i+1)+'</button>'
 }).join('')
 const human=verified?text(record.name):copy('राम भक्त','रामभक्त','Devotee')
 const safe=verified?copy('आपका अकाउंट सुरक्षित है','तुमचे खाते सुरक्षित आहे','Verified account'):local?copy('इस डिवाइस पर अभ्यास','या उपकरणावर सराव','Device practice'):copy('अतिथि साधना','अतिथी साधना','Guest practice')
 const number=copy('मोबाइल नंबर','मोबाईल क्रमांक','Mobile number')
 const phone=verified?'+91 •••••• '+String(record.phone).slice(-4):''
 const dayWord=copy('दिन','दिवस','days')
 const history=copy('मेरा जप कैलेंडर','माझे जप दिनदर्शक','Jap calendar')
 const stats=[[copy('कुल राम नाम जप','एकूण रामनाम जप','Lifetime Jap'),sum],[copy('पूरी माला','पूर्ण माळा','Full malas'),malas],[copy('लगातार दिन','सलग दिवस','Day streak'),streak]]
 const options=arr=>arr.map(n=>'<option '+(goalN===n*108?'selected':'')+' value="'+n+'">'+n+' '+mala+'</option>').join('')
 const disabled=fixture?'disabled':''
 const gear='<svg viewBox="0 0 24 24"><path d="M3 6h5m4 0h9M3 18h9m4 0h5M3 12h12m4 0h2"/><circle cx="10" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="14" cy="18" r="2"/></svg>'
 const header='<div class="sd-head"><button id="sd-back" aria-label="'+back+'">‹</button><strong>'+(settings?edit:title)+'</strong><button id="sd-options" aria-label="'+edit+'">'+(settings?'×':gear)+'</button></div>'
 const hero='<div class="sd-hero"><div class="sd-sun">ॐ</div><div class="sd-lamp"></div><div class="sd-lamp right"></div><h2>'+copy('जय श्री राम, ','जय श्रीराम, ','Jai Shri Ram, ')+human+copy(' जी',' जी',' Ji')+'</h2><div class="sd-safe">'+(verified?lock:'✦')+' '+safe+'</div>'+(verified?'<div class="sd-number">'+number+'　'+phone+'</div>':'')+'</div>'
 const settingsHtml='<div class="sd-box sd-form">'+(verified?'<p>'+lock+' '+human+'</p><p>'+lock+' '+phone+'</p>':'')+
 '<label>'+copy('भाषा','भाषा','Language')+'<select id="sd-lang"><option value="hi">हिन्दी</option><option value="mr">मराठी</option><option value="en">English</option></select></label>'+
 '<label>'+copy('आवाज़','आवाज','Sound')+'<input type="checkbox" id="sd-audio" '+(sound?'checked':'')+'></label>'+
 '<label>'+copy('रोज़ का लक्ष्य','रोजचे ध्येय','Daily goal')+'<select id="sd-goal">'+options([1,3,5,11,21])+'</select></label>'+
 (verified?'<label>'+copy('सार्वजनिक सूची में मेरा नाम और जप दिखाएँ','सार्वजनिक यादीत नाव व जप दाखवा','Show my name and count publicly')+'<input type="checkbox" id="sd-rank" '+(pref.rank?'checked':'')+'></label>':'')+
 '<button class="sd-gold" id="sd-save" '+disabled+'>'+copy('सेव करें','जतन करा','Save')+'</button></div>'+
 (verified?'<div class="sd-box sd-form"><strong>'+copy('प्रोफ़ाइल सुधार','खाते दुरुस्ती','Profile corrections')+'</strong><input id="sd-name" maxlength="70" placeholder="'+copy('सही नाम','योग्य नाव','Corrected full name')+'"><label>'+copy('नंबर बदलने की समीक्षा माँगें','क्रमांक बदलाची विनंती','Request a phone change review')+'<input type="checkbox" id="sd-review"></label><button id="sd-request" '+disabled+'>OTP · '+copy('फिर से सत्यापित करें','पुन्हा पडताळा','Reverify')+'</button><div id="sd-captcha"></div><div id="sd-confirm"></div></div>':'')+
 (verified?'<button id="sd-exit" '+disabled+'>'+copy('लॉग आउट','बाहेर पडा','Log out')+'</button>':'')
 const weekdays=Array.from({length:7},(_,i)=>'<small>'+labelDate(new Date(Date.UTC(2024,0,7+i)),{weekday:lang==='en'?'short':'narrow'})+'</small>').join('')
 const personal=JSON.parse(localStorage.getItem('jaiPersonalSankalp:'+(memberId||'local'))||'null')||{}
 const target=pref.sankalp||personal.targetMalas||11
 const ring='<svg viewBox="0 0 100 100" class="sd-ring"><circle cx="50" cy="50" r="43" stroke="#743a29"/><circle class="sd-fill" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="'+pct+' 100"/><circle cx="50" cy="50" r="36" stroke-dasharray="1 5" stroke="#fcc366"/></svg>'
 const mainHtml=hero+'<div class="sd-box sd-progress"><div class="sd-disc">'+ring+'<b>'+pct+'%</b></div><div><span>'+copy('आज का जप','आजचा जप','Today’s Jap')+'</span><div class="sd-big">'+fmt(count)+' <small>/ '+fmt(goalN)+'</small></div><small>'+copy('मेरा लक्ष्य','माझे ध्येय','My goal')+' · '+goalN/108+' '+mala+'</small></div></div>'+
 '<div class="sd-trio">'+stats.map(([k,v])=>'<div><b>'+fmt(v)+'</b><span>'+k+'</span></div>').join('')+'</div>'+
 (pending&&!local?'<p>'+fmt(pending)+' '+copy('जप सिंक होना बाकी','जप जोडणे बाकी','Jap pending sync')+'</p>':'')+
 (!verified?'<button class="sd-gold" id="sd-join">'+copy('अपना जप हमेशा के लिए सेव करें','तुमचा जप कायमचा जतन करा','Save my Jap permanently')+'</button>':'')+
 '<div class="sd-box"><div class="sd-title">'+history+'</div><div class="sd-month"><button id="sd-prev" aria-label="−1">‹</button><strong>'+labelDate(date,{month:'long',year:'numeric'})+'</strong><button id="sd-next" aria-label="+1" '+(month>=today.slice(0,7)?'disabled':'')+'>›</button></div><div class="sd-grid">'+weekdays+'<i style="display:'+(first?'block':'none')+';grid-column:span '+Math.max(1,first)+'"></i>'+cells+'</div><div id="sd-day" aria-live="polite">'+keys.length+' '+dayWord+'　✦　'+fmt(monthly)+' '+jap+'</div></div>'+
 '<div class="sd-box"><div class="sd-title">'+copy('मेरी उपलब्धियाँ','माझी प्रगती','Achievements')+'</div><div class="sd-medals">'+[1,11,108,1008].map(n=>'<div class="'+(malas>=n?'earned':'')+'"><b>'+(malas>=n?'✦':lock)+'</b>'+n+' '+mala+'</div>').join('')+'</div></div>'+
 '<div class="sd-box"><strong>'+copy('मेरा संकल्प','माझा संकल्प','My Sankalp')+' · '+target+' '+mala+'</strong><progress max="'+target*108+'" value="'+Math.max(0,sum-(pref.startSum||personal.startSum||0))+'"></progress>'+
 copy('अभ्यास','सराव','Practice')+' · '+fmt(record.practiceJap??sum)+'　'+copy('कथा जप','कथा जप','Event')+' · '+fmt(record.eventJap||0)+'</div>'+
 '<button class="sd-gold" id="sd-return">'+copy('जप जारी रखें','जप सुरू ठेवा','Continue chanting')+'</button>'
 modal('<div id="sd">'+header+(fixture?'<div class="sd-demo">'+copy('उदाहरण · काल्पनिक आँकड़े','उदाहरण · काल्पनिक आकडे','Illustration · fictional data')+'</div>':'')+(settings?settingsHtml:mainHtml)+'<p id="sd-status" role="status"></p></div>')
 const dialog=$('dialog');$('#sd-back').focus({preventScroll:true})
 dialog.setAttribute('aria-label',settings?edit:title)
 dialog.addEventListener('close',()=>dialog.removeAttribute('aria-label'),{once:true})
 const close=()=>dialog.close(),note=s=>{if($('#sd-status'))$('#sd-status').textContent=s}
 const failure=()=>note(copy('सेव नहीं हुआ। कनेक्शन जाँचें।','जतन झाले नाही. कनेक्शन तपासा.','Could not save. Check your connection.'))
 $('#sd-back').onclick=()=>settings?openSadhana(month):close()
 $('#sd-options').onclick=()=>settings?close():openSadhana(month,true)
 if(!settings){
  $('#sd-return').onclick=close
  $('#sd-prev').onclick=()=>openSadhana(shift(-1))
  $('#sd-next').onclick=()=>openSadhana(shift(1))
  document.querySelectorAll('#sd [data-date]').forEach(btn=>btn.onclick=()=>{
    document.querySelector('#sd .selected')?.classList.remove('selected')
    btn.classList.add('selected')
    const d=btn.dataset.date
    $('#sd-day').textContent=labelDate(new Date(d),{day:'numeric',month:'short'})+' · '+fmt(days[d]||0)+' '+jap+' · '+Math.floor((days[d]||0)/108)+' '+mala
  })
  if($('#sd-join'))$('#sd-join').onclick=async()=>{
   if(local)return note(copy('स्थानीय अभ्यास इसी डिवाइस पर रहता है। ऑनलाइन साइट खोलकर जुड़ें।','स्थानिक सराव याच उपकरणावर राहतो. ऑनलाइन साइट वापरा.','Local practice stays on this device. Join on the connected site.'))
   try{await window.flushGuest();registration()}catch{failure()}
  }
  return
 }
 $('#sd-lang').value=lang
 $('#sd-save').onclick=async()=>{
  const prefs={goal:+$('#sd-goal').value,language:$('#sd-lang').value,sound:$('#sd-audio').checked,rank:!!$('#sd-rank')?.checked}
  if(!local&&!await window.saveJapPrefs(prefs))return failure()
  localStorage.setItem('sankalp-daily-v1:'+cache(),prefs.goal)
  localStorage.language=prefs.language
  if(local&&sound!==prefs.sound)$('#sound').click()
  if(local) localStorage.practiceSound=prefs.sound?'1':'0'
  location.reload()
 }
 if(!verified)return
 $('#sd-exit').onclick=async()=>{
  if(!confirm(copy('लॉग आउट करें? आपका जप सुरक्षित रहेगा।','बाहेर पडायचे? जप सुरक्षित राहील.','Log out? Cloud history will be kept.')))return
  try{await changes;await auth.leave();localStorage.removeItem('jaiMemberId');sessionStorage.removeItem('japTransfer');location.reload()}catch{failure()}
 }
 $('#sd-request').onclick=async()=>{
  const review=$('#sd-review').checked,name=$('#sd-name').value.trim()
  if(!review&&name.length<2)return note(copy('सही नाम लिखें','योग्य नाव लिहा','Enter your corrected name'))
  try{
    const challenge=await auth.recheck($('#sd-captcha'))
    $('#sd-confirm').innerHTML='<input autocomplete="one-time-code" inputmode="numeric" placeholder="OTP" maxlength="6"><button>✓ '+copy('पुष्टि करें','पुष्टी करा','Confirm')+'</button>'
    $('#sd-confirm button').onclick=async()=>{
     try{
       const input=$('#sd-confirm input'),value=input.value;input.value=''
       await challenge.confirm(value)
       await auth.currentUser().getIdToken(true)
       person=await auth.profile('correct',{name,requestPhoneReview:review})
       await cacheProfile(person)
       if(review)note(copy('समीक्षा अनुरोध भेजा गया।','विनंती पाठवली.','Review requested.'))
       else openSadhana(month)
     }catch{failure()}
    }
  }catch{failure()}
 }
}
