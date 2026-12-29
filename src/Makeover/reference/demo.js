// Design inspection only. Map the emitted destinations to the existing site's handlers.
const q=s=>document.querySelector(s)
function render(lang,opening){
  document.documentElement.lang=lang
  q('#mount').innerHTML=layouts[lang]
  const dialog=q('dialog'),menu=q('#links'),motion=q('#motion')
  q('#lang').onchange=e=>render(e.target.value,false)
  q('#exit').onclick=()=>dialog.close()
  q('.enter').onclick=e=>{e.preventDefault();dialog.close()}
  q('#zoom').onclick=e=>e.currentTarget.classList.toggle('large')
  q('#menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',menu.classList.toggle('open'))
  function setPaused(v){
    q('.opening').classList.toggle('paused',v)
    motion.querySelector('path').setAttribute('d',v?'M6 4V20L20 12Z':'M8 5V19M16 5V19')
    motion.ariaLabel=v?'Play':'Pause'
  }
  setPaused(matchMedia('(prefers-reduced-motion:reduce)').matches)
  motion.onclick=()=>setPaused(!q('.opening').classList.contains('paused'))
  function route(path){document.dispatchEvent(new CustomEvent('home-action',{detail:path}));menu.classList.remove('open');q('#menu').setAttribute('aria-expanded','false')}
  for(const link of document.querySelectorAll('a:not(.enter):not([href^="https"])')){
    link.onclick=e=>{e.preventDefault();route(link.getAttribute('href'));if(link.hash==='#event')dialog.showModal()}
  }
  q('#send').onclick=()=>route('share')
  if(opening)dialog.showModal()
}
render('hi',true)
