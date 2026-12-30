(()=>{
 const ring=document.querySelector('#ring'),main=ring.closest('main')
 const oldCanvas=ring.querySelector('canvas');if(oldCanvas)oldCanvas.remove()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // V17 authoritative twin-ring Rudraksha layout: 58 outer beads + 50 inner beads = 108 beads
 const OUTER=58,INNER=50,TOTAL=OUTER+INNER
 const R_OUT=47.2,R_IN=41.8
 const beadPos=idx=>{
   if(idx<OUTER){
     const theta=(idx/OUTER)*Math.PI*2
     return {x:50+R_OUT*Math.sin(theta),y:50-R_OUT*Math.cos(theta),theta,outer:true}
   }
   const theta=((idx-OUTER)/INNER)*Math.PI*2
   return {x:50+R_IN*Math.sin(theta),y:50-R_IN*Math.cos(theta),theta,outer:false}
 }
 const list=Array.from({length:TOTAL},(_,i)=>{
   const p=beadPos(i)
   const el=document.createElement('span')
   el.className='grain '+(p.outer?'outer':'inner')
   el.ariaHidden='true'
   el.style.cssText='left:'+p.x.toFixed(3)+'%;top:'+p.y.toFixed(3)+'%;--turn:'+((i*31)%65-32)+'deg'
   ring.append(el);return el
 })
 ring.dataset.outerBeads=String(OUTER)
 ring.dataset.innerBeads=String(INNER)
 ring.dataset.totalBeads=String(TOTAL)
 ring.insertAdjacentHTML('beforeend','<i aria-hidden="true" class="silkthread"></i><i aria-hidden="true" class="tracer"></i><i aria-hidden="true" class="tracer reverse"></i><i aria-hidden="true" class="starTrail"></i>')
 let prev=-1
 function spark(n){
   const p=beadPos(Math.max(0,n-1))
   const count=n===TOTAL?30:n===OUTER?18:6
   const burst=document.createElement('i');burst.className='sparkBurst';burst.ariaHidden='true'
   for(let i=0;i<count;i++){
     const angle=count===6?p.theta+(i-2.5)*.52:2*i*Math.PI/count
     const a=count===6?p.x:50+46*Math.sin(angle),b=count===6?p.y:50-46*Math.cos(angle)
     const dot=document.createElement('i')
     dot.style.cssText='left:'+a+'%;top:'+b+'%;--dx:'+Math.sin(angle)*(12+i%5*5)+'px;--dy:'+(-Math.cos(angle)*(12+i%5*5)-6)+'px;animation-delay:'+i*8+'ms'
     burst.append(dot)
   }
   ring.append(burst)
   setTimeout(()=>burst.remove(),1280)
 }
 window.advance=sum=>{
   const n=sum>0?1+(sum-1)%TOTAL:0
   if(n===prev)return
   list.forEach((el,i)=>{el.classList.toggle('done',i<n);el.classList.toggle('last',i===n-1)})
   ring.classList.toggle('complete',n===TOTAL)
   if(n&&prev>=0&&!reduced.matches&&!main.classList.contains('still')&&n===prev%TOTAL+1){
    spark(n)
    if(n===OUTER||n===TOTAL){
     const wave=document.createElement('i');wave.className='wave';wave.ariaHidden='true';ring.append(wave);setTimeout(()=>wave.remove(),1400)
    }
   }
   prev=n
 }
})()
