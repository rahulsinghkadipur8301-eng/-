window.invitation = (() => {
  const BASE_ASSET = 'invitation-clean-v3.webp'
  const image = new Image()
  image.src = BASE_ASSET
  const ready = Promise.all([
    image.decode().catch(() => {}),
    document.fonts.load('700 62px Eczar', 'श्री रामकथा Amit'),
    document.fonts.load('500 46px Jai', 'आमंत्रण ABC'),
  ])

  const gold = '#ffe29c'
  const ivory = '#fff5d6'
  const red = '#730814'

  // Logical coordinate system mirrors the 1365 x 2048 layout; output renders at 2000 x 3000 high resolution.
  const SRC_W = 1365
  const SRC_H = 2048
  const OUT_W = 2000
  const OUT_H = 3000

  function drawInvitation(c, guestRaw = '', width = OUT_W, height = OUT_H, inviterRaw = '') {
    c.width = width
    c.height = height
    const g = c.getContext('2d')
    g.save()
    g.scale(width / SRC_W, height / SRC_H)

    function line(txt, x, y, size, col = ivory, max = 1250, f = 'Eczar') {
      g.fillStyle = col
      g.textAlign = 'center'
      g.font = (f === 'Eczar' ? '700 ' : '500 ') + size + 'px ' + f + ', serif'
      g.fillText(txt, x, y, max)
    }

    // Paint the clean, text-free versioned base artwork (zero legacy inviter text in the image)
    g.fillStyle = '#43010f'
    g.fillRect(0, 0, SRC_W, SRC_H)
    if (image.complete && image.naturalWidth > 0) {
      g.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, 0, 0, SRC_W, SRC_H)
    }

    // Center personalized greeting (replaces default welcome heading when guest name is entered)
    const guest = String(guestRaw || '').replace(/\s+/g, ' ').trim().slice(0, 50)
    if (guest) {
      const greeting = '✦   प्रिय ' + guest + ' जी   ✦'
      const greetSize = guest.length > 26 ? 48 : guest.length > 18 ? 58 : guest.length > 12 ? 66 : 74
      line(greeting, 682, 790, greetSize, gold, 1240)
      line('आप एवं आपका परिवार श्री रामकथा में सादर आमंत्रित हैं।', 682, 870, 39, ivory, 1240, 'Jai')
    } else {
      line('✦   आपका स्वागत है   ✦', 682, 782, 76, gold)
      line('आप और आपके परिवार का श्री रामकथा में स्वागत है।', 682, 868, 42, ivory, 1240, 'Jai')
    }

    // Bottom-left personalized inviter block (directly below the preserved golden divider)
    const inviter = String(inviterRaw || '').replace(/\s+/g, ' ').trim().slice(0, 50)
    const hostName = inviter || 'आयुष सिंह'
    const hostSize = hostName.length > 30 ? 34 : hostName.length > 22 ? 40 : hostName.length > 14 ? 46 : 52
    line('सादर आमंत्रक', 400, 1796, 30, red, 700, 'Jai')
    line(hostName, 400, 1856, hostSize, red, 700, 'Eczar')

    g.restore()

    c.setAttribute('role', 'img')
    c.setAttribute(
      'aria-label',
      (guest ? 'प्रिय ' + guest + ' जी। ' : '') +
        'श्री रामकथा का आमंत्रण। दुबे एस्टेट, नालासोपारा पूर्व। २१ जनवरी २०२७ शाम ४ बजे कलश यात्रा, २२ से ३० जनवरी श्री रामकथा, ३१ जनवरी महाप्रसाद व भजन संध्या। सादर आमंत्रक ' +
        hostName +
        ', आयोजक अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था।'
    )
    return c
  }

  async function render(c, guest = '', opts = {}) {
    await ready
    const width = opts.width || OUT_W
    const height = opts.height || OUT_H
    return drawInvitation(c, guest, width, height, opts.inviter || '')
  }

  function animate(w) {
    if (!w) return
    w.classList.add('reveal')
    if (w.querySelector('.sparkle')) return
    for (let i = 0; i < 24; i++) {
      const el = document.createElement('i')
      const isPetal = i % 3 === 0
      el.className = 'sparkle ' + (isPetal ? 'petal' : 'dust')
      el.setAttribute('aria-hidden', 'true')
      const left = (i * 37 + 9) % 94
      const top = isPetal ? 5 + ((i * 13) % 24) : 8 + ((i * 11) % 22)
      el.style.cssText =
        'left:' + left + '%;top:' + top + '%;--delay:-' + (i * 0.54).toFixed(2) + 's;--speed:' + (4.5 + (i % 5)) + 's'
      w.append(el)
    }
    for (const left of [4.7, 95.4, 72]) {
      const e = document.createElement('i')
      e.className = 'aarti'
      e.setAttribute('aria-hidden', 'true')
      e.style.cssText = 'left:' + left + '%;top:' + (left === 72 ? 14 : 9.4) + '%'
      w.append(e)
    }
  }

  return { render, animate, OUT_W, OUT_H, baseAsset: BASE_ASSET }
})()
