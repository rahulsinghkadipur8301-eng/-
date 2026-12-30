window.invitation = (() => {
  const image = new Image()
  image.src = 'poster.webp'
  const ready = Promise.all([
    image.decode().catch(() => {}),
    document.fonts.load('700 62px Eczar', 'श्री रामकथा Amit'),
    document.fonts.load('500 46px Jai', 'आमंत्रण ABC'),
  ])

  const gold = '#ffe29c'
  const ivory = '#fff5d6'
  const red = '#730814'

  // Logical coordinate system mirrors poster.webp (1365 x 2048); output renders at 2000 x 3000 high resolution.
  const SRC_W = 1365
  const SRC_H = 2048
  const OUT_W = 2000
  const OUT_H = 3000

  function drawInvitation(c, guestRaw = '', width = OUT_W, height = OUT_H) {
    c.width = width
    c.height = height
    const g = c.getContext('2d')
    g.save()
    g.scale(width / SRC_W, height / SRC_H)

    function rect(x, y, w, h, col) {
      g.fillStyle = col
      g.fillRect(x, y, w, h)
    }
    function grad(y, h, a, b) {
      const z = g.createLinearGradient(0, y, 0, y + h)
      z.addColorStop(0, a)
      z.addColorStop(1, b)
      return z
    }
    function line(txt, x, y, size, col = ivory, max = 1250, f = 'Eczar') {
      g.fillStyle = col
      g.textAlign = 'center'
      g.font = (f === 'Eczar' ? '700 ' : '500 ') + size + 'px ' + f + ', serif'
      g.fillText(txt, x, y, max)
    }

    // Deep royal maroon & temple burgundy backdrop
    rect(0, 0, SRC_W, SRC_H, grad(0, 1400, '#43010f', '#80061a'))

    // Original top section (Prembhushan Ji Maharaj, Rajan Ji Maharaj, Ram Darbar, temple background, brass diyas)
    if (image.complete && image.naturalWidth > 0) {
      g.drawImage(image, 0, 100, 1365, 628, 0, 100, 1365, 628)
    }

    // Soft burgundy blend under upper artwork into middle invitation typography
    rect(0, 580, 1365, 150, grad(580, 150, 'rgba(97,3,18,0)', '#680411'))
    rect(0, 728, 1365, 605, grad(728, 605, '#680411', '#51000d'))

    // Subtle double golden frame ornament inside middle band
    g.strokeStyle = 'rgba(255,226,156,0.22)'
    g.lineWidth = 2
    g.strokeRect(36, 738, 1293, 578)

    // Header banner text
    line('जय ॐ सेवा संस्था   •   दुबे एस्टेट, नालासोपारा (पूर्व)', 682, 74, 49, gold, 1280)

    // Ceremonial invitation copy
    const guest = String(guestRaw || '').replace(/\s+/g, ' ').trim().slice(0, 50)
    line('✦   सादर आमंत्रण   ✦', 682, 782, 76, gold)
    if (guest) {
      const greeting = 'प्रिय ' + guest + ' जी,'
      const greetSize = guest.length > 26 ? 42 : guest.length > 16 ? 48 : 54
      line(greeting, 682, 850, greetSize, ivory, 1240, 'Jai')
      line('आप एवं आपका समस्त परिवार श्री रामकथा में सादर आमंत्रित हैं।', 682, 902, 36, ivory, 1240, 'Jai')
    } else {
      line('आप एवं आपका समस्त परिवार श्री रामकथा में सादर आमंत्रित हैं।', 682, 868, 42, ivory, 1240, 'Jai')
    }

    line('॥ संगीतमय ॥', 682, 962, 56, gold)
    line('श्री रामकथा', 682, 1118, 170, grad(974, 144, '#fff7ca', '#ffae29'))
    line('पूज्य श्री राजन जी महाराज के श्रीमुख से', 682, 1206, 62)
    line('21–31 जनवरी 2027 · दुबे एस्टेट, नालासोपारा पूर्व · आयोजक अमित ओमप्रकाश दुबे', 682, 1280, 34, gold, 1260, 'Jai')

    // Original lower section with Amit Omprakash Dube portrait on right + original footer contact strip
    if (image.complete && image.naturalWidth > 0) {
      g.drawImage(image, 0, 1207, 1365, 841, 0, 1332, 1365, 716)
      rect(778, 1332, 587, 563, '#ffeac1')
      g.drawImage(image, 785, 1207, 580, 661, 829, 1332, 494, 563)
      rect(1323, 1332, 42, 563, '#ffeac1')
    }

    // Warm ivory event details card on the left
    rect(23, 1333, 890, 173, '#fff0c6')
    rect(23, 1506, 756, 388, grad(1506, 388, '#fff4d5', '#ffe2a4'))

    const dates = [
      ['२१ जनवरी', 'कलश यात्रा', 'शाम ४ बजे से'],
      ['२२–३० जनवरी', 'श्री रामकथा', 'नौ दिवसीय आयोजन'],
      ['३१ जनवरी', 'महाप्रसाद', 'एवं भजन संध्या'],
    ]
    dates.forEach(([d, a, b], i) => {
      const x = 161 + i * 282
      line(d + ' २०२७', x, 1396, 36, red, 265)
      line(a, x, 1448, 36, red, 262)
      line(b, x, 1488, 30, red, 264, 'Jai')
      if (i) rect(x - 141, 1355, 2, 137, '#ba804c')
    })

    line('कलश यात्रा में आपका स्वागत है', 400, 1592, 48, red, 704)
    line('भाग लेने के लिए संस्था के नालासोपारा', 400, 1655, 34, red, 690, 'Jai')
    line('कार्यालय से संपर्क करें।', 400, 1704, 34, red, 680, 'Jai')
    rect(186, 1748, 430, 2, '#ac672a')
    line('इंद्रकुमार दुबे', 400, 1817, 47, red)
    line('सामाजिक कार्यकर्ता', 400, 1864, 34, red, 700, 'Jai')

    // Royal maroon & gold blessing footer replacing the baked-in bottom phone strip
    rect(15, 1894, 1335, 139, grad(1894, 139, '#4c0211', '#2b0008'))
    rect(15, 1894, 1335, 3, 'rgba(255,226,156,0.52)')
    rect(15, 1901, 1335, 1, 'rgba(255,226,156,0.22)')
    line('आइए, सपरिवार इस दिव्य अवसर पर पधारें', 682, 1953, 38, ivory, 1200, 'Jai')
    line('✦   ॥ जय श्री राम ॥   ✦', 682, 2004, 34, gold, 1180, 'Eczar')

    // Outer antique gold frame border
    g.strokeStyle = gold
    g.lineWidth = 4
    g.strokeRect(15, 15, 1335, 2018)

    g.restore()

    c.setAttribute('role', 'img')
    c.setAttribute(
      'aria-label',
      (guest ? 'प्रिय ' + guest + ' जी। ' : '') +
        'श्री रामकथा का आमंत्रण। दुबे एस्टेट, नालासोपारा पूर्व। २१ जनवरी २०२७ शाम ४ बजे कलश यात्रा, २२ से ३० जनवरी श्री रामकथा, ३१ जनवरी महाप्रसाद व भजन संध्या। आयोजक अमित ओमप्रकाश दुबे, जय ॐ सेवा संस्था।'
    )
    return c
  }

  // Render the supplied devotional artwork with live type. The preview and PNG use different aspect ratios.
  const cardArt = new Image(), organiser = new Image()
  cardArt.src = 'ui-poster-art.png'
  organiser.src = 'ui-amit-organiser.png'
  const decoded = Promise.all([cardArt,organiser].map(img=>img.decode().catch(()=>null)))
  function personalCard(canvas,name,compact){
    const g=canvas.getContext('2d')
    const H=compact?1430:2048, w=1365
    canvas.width=compact?1365:2000
    canvas.height=compact?1430:3000
    g.scale(canvas.width/w,canvas.height/H)
    const gradient=(y,end,...colors)=>{
      const fill=g.createLinearGradient(0,y,0,end)
      colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
      return fill
    }
    const text=(value,x,y,size,color,max=1250,font='Eczar')=>{
      g.fillStyle=color
      g.textAlign='center'
      g.font=(font==='Jai'?'500 ':'700 ')+size+'px '+font+',serif'
      g.fillText(value,x,y,max)
    }
    const red='#730413', cream='#fff0c6', gold='#ffda81'
    const artH=compact?652:850
    g.fillStyle=gradient(0,H,'#3f010b','#790211','#53000f')
    g.fillRect(0,0,w,H)
    const visible=cardArt.width*artH/w
    g.drawImage(cardArt,0,Math.max(0,(cardArt.height-visible)*.53),cardArt.width,visible,0,0,w,artH)
    g.fillStyle=gradient(artH*.74,artH,'#78021300','#730313')
    g.fillRect(0,artH*.74,w,artH*.26+1)
    const y=compact?660:886
    const guest=String(name||'').trim().slice(0,50)
    text(guest?'प्रिय '+guest+' जी':'—  सादर आमंत्रण  —',682,y,compact?74:85,cream)
    text('श्री रामकथा',682,y+(compact?168:224),compact?171:205,gold)
    text('21–31 जनवरी 2027',494,y+(compact?288:363),compact?82:93,cream,866,'Jai')
    const venueY=y+(compact?372:471)
    g.strokeStyle=gold
    g.lineWidth=4
    g.beginPath();g.roundRect(103,venueY-60,815,96,48);g.stroke()
    text('दुबे एस्टेट, नालासोपारा पूर्व',510,venueY+7,58,cream,761,'Jai')
    const base=compact?1110:1555
    g.fillStyle=gradient(base,H,'#fff9e8','#ffe1a3')
    g.beginPath();g.moveTo(0,base);g.quadraticCurveTo(620,base+110,w,base-223);g.lineTo(w,H);g.lineTo(0,H);g.closePath();g.fill();g.stroke()
    const size=compact?592:790
    g.drawImage(organiser,w-size+16,H-size*.89,size,size*.89)
    text('अमित ओमप्रकाश दुबे',397,H-(compact?146:246),72,red,680)
    text('जय ॐ सेवा संस्था',397,H-(compact?66:147),48,'#47220b',634,'Jai')
    g.lineWidth=9;g.strokeStyle='#dda746';g.strokeRect(5,5,w-10,H-10)
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label',(guest?guest+' • ':'')+'श्री रामकथा, 21–31 जनवरी 2027, दुबे एस्टेट, नालासोपारा पूर्व। अमित ओमप्रकाश दुबे।')
    return canvas
  }

  async function render(c, guest = '', opts = {}) {
    await ready
    if(document.body.dataset.page==='invite' && document.documentElement.lang==='hi'){
      await decoded
      if(cardArt.naturalWidth && organiser.naturalWidth)return personalCard(c,guest,opts.compact)
    }
    const width = opts.width || OUT_W
    const height = opts.height || OUT_H
    return drawInvitation(c, guest, width, height)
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

  return { render, animate, OUT_W, OUT_H }
})()
