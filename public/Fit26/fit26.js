(() => {
 'use strict'
 const q = s => document.querySelector(s)
 const words=(hi,mr,en)=>({hi,mr,en}[document.documentElement.lang]||hi)
 function ready(){
  const nav=q("body > nav[aria-label]")
  if(q("#mShell")&&nav&&!nav.querySelector("a[href*=gallery]")){
   const a=document.createElement("a");a.id="gallery26";a.href="gallery.html";a.textContent=words("तस्वीरें","फोटो","Gallery");nav.append(a)
  }
  const date=q('#mShell .service-date')
  if(date) for(const node of date.childNodes) if(node.nodeType===3)
   node.textContent=node.textContent.replace('२१–३०','२१–३१').replace('21–30','21–31')
  const k=q('#kathaLink')
  if(k?.dataset.japDate) k.setAttribute('aria-label',words('श्री रामकथा','श्री रामकथा','Shri Ram Katha')+' · '+k.dataset.japDate)
  const total=q('#board #total')
  if(total){
   const label=total.parentElement.firstChild
   if(label.nodeType===3&&label.textContent.trim()==='सामूहिक जप')label.textContent='मुख्य जप'
  }
  const dock=q('.s-dock')
  if(dock){
   const size=()=>{document.documentElement.style.setProperty('--head26',Math.ceil(q('.s-header')?.getBoundingClientRect().bottom||64)+'px');document.documentElement.style.setProperty('--dock26',dock.offsetHeight?Math.ceil(innerHeight-dock.getBoundingClientRect().top)+'px':'0px')}
   size()
   if(window.ResizeObserver)new ResizeObserver(size).observe(dock)
   addEventListener('resize',size,{passive:true})
  }
  for(const [panel,toggle,behind] of [['#m-links','#m-menu','#mDock'],['#sDrawer','#sMenuBtn','.s-dock']]){
   const menu=q(panel),button=q(toggle),bar=q(behind)
   if(!menu||!button||!bar)continue
   let prior=false,wasOpen=false
   const controls=()=>[button,...menu.querySelectorAll('a[href],button:not(:disabled),input,select,[tabindex="0"]')].filter(el=>el.getClientRects().length)
   function update(){
    const open=!menu.hidden && button.getAttribute('aria-expanded')==='true'
    if(open===wasOpen)return
    wasOpen=open
    if(open){prior=bar.inert;bar.inert=true;controls()[1]?.focus({preventScroll:true})}
    else{bar.inert=prior;if(!q('dialog[open]'))button.focus({preventScroll:true})}
   }
   const obs=new MutationObserver(update)
   obs.observe(menu,{attributes:true,attributeFilter:['hidden']})
   obs.observe(button,{attributes:true,attributeFilter:['aria-expanded']})
   document.addEventListener('keydown',e=>{
    if(!wasOpen||q('dialog[open]')||e.key!=='Tab')return
    const items=controls(),i=items.indexOf(document.activeElement)
    if(!items.length)return
    e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus()
   })
  }
  const canvas=q('#inv24 #invCanvas'),card=q('#inv24 #rkPatra')
  if(canvas&&card&&window.HTMLDialogElement){
   const help=q('#rkCardP')
   if(help)help.textContent=words('नाम डालें और HD कार्ड बनाएँ। 2000×3000 PNG आपके फ़ोन पर बनता है।','नाव लिहा आणि HD कार्ड बनवा. 2000×3000 PNG तुमच्या फोनवर तयार होते.','Enter a name to make a 2000×3000 PNG on this device.')
   const btn=document.createElement('button'),modal=document.createElement('dialog'),close=document.createElement('button'),img=new Image()
   btn.type=close.type='button';btn.id='view26';modal.id='zoom26'
   btn.textContent=words('पूरा कार्ड देखें','पूर्ण कार्ड पहा','View full card')
   close.textContent=words('बंद करें','बंद करा','Close')+' ×'
   img.alt=btn.textContent;modal.setAttribute('aria-label',img.alt)
   modal.append(img,close);document.body.append(modal);card.before(btn)
   close.onclick=()=>modal.close()
   modal.onclose=()=>{img.removeAttribute('src');btn.focus({preventScroll:true})}
   btn.onclick=()=>{
    if(!canvas.width||!canvas.height||modal.open)return
    try{img.src=canvas.toDataURL('image/png');modal.showModal()}catch{card.scrollIntoView({block:'center'})}
   }
   card.addEventListener('click',()=>btn.click())
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true})
 else ready()
})()
