// Sprout, live. A browser port of Animation/Engine/rig.js and motion.js, so the website's
// Sprout is the same puppet as the episodes: the painted atlas, with the face, limbs and
// leaves drawn in code. Keep the drawing in step with rig.js if the rig changes.
(() => {
'use strict'
const {sin, cos, PI, hypot, min, max, sqrt, exp, abs, random} = Math
const INK = '#141621', EYE_Y = 155, BASE = 483, SOLE = 591

// ── motion.js ──
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const S = (t, a, d = .22) => { const x = clamp((t - a) / d); return x * x * (3 - 2 * x) }
const out = (t, a, d = .22) => { const x = clamp((t - a) / d); return 1 - (1 - x) ** 3 }
const pulse = (t, a, b, d = .22) => S(t, a, d) - S(t, b, d)
const bell = (t, k, d = .15) => exp(-(((t - k) / d) ** 2))
const ring = (t, k, f = 22, damp = 6) => { const u = t - k; return u < 0 ? 0 : sin(f * u) * exp(-damp * u) }
const lerp = (a, b, f) => a + (b - a) * f

// ── rig.js ──
function line(c, d, w, color = INK) { c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = color; c.stroke(new Path2D(d)) }
function oval(c, x, y, w, h, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w, h, rot, 0, PI * 2); c.fill() }
function piece(img, x, y, w, h) {
  const b = document.createElement('canvas'); b.width = w; b.height = h
  b.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h)
  return b   // Sprout always has both leaves; no pixel read, so the page also works from file://
}
function atlas(img) { return {body: piece(img, 115, 92, 1020, 769), leaves: [piece(img, 70, 967, 490, 245), piece(img, 698, 967, 490, 245)]} }
function joint(c, a, e, b, width, color = INK) {
  const toward = p => { const dx = p[0] - e[0], dy = p[1] - e[1], f = min(.24, width * .6 / (hypot(dx, dy) || 1)); return [e[0] + dx * f, e[1] + dy * f] }
  c.beginPath(); c.moveTo(...a); c.lineTo(...toward(a)); c.quadraticCurveTo(...e, ...toward(b)); c.lineTo(...b)
  c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = width; c.strokeStyle = color; c.stroke()
}
function limb(c, a, b, len, bend, width, color = INK) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1
  const off = bend * min(len * .86, sqrt(max(0, len * len - d * d * .25)))
  joint(c, a, [(a[0] + b[0]) / 2 - dy / d * off, (a[1] + b[1]) / 2 + dx / d * off], b, width, color)
}
function hand(c, x, y, kind, s, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle)
  if (kind === 'open') { oval(c, 0, 0, 26, 23, INK); for (let j = -1; j <= 1; j++) oval(c, j * 15, -17 + abs(j) * 4, 10, 16, INK) }
  else if (kind === 'point') { oval(c, 0, 0, 26, 23, INK); line(c, 'M0 -8 L0 -62', 17) }
  else oval(c, 0, 0, 26, 24, INK)
  c.restore()
}
// Rotate from the shoulder and elbow in the stone's local frame. As the
// hand rises toward the viewer, its forward reach is foreshortened.
function armPose(side, hips, lift, wave, swing) {
  const raised = side === 1 ? max(lift, wave) : lift
  const upper = lerp(lerp(43, 25, hips), -21, raised) * PI / 180
  const fore = lerp(lerp(111, 154, hips), -96 + swing, raised) * PI / 180
  const shoulder = [side * 196, 262]
  const elbow = [shoulder[0] + side * 91 * cos(upper), shoulder[1] + 91 * sin(upper)]
  const reach = 1 - .81 * sin(PI * raised)
  const wrist = [elbow[0] + side * 104 * cos(fore) * reach, elbow[1] + 104 * sin(fore)]
  return {shoulder, elbow, wrist, angle: side * raised * (fore + PI / 2)}
}
const DEFAULTS = {x: 0, y: 0, size: 1, tilt: 0, sx: 1, sy: 1, look: 0, down: 0, open: 1, brow: 0, arch: 0, frown: 0,
  eyes: 'open', mouth: null, droop: 0, sway: 0, flutter: 0, legs: true, arms: true,
  feet: [[-96, SOLE, 0], [96, SOLE, 0]], hips: 0, lift: 0, wave: 0, swing: 0,
  top: null, brows: true, alpha: 1}
function pebble(c, t, a, opt) {
  const o = Object.assign({}, DEFAULTS); for (const k in opt) if (opt[k] !== undefined) o[k] = opt[k]
  c.save(); c.globalAlpha = o.alpha; c.translate(o.x, o.y); c.scale(o.size, o.size)
  c.translate(0, BASE); c.scale(o.sx, o.sy); c.translate(0, -BASE)
  if (o.legs) for (const s of [-1, 1]) {
    const [x, y, r] = o.feet[(s + 1) / 2]
    limb(c, [s * 84, 405], [x, y], 100, -s * .45, 21, s < 0 ? '#272131' : INK)
    c.save(); c.translate(x, y); c.rotate(r); oval(c, s * 10, 0, 35, 14, INK); c.restore()
  }
  c.translate(0, 240); c.rotate(o.tilt); c.translate(0, -240)
  c.drawImage(a.body, -273, -3, 546, 486)
  if (a.leaves[0] || a.leaves[1]) for (const s of [-1, 1]) {
    const leaf = a.leaves[s > 0 ? 1 : 0]; if (!leaf) continue
    c.save(); c.translate(0, 8); c.scale(s, 1)
    const ang = o.droop * (s > 0 ? 1.19 : .91) + .026 * sin(t * 3 + s) + o.sway * s + o.flutter * (s > 0 ? .8 : 1)
    const y = -59 + 23 * o.droop + 7 * o.sway * s
    line(c, 'M0 0 Q-4 -43 24 ' + y, 16)
    c.translate(16, y); c.rotate(ang - (s > 0 ? .57 : .06)); c.drawImage(leaf, -7, -85, s > 0 ? 205 : 181, 101); c.restore()
  }
  c.save(); c.translate(o.look * 52, 18 * o.down)
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 67, EYE_Y); c.rotate(-.08 * s); c.scale(1 - max(0, o.look * s) * .16, 1)
    if (o.eyes === 'joy') line(c, 'M-34 7 Q-6 -45 34 4', 13)
    else if (o.eyes === 'closed' || o.open < .12) line(c, 'M-27 0 Q0 9 26 0', 10)
    else {
      c.save(); c.beginPath(); c.rect(-38, 46 - 88 * o.open, 76, 100); c.clip()
      oval(c, 0, 0, 26, 49, INK); oval(c, 6 + o.look * 5, -24 + o.down * 7 + 71 * (1 - o.open), 8, 12, '#fff4d7'); c.restore()
      if (o.open < .89) line(c, 'M-32 ' + (46 - 92 * o.open) + ' h64', 11)
    }
    if (o.brows) { c.translate(0, -78 - o.brow * 20 - (s < 0 ? o.arch * 23 : 0)); c.rotate(s * o.frown); line(c, 'M-36 5 Q-1 -17 34 4', 13) }
    c.restore()
  }
  if (o.mouth === 'smile') line(c, 'M-24 226 q24 24 48 0', 9)
  else if (o.mouth === 'grin') { c.fillStyle = INK; c.beginPath(); c.moveTo(-34, 224); c.quadraticCurveTo(0, 276, 34, 224); c.closePath(); c.fill() }
  else if (o.mouth === 'o') oval(c, 1, 238, 13, 19, INK)
  else if (o.mouth === 'frown') line(c, 'M-16 240 q16 -15 32 0', 8)
  else if (o.mouth === 'flat') line(c, 'M-18 234 h36', 8)
  c.restore()
  if (o.arms) for (const side of [-1, 1]) {
    const {shoulder, elbow, wrist, angle} = armPose(side, o.hips, o.lift, o.wave, o.swing)
    joint(c, shoulder, elbow, wrist, 22)
    hand(c, ...wrist, side === 1 && o.wave > .45 ? 'open' : 'fist', side, angle)
  }
  c.restore()
}

// ── Shared assets ──
const load = src => new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src })
let ATLAS = null
const ready = load('assets/img/sprout-atlas.webp').then(img => {
  if (!img) return
  ATLAS = atlas(img)
})

// ── Pointer (shared) ──
const pointer = {x: innerWidth / 2, y: innerHeight / 2, at: -10}
addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = performance.now() / 1000 }, {passive: true})
const reduce = matchMedia('(prefers-reduced-motion: reduce)')

// ── A little sound (off until the visitor turns it on) ──
let audio = null
function note(freq, when = 0, len = .5, vol = .18) {
  if (!document.documentElement.classList.contains('sound-on')) return
  audio = audio || new (window.AudioContext || window.webkitAudioContext)()
  const t = audio.currentTime + when, o = audio.createOscillator(), o2 = audio.createOscillator(), g = audio.createGain()
  o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = freq; o2.frequency.value = freq * 4.01
  const g2 = audio.createGain(); g2.gain.value = .06
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(audio.destination)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len)
  o.start(t); o2.start(t); o.stop(t + len + .05); o2.stop(t + len + .05)
}
const NOTES = {D5: 587.3, E5: 659.3, Fs5: 740, A5: 880, B4: 493.9, A4: 440, D6: 1174.7, G4: 392}

// ── Reactions: each returns pose overrides for local time u (seconds since the poke) ──
const R = {
  hop: {len: 1.05, sound: () => { note(NOTES.D5); note(NOTES.A5, .32, .6) }, pose(u) {
    const up = sin(PI * clamp((u - .14) / .42))
    return {lift: 76 * up, sy: 1 - .13 * bell(u, .1, .06) - .1 * bell(u, .6, .05) + .06 * up, sx: 1 + .08 * bell(u, .1, .06) + .07 * bell(u, .6, .05) - .03 * up,
      eyes: u > .12 && u < .9 ? 'joy' : undefined, mouth: u > .12 && u < .95 ? 'grin' : undefined,
      flutter: .45 * ring(u, .56, 20, 5) - .25 * up, arms: pulse(u, .03, .37, .29), look: 0, down: -.3 * up}
  }},
  doubletake: {len: 1.5, sound: () => { note(NOTES.B4, .42, .35); note(NOTES.E5, .5, .5) }, pose(u) {
    const snap = out(u, .42, .08)
    return {look: lerp(-.85 * S(u, 0, .18), 0, snap), open: u > .42 ? 1 : .8, brow: .9 * snap * (1 - S(u, 1.25, .25)),
      mouth: u > .45 && u < 1.3 ? 'o' : undefined, flutter: .5 * ring(u, .44, 26, 7), sy: 1 + .06 * bell(u, .46, .05), down: -.15 * snap}
  }},
  skeptic: {len: 1.9, sound: () => note(NOTES.G4, .05, .7, .14), pose(u) {
    const k = pulse(u, .05, 1.65, .2)
    return {arch: k, open: lerp(1, .55, k), mouth: k > .3 ? 'flat' : undefined, look: .25 * k, hips: k, tilt: -.05 * k, droop: .15 * k}
  }},
  sigh: {len: 2.3, sound: () => { note(NOTES.A4, 0, .8, .12); note(NOTES.D5, 1.5, .4); note(NOTES.Fs5, 1.62, .4); note(NOTES.A5, 1.74, .7) }, pose(u) {
    const down = pulse(u, .05, 1.45, .35), perk = out(u, 1.45, .2)
    return {droop: .9 * down - .25 * ring(u, 1.5, 14, 4), open: lerp(1, .82, down), mouth: down > .4 ? 'frown' : perk > .5 && u < 2.1 ? 'smile' : undefined,
      sy: 1 - .06 * down + .05 * bell(u, 1.5, .08), sx: 1 + .03 * down, down: .6 * down, frown: .38 * down, brow: .35 * down + .4 * perk * (1 - S(u, 2, .2)),
      look: 0, eyes: u > 1.55 && u < 2.05 ? 'joy' : undefined}
  }},
  spin: {len: 1.6, sound: () => [NOTES.D5, NOTES.Fs5, NOTES.A5, NOTES.D6].forEach((f, i) => note(f, i * .07, .45, .12)), pose(u) {
    return {flutter: 1.1 * ring(u, .12, 13, 2.6), sway: .25 * ring(u, .12, 9, 3), eyes: u > .1 && u < 1.3 ? 'joy' : undefined, mouth: u < 1.35 ? 'smile' : undefined,
      sy: 1 - .08 * bell(u, .08, .05) + .04 * bell(u, .2, .08), tilt: .06 * ring(u, .15, 10, 4)}
  }},
  wave: {len: 1.9, sound: () => { note(NOTES.A5, 0, .6, .12); note(NOTES.D6, .18, .8, .1) }, pose(u) {
    const k = pulse(u, 0, 1.51, .36)
    return {wave: k, swing: 14 * sin(u * 11) * k, eyes: u > .1 && u < 1.5 ? 'joy' : undefined, mouth: 'smile', tilt: -.05 * k, flutter: .2 * ring(u, .1, 16, 4)}
  }},
}
const CYCLE = ['hop', 'doubletake', 'skeptic', 'sigh', 'spin', 'wave']

// ── The widget ──
// The canvas box is 720 × 980 local units with Sprout's soles at y 940.
const LW = 720, LH = 980, FLOOR = 940, SIZE = 1
class Sprout {
  constructor(canvas, opt = {}) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.mode = opt.mode || 'meet'
    this.home = opt.home ?? 0            // where he looks when nobody's pointing: −1 left … 1 right
    this.look = this.home; this.down = 0; this.react = null; this.nextReact = 0
    this.blinks = []; this.nextBlink = 1 + random() * 2; this.glance = 4 + random() * 4
    this.visible = false; this.t0 = performance.now() / 1000
    this.firstFrame = new Promise(resolve => { this.finishFrame = resolve })
    ready.then(() => { if (!ATLAS) this.finishFrame(false) })
    this.resize(); new ResizeObserver(() => this.resize()).observe(canvas)
    // Loading the hero can queue hidden and visible entries together.
    new IntersectionObserver(entries => { this.visible = entries[entries.length - 1].isIntersecting; if (this.visible) this.kick(); if (this.visible && opt.onEnter) opt.onEnter(this) }, {threshold: .15}).observe(canvas)
    if (opt.poke !== false) {
      canvas.addEventListener('click', () => this.poke())
      canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.poke() } })
    }
  }
  resize() {
    const r = this.c.getBoundingClientRect(), d = min(devicePixelRatio || 1, 2)
    this.c.width = max(1, Math.round(r.width * d)); this.c.height = max(1, Math.round(r.height * d)); this.k = this.c.width / LW
  }
  play(name) {
    const r = R[name]; if (!r) return
    // Blend back from an interrupted gesture on rapid taps.
    const from = this.currentPose || {}
    this.react = {r, at: this.now(), from}; r.sound && r.sound(); this.kick()
  }
  poke() { this.play(CYCLE[this.nextReact++ % CYCLE.length]) }
  now() { return performance.now() / 1000 - this.t0 }
  kick() { if (!this.raf) this.raf = requestAnimationFrame(() => this.frame()) }
  frame() {
    this.raf = 0
    if (!this.visible || !ATLAS) { if (!ATLAS) ready.then(() => { if (ATLAS) this.kick() }); return }
    const t = this.now(), still = reduce.matches

    // Blinks: random, sometimes doubled.
    if (t > this.nextBlink) { this.blinks.push(t); if (random() < .2) this.blinks.push(t + .22); this.nextBlink = t + 2.2 + random() * 3.5 }
    this.blinks = this.blinks.filter(b => t - b < .3)
    const blink = max(0, ...this.blinks.map(k => clamp(1 - abs(k - t + .045) / .09) * 1.4))

    // Gaze: follow the pointer while it moves, otherwise drift home, with an occasional glance at the viewer.
    const r = this.c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .35
    const active = performance.now() / 1000 - pointer.at < 2.5
    let tl = this.home, td = 0
    if (active) { tl = clamp((pointer.x - cx) / (innerWidth * .32), -1, 1); td = clamp((pointer.y - cy) / (innerHeight * .45), -.6, 1) }
    else if (this.home && (t % (this.glance + 3)) > this.glance) tl = 0
    const ease = active ? .12 : .045
    this.look += (tl - this.look) * ease; this.down += (td - this.down) * ease

    let p = {}
    if (this.react) {
      const u = t - this.react.at
      if (u > this.react.r.len) this.react = null
      else {
        p = this.react.r.pose(u)
        if (u < .14) for (const key of ['hips', 'arms', 'wave', 'swing', 'lift', 'tilt', 'sx', 'sy']) {
          const rest = key === 'sx' || key === 'sy' ? 1 : 0
          p[key] = lerp(this.react.from[key] ?? rest, p[key] ?? rest, S(u, 0, .14))
        }
      }
    }

    this.currentPose = p
    const g = this.g, k = this.k
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height)
    g.setTransform(k, 0, 0, k, 0, 0)
    const lift = p.lift || 0
    // Contact shadow: soft, shrinking as he leaves the ground.
    const sh = 1 - clamp(lift / 220) * .55
    const grd = g.createRadialGradient(LW / 2, FLOOR + 4, 4, LW / 2, FLOOR + 4, 190 * sh)
    grd.addColorStop(0, `rgba(10,14,28,${.42 * sh})`); grd.addColorStop(1, 'rgba(10,14,28,0)')
    g.save(); g.translate(0, FLOOR + 4); g.scale(1, .16); g.translate(0, -(FLOOR + 4)); g.fillStyle = grd; g.fillRect(0, FLOOR - 200, LW, 400); g.restore()

    const breathe = still ? 0 : .011 * sin(t * 2.1)
    pebble(g, still ? 0 : t, ATLAS, {
      x: LW / 2, y: FLOOR - SIZE * 600 - lift, size: SIZE,
      sx: (p.sx ?? 1) - breathe * .4, sy: (p.sy ?? 1) + breathe,
      look: p.look ?? this.look, down: p.down ?? this.down,
      open: p.open !== undefined ? min(p.open, 1 - blink) : 1 - blink,
      eyes: p.eyes, mouth: p.mouth, brow: p.brow || 0, arch: p.arch || 0, frown: p.frown || 0, droop: p.droop || 0,
      sway: (p.sway || 0) + (still ? 0 : .035 * sin(t * .9)), flutter: p.flutter || 0, tilt: p.tilt || 0,
      hips: p.hips, lift: p.arms, wave: p.wave, swing: p.swing,
    })
    if (this.finishFrame) { this.finishFrame(true); this.finishFrame = null }
    this.raf = requestAnimationFrame(() => this.frame())
  }
}
window.Sprout = Sprout
})()
