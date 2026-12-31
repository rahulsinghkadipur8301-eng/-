/* Standalone web component. count is cumulative. Parent owns data and persistence. */
(()=>{
const base=new URL('../assets/',document.currentScript.src)
class Mala extends HTMLElement{
 static get observedAttributes(){return ['count']}
 connectedCallback(){
 if(this.shadowRoot)return
 const root=this.attachShadow({mode:'open'})
 root.innerHTML=`<style>
 :host{display:block;width:100%;aspect-ratio:1;isolation:isolate}
 button{position:relative;display:block;width:100%;height:100%;border:0;padding:0;background:none;cursor:pointer;border-radius:50%;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
 button:focus-visible{outline:2px solid #ffe495}
 img,.track{position:absolute;pointer-events:none;transform:translate(-50%,-50%);border-radius:50%;user-select:none}
 .track{top:50%;left:50%;border:1px solid #d79640;background:#310c04;box-shadow:0 0 6px #ffbd48}
 .art{left:50%;top:50%;width:70%;height:68%;box-shadow:0 0 0 1px #fec565}
 .bead{box-shadow:0 0 0 .6px #b55d1d;transition:box-shadow .18s}
 .lit{box-shadow:0 0 0 1px #ffc858,0 0 7px #ef7e08}
 @media(prefers-reduced-motion:reduce){.bead{transition:none}}
 </style><button type="button" aria-label="जप करें"><span class="track" style="width:99%;height:97%"></span><span class="track" style="width:85%;height:83%"></span><img class="art" alt="श्री राम दरबार" src="${base}ram-darbar.png"></button>`
 const btn=root.querySelector('button')
 this.beads=Array.from({length:108},(_,i)=>{
 const b=new Image(),inner=i%2,a=Math.floor(i/2)*Math.PI/27,r=inner?225:261.5
 b.className='bead';b.alt='';b.dataset.ring=inner?'inner':'outer'
 b.style.cssText='width:'+(inner?4.28:4.98)+'%;left:'+(50+r*Math.sin(a)/5.7)+'%;top:'+(50-(r-6)*Math.cos(a)/5.7)+'%'
 btn.append(b);return b})
 btn.onclick=()=>{if(this.dispatchEvent(new CustomEvent('jap-request',{bubbles:true,cancelable:true})))this.count++}
 this.render()
 }
 get count(){return Math.max(0,Math.trunc(Number(this.getAttribute('count'))||0))}
 set count(v){this.setAttribute('count',v)}
 attributeChangedCallback(){this.render()}
 render(){const n=this.count%108;this.beads?.forEach((b,i)=>{
 const lit=i<n,src=base+'bead-'+(Math.floor(i/2)%3+(lit?3:0))+'.png'
 if(b.src!==src)b.src=src
 b.classList.toggle('lit',lit)
 })}
}
if(!customElements.get('ram-mala'))customElements.define('ram-mala',Mala)
})()
