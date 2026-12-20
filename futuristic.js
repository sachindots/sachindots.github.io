// Futuristic interactive canvas, kinetic role cycler, filters, 3D tilt, and copy controls.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  // 1. Cybernetic 3D neural constellation + horizon perspective grid
  const canvas = document.getElementById('bg-canvas')
  if (canvas) {
    const ctx = canvas.getContext('2d')
    let W = 0, H = 0, dpr = 1
    let mx = -9999, my = -9999
    let scrollYVal = window.scrollY || 0

    const isMobile = matchMedia('(max-width: 760px)').matches
    const COUNT = isMobile ? 48 : 96
    const MAX_DIST = isMobile ? 115 : 155

    let seed = 42
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

    const nodes = Array.from({ length: COUNT }, (_, i) => ({
      x: rnd(),
      y: rnd(),
      z: 0.25 + rnd() * 0.75,
      vx: (rnd() - 0.5) * 0.00028,
      vy: (rnd() - 0.5) * 0.00028,
      cyan: i % 5 === 0,
      r: 1.0 + rnd() * 1.4,
    }))

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('scroll', () => { scrollYVal = window.scrollY || 0 }, { passive: true })
    if (!reduced) {
      window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY }, { passive: true })
      window.addEventListener('pointerleave', () => { mx = -9999; my = -9999 }, { passive: true })
    }

    function drawHorizon(t) {
      const horizonY = H * 0.62 - Math.min(180, scrollYVal * 0.08)
      ctx.save()
      ctx.strokeStyle = 'rgba(97, 220, 237, 0.08)'
      ctx.lineWidth = 1

      // Perspective vanishing rays
      const vpX = W * 0.5
      const rays = isMobile ? 8 : 14
      for (let i = -rays; i <= rays; i++) {
        ctx.beginPath()
        ctx.moveTo(vpX + i * 24, horizonY)
        ctx.lineTo(vpX + i * (W * 0.14), H + 40)
        ctx.stroke()
      }

      // Moving horizontal depth lines
      const rows = 9
      const drift = reduced ? 0 : (t * 0.18) % 1
      for (let r = 0; r < rows; r++) {
        const p = (r + drift) / rows
        const y = horizonY + Math.pow(p, 2.15) * (H - horizonY + 40)
        ctx.strokeStyle = `rgba(97, 220, 237, ${(p * 0.11).toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(W, y)
        ctx.stroke()
      }
      ctx.restore()
    }

    function frame(ms) {
      const t = ms / 1000
      ctx.clearRect(0, 0, W, H)

      // Subtle atmospheric glows
      const g1 = ctx.createRadialGradient(W * 0.78, H * 0.22, 0, W * 0.78, H * 0.22, Math.max(W, H) * 0.45)
      g1.addColorStop(0, 'rgba(97, 220, 237, 0.08)')
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = g1
      ctx.fillRect(0, 0, W, H)

      drawHorizon(t)

      const parallax = (scrollYVal * 0.04) % H
      const pts = nodes.map(n => {
        if (!reduced) {
          n.x = (n.x + n.vx * n.z + 1) % 1
          n.y = (n.y + n.vy * n.z + 1) % 1
        }
        let px = n.x * W
        let py = (n.y * H - parallax * n.z + H * 2) % H
        const dx = px - mx
        const dy = py - my
        const dist = Math.hypot(dx, dy)
        if (!reduced && dist < 130 && dist > 0.1) {
          const push = (1 - dist / 130) * 18
          px += (dx / dist) * push
          py += (dy / dist) * push
        }
        return { px, py, z: n.z, cyan: n.cyan, r: n.r }
      })

      // Connecting filaments
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j]
          const d = Math.hypot(a.px - b.px, a.py - b.py)
          if (d < MAX_DIST) {
            const alpha = (1 - d / MAX_DIST) * 0.18 * Math.min(a.z, b.z)
            ctx.strokeStyle = (a.cyan || b.cyan)
              ? `rgba(97, 220, 237, ${(alpha * 1.45).toFixed(3)})`
              : `rgba(255, 255, 255, ${alpha.toFixed(3)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.px, a.py)
            ctx.lineTo(b.px, b.py)
            ctx.stroke()
          }
        }
      }

      // Nodes
      for (const p of pts) {
        const a = 0.35 + p.z * 0.55
        ctx.fillStyle = p.cyan ? `rgba(97, 220, 237, ${a.toFixed(3)})` : `rgba(241, 241, 241, ${(a * 0.85).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  // 2. Kinetic role cycler
  const roleEl = document.getElementById('role-cycler')
  if (roleEl && !reduced) {
    const roles = [
      'Researcher & Builder',
      'Founder · IP Sec Labs',
      'AI & Security Builder',
    ]
    let idx = 0
    setInterval(() => {
      roleEl.classList.add('swap')
      setTimeout(() => {
        idx = (idx + 1) % roles.length
        roleEl.textContent = roles[idx]
        roleEl.classList.remove('swap')
      }, 220)
    }, 3000)
  }

  // 3. Project category filter pills
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'))
  const cards = Array.from(document.querySelectorAll('.p-card'))
  if (filterBtns.length && cards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter')
        filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
        cards.forEach(card => {
          const area = (card.getAttribute('data-area') || '').toLowerCase()
          const show =
            cat === 'all' ||
            (cat === 'ai' && (area.includes('ai') || area.includes('agent'))) ||
            (cat === 'security' && area.includes('security')) ||
            (cat === 'web' && (area.includes('web') || area.includes('data') || area.includes('finance'))) ||
            (cat === 'desktop' && area.includes('desktop'))
          card.hidden = !show
        })
      })
    })
  }

  // 4. 3D card tilt + cursor spotlight
  if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width
        const y = (e.clientY - r.top) / r.height
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
        card.style.transform = `perspective(1000px) rotateX(${((0.5 - y) * 6).toFixed(2)}deg) rotateY(${((x - 0.5) * 7).toFixed(2)}deg) translateZ(6px)`
      })
      card.addEventListener('pointerleave', () => {
        card.style.transform = ''
      })
    })
  }

  // 5. Scroll reveal observer
  const reveals = document.querySelectorAll('.reveal')
  if (reveals.length) {
    if (reduced || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('in'))
    } else {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      }, { rootMargin: '0px 0px -6% 0px' })
      reveals.forEach(el => io.observe(el))
    }
  }

  // 6. One-click email copy
  document.querySelectorAll('[data-copy-text]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy-text')
      const orig = btn.textContent
      try {
        await navigator.clipboard.writeText(text)
        btn.textContent = 'Copied email'
      } catch {
        btn.textContent = text
      }
      setTimeout(() => { btn.textContent = orig }, 1600)
    })
  })

  // 7. Speaking monochrome avatar audio controller (buttonless auto-speak for Sachin + Dot mutual exclusion)
  const avatarBtns = Array.from(document.querySelectorAll('[data-avatar-audio]'))
  const sachinAudio = document.getElementById('sachin-intro-audio')
  const sachinCard = document.getElementById('meet-sachin')
  let startSachinGreeting = null
  let playSachinAudio = null
  let greetConsumed = false
  window.__sachinSpeaking = false
  window.__sachinMouth = 0
  window.__sachinBlink = 0

  {
    let activeAudio = null
    let activeBtn = null
    let activeCard = null

    function resetActive() {
      if (activeAudio) {
        activeAudio.pause()
        activeAudio.currentTime = 0
      }
      if (activeCard) activeCard.classList.remove('is-speaking')
      if (activeBtn) {
        const label = activeBtn.querySelector('.holo-label')
        if (label) label.textContent = activeBtn.getAttribute('data-label-idle') || 'Hear Dot'
        activeBtn.setAttribute('aria-pressed', 'false')
      }
      window.__sachinSpeaking = false
      activeAudio = null
      activeBtn = null
      activeCard = null
    }

    async function playAudioEl(audio, card, btn, isSachin) {
      if (!audio) return false
      resetActive()
      activeAudio = audio
      activeBtn = btn || null
      activeCard = card || null
      window.__sachinSpeaking = !!isSachin
      if (card) card.classList.add('is-speaking')
      if (btn) {
        const label = btn.querySelector('.holo-label')
        if (label) label.textContent = btn.getAttribute('data-label-stop') || 'Stop'
        btn.setAttribute('aria-pressed', 'true')
      }
      audio.onended = resetActive
      audio.onerror = resetActive
      try {
        await audio.play()
        return true
      } catch {
        resetActive()
        return false
      }
    }

    avatarBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', 'false')
      btn.addEventListener('click', () => {
        greetConsumed = true
        const id = btn.getAttribute('data-avatar-audio')
        const audio = document.getElementById(id)
        const card = btn.closest('[data-avatar-card]')
        if (!audio) return
        if (activeBtn === btn && !audio.paused) {
          resetActive()
          return
        }
        playAudioEl(audio, card, btn, id === 'sachin-intro-audio')
      })
    })

    if (sachinAudio && sachinCard) {
      playSachinAudio = () => playAudioEl(sachinAudio, sachinCard, null, true)

      const fallbackEvents = ['pointerdown', 'touchstart', 'wheel', 'keydown']
      const cleanupFallback = () => {
        fallbackEvents.forEach(ev => window.removeEventListener(ev, onFirstGesture))
      }
      const onFirstGesture = e => {
        if (greetConsumed) { cleanupFallback(); return }
        if (e.target && e.target.closest && e.target.closest('[data-avatar-audio]')) {
          greetConsumed = true
          cleanupFallback()
          return
        }
        greetConsumed = true
        cleanupFallback()
        playSachinAudio()
      }
      startSachinGreeting = async () => {
        if (greetConsumed) return
        const ok = await playSachinAudio()
        if (ok) {
          greetConsumed = true
          cleanupFallback()
        } else {
          fallbackEvents.forEach(ev => window.addEventListener(ev, onFirstGesture, { once: true, passive: true }))
        }
      }
    }
  }

  // 8. WebGL2 Pure Point-of-Light 3D Monochrome Hologram + Gaussian Bloom (#sachin-hologram-canvas)
  const hCanvas = document.getElementById('sachin-hologram-canvas')
  const holoStatusText = document.querySelector('#holo-status span')
  if (hCanvas) {
    let targetRotX = 0.0
    let targetRotY = 0.0
    let rotX = 0.0
    let rotY = 0.0
    let noticeTimer = 0.0
    let greetFired = false
    let lipsyncData = null
    let debugPose = null

    window.__sachinRot = { x: 0, y: 0 }
    window.__sachinPos = { x: 0, y: 0 }
    window.__sachinMouth = 0
    window.__sachinBlink = 0
    window.__sachinDebugPose = (yaw, pitch, mouth, blink) => {
      if (yaw === null || yaw === undefined) debugPose = null
      else debugPose = {
        yaw: +yaw,
        pitch: +(pitch || 0),
        mouth: mouth !== undefined ? +mouth : null,
        blink: blink !== undefined ? +blink : null,
      }
    }

    // Clicking the hologram replays Sachin's greeting anytime
    hCanvas.addEventListener('click', () => {
      if (typeof playSachinAudio === 'function') {
        greetConsumed = true
        playSachinAudio()
      }
    })

    if (!reduced) {
      window.addEventListener('pointermove', e => {
        const r = hCanvas.getBoundingClientRect()
        const cx = r.left + r.width * 0.5
        const cy = r.top + r.height * 0.48
        const dx = (e.clientX - cx) / Math.max(220, window.innerWidth * 0.42)
        const dy = (e.clientY - cy) / Math.max(220, window.innerHeight * 0.42)
        targetRotX = Math.max(-0.42, Math.min(0.42, dx * 0.42))
        targetRotY = Math.max(-0.24, Math.min(0.24, dy * 0.24))
        noticeTimer = 2.2
      }, { passive: true })
      window.addEventListener('pointerleave', () => {
        targetRotX = 0.0
        targetRotY = 0.0
      }, { passive: true })
    }

    function sampleVisemes(t) {
      const z = { jaw: 0, wide: 0, round: 0, press: 0, lift: 0, voice: 0 }
      if (!window.__sachinSpeaking || !sachinAudio || sachinAudio.paused) return z
      if (lipsyncData && Array.isArray(lipsyncData.frames) && lipsyncData.frames.length > 0) {
        const fps = lipsyncData.fps || 40
        const pos = (sachinAudio.currentTime + 0.04) * fps
        const i = Math.floor(pos)
        if (i < 0 || i >= lipsyncData.frames.length) return z
        const fA = lipsyncData.frames[i]
        const fB = lipsyncData.frames[Math.min(lipsyncData.frames.length - 1, i + 1)]
        const fr = pos - i
        if (Array.isArray(fA)) {
          const L = k => (fA[k] + (fB[k] - fA[k]) * fr) / 100
          return { jaw: L(0), wide: L(1), round: L(2), press: L(3), lift: L(4), voice: L(5) }
        }
        const m = (fA + (fB - fA) * fr) / 100
        return { jaw: m, wide: m * 0.25, round: m * 0.2, press: 0, lift: m * 0.3, voice: m }
      }
      const w = Math.max(0, 0.5 + 0.5 * Math.sin(t * 11.2) * Math.sin(t * 3.1))
      return { jaw: w * 0.72, wide: w * 0.2, round: (1 - w) * 0.2, press: 0, lift: w * 0.2, voice: w }
    }

    function initHolo(buf) {
      const gl = hCanvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        preserveDrawingBuffer: true,
      })
      if (!gl) {
        console.warn('WebGL2 unavailable for point-of-light hologram')
        return false
      }

      const dv = new DataView(buf)
      const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3))
      if (magic !== 'SHD3') throw new Error('Invalid SHD3 header: ' + magic)
      const VN = dv.getUint32(4, true)
      const IN = dv.getUint32(8, true)
      const MN = dv.getUint32(12, true)
      const MOVERS = dv.getUint32(16, true)
      const SN = dv.getUint32(20, true)
      const TN = dv.getUint32(24, true)
      const PN = dv.getUint32(28, true)
      const eyeLX = dv.getFloat32(32, true), eyeLY = dv.getFloat32(36, true)
      const eyeRX = dv.getFloat32(40, true), eyeRY = dv.getFloat32(44, true)

      const vOff = 48
      const iOff = vOff + VN * 12
      const mOff = iOff + IN * 2

      const meshData = new Float32Array(VN * 8)
      const place = new Float32Array(VN * 3)
      for (let i = 0; i < VN; i++) {
        const o = vOff + i * 12
        const m = i * 8
        for (let k = 0; k < 3; k++) {
          const pv = dv.getInt16(o + k * 2, true) / 8192
          meshData[m + k] = pv
          place[i * 3 + k] = pv
          meshData[m + 5 + k] = dv.getInt8(o + 8 + k) / 127
        }
        meshData[m + 3] = dv.getUint8(o + 6) / 255
        meshData[m + 4] = dv.getUint8(o + 7) / 255
      }
      const indices = new Uint16Array(buf.slice(iOff, iOff + IN * 2))

      // Sparse muscle morph targets
      const muscles = {}
      let curOff = mOff
      for (let m = 0; m < MN; m++) {
        const name = String.fromCharCode(...new Uint8Array(buf, curOff, 8)).replace(/\0+$/, '')
        const unit = dv.getFloat32(curOff + 8, true)
        const cnt = dv.getUint32(curOff + 12, true)
        curOff += 16
        const ids = new Uint16Array(buf.slice(curOff, curOff + cnt * 2))
        const move = new Int16Array(buf.slice(curOff + cnt * 2, curOff + cnt * 8))
        muscles[name] = { unit, ids, move }
        curOff += cnt * 8
      }
      const sOff = curOff
      const sheetData = Float32Array.from(new Int16Array(buf.slice(sOff, sOff + SN * 6)), x => x / 8192)
      const sheetIdx = new Uint16Array(buf.slice(sOff + SN * 6, sOff + SN * 6 + TN * 2))
      const pOff = sOff + SN * 6 + TN * 2

      // Seeded deterministic PRNG for rings and rising beam dust
      let seedR = 202612
      const rnd = () => { seedR = (seedR * 16807) % 2147483647; return seedR / 2147483647 }

      // Stippled surface grains + subtle base projector rings + faint rising beam dust
      const grainArr = []
      for (let i = 0; i < PN; i++) {
        const o = pOff + i * 22
        grainArr.push(
          dv.getInt16(o, true) / 8192,
          dv.getInt16(o + 2, true) / 8192,
          dv.getInt16(o + 4, true) / 8192,
          dv.getInt8(o + 14) / 127,
          dv.getInt8(o + 15) / 127,
          dv.getInt8(o + 16) / 127,
          dv.getUint16(o + 6, true),
          dv.getUint16(o + 8, true),
          dv.getUint16(o + 10, true),
          dv.getUint8(o + 18) / 255,
          dv.getUint8(o + 19) / 255,
          dv.getUint16(o + 12, true) / 65536,
          dv.getUint8(o + 17),
          dv.getUint8(o + 20) / 200
        )
      }
      // Subtle projector base rings (strictly below the neck/chin — ZERO lines over face!)
      for (let i = 0; i < 2000; i++) {
        const a = rnd() * 6.283185
        const r = [0.42, 0.50, 0.62][i % 3] + (rnd() - 0.5) * 0.008
        grainArr.push(Math.cos(a) * r, -0.82, Math.sin(a) * r, 0, 1, 0, 0, 0, 0, 0, 0, rnd(), 5, 1)
      }
      // Faint dust rising in the projector beam
      for (let i = 0; i < 700; i++) {
        const a = rnd() * 6.283185
        const r = 0.08 + rnd() * 0.52
        grainArr.push(Math.cos(a) * r, -0.82 + rnd() * 1.55, Math.sin(a) * r, 0, 0, 0, 0, 0, 0, 0, 0, rnd(), 6, 1)
      }
      const GN = grainArr.length / 14

      // Shaders (strictly pure monochrome white/silver — ZERO color, ZERO skin tone!)
      const COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform float uTime, uForm, uLevel, uAspect, uPx, uBreath, uMouth;
uniform vec2 uGaze, uBody, uEyeL, uEyeR;
uniform vec3 uHead;
uniform int uMovers;
uniform highp sampler2D uMoved;

float h1(float q) { return fract(sin(q * 91.7) * 47453.5453); }
float h2(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise2(vec2 q) {
  vec2 i = floor(q), f = q - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
mat2 spin2(float a) { return mat2(cos(a), -sin(a), sin(a), cos(a)); }

void flex(int id, float w, inout vec3 p, inout vec3 n) {
  if (id < uMovers) {
    ivec2 tc = ivec2((id % 256) * 2, id / 256);
    p += w * texelFetch(uMoved, tc, 0).xyz;
    n += w * texelFetch(uMoved, tc + ivec2(1, 0), 0).xyz;
  }
}

vec3 pose(vec3 p) {
  float k = smoothstep(-0.68, -0.22, p.y);
  vec3 pivot = vec3(0.0, -0.44, -0.08);
  vec3 a = uHead * k;
  p -= pivot;
  p.xy = spin2(a.z) * p.xy;
  p.yz = spin2(a.y) * p.yz;
  p.xz = spin2(a.x) * p.xz;
  p += pivot;
  p.y += uBreath * 0.003;
  vec3 foot = vec3(0.0, -0.95, 0.0);
  p -= foot;
  p.yz = spin2(uBody.y) * p.yz;
  p += foot;
  p.xz = spin2(uBody.x) * p.xz;
  return p;
}

// Flattering ~85mm telephoto perspective — ZERO alien fisheye distortion!
vec4 proj(vec3 q) {
  float z = 4.4 - q.z;
  return vec4(q.x * 4.4 * 1.16 / uAspect, (q.y + 0.03) * 4.4 * 1.16, (z - 4.4) * 0.4 * z, z);
}

float written(vec3 r, float s) {
  float front = mix(-1.25, 1.0, uForm);
  float up = smoothstep(0.0, 0.14, front - r.y + (s - 0.5) * 0.20);
  float low = smoothstep(-0.80, -0.46, r.y + (s - 0.5) * 0.20 - 0.12 * abs(r.x));
  return up * low;
}
`

      const BODY_V = COMMON + `
layout(location=0) in vec3 p;
layout(location=1) in vec2 kind;
layout(location=2) in vec3 n;
uniform float uSheet;
out vec3 r;
out float strength;
void main() {
  r = p;
  strength = uSheet > 0.5 ? 1.0 : kind.y;
  vec3 q = p, m = n;
  if (uSheet < 0.5) flex(gl_VertexID, 1.0, q, m);
  gl_Position = proj(pose(q));
}`

      const BODY_F = COMMON + `
in vec3 r;
in float strength;
out vec4 o;
void main() {
  if (strength < 0.3 || written(r, noise2(r.xy * 34.0)) < 0.5) discard;
  o = vec4(0.0, 0.0, 0.0, 1.0);
}`

      const DUST_V = COMMON + `
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 ids;
layout(location=3) in vec2 share;
layout(location=4) in vec3 k; // seed, kind, light
out vec4 c;
void main() {
  float s = k.x, kind = k.y, light = k.z, size = 1.0;
  vec3 q = p, m = n;
  float lum = 0.0;
  if (kind < 4.5) {
    if (kind < 3.5) {
      flex(int(ids.x), 1.0 - share.x - share.y, q, m);
      flex(int(ids.y), share.x, q, m);
      flex(int(ids.z), share.y, q, m);
    }
    float slid = p.y - q.y;
    if (kind < 0.5) {
      vec3 L = normalize(vec3(-0.10, 0.52, 0.84));
      light *= clamp(1.0 + (dot(normalize(m), L) - dot(normalize(n), L)) * 1.35, 0.30, 1.75);
    }
    if (kind > 0.5 && kind < 1.5) {
      vec2 iris = p.x < 0.0 ? uEyeL : uEyeR;
      q.xy += uGaze * 0.056 * exp(-pow(length(p.xy - iris) / 0.038, 4.0));
    }
    if (kind > 1.5 && kind < 2.5) {
      light *= smoothstep(0.02, 0.16, uMouth) * smoothstep(0.28, 0.42, p.z);
    }
    if (kind > 2.5 && kind < 3.5) {
      light *= smoothstep(0.004, 0.028, slid);
    }
    float front = mix(-1.25, 1.0, uForm);
    float edge = front - p.y + (h1(s * 77.0) - 0.5) * 0.52;
    float arrive = smoothstep(-0.05, 0.52, edge);
    float born = arrive * (1.0 - arrive) * 4.0;

    // Gentle ethereal lower-neck dissolution (keeps face & hair razor sharp!)
    float life = fract(uTime * (0.04 + h1(s * 31.0) * 0.06) + s * 9.0);
    float lost = (1.0 - smoothstep(-0.78, -0.44, p.y - 0.10 * abs(p.x) + (h1(s * 5.0) - 0.5) * 0.24)) * step(h1(s * 41.0), 0.82);

    float loose = step(0.92, h1(s * 19.0)) * (kind < 1.5 ? 0.35 : 0.90);
    q += m * loose * (0.008 + 0.024 * h1(s * 29.0)) * (0.6 + 0.4 * sin(uTime * (0.45 + h1(s * 43.0)) + s * 40.0));
    q += vec3(sin(uTime * (1.0 + h1(s * 3.0) * 1.4) + s * 91.0), cos(uTime * (0.9 + h1(s * 7.0) * 1.4) + s * 57.0), sin(uTime * (1.2 + h1(s * 9.0)) + s * 33.0)) * (kind > 0.5 && kind < 3.5 ? 0.0003 : 0.0009);
    q += m * uLevel * 0.004 * sin(length(p.xy - vec2(0.0, -0.26)) * 55.0 - uTime * 10.0) * smoothstep(0.50, 0.05, length(p.xy - vec2(0.0, -0.26)));
    q += vec3((h1(s * 7.0) - 0.5) * 0.6, -0.7 * h1(s * 9.0), (h1(s * 11.0) - 0.3) * 0.8) * (1.0 - arrive) * (1.0 - arrive);
    q += vec3(sign(p.x) * (0.03 + 0.20 * h1(s * 37.0)), 0.24 * h1(s * 17.0) - 0.05, (h1(s * 21.0) - 0.4) * 0.35) * life * life * lost;
    q = pose(q);

    float twinkle = 0.78 + 0.22 * sin(uTime * (1.4 + h1(s * 47.0) * 3.6) + s * 70.0);
    float spark = step(0.994, h1(s * 53.0 + floor(uTime * 2.5 + s * 20.0)));
    float scan = 1.0 + exp(-abs(q.y - (fract(uTime * 0.14) * 2.2 - 1.1)) * 28.0) * 0.45;
    lum = (0.38 + light * 1.08) * twinkle * scan * (1.0 + spark * 1.6 + born * 0.75);
    lum *= smoothstep(0.0, 0.12, arrive) * mix(1.0, (1.0 - life) * smoothstep(-0.98, -0.70, p.y), lost);
    size = (0.78 + h1(s * 23.0) * h1(s * 25.0) * 0.68 + light * 0.28) * (kind > 0.5 && kind < 3.5 ? 0.76 : 1.0) + born * 0.4 + loose * 0.28 + spark * 0.45;
    gl_Position = proj(q);
    gl_Position.z -= (0.004 + 0.015 * loose) * gl_Position.w;
  } else {
    if (kind < 5.5) {
      q.xz = spin2(uTime * 0.14 * (fract(s * 37.0) > 0.5 ? 1.0 : -1.0)) * q.xz;
      lum = (0.12 + 0.24 * uLevel) * smoothstep(0.0, 0.25, uForm);
      size = 0.95;
    } else {
      q.y = -0.82 + mod(p.y + 0.82 + uTime * (0.02 + 0.04 * s), 1.55);
      q.x += sin(uTime * 0.32 + s * 30.0) * 0.025;
      lum = 0.16 * s * smoothstep(0.1, 0.5, uForm) * (1.0 - smoothstep(0.25, 1.45, q.y + 0.82));
      size = 1.1 * s + 0.4;
    }
    gl_Position = proj(q);
  }
  c = vec4(vec3(lum), 1.0);
  gl_PointSize = clamp(size * uPx * 4.4 / max(1.0, 4.4 - q.z), 1.0, 4.5);
}`

      const DUST_F = `#version 300 es
precision highp float;
in vec4 c;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  o = vec4(c.rgb * smoothstep(1.0, 0.25, d), 0.0);
}`

      const QUAD_V = `#version 300 es
out vec2 uv;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  uv = q;
  gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0);
}`

      const BLUR_F = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D tex;
uniform vec2 dir;
uniform float cut;
out vec4 o;
vec3 get(vec2 q) {
  vec3 c = texture(tex, q).rgb;
  return c * smoothstep(cut, cut + 0.7, max(c.r, max(c.g, c.b)) + 0.0001);
}
void main() {
  vec3 s = get(uv) * 0.1964;
  float w[5] = float[5](0.0, 0.1747, 0.1209, 0.0651, 0.0273);
  for (int i = 1; i < 5; i++) {
    s += (get(uv + dir * float(i) * 1.5) + get(uv - dir * float(i) * 1.5)) * w[i];
  }
  o = vec4(s, 1.0);
}`

      const FINAL_F = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D tex, glow, wide;
uniform float tall, uTime;
out vec4 o;
float h2(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec4 mid = texture(tex, uv);
  vec3 a = mid.rgb;
  float solid = mid.a;
  vec3 b = texture(glow, uv).rgb;
  vec3 g = texture(wide, uv).rgb;
  float line = 0.94 + 0.06 * sin(uv.y * tall * 2.1);
  float roll = 0.96 + 0.04 * sin(uv.y * 7.0 - uTime * 2.2);
  vec3 col = a * 1.18 * line * roll + b * 0.42 + g * 0.42;
  col *= 0.97 + 0.03 * h2(floor(gl_FragCoord.xy) + fract(uTime) * 91.0);
  vec2 rim = smoothstep(vec2(0.0), vec2(0.06, 0.04), uv) * smoothstep(vec2(0.0), vec2(0.06, 0.04), 1.0 - uv);
  col *= rim.x * rim.y;
  solid *= rim.x * rim.y;
  // Pure monochrome silver/white filmic tonemap — ZERO color, ZERO skin tone!
  col = 1.0 - exp(-col * 1.38);
  float mono = dot(col, vec3(0.30, 0.50, 0.20));
  vec3 outC = vec3(mono * 0.96, mono * 0.98, mono);
  float outA = max(mono, solid * 0.34);
  o = vec4(outC, outA);
}`

      function compile(kind, srcTxt) {
        const s = gl.createShader(kind)
        gl.shaderSource(s, srcTxt)
        gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
        return s
      }
      function mkProg(v, f) {
        const g = gl.createProgram()
        gl.attachShader(g, compile(gl.VERTEX_SHADER, v))
        gl.attachShader(g, compile(gl.FRAGMENT_SHADER, f))
        gl.linkProgram(g)
        if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(g))
        return { g, u: new Proxy({}, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(g, k))) }) }
      }
      const mkBuf = (data, kind = gl.ARRAY_BUFFER) => {
        const b = gl.createBuffer()
        gl.bindBuffer(kind, b)
        gl.bufferData(kind, data, gl.STATIC_DRAW)
        return b
      }
      const mkVao = fill => {
        const a = gl.createVertexArray()
        gl.bindVertexArray(a)
        fill()
        gl.bindVertexArray(null)
        return a
      }
      const attr = (l, n, stride, off) => {
        gl.enableVertexAttribArray(l)
        gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride, off)
      }

      const fleshP = mkProg(BODY_V, BODY_F)
      const dustP = mkProg(DUST_V, DUST_F)
      const blurP = mkProg(QUAD_V, BLUR_F)
      const finalP = mkProg(QUAD_V, FINAL_F)

      const bodyVao = mkVao(() => {
        mkBuf(meshData)
        attr(0, 3, 32, 0)
        attr(1, 2, 32, 12)
        attr(2, 3, 32, 20)
        mkBuf(indices, gl.ELEMENT_ARRAY_BUFFER)
      })
      const sheetVao = mkVao(() => {
        mkBuf(sheetData)
        attr(0, 3, 0, 0)
        mkBuf(sheetIdx, gl.ELEMENT_ARRAY_BUFFER)
      })
      const grainVao = mkVao(() => {
        mkBuf(new Float32Array(grainArr))
        for (const [l, n, o] of [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36], [4, 3, 44]]) {
          attr(l, n, 56, o)
        }
      })

      // GPU RGBA32F muscle delta + dynamic normal texture
      const ROWS = Math.ceil(MOVERS / 256)
      const shifted = new Float32Array(ROWS * 2048)
      const restN = new Float32Array(MOVERS * 3)
      const sumN = new Float32Array(MOVERS * 3)
      const nearTri = []
      for (let i = 0; i < IN; i += 3) {
        if (Math.min(indices[i], indices[i + 1], indices[i + 2]) < MOVERS) {
          nearTri.push(indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3)
        }
      }
      function calcNormals(to) {
        to.fill(0)
        const M = MOVERS * 3
        for (let i = 0; i < nearTri.length; i += 3) {
          const a = nearTri[i], b = nearTri[i + 1], c = nearTri[i + 2]
          const x = place[b] - place[a], y = place[b + 1] - place[a + 1], z = place[b + 2] - place[a + 2]
          const u = place[c] - place[a], v = place[c + 1] - place[a + 1], w = place[c + 2] - place[a + 2]
          const nx = y * w - z * v, ny = z * u - x * w, nz = x * v - y * u
          if (a < M) { to[a] += nx; to[a + 1] += ny; to[a + 2] += nz }
          if (b < M) { to[b] += nx; to[b + 1] += ny; to[b + 2] += nz }
          if (c < M) { to[c] += nx; to[c + 1] += ny; to[c + 2] += nz }
        }
        for (let i = 0; i < M; i += 3) {
          const l = Math.hypot(to[i], to[i + 1], to[i + 2]) || 1
          to[i] /= l; to[i + 1] /= l; to[i + 2] /= l
        }
      }
      calcNormals(restN)

      const movedTex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, movedTex)
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 512, ROWS)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)

      function pullMuscles(fState) {
        shifted.fill(0)
        for (const k in fState) {
          const w = fState[k]
          const mu = muscles[k]
          if (!mu || Math.abs(w) < 0.002) continue
          const f = w * mu.unit
          for (let i = 0; i < mu.ids.length; i++) {
            const o = mu.ids[i] * 8
            shifted[o] += mu.move[i * 3] * f
            shifted[o + 1] += mu.move[i * 3 + 1] * f
            shifted[o + 2] += mu.move[i * 3 + 2] * f
          }
        }
        for (let i = 0; i < MOVERS; i++) {
          place[i * 3] = meshData[i * 8] + shifted[i * 8]
          place[i * 3 + 1] = meshData[i * 8 + 1] + shifted[i * 8 + 1]
          place[i * 3 + 2] = meshData[i * 8 + 2] + shifted[i * 8 + 2]
        }
        calcNormals(sumN)
        for (let i = 0; i < MOVERS; i++) {
          shifted[i * 8 + 4] = sumN[i * 3] - restN[i * 3]
          shifted[i * 8 + 5] = sumN[i * 3 + 1] - restN[i * 3 + 1]
          shifted[i * 8 + 6] = sumN[i * 3 + 2] - restN[i * 3 + 2]
        }
        gl.activeTexture(gl.TEXTURE7)
        gl.bindTexture(gl.TEXTURE_2D, movedTex)
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, ROWS, gl.RGBA, gl.FLOAT, shifted)
        gl.activeTexture(gl.TEXTURE0)
      }

      // FBOs for MSAA + 2-scale Gaussian holographic bloom
      const halfFmt = gl.getExtension('EXT_color_buffer_float') ? gl.RGBA16F : gl.RGBA8
      const mkTarget = () => ({ f: gl.createFramebuffer(), x: gl.createTexture(), w: 1, h: 1 })
      const full = mkTarget(), bA = mkTarget(), bB = mkTarget(), bC = mkTarget(), bD = mkTarget()
      const multi = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() }
      function allocTarget(o, w, h) {
        w = Math.max(1, w); h = Math.max(1, h)
        o.w = w; o.h = h
        gl.bindTexture(gl.TEXTURE_2D, o.x)
        gl.texImage2D(gl.TEXTURE_2D, 0, halfFmt, w, h, 0, gl.RGBA, halfFmt === gl.RGBA8 ? gl.UNSIGNED_BYTE : gl.HALF_FLOAT, null)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.bindFramebuffer(gl.FRAMEBUFFER, o.f)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.x, 0)
      }
      let dpr = 1
      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        const W = Math.max(64, Math.round(hCanvas.clientWidth * dpr))
        const H = Math.max(64, Math.round(hCanvas.clientHeight * dpr))
        if (hCanvas.width === W && hCanvas.height === H) return
        hCanvas.width = W; hCanvas.height = H
        allocTarget(full, W, H)
        allocTarget(bA, W >> 2, H >> 2)
        allocTarget(bB, W >> 2, H >> 2)
        allocTarget(bC, W >> 4, H >> 4)
        allocTarget(bD, W >> 4, H >> 4)
        const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES))
        gl.bindFramebuffer(gl.FRAMEBUFFER, multi.f)
        gl.bindRenderbuffer(gl.RENDERBUFFER, multi.c)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, halfFmt, W, H)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, multi.c)
        gl.bindRenderbuffer(gl.RENDERBUFFER, multi.d)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, multi.d)
      }
      resize()
      window.addEventListener('resize', resize, { passive: true })

      const bindTex = (slot, obj) => { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, obj.x); return slot }
      const bindPass = (o, prog) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null)
        gl.viewport(0, 0, o ? o.w : hCanvas.width, o ? o.h : hCanvas.height)
        gl.useProgram(prog.g)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
      }

      // Acting state (damped-spring lips, living brows/smile, natural eye gaze + blinks!)
      const muscleNames = Object.keys(muscles)
      const faceState = {}
      muscleNames.forEach(k => { faceState[k] = 0 })
      const LIPS = ['jaw', 'wide', 'round', 'press', 'lift']
      const QUICK = [21, 24, 22, 46, 26]
      const lipFlow = LIPS.map(() => [0, 0])
      let formVal = reduced ? 1.0 : 0.0
      let stress = 0.0, hushed = 0.0, levelVal = 0.0
      let eyeX = 0, eyeY = 0, hopX = 0, hopY = 0, nextHop = 1.0
      let blinkAt = -9.0, nextBlink = 2.2 + Math.random() * 1.4
      let headPose = [0, 0, 0], headVel = [0, 0, 0]
      let startMs = null, lastMs = null

      function setUniforms(prog, t, aspect, pxScale, breath, mouth, eyeGx, eyeGy, hVec, bVec) {
        gl.useProgram(prog.g)
        const u = prog.u
        gl.uniform1f(u.uTime, t)
        gl.uniform1f(u.uForm, formVal)
        gl.uniform1f(u.uLevel, levelVal)
        gl.uniform1f(u.uAspect, aspect)
        gl.uniform1f(u.uPx, pxScale)
        gl.uniform1f(u.uBreath, breath)
        gl.uniform1f(u.uMouth, mouth)
        gl.uniform2f(u.uGaze, eyeGx, eyeGy)
        gl.uniform2f(u.uBody, bVec[0], bVec[1])
        gl.uniform2f(u.uEyeL, eyeLX, eyeLY)
        gl.uniform2f(u.uEyeR, eyeRX, eyeRY)
        gl.uniform3f(u.uHead, hVec[0], hVec[1], hVec[2])
        gl.uniform1i(u.uMovers, MOVERS)
        gl.activeTexture(gl.TEXTURE7)
        gl.bindTexture(gl.TEXTURE_2D, movedTex)
        gl.uniform1i(u.uMoved, 7)
        gl.activeTexture(gl.TEXTURE0)
      }

      function frame(ms) {
        if (startMs === null) startMs = ms
        const dt = lastMs === null ? 0.016 : Math.min(0.05, (ms - lastMs) / 1000)
        lastMs = ms
        const t = reduced ? 2.4 : (ms - startMs) / 1000

        // Smooth projector arrival from bottom up
        formVal = reduced ? 1.0 : Math.min(1.0, formVal + 0.85 * dt)

        rotX += (targetRotX - rotX) * 0.09
        rotY += (targetRotY - rotY) * 0.09
        if (noticeTimer > 0) noticeTimer = Math.max(0, noticeTimer - dt)

        const vis = sampleVisemes(t)
        const speaking = !!window.__sachinSpeaking
        const vAmp = speaking ? vis.voice : 0
        stress += (vAmp - stress) * (1 - Math.exp(-(vAmp > stress ? 7.0 : 1.8) * dt))
        hushed = vAmp < 0.12 ? hushed + dt : 0
        levelVal += (Math.min(1.0, vAmp * 1.25) - levelVal) * Math.min(1.0, dt * 11.0)

        // Subtle warm host mood + living micro-expressions
        const want = {}
        muscleNames.forEach(k => { want[k] = 0 })
        want.smile = 0.14 + 0.04 * Math.sin(t * 0.42)
        want.squint = Math.max(0, want.smile - 0.12) * 0.35
        want.brow_l = 0.05 * Math.sin(t * 0.61 + 2.0) + 0.04 + stress * 0.32
        want.brow_r = 0.04 * Math.sin(t * 0.57 + 1.0) + 0.03 + stress * 0.26
        want.widen = speaking ? stress * 0.14 : 0.06
        for (const k of muscleNames) {
          faceState[k] += (want[k] - faceState[k]) * (1 - Math.exp(-6.0 * dt))
        }
        const nowM = { ...faceState }

        // Damped-spring lip-sync muscles
        LIPS.forEach((k, i) => {
          const goal = (debugPose && debugPose.mouth !== null)
            ? (k === 'jaw' ? debugPose.mouth : (k === 'lift' ? debugPose.mouth * 0.28 : 0))
            : (speaking ? vis[k] * (k === 'jaw' ? 0.85 : 0.72) : 0)
          const f = lipFlow[i], w = QUICK[i]
          const y = f[0] - goal, j = f[1] + w * y, e = Math.exp(-w * dt)
          f[0] = f[0] - y + (y + j * dt) * e
          f[1] = (f[1] - w * j * dt) * e
          nowM[k] = (nowM[k] || 0) * (speaking ? 0.5 : 1.0) + Math.max(0, f[0])
        })
        if (debugPose && debugPose.mouth !== null) nowM.jaw = debugPose.mouth
        nowM.smile *= Math.max(0.2, 1.0 - 0.45 * lipFlow[2][0] - 0.30 * lipFlow[3][0])

        // Natural gaze tracking + micro-saccades + blinking
        if (t > nextHop) {
          nextHop = t + 0.6 + Math.random() * 1.5
          hopX = (Math.random() - 0.5) * 0.05
          hopY = (Math.random() - 0.5) * 0.035
        }
        const gRate = 1 - Math.exp(-24 * dt)
        eyeX += (Math.max(-0.55, Math.min(0.55, rotX * 0.75 + hopX)) - eyeX) * gRate
        eyeY += (Math.max(-0.38, Math.min(0.38, -rotY * 0.55 + hopY)) - eyeY) * gRate

        if (speaking && hushed > 0.16 && hushed < 0.16 + dt * 1.5 && t - blinkAt > 1.5) nextBlink = t
        if (t >= nextBlink) { blinkAt = t; nextBlink = t + 2.0 + Math.random() * 3.2 }
        const bt = t - blinkAt
        const lid = bt < 0.07 ? bt / 0.07 : (bt < 0.10 ? 1.0 : Math.max(0.0, 1.0 - (bt - 0.10) / 0.16))
        const shut = (debugPose && debugPose.blink !== null) ? debugPose.blink : (lid * lid * (3.0 - 2.0 * lid))
        nowM.blink_l = Math.min(1.0, Math.max(nowM.blink_l, shut))
        nowM.blink_r = Math.min(1.0, Math.max(nowM.blink_r, shut))
        nowM.widen = (nowM.widen || 0) * (1.0 - shut)

        pullMuscles(nowM)
        const mouthVal = Math.min(1.0, nowM.jaw + nowM.lift * 0.45)

        // Smooth expressive 3D head turn & speaking cadence nod
        const hGoal = debugPose
          ? [debugPose.yaw, debugPose.pitch, 0.0]
          : [
              rotX + Math.sin(t * 0.53) * 0.045 + (speaking ? Math.sin(t * 1.1) * 0.03 : 0),
              rotY + Math.sin(t * 0.71 + 1.0) * 0.025 - stress * 0.065,
              Math.sin(t * 0.41 + 2.0) * 0.025 + (speaking ? Math.sin(t * 0.83 + 1.0) * 0.03 : 0),
            ]
        for (let k = 0; k < 3; k++) {
          headVel[k] += ((hGoal[k] - headPose[k]) * 30.0 - headVel[k] * 8.8) * dt
          headPose[k] += headVel[k] * dt
        }
        const breath = Math.sin(t * 1.5) + 0.25 * Math.sin(t * 3.0)
        const bodyVec = debugPose ? [debugPose.yaw * 0.22, 0.0] : [rotX * 0.22, speaking ? 0.025 : 0.0]

        window.__sachinRot = { x: rotX, y: rotY }
        window.__sachinPos = { x: headPose[0] * 0.02, y: breath * 0.003 }
        window.__sachinMouth = mouthVal
        window.__sachinBlink = shut

        if (holoStatusText) {
          const next = speaking ? 'SPEAKING' : (noticeTimer > 0 ? 'TRACKING VISITOR' : 'VISITOR DETECTED')
          if (holoStatusText.textContent !== next) holoStatusText.textContent = next
        }

        const aspect = hCanvas.width / Math.max(1, hCanvas.height)
        const pxScale = hCanvas.height / 540

        // PASS 1: Invisible black depth-occluding relief + muscle face mesh into MSAA FBO
        gl.bindFramebuffer(gl.FRAMEBUFFER, multi.f)
        gl.viewport(0, 0, hCanvas.width, hCanvas.height)
        gl.clearColor(0, 0, 0, 0)
        gl.enable(gl.DEPTH_TEST)
        gl.depthMask(true)
        gl.depthFunc(gl.LEQUAL)
        gl.disable(gl.BLEND)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

        if (formVal > 0.02) {
          setUniforms(fleshP, t, aspect, pxScale, breath, mouthVal, eyeX, eyeY, headPose, bodyVec)
          gl.uniform1f(fleshP.u.uSheet, 1.0)
          gl.uniform1i(fleshP.u.uMovers, 0)
          gl.bindVertexArray(sheetVao)
          gl.drawElements(gl.TRIANGLES, TN, gl.UNSIGNED_SHORT, 0)

          gl.clear(gl.DEPTH_BUFFER_BIT)
          gl.enable(gl.POLYGON_OFFSET_FILL)
          gl.polygonOffset(1, 2)
          gl.uniform1f(fleshP.u.uSheet, 0.0)
          gl.uniform1i(fleshP.u.uMovers, MOVERS)
          gl.bindVertexArray(bodyVao)
          gl.drawElements(gl.TRIANGLES, IN, gl.UNSIGNED_SHORT, 0)
          gl.disable(gl.POLYGON_OFFSET_FILL)
        }

        // PASS 2: Pure monochrome points of light (depth-occluded, additive)
        gl.depthMask(false)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE)
        setUniforms(dustP, t, aspect, pxScale, breath, mouthVal, eyeX, eyeY, headPose, bodyVec)
        gl.bindVertexArray(grainVao)
        gl.drawArrays(gl.POINTS, 0, GN)
        gl.disable(gl.BLEND)
        gl.disable(gl.DEPTH_TEST)
        gl.bindVertexArray(null)

        // Blit MSAA -> full texture, then 2-scale separable Gaussian bloom
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multi.f)
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, full.f)
        gl.blitFramebuffer(0, 0, hCanvas.width, hCanvas.height, 0, 0, hCanvas.width, hCanvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST)

        for (const [to, from, dx, dy, cut] of [
          [bA, full, 1, 0, 0.25], [bB, bA, 0, 1, 0],
          [bC, bB, 1, 0, 0], [bD, bC, 0, 1, 0],
          [bC, bD, 2, 0, 0], [bD, bC, 0, 2, 0],
        ]) {
          bindPass(to, blurP)
          gl.uniform1i(blurP.u.tex, bindTex(0, from))
          gl.uniform2f(blurP.u.dir, dx / to.w, dy / to.h)
          gl.uniform1f(blurP.u.cut, cut || -9)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        }

        // FINAL composite to transparent hero canvas
        bindPass(null, finalP)
        gl.uniform1i(finalP.u.tex, bindTex(0, full))
        gl.uniform1i(finalP.u.glow, bindTex(1, bB))
        gl.uniform1i(finalP.u.wide, bindTex(2, bD))
        gl.uniform1f(finalP.u.tall, hCanvas.height)
        gl.uniform1f(finalP.u.uTime, t)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

        window.__sachinHoloReady = formVal >= 0.99
        if (!greetFired && formVal >= 0.99) {
          greetFired = true
          if (typeof startSachinGreeting === 'function') startSachinGreeting()
        }
        if (!reduced) requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
      return true
    }

    Promise.all([
      fetch('/assets/data/sachin-head3d.bin').then(r => {
        if (!r.ok) throw new Error('head3d HTTP ' + r.status)
        return r.arrayBuffer()
      }),
      fetch('/assets/data/sachin-lipsync.json').then(r => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([buf, lip]) => {
        lipsyncData = lip
        initHolo(buf)
      })
      .catch(err => console.warn('3D hologram load failed', err))
  }
})()
