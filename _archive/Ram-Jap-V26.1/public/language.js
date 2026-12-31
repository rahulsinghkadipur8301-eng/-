const lang = ['hi', 'mr', 'en'].includes(localStorage.language) ? localStorage.language : 'hi'
document.documentElement.lang = lang
const tr = (h, m, e) => [h, m, e][['hi', 'mr', 'en'].indexOf(lang)]
const languages =
  '<select aria-label="' +
  tr('भाषा चुनें', 'भाषा निवडा', 'Select language') +
  '" id="lang"><option value="hi">हिन्दी</option><option value="mr">मराठी</option><option value="en">English</option></select>'
function bindLang() {
  const x = document.querySelector('#lang')
  if (!x) return
  x.value = lang
  x.onchange = async () => {
    await window.saveJapPrefs?.({language:x.value})
    localStorage.language = x.value
    location.reload()
  }
}
function isLargeTextEnabled() {
  try {
    return localStorage.getItem('jaiLargeText') === '1'
  } catch {
    return false
  }
}
function applyLargeText(enabled) {
  document.documentElement.classList.toggle('v19-large-text', Boolean(enabled))
}
function setLargeTextEnabled(enabled) {
  try {
    if (enabled) localStorage.setItem('jaiLargeText', '1')
    else localStorage.removeItem('jaiLargeText')
  } catch {}
  applyLargeText(enabled)
  document.dispatchEvent(new CustomEvent('jai-large-text-change', { detail: { enabled: Boolean(enabled) } }))
}
applyLargeText(isLargeTextEnabled())
const title = tr(
  'अमित ओमप्रकाश दुबे | जय ॐ सेवा संस्था, नालासोपारा',
  'अमित ओमप्रकाश दुबे | जय ॐ सेवा संस्था, नालासोपारा',
  'Amit Omprakash Dube | Jai Om Seva Sanstha, Nalasopara'
)
const siteDescription = tr(
  'नालासोपारा में अमित ओमप्रकाश दुबे और जय ॐ सेवा संस्था के जनसेवा कार्य, श्री रामकथा 2027 और एक करोड़ राम नाम जप संकल्प से जुड़ें।',
  'नालासोपाऱ्यात अमित ओमप्रकाश दुबे आणि जय ॐ सेवा संस्थेचे जनसेवा कार्य, श्रीरामकथा 2027 आणि एक कोटी रामनाम जप संकल्पात सहभागी व्हा.',
  'Join Amit Omprakash Dube and Jai Om Seva Sanstha in Nalasopara for community service, Shri Ramkatha 2027, and the one crore Ram Naam Jap pledge.'
)
const pwaShortName = tr('जय ॐ सेवा', 'जय ॐ सेवा', 'Jai Om Seva')
function applyDocumentMeta(customTitle) {
  const finalTitle = customTitle || title
  document.title = finalTitle
  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector)
    if (el) el.setAttribute(attr, val)
  }
  setMeta('meta[name="description"]', 'content', siteDescription)
  setMeta('meta[property="og:title"]', 'content', finalTitle)
  setMeta('meta[property="og:description"]', 'content', siteDescription)
  setMeta('meta[name="twitter:title"]', 'content', finalTitle)
  setMeta('meta[name="twitter:description"]', 'content', siteDescription)
  setMeta('meta[name="apple-mobile-web-app-title"]', 'content', pwaShortName)
}
const POSTER_ARCHIVE_DEFAULT = '2027-01-31T23:59:59.999+05:30'
function isPosterActive(archiveIso) {
  const raw = archiveIso || window.__POSTER_ARCHIVE_AFTER__ || POSTER_ARCHIVE_DEFAULT
  const ms = Date.parse(raw)
  return Number.isFinite(ms) ? Date.now() <= ms : true
}
function formatISTTime(ms = Date.now()) {
  return new Date(ms + 19800000).toISOString().slice(11, 19) + ' IST'
}
