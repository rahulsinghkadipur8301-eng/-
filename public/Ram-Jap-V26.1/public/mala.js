(()=>{
 const ring=document.querySelector('#ring'),main=ring.closest('main')
 const oldCanvas=ring.querySelector('canvas');if(oldCanvas)oldCanvas.remove()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Authoritative Kit twin-ring sequential layout: 54 outer + 54 inner = 108 beads
 const OUTER=54,INNER=54,TOTAL=OUTER+INNER
 const beadPos=idx=>{
   const inner=idx>=OUTER
   const pair=idx%OUTER
   const theta=pair*Math.PI/27
   const r=inner?223:262
   return {
     x:50+r*Math.sin(theta)/5.7,
     y:50-r*Math.cos(theta)/5.7,
     theta,
     outer:!inner,
     width:inner?4.12:4.94
   }
 }
 // Four matching wicks, positioned relative to the artwork.
 if (!location.search.includes('screen')) {
   const lights=document.createElement('span')
   lights.className='aartiLights'
   lights.setAttribute('aria-hidden','true')
   for(const x of [3.33,10.45,90.68,97.62]){
     const flame=document.createElement('i')
     flame.style.left=x+'%'
     lights.append(flame)
   }
   ring.after(lights)
 }
 const list=Array.from({length:TOTAL},(_,i)=>{
   const p=beadPos(i)
   const el=document.createElement('span')
   el.className='grain '+(p.outer?'outer':'inner')
   el.dataset.ring=p.outer?'outer':'inner'
   el.ariaHidden='true'
   el.style.cssText='left:'+p.x.toFixed(3)+'%;top:'+p.y.toFixed(3)+'%;width:'+p.width+'%;--angle:'+(i%54*360/54)+'deg;--turn:'+((i*31)%65-32)+'deg'
   ring.append(el);return el
 })
 ring.dataset.outerBeads=String(OUTER)
 ring.dataset.innerBeads=String(INNER)
 ring.dataset.totalBeads=String(TOTAL)
 ring.insertAdjacentHTML('beforeend','<i aria-hidden="true" class="silkthread"></i><i aria-hidden="true" class="tracer"></i><i aria-hidden="true" class="tracer reverse"></i><i aria-hidden="true" class="starTrail"></i>')
 let prev=-1
 function spark(n){
   const p=beadPos(Math.max(0,n-1))
   const count=n===TOTAL?30:n===54?18:6
   const burst=document.createElement('i');burst.className='sparkBurst';burst.ariaHidden='true'
   for(let i=0;i<count;i++){
     const angle=count===6?p.theta+(i-2.5)*.52:2*i*Math.PI/count
     const a=count===6?p.x:50+46*Math.sin(angle),b=count===6?p.y:50-46*Math.cos(angle)
     const dot=document.createElement('i')
     dot.style.cssText='left:'+a+'%;top:'+b+'%;--dx:'+Math.sin(angle)*(12+i%5*5)+'px;--dy:'+(-Math.cos(angle)*(12+i%5*5)-6)+'px;animation-delay:'+i*8+'ms'
     burst.append(dot)
   }
   const old=ring.querySelectorAll('.sparkBurst')
   if(old.length>=3)old[0].remove()
   ring.append(burst)
   setTimeout(()=>burst.remove(),1280)
 }
 window.advance=sum=>{
   const n=sum>0?1+(sum-1)%TOTAL:0
   if(n===prev)return
   let litOuter=0,litInner=0
   list.forEach((el,i)=>{
     const isLit=i<n
     el.classList.toggle('done',isLit)
     el.classList.toggle('last',i===n-1)
     if(isLit){if(i<OUTER)litOuter++;else litInner++}
   })
   ring.dataset.litCount=String(n)
   ring.dataset.litOuter=String(litOuter)
   ring.dataset.litInner=String(litInner)
   ring.classList.toggle('complete',n===TOTAL)
   if(n&&prev>=0&&!reduced.matches&&!main.classList.contains('still')&&n===prev%TOTAL+1){
     spark(n)
     if(n===54||n===TOTAL){
       const wave=document.createElement('i');wave.className='wave';wave.ariaHidden='true';ring.append(wave);setTimeout(()=>wave.remove(),1400)
     }
   }
   prev=n
 }
})()
