// besteadybrave.com · page behavior. Content lives in content.js, Sprout in sprout.js.
(() => {
'use strict'
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const SB = window.SB
const root = document.documentElement
$('[data-year]').textContent = new Date().getFullYear()

// ── Painted art: load from assets/art/, and fall back gracefully until Codex delivers ──
function art(img) {
  return new Promise(res => {
    img.addEventListener('load', () => { img.classList.add('loaded'); res(true) }, {once: true})
    img.addEventListener('error', () => { img.hidden = true; res(false) }, {once: true})
    img.src = `assets/art/${img.dataset.art}.webp`
  })
}
const hero = $('.hero'), sunrise = $('.sunrise')
const heroArt = $$('[data-art^="hero-"]', hero)
const landscape = Promise.all(heroArt.map(async img => {
  if (!await art(img)) return false
  try { await img.decode(); return true } catch { return false }
}))
art($('[data-art="sunrise-meadow"]')).then(ok => ok && sunrise.classList.add('has-art'))
art($('[data-art="why-desk"]')).then(ok => ok && $('.why-art').classList.add('has-art'))
{ const p = new Image(); p.onload = () => root.style.setProperty('--paper-img', 'url(../assets/art/paper-ivory.webp)'); p.src = 'assets/art/paper-ivory.webp' }

// ── Scenes: a 3200 × 1800 frame scaled to cover its section, focused on a point ──
const scenes = $$('[data-scene]').map(el => ({el, frame: $('[data-frame]', el), layers: $$('.layer', el), fx: +el.dataset.focusX, fy: +el.dataset.focusY}))
function layout() {
  for (const s of scenes) {
    const w = s.el.clientWidth, h = s.el.clientHeight, k = Math.max(w / 3200, h / 1800) * 1.04
    const x = clamp(w / 2 - s.fx * 3200 * k, w - 3200 * k, 0), y = clamp(h * .58 - s.fy * 1800 * k, h - 1800 * k, 0)
    s.k = k; s.frame.style.transform = `translate(${x}px, ${y}px) scale(${k})`
  }
}
addEventListener('resize', layout); layout()

// Parallax: pointer drift on desktop, scroll depth everywhere.
let px = 0, py = 0, tx = 0, ty = 0
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5 } }, {passive: true})

// ── Stars ──
class Stars {
  constructor(c, n) {
    this.c = c; this.g = c.getContext('2d'); this.n = n; this.shoot = null; this.next = 4 + Math.random() * 6
    let s = 11; const r = () => ((s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296)
    this.stars = Array.from({length: n}, () => ({x: r(), y: Math.pow(r(), 1.5), z: r(), ph: r() * 6.28, sp: .6 + r() * 1.8}))
    new ResizeObserver(() => this.size()).observe(c); this.size()
  }
  size() { const r = this.c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); this.c.width = r.width * d; this.c.height = r.height * d }
  draw(t) {
    const {g, c} = this, W = c.width, H = c.height, d = Math.min(devicePixelRatio || 1, 2) * (c.dataset.stars === 'hero' ? 1.6 : 1)
    g.clearRect(0, 0, W, H)
    for (const s of this.stars) {
      const tw = reduce ? .8 : .55 + .45 * Math.sin(t * s.sp + s.ph), a = (.25 + .75 * s.z) * tw * (1 - s.y * .55)
      const rad = (.4 + s.z * 1.1) * d
      g.globalAlpha = a; g.fillStyle = s.z > .93 ? '#ffe7b8' : '#f6f1ff'
      g.beginPath(); g.arc(s.x * W, s.y * H, rad, 0, 6.283); g.fill()
      if (s.z > .97) { g.globalAlpha = a * .5; g.fillRect(s.x * W - rad * 4, s.y * H - .4 * d, rad * 8, .8 * d); g.fillRect(s.x * W - .4 * d, s.y * H - rad * 4, .8 * d, rad * 8) }
    }
    // Now and then, a shooting star.
    if (!reduce && t > this.next && !this.shoot) this.shoot = {t0: t, x: .15 + Math.random() * .6, y: .05 + Math.random() * .3}
    if (this.shoot) {
      const u = (t - this.shoot.t0) / .9
      if (u > 1) { this.shoot = null; this.next = t + 7 + Math.random() * 12 }
      else {
        const x = (this.shoot.x + u * .18) * W, y = (this.shoot.y + u * .08) * H, L = 120 * d
        const grd = g.createLinearGradient(x, y, x - L, y - L * .44); grd.addColorStop(0, 'rgba(255,240,210,.9)'); grd.addColorStop(1, 'rgba(255,240,210,0)')
        g.globalAlpha = Math.sin(u * Math.PI); g.strokeStyle = grd; g.lineWidth = 1.6 * d; g.lineCap = 'round'
        g.beginPath(); g.moveTo(x, y); g.lineTo(x - L, y - L * .44); g.stroke()
      }
    }
    g.globalAlpha = 1
  }
}
const stars = $$('[data-stars]').map(c => new Stars(c, c.dataset.stars === 'hero' ? 260 : 320))

// ── The sky: night at the top, sunrise at the bottom ──
const KEYS = [ // progress → [top, mid, bottom]
  [0, ['#0a1326', '#111d3a', '#1a2a50']],
  [.3, ['#0f1834', '#1c2650', '#2c3566']],
  [.55, ['#1d2252', '#3a3470', '#6b4a7e']],
  [.8, ['#2e2c66', '#7a4f7f', '#d9776a']],
  [1, ['#4d5590', '#c97b78', '#f5ad62']],
]
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const mix = (a, b, f) => 'rgb(' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * f)).join(',') + ')'
function sky(p) {
  let i = 1; while (i < KEYS.length - 1 && p > KEYS[i][0]) i++
  const [a, ca] = KEYS[i - 1], [b, cb] = KEYS[i], f = smooth(0, 1, (p - a) / (b - a))
  ;['--sky-top', '--sky-mid', '--sky-bottom'].forEach((v, j) => root.style.setProperty(v, mix(ca[j], cb[j], f)))
  root.style.setProperty('--stars', (1 - smooth(.35, .82, p)).toFixed(3))
  root.style.setProperty('--glow', smooth(.5, 1, p).toFixed(3))
}

// ── Nav ──
const nav = $('[data-nav]'); let lastY = scrollY
function navState(y) {
  nav.classList.toggle('solid', y > 40)
  nav.classList.toggle('hide', y > innerHeight * .9 && y > lastY + 2 && !nav.contains(document.activeElement))
  if (y < lastY - 2 || y < innerHeight * .9) nav.classList.remove('hide')
  lastY = y
}

// ── The frame loop ──
const sun = $('[data-sun]'), copy = $('[data-hero-copy]'), why = $('#why'), follow = $('#follow')
function tick(ms) {
  const t = ms / 1000, y = scrollY, vh = innerHeight
  px += (tx - px) * .05; py += (ty - py) * .05
  // Scenes: layers slide by depth with scroll (far layers lag) and drift with the pointer.
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue
    // Keep the meadow horizon clear of the links throughout the scroll.
    const off = s.el === follow ? 0 : -r.top
    for (const l of s.layers) {
      const d = +l.dataset.depth || 0
      const sy = reduce ? 0 : off * (1 - d) * .45 / s.k, sx = reduce ? 0 : -px * 46 * d / s.k
      l.style.transform = `translate3d(${sx}px, ${sy - py * 22 * d / s.k}px, 0)`
    }
  }
  // Sun rises as you leave the hero.
  const f = clamp(y / (hero.offsetHeight * .9))
  sun.style.setProperty('--sun-rise', `${-170 * smooth(0, 1, f) - (reduce ? 0 : 6 * Math.sin(t * .5))}px`)
  copy.style.opacity = 1 - smooth(.05, .55, f)
  // CSS owns the resting position at every aspect ratio.
  if (!reduce) copy.style.transform = `translateY(${-y * .25}px)`
  // Sky progress from the night (why) to the sunrise (follow).
  const a = why.offsetTop - vh * .5, b = follow.offsetTop - vh * .4
  sky(clamp((y - a) / (b - a)))
  navState(y)
  for (const s of stars) { const r = s.c.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh && getComputedStyle(s.c).opacity !== '0') s.draw(t) }
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)

// ── Reveal on scroll, with a gentle stagger ──
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return
  e.target.classList.add('in'); io.unobserve(e.target)
}), {rootMargin: '0px 0px -8% 0px', threshold: .12})
function reveal(el) { const sib = el.parentElement ? $$(':scope > [data-reveal]', el.parentElement) : []; el.style.setProperty('--d', `${Math.max(0, sib.indexOf(el)) * 90}ms`); io.observe(el) }

// ── Lesson shelves ──
const shelves = $('[data-shelves]')
SB.shelves.forEach((s, i) => {
  const li = document.createElement('li'); li.className = 'shelf'; li.dataset.tint = s.tint; li.setAttribute('data-reveal', ''); li.style.setProperty('--d', `${(i % 3) * 110}ms`)
  li.innerHTML = `<div class="pic"><img alt="" loading="lazy"></div><h3></h3><p></p>`
  li.querySelector('h3').textContent = s.name; li.querySelector('p').textContent = s.text
  const img = li.querySelector('img')
  img.onerror = () => img.replaceWith(Object.assign(document.createElement('div'), {className: 'stand-in'}))
  img.src = `assets/art/${s.art}.webp?v=2`
  shelves.append(li); io.observe(li)
})
$$('[data-reveal]').forEach(el => { if (!el.classList.contains('shelf')) reveal(el) })

// ── Episodes: phone + pocket line ──
const tabs = $('[data-tabs]'), card = $('[data-card]'), screen = $('[data-phone]')
const items = [...SB.episodes, {id: 'next', next: true}]
let phoneSprout = null
let selection = 0
function show(i, focus, userAction = true) {
  const current = ++selection
  const ep = items[i]
  $$('button', tabs).forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; if (j === i && focus) b.focus() })
  // Phone screen: cross-fade to the new cover.
  const old = $$(':scope > *', screen)
  let el
  if (ep.next) {
    el = document.createElement('div'); el.className = 'next'
    el.innerHTML = `<canvas role="img" aria-label="Sprout, waiting for the next lesson"></canvas><p>Next lesson in the works</p><small>Sprout is rehearsing.</small>`
  } else {
    el = document.createElement('div')
    el.innerHTML = `<img alt="Cover of ${ep.id}, ${ep.title}"><a class="play"></a>`
    const img = el.querySelector('img')
    if (ep.fallback) img.addEventListener('error', () => { img.src = ep.fallback }, {once: true})
    img.src = ep.cover
    const a = el.querySelector('a')
    if (ep.watch) { a.href = ep.watch; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9.5-5.5z" fill="currentColor"/></svg> Watch the lesson' }
    else { a.classList.add('soon'); a.removeAttribute('href'); a.textContent = 'Premiering soon' }
  }
  el.classList.add('out'); screen.append(el)
  const revealCover = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (current !== selection) return
    el.classList.remove('out')
    old.forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), 700) })
  }))
  const cover = el.querySelector('img')
  if (cover) cover.addEventListener('load', revealCover, {once: true})
  else revealCover()
  if (userAction && matchMedia('(max-width: 820px)').matches) {
    const phone = screen.parentElement
    if (phone.getBoundingClientRect().top < 88) {
      phone.scrollIntoView({block: 'start', behavior: reduce ? 'instant' : 'smooth'})
    }
  }
  if (ep.next) phoneSprout = new Sprout($('canvas', el), {mode: 'phone', poke: true})

  // Pocket card, word by word.
  let n = 0
  const words = l => l.split(' ').map(w => `<span class="word" style="--i:${n++}">${w}</span>`).join(' ')
  if (ep.next) {
    card.innerHTML = `<div class="meta"><span>Coming up</span></div><blockquote><span>${words('More little lessons')}</span><span>${words('on the way.')}</span></blockquote><figcaption>Feelings, people, money, know-how, body and meaning, one at a time.</figcaption>`
  } else {
    card.innerHTML = `<div class="meta"><span>${ep.shelf}</span><span>${ep.id}</span></div><blockquote>${ep.line.map(l => `<span>${words(l)}</span>`).join('')}</blockquote><figcaption><strong></strong><button class="copy-line" type="button">Copy the line</button></figcaption>`
    card.querySelector('strong').textContent = ep.title
    card.querySelector('.copy-line').onclick = e => {
      navigator.clipboard?.writeText(ep.line.join(' ') + ' · SteadyBrave').then(() => { e.target.textContent = 'Copied. It’s yours.'; setTimeout(() => e.target.textContent = 'Copy the line', 2200) })
    }
  }
}
items.forEach((ep, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab')
  b.textContent = ep.next ? 'Coming up' : ep.title
  b.onclick = () => show(i)
  b.onkeydown = e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); show((i + d + items.length) % items.length, true) } }
  tabs.append(b)
})
show(0, false, false)

// ── Follow links ──
const ICON = {
  youtube: 'M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z',
  tiktok: 'M16.5 3c.3 2.2 1.7 3.8 4 4v3.1c-1.5 0-2.9-.5-4-1.2v6.3a5.8 5.8 0 1 1-5.8-5.8l.9.1v3.2a2.7 2.7 0 1 0 1.9 2.6V3z',
  instagram: 'M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 3.6c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4-1.4-4.1-4.1C3.7 15 3.6 14.7 3.6 12s0-3 .1-4.1c.1-2.7 1.4-4 4.1-4.1C9 3.6 9.3 3.6 12 3.6zM12 2c-2.7 0-3.1 0-4.1.1-3.6.1-5.7 2.2-5.8 5.8C2 8.9 2 9.3 2 12s0 3.1.1 4.1c.1 3.6 2.2 5.7 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c3.6-.1 5.7-2.2 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.1-3.6-2.2-5.7-5.8-5.8C15.1 2 14.7 2 12 2z',
  facebook: 'M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z',
}
const fl = $('[data-follow]')
SB.follow.forEach(f => {
  const li = document.createElement('li'), svg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[f.icon]}"/></svg>`
  li.innerHTML = f.url ? `<a href="${f.url}" target="_blank" rel="noopener">${svg}${f.name}</a>` : `<span>${svg}${f.name} <small>Soon</small></span>`
  fl.append(li)
})

// ── Sound: off by default; remembered ──
const btn = $('[data-sound]'), chime = new Audio('assets/sound/two-notes.mp3'); chime.preload = 'none'; chime.volume = .6
function setSound(on, play) {
  root.classList.toggle('sound-on', on); btn.setAttribute('aria-pressed', on); btn.title = on ? 'Sound on' : 'Sound off'
  try { localStorage.setItem('sb-sound', on ? '1' : '0') } catch {}
  if (on && play) { chime.currentTime = 0; chime.play().catch(() => {}) }
}
btn.onclick = () => setSound(!root.classList.contains('sound-on'), true)
try { if (localStorage.getItem('sb-sound') === '1') setSound(true, false) } catch {}

// ── Sprout, three times ──
const openingSprout = new Sprout($('[data-sprout="hero"]'), {mode: 'hero', home: -.7})
const sceneReady = Promise.all([landscape, openingSprout.firstFrame]).then(([layers, drawn]) => {
  if (drawn && layers.every(Boolean)) hero.classList.remove('fallback')
  else return $('.fallback', hero).decode()
})
const fontLink = $('#body-font')
const bodyFont = new Promise(resolve => {
  if (fontLink.sheet) return resolve()
  fontLink.addEventListener('load', resolve, {once: true})
  fontLink.addEventListener('error', resolve, {once: true})
  setTimeout(resolve, 1000)
}).then(() => document.fonts.load('700 16px Manrope'))
Promise.allSettled([sceneReady, $('.hero h1 img').decode(), document.fonts.load('600 24px Sora'), bodyFont])
  .then(() => requestAnimationFrame(finishOpening))
const hint = $('[data-poke-hint]'), meet = new Sprout($('[data-sprout="meet"]'), {mode: 'meet'})
meet.c.addEventListener('click', () => hint.classList.add('gone'), {once: true})
let waved = 0
new Sprout($('[data-sprout="end"]'), {mode: 'end', onEnter: s => {
  if (performance.now() - waved < 8000) return
  waved = performance.now()
  setTimeout(() => { s.play('wave'); if (root.classList.contains('sound-on')) { chime.currentTime = 0; chime.play().catch(() => {}) } }, 500)
}})
})()
