(()=>{
 const ring=document.querySelector('#ring'),main=ring.closest('main')
 ring.querySelector('canvas').remove()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const list=Array.from({length:108},(_,i)=>{
   const el=document.createElement('span'),theta=(i%54)*Math.PI/27,r=i<54?47.18:41.97
   el.className='grain '+(i<54?'outer':'inner');el.ariaHidden='true'
   el.style.cssText='left:'+(50+r*Math.sin(theta))+'%;top:'+(50-r*Math.cos(theta))+'%;--turn:'+((i*31)%65-32)+'deg'
   ring.append(el);return el
 })
 ring.insertAdjacentHTML('beforeend','<i aria-hidden="true" class="silkthread"></i><i aria-hidden="true" class="tracer"></i><i aria-hidden="true" class="tracer reverse"></i><i aria-hidden="true" class="starTrail"></i>')
 let prev=-1
 function spark(n){
   const phase=(n-1)%54*2*Math.PI/54,rad=n<=54?47.18:41.97
   const x=50+rad*Math.sin(phase),y=50-rad*Math.cos(phase)
   const count=n===108?28:n===54?18:5
   const burst=document.createElement('i');burst.className='sparkBurst';burst.ariaHidden='true'
   for(let i=0;i<count;i++){
     const angle=count===5?phase+(i-2)*.55:2*i*Math.PI/count
     const a=count===5?x:50+46*Math.sin(angle),b=count===5?y:50-46*Math.cos(angle)
     const p=document.createElement('i')
     p.style.cssText='left:'+a+'%;top:'+b+'%;--dx:'+Math.sin(angle)*(11+i%5*5)+'px;--dy:'+(-Math.cos(angle)*(11+i%5*5)-6)+'px;animation-delay:'+i*9+'ms'
     burst.append(p)
   }
   ring.append(burst)
   setTimeout(()=>burst.remove(),1250)
 }
 window.advance=sum=>{
   const n=sum>0?1+(sum-1)%108:0
   if(n===prev)return
   list.forEach((el,i)=>{el.classList.toggle('done',i<n);el.classList.toggle('last',i===n-1)})
   ring.classList.toggle('complete',n===108)
   if(n&&prev>=0&&!reduced.matches&&!main.classList.contains('still')&&n===prev%108+1){
    spark(n)
    if(n===54||n===108){
     const wave=document.createElement('i');wave.className='wave';wave.ariaHidden='true';ring.append(wave);setTimeout(()=>wave.remove(),1400)
    }
   }
   prev=n
 }
})()
