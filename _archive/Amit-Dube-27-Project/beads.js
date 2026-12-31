import * as T from 'three'
const cv=document.querySelector('canvas'),mobile=matchMedia('(prefers-reduced-motion:reduce)')
let render
function setup(){
 const gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),sc=new T.Scene(),cam=new T.OrthographicCamera(-5,5,2,-2,.1,50)
 cam.position.z=14
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const x=c.getContext('2d'),im=x.createImageData(1024,512)
 for(let j=0;j<512;j++)for(let i=0;i<1024;i++){
 const a=i*Math.PI/512,b=j/512,z=a+.013*Math.sin(11*a+5*b)+.006*Math.cos(33*a-9*b)+.014*Math.sin(25*b+3*a)
 const grain=12*Math.sin(39*z)+10*Math.sin(72*z)+9*Math.sin(169*z)+10*Math.sin(14*z)+28*Math.random()-14-60*Math.pow((1+Math.cos(83*z))/2,12)
 const k=(j*1024+i)*4;im.data.set([Math.min(255,194+grain),Math.max(15,103+grain*.82),Math.max(9,43+grain*.51),255],k)
 }
 x.putImageData(im,0,0)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 const wood=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.055,roughness:.54}),gold=new T.MeshStandardMaterial({color:0xffbd48,metalness:.48,roughness:.24})
 const geo=new T.SphereGeometry(.121,24,18)
 const dark=new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.025,roughness:.44,emissive:0x511800})
 const lit=new T.MeshStandardMaterial({color:0xffd550,emissive:0xffa100,emissiveIntensity:.94,roughness:.35})
 const cord=new T.Mesh(new T.TorusGeometry(4.65,.026,8,160),gold);cord.position.z=-.15;sc.add(cord)
 const list=Array.from({length:108},(_,i)=>{
 const m=new T.Mesh(geo,dark),t=Math.PI*2*i/108
 m.position.set(4.65*Math.sin(t),4.65*Math.cos(t),0);m.rotation.z=-t;m.rotation.y=i*.81;sc.add(m);return m})
 sc.add(new T.HemisphereLight(0xffead9,0x673310,1.4))
 for(const [p,col,k] of [[[-3,5,4],0xffe1af,3.4],[[4,-3,1],0xffbe59,1]]){
 const l=new T.DirectionalLight(col,k);l.position.set(...p);sc.add(l)}
 cam.top=5;cam.bottom=-5;cam.updateProjectionMatrix()
 gl.setSize(920,920,false)
 return n=>{list.forEach((m,i)=>{m.material=i<n?lit:dark;m.scale.setScalar(i===n-1?1.12:1)})
 gl.render(sc,cam)}
}
function fallback(){
 const c=document.createElement('canvas');cv.replaceWith(c);c.width=c.height=920;c.dataset.mode='canvas2d'
 const ctx=c.getContext('2d')
 return n=>{ctx.clearRect(0,0,920,920);for(let j=0;j<108;j++){let t=j*2*Math.PI/108,a=460+428*Math.sin(t),b=460-428*Math.cos(t),g=ctx.createRadialGradient(a-4,b-5,1,a,b,13);(j<n?['#fff','#ffe378','#ee9322']:['#ffe5bc','#b76426','#421203']).forEach((v,i)=>g.addColorStop(i/2,v));ctx.fillStyle=g;ctx.beginPath();ctx.arc(a,b,11,0,7);ctx.fill()}}
}
try{render=setup();cv.dataset.mode='webgl'}catch(e){render=fallback()}
const ring=document.querySelector('#ring'),points=[]
for(let i=0;i<108;i++){const dot=document.createElement('span'),t=i*2*Math.PI/108;dot.style.left=50+46.5*Math.sin(t)+'%';dot.style.top=50-46.5*Math.cos(t)+'%';ring.append(dot);points.push(dot)}
let prev=-1
window.advance=value=>{const n=value?((value-1)%108+1):0
 if(prev===n)return
 points.forEach((el,i)=>el.classList.toggle('done',i<n))
 ring.classList.toggle('complete',n===108)
 if(n&&prev>=0&&!mobile.matches)points[n-1].animate([{scale:2},{scale:1}],380)
 render(n);prev=n}
