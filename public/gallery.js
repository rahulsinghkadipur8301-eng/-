const photoCatalog = [
  { src: 'scene-2.webp', cat: 'events', pos: 'center 25%' },
  { src: 'scene-3.webp', cat: 'events', pos: 'center 20%' },
  { src: 'scene-6.webp', cat: 'seva', pos: 'center 18%' },
  { src: 'scene-7.webp', cat: 'events', pos: 'center 18%' },
  { src: 'scene-8.webp', cat: 'seva', pos: 'center 18%' },
  { src: 'scene-9.webp', cat: 'media', pos: 'center 20%' },
  { src: 'scene-10.webp', cat: 'events', pos: 'center 18%' },
  { src: 'scene-11.webp', cat: 'seva', pos: 'center 18%' },
  { src: 'scene-12.webp', cat: 'media', pos: 'center 20%' },
  { src: 'scene-13.webp', cat: 'events', pos: 'center 18%' },
  { src: 'scene-14.webp', cat: 'seva', pos: 'center 20%' },
  { src: 'scene-15.webp', cat: 'media', pos: 'center 20%' },
  { src: 'scene-16.webp', cat: 'events', pos: 'center 18%' },
  { src: 'scene-17.webp', cat: 'seva', pos: 'center 20%' },
  { src: 'scene-18.webp', cat: 'media', pos: 'center 18%' },
  { src: 'scene-19.webp', cat: 'events', pos: 'center 20%' },
  { src: 'scene-20.webp', cat: 'seva', pos: 'center 20%' },
  { src: 'scene-4.webp', cat: 'seva', pos: 'center 18%' },
  { src: 'scene-5.webp', cat: 'seva', pos: 'center 18%' },
]

const order=[2,3,5,6,7]
const rank=i=>order.indexOf(+i.src.match(/\d+/)[0])
photoCatalog.sort((a,b)=>(rank(a)<0?99:rank(a))-(rank(b)<0?99:rank(b)))
const gTitle = tr('छायाचित्र दीर्घा', 'फोटो गॅलरी', 'Photo Gallery')
const gKicker = tr('जय ॐ सेवा संस्था · नालासोपारा', 'जय ॐ सेवा संस्था', 'Jai Om Seva Sanstha')
const gSub = tr(
  'नालासोपारा में जनसेवा और आस्था के असली फोटो। पूरा देखने या ज़ूम करने के लिए टैप करें।',
  'नालासोपाऱ्यातील जनसेवा व श्रद्धेशी निगडित मूळ फोटो. पूर्ण पाहण्यासाठी, स्वाइप किंवा झूम करण्यासाठी स्पर्श करा.',
  'Original photographs of community service and devotion in Nalasopara. Tap any photo for fullscreen view, swipe, and zoom.'
)
applyDocumentMeta(gTitle + ' | ' + title)
document.getElementById('gTitle').textContent = gTitle
document.getElementById('gKicker').textContent = gKicker
document.getElementById('gSub').textContent = lang==='hi'?'पूरा चित्र देखने के लिए टैप करें।':gSub
document.getElementById('gClose').setAttribute('aria-label', tr('बंद करें', 'बंद करा', 'Close'))
document.getElementById('gPrev').setAttribute('aria-label', tr('पिछला फोटो', 'मागील फोटो', 'Previous photo'))
document.getElementById('gNext').setAttribute('aria-label', tr('अगला फोटो', 'पुढील फोटो', 'Next photo'))
document.getElementById('gZoomIn').setAttribute('aria-label', tr('ज़ूम बढ़ाएँ', 'झूम वाढवा', 'Zoom in'))
document.getElementById('gZoomOut').setAttribute('aria-label', tr('ज़ूम घटाएँ', 'झूम कमी करा', 'Zoom out'))
document.getElementById('gHint').textContent = tr('स्वाइप करें या तीर बटन दबाएँ', 'स्वाइप करा किंवा बाण बटण वापरा', 'Swipe or use arrows')

const filterDefs = [
  ['all', tr('सभी', 'सर्व', 'All')],
  ['seva', tr('जनसेवा', 'जनसेवा', 'Seva')],
  ['events', tr('कार्यक्रम', 'कार्यक्रम', 'Events')],
  ['media', tr('मीडिया', 'मीडिया', 'Media')],
]

const filtersEl = document.getElementById('gFilters')
const rowsEl = document.getElementById('gRows')
const loadedMeta = []
let activeFilter = 'all'
let visibleList = []

function renderFilters() {
  if (!filtersEl) return
  filtersEl.replaceChildren()
  filterDefs.forEach(([id, label]) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    b.setAttribute('role', 'tab')
    const on = activeFilter === id
    b.setAttribute('aria-selected', String(on))
    if (on) b.classList.add('is-on')
    b.onclick = () => {
      activeFilter = id
      renderFilters()
      renderGrid()
    }
    filtersEl.append(b)
  })
}

async function loadPhotos() {
  const results = await Promise.all(
    photoCatalog.map(item => new Promise(resolve => {
      const im = new Image()
      im.src = item.src
      im.onload = () => {
        if (im.naturalWidth > 0 && im.naturalHeight > 0) {
          resolve({ ...item, w: im.naturalWidth, h: im.naturalHeight })
        } else resolve(null)
      }
      im.onerror = () => resolve(null)
    }))
  )
  for (const item of results) {
    if (item) loadedMeta.push(item)
  }
  renderGrid()
}

const expandIconSvg =
  '<span class="v17-gal-expand" aria-hidden="true">' +
  '<svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>' +
  '</span>'

function renderGrid() {
  visibleList = activeFilter === 'all' ? loadedMeta : loadedMeta.filter(p => p.cat === activeFilter)
  rowsEl.replaceChildren()
  visibleList.forEach((item, idx) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'v17-gal-tile' + (idx === 0 ? ' is-featured' : '')
    btn.setAttribute('aria-label', tr('फोटो', 'फोटो', 'Photo') + ' ' + (idx + 1))
    const img = document.createElement('img')
    img.src = item.src
    img.alt = tr('फोटो', 'फोटो', 'Photo') + ' ' + (idx + 1)
    img.loading = idx < 4 ? 'eager' : 'lazy'
    img.decoding = 'async'
    if (item.w && item.h) {
      img.width = item.w
      img.height = item.h
    }
    img.style.objectPosition = item.pos || 'center 20%'
    btn.append(img)
    btn.insertAdjacentHTML('beforeend', expandIconSvg)
    btn.onclick = () => openLightbox(idx)
    rowsEl.append(btn)
  })
}

// Fullscreen Lightbox with swipe, pinch-zoom, double-tap zoom, arrow keys
const lb = document.getElementById('gLightbox')
const bigImg = document.getElementById('gBigImg')
const countEl = document.getElementById('gCount')
const stage = document.getElementById('gStage')
let currentIdx = 0
let scale = 1
let tx = 0
let ty = 0
let lastTrigger = null

function applyTransform() {
  bigImg.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${scale})`
}
function resetZoom() {
  scale = 1
  tx = 0
  ty = 0
  applyTransform()
}
function showIndex(idx) {
  if (!visibleList.length) return
  currentIdx = (idx + visibleList.length) % visibleList.length
  const item = visibleList[currentIdx]
  bigImg.src = item.src
  bigImg.alt = tr('फोटो', 'फोटो', 'Photo') + ' ' + (currentIdx + 1)
  countEl.textContent = `${currentIdx + 1} / ${visibleList.length}`
  resetZoom()
}
function openLightbox(idx) {
  lastTrigger = document.activeElement
  showIndex(idx)
  lb.hidden = false
  document.body.style.overflow = 'hidden'
  document.getElementById('gClose').focus()
}
function closeLightbox() {
  lb.hidden = true
  document.body.style.overflow = ''
  if (lastTrigger && lastTrigger.focus) lastTrigger.focus()
}

if (document.getElementById('gClose')) document.getElementById('gClose').onclick = closeLightbox
if (document.getElementById('gPrev')) document.getElementById('gPrev').onclick = () => showIndex(currentIdx - 1)
if (document.getElementById('gNext')) document.getElementById('gNext').onclick = () => showIndex(currentIdx + 1)
if (document.getElementById('gZoomIn')) {
  document.getElementById('gZoomIn').onclick = () => {
    scale = Math.min(4, +(scale + 0.5).toFixed(2))
    applyTransform()
  }
}
if (document.getElementById('gZoomOut')) {
  document.getElementById('gZoomOut').onclick = () => {
    scale = Math.max(1, +(scale - 0.5).toFixed(2))
    if (scale === 1) { tx = 0; ty = 0 }
    applyTransform()
  }
}

document.addEventListener('keydown', e => {
  if (lb.hidden) return
  if (e.key === 'Escape') closeLightbox()
  else if (e.key === 'ArrowLeft') showIndex(currentIdx - 1)
  else if (e.key === 'ArrowRight') showIndex(currentIdx + 1)
})

const pointers = new Map()
let startX = 0
let startDist = 0
let startScale = 1
let lastTap = 0

const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)

stage.addEventListener('pointerdown', e => {
  stage.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, e)
  if (pointers.size === 1) {
    startX = e.clientX
    const now = Date.now()
    if (now - lastTap < 280) {
      if (scale > 1) resetZoom()
      else { scale = 2.2; applyTransform() }
    }
    lastTap = now
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]
    startDist = dist(a, b)
    startScale = scale
  }
})
stage.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return
  const prev = pointers.get(e.pointerId)
  pointers.set(e.pointerId, e)
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]
    if (startDist > 0) {
      scale = Math.max(1, Math.min(4, startScale * (dist(a, b) / startDist)))
      if (scale === 1) { tx = 0; ty = 0 }
      applyTransform()
    }
  } else if (pointers.size === 1 && scale > 1) {
    tx += e.clientX - prev.clientX
    ty += e.clientY - prev.clientY
    applyTransform()
  }
})
const endPtr = e => {
  if (pointers.size === 1 && scale === 1) {
    const dx = e.clientX - startX
    if (Math.abs(dx) > 55) showIndex(dx < 0 ? currentIdx + 1 : currentIdx - 1)
  }
  pointers.delete(e.pointerId)
}
stage.addEventListener('pointerup', endPtr)
stage.addEventListener('pointercancel', endPtr)

renderFilters()
loadPhotos()
