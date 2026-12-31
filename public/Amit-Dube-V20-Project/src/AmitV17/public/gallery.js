const uniquePhotos = [
  'scene-2.webp','scene-3.webp','scene-4.webp','scene-5.webp','scene-6.webp',
  'scene-7.webp','scene-8.webp','scene-9.webp','scene-10.webp','scene-11.webp',
  'scene-12.webp','scene-13.webp','scene-14.webp','scene-15.webp','scene-16.webp',
  'scene-17.webp','scene-18.webp','scene-19.webp','scene-20.webp',
]

const gTitle = tr('छायाचित्र दीर्घा', 'छायाचित्र दालन', 'Photo Gallery')
const gKicker = tr('जय ॐ सेवा संस्था · नालासोपारा', 'जय ॐ सेवा संस्था · नालासोपारा', 'Jai Om Seva Sanstha · Nalasopara')
const gSub = tr(
  'बिना काटे गए मूल चित्र। किसी भी चित्र को पूरा देखने, स्वाइप करने या ज़ूम करने के लिए स्पर्श करें।',
  'न कापलेली मूळ छायाचित्रे. पूर्ण चित्र पाहण्यासाठी, स्वाइप करण्यासाठी किंवा झूम करण्यासाठी स्पर्श करा.',
  'Complete uncropped original photographs. Tap any photo for fullscreen viewing, swipe navigation, and pinch zoom.'
)
applyDocumentMeta(gTitle + ' | ' + title)
document.getElementById('gTitle').textContent = gTitle
document.getElementById('gKicker').textContent = gKicker
document.getElementById('gSub').textContent = gSub
document.getElementById('gClose').setAttribute('aria-label', tr('बंद करें', 'बंद करा', 'Close'))
document.getElementById('gPrev').setAttribute('aria-label', tr('पिछला चित्र', 'मागील छायाचित्र', 'Previous photo'))
document.getElementById('gNext').setAttribute('aria-label', tr('अगला चित्र', 'पुढील छायाचित्र', 'Next photo'))
document.getElementById('gZoomIn').setAttribute('aria-label', tr('ज़ूम बढ़ाएँ', 'झूम वाढवा', 'Zoom in'))
document.getElementById('gZoomOut').setAttribute('aria-label', tr('ज़ूम घटाएँ', 'झूम कमी करा', 'Zoom out'))
document.getElementById('gHint').textContent = tr('स्वाइप करें या तीर बटन दबाएँ', 'स्वाइप करा किंवा बाण बटण वापरा', 'Swipe or use arrows')

const rowsEl = document.getElementById('gRows')
const loadedMeta = []

async function loadPhotos() {
  const results = await Promise.all(
    uniquePhotos.map(src => new Promise(resolve => {
      const im = new Image()
      im.src = src
      im.onload = () => {
        if (im.naturalWidth > 0 && im.naturalHeight > 0) {
          resolve({ src, w: im.naturalWidth, h: im.naturalHeight, ratio: im.naturalWidth / im.naturalHeight })
        } else resolve(null)
      }
      im.onerror = () => resolve(null)
    }))
  )
  for (const item of results) {
    if (item) loadedMeta.push(item)
  }
  renderRows()
}

function renderRows() {
  if (!loadedMeta.length) return
  rowsEl.innerHTML = ''
  const containerW = rowsEl.clientWidth || Math.min(window.innerWidth - 52, 920)
  const gap = 10
  const targetRatio = containerW < 460 ? 1.75 : containerW < 720 ? 2.6 : 3.5

  let row = []
  let ratioSum = 0
  const flush = (isLast) => {
    if (!row.length) return
    const div = document.createElement('div')
    div.className = 'g-row'
    const availW = containerW - gap * (row.length - 1)
    const rowH = isLast
      ? Math.min(availW / Math.max(ratioSum, 1.4), containerW < 460 ? 240 : 270)
      : Math.max(120, Math.min(availW / ratioSum, containerW < 460 ? 270 : 320))
    row.forEach(item => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'g-tile'
      btn.style.flex = isLast ? `0 1 ${Math.round(rowH * item.ratio)}px` : `${item.ratio} 1 0%`
      btn.style.height = `${Math.round(rowH)}px`
      btn.setAttribute('aria-label', tr('छायाचित्र', 'छायाचित्र', 'Photo') + ' ' + (item.idx + 1))
      const img = document.createElement('img')
      img.src = item.src
      img.alt = tr('छायाचित्र', 'छायाचित्र', 'Photo') + ' ' + (item.idx + 1)
      img.loading = item.idx < 6 ? 'eager' : 'lazy'
      btn.append(img)
      btn.onclick = () => openLightbox(item.idx)
      div.append(btn)
    })
    rowsEl.append(div)
    row = []
    ratioSum = 0
  }

  loadedMeta.forEach((item, idx) => {
    const entry = { ...item, idx }
    row.push(entry)
    ratioSum += item.ratio
    if (ratioSum >= targetRatio) flush(false)
  })
  flush(true)
}

let resizeTimer = null
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(renderRows, 160)
})

// Fullscreen Lightbox with swipe, pinch-zoom, double-tap zoom, arrow keys, and controls outside photo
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
  if (!loadedMeta.length) return
  currentIdx = (idx + loadedMeta.length) % loadedMeta.length
  const item = loadedMeta[currentIdx]
  bigImg.src = item.src
  bigImg.alt = tr('छायाचित्र', 'छायाचित्र', 'Photo') + ' ' + (currentIdx + 1)
  countEl.textContent = `${currentIdx + 1} / ${loadedMeta.length}`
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

// Pointer swipe + pan + pinch-zoom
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

loadPhotos()
