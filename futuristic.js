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

  // 8. True 3D Dual-Layer WebGL Volumetric Monochrome Hologram (#sachin-hologram-canvas)
  const hCanvas = document.getElementById('sachin-hologram-canvas')
  const holoStatusText = document.querySelector('#holo-status span')
  if (hCanvas) {
    let targetRotX = 0.0
    let targetRotY = 0.0
    let rotX = 0.0
    let rotY = 0.0
    let speakAmp = 0.0
    let mouthAmp = 0.0
    let blinkAmp = 0.0
    let browAmp = 0.0
    let noticeAmp = 0.0
    let noticeTimer = 0.0
    let greetFired = false
    let lipsyncData = null
    let nextBlinkAt = 2.6 + Math.random() * 1.4
    let blinkStartAt = -10.0
    let doubleBlinkPending = false
    let debugPose = null

    window.__sachinRot = { x: 0, y: 0 }
    window.__sachinPos = { x: 0, y: 0 }
    window.__sachinDebugPose = (yaw, pitch, mouth, blink) => {
      if (yaw === null || yaw === undefined) debugPose = null
      else debugPose = { yaw: +yaw, pitch: +(pitch || 0), mouth: mouth !== undefined ? +mouth : null, blink: blink !== undefined ? +blink : null }
    }

    // Clicking the hologram canvas replays Sachin's greeting anytime
    hCanvas.addEventListener('click', () => {
      if (typeof playSachinAudio === 'function') {
        greetConsumed = true
        playSachinAudio()
      }
    })

    if (!reduced) {
      // Track visitor across the ENTIRE viewport so the 3D head & eyes turn to "see" them
      window.addEventListener('pointermove', e => {
        const r = hCanvas.getBoundingClientRect()
        const cx = r.left + r.width * 0.5
        const cy = r.top + r.height * 0.48
        const dx = (e.clientX - cx) / Math.max(220, window.innerWidth * 0.42)
        const dy = (e.clientY - cy) / Math.max(220, window.innerHeight * 0.42)
        targetRotX = Math.max(-0.58, Math.min(0.58, dx * 0.58))
        targetRotY = Math.max(-0.32, Math.min(0.32, dy * 0.32))
        noticeTimer = 2.2
      }, { passive: true })
      window.addEventListener('pointerleave', () => {
        targetRotX = 0.0
        targetRotY = 0.0
      }, { passive: true })
    }

    function parseSH3D(buf) {
      const dv = new DataView(buf)
      const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3))
      if (magic !== 'SH3D') throw new Error('Invalid SH3D header: ' + magic)
      const nVerts = dv.getUint32(4, true)
      const nIndices = dv.getUint32(8, true)
      const nMorphs = dv.getUint32(12, true)
      const nGrains = dv.getUint32(16, true)
      const eyeL = [dv.getFloat32(20, true), dv.getFloat32(24, true), dv.getFloat32(28, true)]
      const eyeR = [dv.getFloat32(32, true), dv.getFloat32(36, true), dv.getFloat32(40, true)]
      const eyeRadius = dv.getFloat32(44, true)
      let off = 48

      const basePos = new Float32Array(nVerts * 3)
      const baseNorm = new Float32Array(nVerts * 3)
      const parts = new Float32Array(nVerts)
      const tones = new Float32Array(nVerts)
      const fades = new Float32Array(nVerts)
      for (let i = 0; i < nVerts; i++) {
        basePos[i * 3 + 0] = dv.getInt16(off, true) / 8192
        basePos[i * 3 + 1] = dv.getInt16(off + 2, true) / 8192
        basePos[i * 3 + 2] = dv.getInt16(off + 4, true) / 8192
        baseNorm[i * 3 + 0] = dv.getInt8(off + 6) / 127
        baseNorm[i * 3 + 1] = dv.getInt8(off + 7) / 127
        baseNorm[i * 3 + 2] = dv.getInt8(off + 8) / 127
        parts[i] = dv.getUint8(off + 9)
        tones[i] = dv.getUint8(off + 10) / 255
        fades[i] = dv.getUint8(off + 11) / 255
        off += 12
      }

      const indices = new Uint16Array(buf, off, nIndices)
      off += nIndices * 2

      const morphs = {}
      for (let m = 0; m < nMorphs; m++) {
        let name = ''
        for (let k = 0; k < 8; k++) {
          const ch = dv.getUint8(off + k)
          if (ch !== 0) name += String.fromCharCode(ch)
        }
        const scale = dv.getFloat32(off + 8, true)
        const count = dv.getUint32(off + 12, true)
        off += 16
        const ids = new Uint16Array(count)
        for (let i = 0; i < count; i++) ids[i] = dv.getUint16(off + i * 2, true)
        off += count * 2
        const deltas = new Float32Array(count * 3)
        for (let i = 0; i < count * 3; i++) {
          deltas[i] = (dv.getInt16(off + i * 2, true) / 32767) * scale
        }
        off += count * 6
        morphs[name] = { count, ids, deltas }
      }

      // Grains: 12 bytes each -> unpack into typed arrays for fast barycentric updates
      const gV0 = new Uint16Array(nGrains)
      const gV1 = new Uint16Array(nGrains)
      const gV2 = new Uint16Array(nGrains)
      const gW0 = new Float32Array(nGrains)
      const gW1 = new Float32Array(nGrains)
      const gW2 = new Float32Array(nGrains)
      const gBright = new Float32Array(nGrains)
      const gSeed = new Float32Array(nGrains)
      const gKind = new Float32Array(nGrains)
      for (let i = 0; i < nGrains; i++) {
        const a = dv.getUint16(off, true)
        const b = dv.getUint16(off + 2, true)
        const c = dv.getUint16(off + 4, true)
        const w1 = dv.getUint8(off + 6) / 255
        const w2 = dv.getUint8(off + 7) / 255
        const w0 = Math.max(0, 1 - w1 - w2)
        gV0[i] = a; gV1[i] = b; gV2[i] = c
        gW0[i] = w0; gW1[i] = w1; gW2[i] = w2
        gBright[i] = dv.getUint8(off + 8) / 255
        gSeed[i] = dv.getUint8(off + 9) / 255
        gKind[i] = dv.getUint8(off + 10)
        off += 12
      }

      // Mark which vertices ever move under any morph (so we only recompute moving grains each frame!)
      const isDynamic = new Uint8Array(nVerts)
      for (const key in morphs) {
        const ids = morphs[key].ids
        for (let i = 0; i < ids.length; i++) isDynamic[ids[i]] = 1
      }
      const dynGrainIdx = []
      for (let i = 0; i < nGrains; i++) {
        if (gKind[i] === 0 && (isDynamic[gV0[i]] || isDynamic[gV1[i]] || isDynamic[gV2[i]])) {
          dynGrainIdx.push(i)
        }
      }

      return {
        nVerts, nIndices, nGrains, eyeL, eyeR, eyeRadius,
        basePos, baseNorm, parts, tones, fades, indices, morphs,
        gV0, gV1, gV2, gW0, gW1, gW2, gBright, gSeed, gKind,
        dynGrainIdx: new Uint32Array(dynGrainIdx),
      }
    }

    function sampleVisemes(t) {
      const z = { jaw: 0, wide: 0, round: 0, press: 0, lift: 0, voice: 0 }
      if (!window.__sachinSpeaking || !sachinAudio || sachinAudio.paused) return z
      if (lipsyncData && Array.isArray(lipsyncData.frames) && lipsyncData.frames.length > 0) {
        const fps = lipsyncData.fps || 40
        const pos = sachinAudio.currentTime * fps
        const idx = Math.floor(pos)
        if (idx < 0 || idx >= lipsyncData.frames.length) return z
        const fA = lipsyncData.frames[idx]
        const fB = lipsyncData.frames[Math.min(lipsyncData.frames.length - 1, idx + 1)]
        const frac = pos - idx
        if (Array.isArray(fA)) {
          const lerp = k => (fA[k] + (fB[k] - fA[k]) * frac) / 100
          return { jaw: lerp(0), wide: lerp(1), round: lerp(2), press: lerp(3), lift: lerp(4), voice: lerp(5) }
        }
        const m = (fA + (fB - fA) * frac) / 100
        return { jaw: m, wide: m * 0.25, round: m * 0.2, press: 0, lift: m * 0.3, voice: m }
      }
      const w = Math.max(0, 0.5 + 0.5 * Math.sin(t * 11.2) * Math.sin(t * 3.1))
      return { jaw: w * 0.78, wide: w * 0.2, round: (1 - w) * 0.25, press: 0, lift: w * 0.22, voice: w }
    }

    function sampleBlink(t) {
      if (reduced) return 0.0
      if (t >= nextBlinkAt) {
        blinkStartAt = t
        if (doubleBlinkPending) {
          doubleBlinkPending = false
          nextBlinkAt = t + 3.0 + Math.random() * 1.4
        } else if (Math.random() < 0.25) {
          doubleBlinkPending = true
          nextBlinkAt = t + 0.24
        } else {
          nextBlinkAt = t + 3.0 + Math.random() * 1.6
        }
      }
      const elapsed = t - blinkStartAt
      const dur = 0.16
      if (elapsed >= 0.0 && elapsed <= dur) {
        return Math.sin((elapsed / dur) * Math.PI)
      }
      return 0.0
    }

    function renderWebGL(head) {
      const gl = hCanvas.getContext('webgl', { alpha: true, antialias: true, depth: true, preserveDrawingBuffer: true })
      if (!gl) return false

      const commonRot = `
        vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
        vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
        vec3 rotZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
        vec4 projectH(vec3 p, float aspect, float dist) {
          float fov = 2.02;
          float zCam = dist - p.z;
          float x = (p.x * fov / zCam) / aspect;
          float y = (p.y * fov / zCam);
          float zNdc = clamp((-p.z) / 2.2, -0.98, 0.98);
          return vec4(x, y, zNdc, 1.0);
        }
      `

      const meshVS = `
        attribute vec3 aPos;
        attribute vec3 aNorm;
        attribute float aPart;
        attribute float aTone;
        attribute float aFade;
        uniform float uAspect, uRoll, uYaw, uPitch, uDist;
        uniform vec3 uBob;
        varying vec3 vNorm;
        varying vec3 vLocalNorm;
        varying vec3 vViewPos;
        varying float vPart;
        varying float vTone;
        varying float vFade;
        varying float vWorldY;
        ${commonRot}
        void main() {
          vec3 p = rotZ(aPos, uRoll);
          p = rotY(p, uYaw);
          p = rotX(p, uPitch);
          p += uBob;

          vec3 n = rotZ(aNorm, uRoll);
          n = rotY(n, uYaw);
          n = rotX(n, uPitch);

          vNorm = normalize(n);
          vLocalNorm = normalize(aNorm);
          vViewPos = vec3(0.0, 0.0, uDist) - p;
          vPart = aPart;
          vTone = aTone;
          vFade = aFade;
          vWorldY = aPos.y;
          gl_Position = projectH(p, uAspect, uDist);
        }
      `

      const meshFS = `
        precision mediump float;
        uniform float uTime, uSpeak, uIntro;
        uniform vec3 uEyeFwd;
        varying vec3 vNorm;
        varying vec3 vLocalNorm;
        varying vec3 vViewPos;
        varying float vPart;
        varying float vTone;
        varying float vFade;
        varying float vWorldY;
        void main() {
          vec3 N = normalize(vNorm);
          vec3 V = normalize(vViewPos);
          if (!gl_FrontFacing) N = -N;

          float ndv = max(0.0, dot(N, V));
          float fresnel = pow(1.0 - ndv, 2.35);
          float rimEdge = pow(1.0 - ndv, 3.8);

          // Dramatic sculptural key light + subtle opposite rim (pure monochrome silver/white!)
          vec3 L1 = normalize(vec3(0.46, 0.56, 0.68));
          vec3 L2 = normalize(vec3(-0.72, 0.22, 0.52));
          float diff1 = max(0.0, dot(N, L1));
          float diff2 = max(0.0, dot(N, L2)) * 0.28;
          vec3 H1 = normalize(L1 + V);
          float spec = pow(max(0.0, dot(N, H1)), 34.0);

          float lum = 0.0;
          float alpha = vFade * (0.45 + 0.50 * uIntro);

          if (vPart > 0.5 && vPart < 2.5) {
            // Separate eyeball mesh: pure monochrome sclera + crisp dark limbus + silver iris + dark pupil + glint!
            float ang = max(0.0, dot(normalize(vLocalNorm), normalize(uEyeFwd)));
            float iris = smoothstep(0.865, 0.885, ang);
            float limbus = smoothstep(0.850, 0.872, ang) * (1.0 - smoothstep(0.884, 0.905, ang));
            float pupil = smoothstep(0.954, 0.968, ang);
            float radial = 0.78 + 0.22 * sin(atan(vLocalNorm.y - uEyeFwd.y, vLocalNorm.x - uEyeFwd.x) * 26.0);
            float sclera = 0.58 + 0.36 * diff1 + 0.14 * fresnel;
            float irisLum = (0.28 + 0.26 * radial + 0.18 * diff1) * (1.0 - limbus * 0.78);
            lum = mix(sclera, irisLum, iris);
            lum = mix(lum, 0.03, pupil);
            float glint = smoothstep(0.992, 0.998, max(0.0, dot(normalize(vLocalNorm), normalize(vec3(0.28, 0.34, 0.90)))));
            lum = min(1.0, lum + glint * 0.95 + spec * 0.28);
            alpha = 0.98 * uIntro;
          } else if (vPart > 2.5 && vPart < 3.5) {
            // Separate hair mesh: deep charcoal core with sculptural silver strand highlights & Fresnel halo
            float shade = 0.12 + 0.78 * diff1 + diff2;
            lum = (0.04 + 0.28 * vTone) * shade + fresnel * 0.62 + rimEdge * 0.25 + spec * 0.34 * vTone;
            alpha = vFade * (0.78 + 0.20 * fresnel) * uIntro;
          } else {
            // Skin + lips + brows + mustache + mouth cavity — ALL smoothly shaded via vTone (ZERO triangle seams!)
            float cavity = 1.0 - smoothstep(0.10, 0.26, vTone);
            float shade = 0.06 + 0.72 * diff1 + diff2;
            float skinLum = shade * (0.14 + 0.84 * vTone) + fresnel * (0.68 * (1.0 - cavity * 0.95)) + rimEdge * (0.28 * (1.0 - cavity)) + spec * (0.22 * vTone);
            lum = mix(skinLum, 0.02, cavity * 0.96);
            alpha = mix(vFade * (0.62 + 0.34 * fresnel) * uIntro, 0.98 * uIntro, cavity);
          }

          // Subtle holographic scanlines + gentle upward luminous sweep
          float micro = 0.92 + 0.08 * sin(gl_FragCoord.y * 1.6 - uTime * 2.8);
          float bandY = fract(uTime * 0.22) * 2.2 - 1.1;
          float sweep = smoothstep(0.09, 0.0, abs(vWorldY - bandY)) * smoothstep(0.12, 0.28, vTone);
          lum = lum * micro + sweep * (0.18 + 0.08 * uSpeak);

          lum = clamp(lum, 0.0, 1.0);
          gl_FragColor = vec4(vec3(lum), clamp(alpha, 0.0, 1.0));
        }
      `

      const grainVS = `
        attribute vec3 aPos;
        attribute vec3 aNorm;
        attribute float aBright;
        attribute float aSeed;
        attribute float aKind;
        uniform float uTime, uAspect, uDpr, uRoll, uYaw, uPitch, uDist, uSpeak, uMouth, uIntro;
        uniform vec3 uBob;
        varying float vAlpha;
        varying float vLight;
        varying float vSeed;
        varying float vKind;
        ${commonRot}
        void main() {
          float isHalo = step(0.5, aKind) * step(aKind, 1.5);
          float isPulse = step(1.5, aKind);
          float isSurf = 1.0 - step(0.5, aKind);
          vec3 p = aPos;
          float light = 0.0;
          float alpha = 1.0;

          if (isHalo > 0.5) {
            // 3 delicate tilted counter-rotating 3D orbital rings around the floating head
            float k = floor(fract(aSeed * 19.37) * 3.0);
            float speed = (0.50 + k * 0.16) * (k == 1.0 ? -1.0 : 1.0);
            float an = fract(aSeed * 73.11) * 6.28318 + uTime * speed;
            float r = 0.96 + k * 0.10;
            vec3 h = vec3(cos(an) * r, sin(an) * r * (k == 0.0 ? 0.22 : 0.42), sin(an) * r * 0.85);
            if (k == 2.0) h = vec3(h.y * 1.04, h.x * 0.92, h.z);
            p = rotY(rotX(h, 0.15), uYaw * 0.35);
            light = 0.25 + 0.75 * smoothstep(0.75, 1.0, fract(an * 0.3183 - uTime * 0.32));
            alpha = (0.28 + 0.42 * light) * uIntro;
          } else if (isPulse > 0.5) {
            // Subtle expanding vocal energy rings radiating below the neck while speaking
            float phase = fract(uTime * 0.78 + floor(aSeed * 2.0) * 0.5);
            float pr = 0.36 + phase * 0.90;
            float an = aSeed * 6.28318 + uTime * 0.55;
            p = vec3(cos(an) * pr, -0.78 + phase * 0.14, sin(an) * pr);
            alpha = (1.0 - phase) * (uSpeak * 0.58 + uMouth * 0.30) * uIntro;
            light = 0.8;
          } else {
            // Surface light-grains riding on the 3D triangles (+0.008 normal offset avoids Z-fighting!)
            p += aNorm * 0.008;
            p = rotZ(p, uRoll);
            p = rotY(p, uYaw);
            p = rotX(p, uPitch);
            p += uBob;

            float shimmer = 0.70 + 0.30 * sin(uTime * 2.5 + aSeed * 43.0);
            float bandY = fract(uTime * 0.22) * 2.2 - 1.1;
            light = smoothstep(0.09, 0.0, abs(aPos.y - bandY)) * 0.85 + uSpeak * 0.16;
            alpha = aBright * shimmer * (0.42 + 0.34 * light) * uIntro;
          }

          // Smooth arrival convergence on initial load
          vec3 far = normalize(vec3(sin(aSeed * 311.0), cos(aSeed * 173.0), sin(aSeed * 517.0))) * 2.4;
          float arrive = clamp(uIntro * 1.45 - fract(aSeed * 11.3) * 0.45, 0.0, 1.0);
          arrive = 1.0 - pow(1.0 - arrive, 3.0);
          p = mix(far, p, arrive);

          gl_Position = projectH(p, uAspect, uDist);
          float d = max(1.0, uDist - p.z);
          float sz = isSurf > 0.5 ? mix(1.05, 2.05, aBright) : (isHalo > 0.5 ? 1.40 : 1.85);
          gl_PointSize = clamp(uDpr * (sz + light * 0.48) * 2.55 / d, 1.0, 3.5);

          vSeed = aSeed;
          vLight = clamp(light, 0.0, 1.0);
          vKind = aKind;
          vAlpha = clamp(alpha, 0.0, 0.92);
        }
      `

      const grainFS = `
        precision mediump float;
        varying float vAlpha;
        varying float vLight;
        varying float vSeed;
        varying float vKind;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float lum = mix(0.84, 1.0, vLight);
          float a = smoothstep(1.0, 0.16, d) * vAlpha;
          gl_FragColor = vec4(vec3(lum), a);
        }
      `

      function compile(type, src) {
        const sh = gl.createShader(type)
        gl.shaderSource(sh, src)
        gl.compileShader(sh)
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.warn('shader compile:', gl.getShaderInfoLog(sh))
        }
        return sh
      }
      function makeProg(vs, fs) {
        const p = gl.createProgram()
        gl.attachShader(p, compile(gl.VERTEX_SHADER, vs))
        gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs))
        gl.linkProgram(p)
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          console.warn('program link:', gl.getProgramInfoLog(p))
          return null
        }
        return p
      }

      const meshProg = makeProg(meshVS, meshFS)
      const grainProg = makeProg(grainVS, grainFS)
      if (!meshProg || !grainProg) return false

      // Dynamic CPU vertex array updated by MakeHuman facial morphs
      const curPos = new Float32Array(head.basePos)
      const meshPosBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, meshPosBuf)
      gl.bufferData(gl.ARRAY_BUFFER, curPos, gl.DYNAMIC_DRAW)

      const meshNormBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, meshNormBuf)
      gl.bufferData(gl.ARRAY_BUFFER, head.baseNorm, gl.STATIC_DRAW)

      const meshPartBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, meshPartBuf)
      gl.bufferData(gl.ARRAY_BUFFER, head.parts, gl.STATIC_DRAW)

      const meshToneBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, meshToneBuf)
      gl.bufferData(gl.ARRAY_BUFFER, head.tones, gl.STATIC_DRAW)

      const meshFadeBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, meshFadeBuf)
      gl.bufferData(gl.ARRAY_BUFFER, head.fades, gl.STATIC_DRAW)

      const idxBuf = gl.createBuffer()
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, head.indices, gl.STATIC_DRAW)

      // Grain buffers
      const gPos = new Float32Array(head.nGrains * 3)
      const gNorm = new Float32Array(head.nGrains * 3)
      function updateGrainIndex(i) {
        if (head.gKind[i] !== 0) return
        const a = head.gV0[i] * 3, b = head.gV1[i] * 3, c = head.gV2[i] * 3
        const w0 = head.gW0[i], w1 = head.gW1[i], w2 = head.gW2[i]
        gPos[i * 3 + 0] = curPos[a] * w0 + curPos[b] * w1 + curPos[c] * w2
        gPos[i * 3 + 1] = curPos[a + 1] * w0 + curPos[b + 1] * w1 + curPos[c + 1] * w2
        gPos[i * 3 + 2] = curPos[a + 2] * w0 + curPos[b + 2] * w1 + curPos[c + 2] * w2
        gNorm[i * 3 + 0] = head.baseNorm[a] * w0 + head.baseNorm[b] * w1 + head.baseNorm[c] * w2
        gNorm[i * 3 + 1] = head.baseNorm[a + 1] * w0 + head.baseNorm[b + 1] * w1 + head.baseNorm[c + 1] * w2
        gNorm[i * 3 + 2] = head.baseNorm[a + 2] * w0 + head.baseNorm[b + 2] * w1 + head.baseNorm[c + 2] * w2
      }
      for (let i = 0; i < head.nGrains; i++) updateGrainIndex(i)

      const gPosBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, gPosBuf)
      gl.bufferData(gl.ARRAY_BUFFER, gPos, gl.DYNAMIC_DRAW)

      const gNormBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, gNormBuf)
      gl.bufferData(gl.ARRAY_BUFFER, gNorm, gl.STATIC_DRAW)

      const gBrightBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, gBrightBuf)
      gl.bufferData(gl.ARRAY_BUFFER, head.gBright, gl.STATIC_DRAW)

      const gSeedBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, gSeedBuf)
      gl.bufferData(gl.ARRAY_BUFFER, head.gSeed, gl.STATIC_DRAW)

      const gKindBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, gKindBuf)
      gl.bufferData(gl.ARRAY_BUFFER, head.gKind, gl.STATIC_DRAW)

      // Attribute & uniform locations
      const mLoc = {
        aPos: gl.getAttribLocation(meshProg, 'aPos'),
        aNorm: gl.getAttribLocation(meshProg, 'aNorm'),
        aPart: gl.getAttribLocation(meshProg, 'aPart'),
        aTone: gl.getAttribLocation(meshProg, 'aTone'),
        aFade: gl.getAttribLocation(meshProg, 'aFade'),
        uAspect: gl.getUniformLocation(meshProg, 'uAspect'),
        uRoll: gl.getUniformLocation(meshProg, 'uRoll'),
        uYaw: gl.getUniformLocation(meshProg, 'uYaw'),
        uPitch: gl.getUniformLocation(meshProg, 'uPitch'),
        uDist: gl.getUniformLocation(meshProg, 'uDist'),
        uBob: gl.getUniformLocation(meshProg, 'uBob'),
        uTime: gl.getUniformLocation(meshProg, 'uTime'),
        uSpeak: gl.getUniformLocation(meshProg, 'uSpeak'),
        uIntro: gl.getUniformLocation(meshProg, 'uIntro'),
        uEyeFwd: gl.getUniformLocation(meshProg, 'uEyeFwd'),
      }
      const gLoc = {
        aPos: gl.getAttribLocation(grainProg, 'aPos'),
        aNorm: gl.getAttribLocation(grainProg, 'aNorm'),
        aBright: gl.getAttribLocation(grainProg, 'aBright'),
        aSeed: gl.getAttribLocation(grainProg, 'aSeed'),
        aKind: gl.getAttribLocation(grainProg, 'aKind'),
        uTime: gl.getUniformLocation(grainProg, 'uTime'),
        uAspect: gl.getUniformLocation(grainProg, 'uAspect'),
        uDpr: gl.getUniformLocation(grainProg, 'uDpr'),
        uRoll: gl.getUniformLocation(grainProg, 'uRoll'),
        uYaw: gl.getUniformLocation(grainProg, 'uYaw'),
        uPitch: gl.getUniformLocation(grainProg, 'uPitch'),
        uDist: gl.getUniformLocation(grainProg, 'uDist'),
        uBob: gl.getUniformLocation(grainProg, 'uBob'),
        uSpeak: gl.getUniformLocation(grainProg, 'uSpeak'),
        uMouth: gl.getUniformLocation(grainProg, 'uMouth'),
        uIntro: gl.getUniformLocation(grainProg, 'uIntro'),
      }

      // Smooth spring state for muscles
      const muscleNames = ['jaw', 'wide', 'round', 'press', 'lift', 'smile', 'blink_l', 'blink_r', 'brow_l', 'brow_r']
      const mCur = {}
      muscleNames.forEach(k => { mCur[k] = 0 })

      let dpr = 1
      let startMs = null
      let lastMs = null
      let gazeX = 0, gazeY = 0
      let hopX = 0, hopY = 0, nextHopAt = 1.2

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        const w = Math.max(1, Math.round(hCanvas.clientWidth * dpr))
        const h = Math.max(1, Math.round(hCanvas.clientHeight * dpr))
        if (hCanvas.width !== w || hCanvas.height !== h) {
          hCanvas.width = w
          hCanvas.height = h
        }
        gl.viewport(0, 0, hCanvas.width, hCanvas.height)
      }
      resize()
      window.addEventListener('resize', resize, { passive: true })

      function applyMorphs() {
        curPos.set(head.basePos)
        for (const name of muscleNames) {
          const w = mCur[name]
          if (w < 0.002) continue
          const mo = head.morphs[name]
          if (!mo) continue
          const ids = mo.ids, dl = mo.deltas
          for (let i = 0; i < mo.count; i++) {
            const v3 = ids[i] * 3
            curPos[v3 + 0] += w * dl[i * 3 + 0]
            curPos[v3 + 1] += w * dl[i * 3 + 1]
            curPos[v3 + 2] += w * dl[i * 3 + 2]
          }
        }
      }

      function draw(ms) {
        if (startMs === null) startMs = ms
        const dt = lastMs === null ? 0.016 : Math.min(0.05, (ms - lastMs) / 1000)
        lastMs = ms
        const t = reduced ? 2.4 : (ms - startMs) / 1000
        const intro = reduced ? 1.0 : Math.min(1.0, t / 1.15)

        rotX += (targetRotX - rotX) * 0.09
        rotY += (targetRotY - rotY) * 0.09
        if (noticeTimer > 0) noticeTimer = Math.max(0, noticeTimer - dt)
        const goalNotice = (noticeTimer > 0 || window.__sachinSpeaking) ? 1.0 : 0.0
        noticeAmp += (goalNotice - noticeAmp) * 0.08
        const goalSpeak = window.__sachinSpeaking ? 1.0 : 0.0
        speakAmp += (goalSpeak - speakAmp) * 0.14

        // Multi-viseme MakeHuman muscles driven by Achird audio
        const vis = sampleVisemes(t)
        const blink = (debugPose && debugPose.blink !== null) ? debugPose.blink : sampleBlink(t)
        const jawGoal = (debugPose && debugPose.mouth !== null) ? debugPose.mouth : Math.min(0.88, vis.jaw * 0.88)
        const wideGoal = (debugPose && debugPose.mouth !== null) ? 0.18 * debugPose.mouth : vis.wide * 0.75
        const roundGoal = (debugPose && debugPose.mouth !== null) ? 0.0 : vis.round * 0.72
        const pressGoal = (debugPose && debugPose.mouth !== null) ? 0.0 : vis.press * 0.85
        const liftGoal = (debugPose && debugPose.mouth !== null) ? 0.30 * debugPose.mouth : vis.lift * 0.65
        const smileGoal = Math.max(0.04, 0.16 + 0.05 * Math.sin(t * 0.45) - roundGoal * 0.14 - pressGoal * 0.12)
        const browGoal = Math.min(1.0, vis.voice * 0.55 + noticeAmp * 0.25 + (debugPose && debugPose.mouth !== null ? 0.25 : 0))

        const lerpRate = (cur, goal, spd) => cur + (goal - cur) * (1 - Math.exp(-spd * dt))
        mCur.jaw = debugPose && debugPose.mouth !== null ? jawGoal : lerpRate(mCur.jaw, jawGoal, 22)
        mCur.wide = lerpRate(mCur.wide, wideGoal, 24)
        mCur.round = lerpRate(mCur.round, roundGoal, 22)
        mCur.press = lerpRate(mCur.press, pressGoal, 36)
        mCur.lift = lerpRate(mCur.lift, liftGoal, 24)
        mCur.smile = lerpRate(mCur.smile, smileGoal, 7)
        mCur.blink_l = debugPose && debugPose.blink !== null ? blink : blink
        mCur.blink_r = mCur.blink_l
        mCur.brow_l = lerpRate(mCur.brow_l, browGoal, 10)
        mCur.brow_r = lerpRate(mCur.brow_r, browGoal * 0.92, 10)

        mouthAmp = Math.min(1.0, mCur.jaw + mCur.lift * 0.35)
        blinkAmp = blink
        browAmp = mCur.brow_l

        applyMorphs()
        for (let k = 0; k < head.dynGrainIdx.length; k++) {
          updateGrainIndex(head.dynGrainIdx[k])
        }

        // Upload morphed vertices & surface grains
        gl.bindBuffer(gl.ARRAY_BUFFER, meshPosBuf)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, curPos)
        gl.bindBuffer(gl.ARRAY_BUFFER, gPosBuf)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, gPos)

        // Subtle natural eye micro-saccades + gaze tracking visitor
        if (t >= nextHopAt) {
          nextHopAt = t + 0.7 + Math.random() * 1.4
          hopX = (Math.random() - 0.5) * 0.05
          hopY = (Math.random() - 0.5) * 0.035
        }
        const gxGoal = Math.max(-0.34, Math.min(0.34, rotX * 0.45 + hopX))
        const gyGoal = Math.max(-0.22, Math.min(0.22, -rotY * 0.35 + hopY))
        gazeX = lerpRate(gazeX, gxGoal, 20)
        gazeY = lerpRate(gazeY, gyGoal, 20)
        const eyeFwd = [
          Math.sin(gazeX) * Math.cos(gazeY),
          Math.sin(gazeY),
          Math.cos(gazeX) * Math.cos(gazeY),
        ]

        // Expressive 3D head turns + speaking cadence nod + gentle floating bob
        const autoYaw = Math.sin(t * 0.62) * 0.24 + Math.sin(t * 0.27) * 0.09
        const autoPitch = Math.sin(t * 0.44) * 0.06 - speakAmp * Math.sin(t * 4.0) * 0.045
        const roll = debugPose ? 0.0 : (Math.sin(t * 0.52) * 0.04 + speakAmp * Math.sin(t * 2.5) * 0.03)
        const yaw = debugPose ? debugPose.yaw : (rotX + autoYaw * (1.0 - noticeAmp * 0.35))
        const pitch = debugPose ? debugPose.pitch : (rotY + autoPitch)
        const bobX = debugPose ? 0.0 : Math.sin(t * 0.68) * 0.02
        const bobY = debugPose ? 0.0 : Math.sin(t * 1.35) * 0.035
        const dist = 2.68 - noticeAmp * 0.12

        window.__sachinRot = { x: rotX, y: rotY }
        window.__sachinPos = { x: bobX, y: bobY }
        window.__sachinMouth = mouthAmp
        window.__sachinBlink = blinkAmp

        if (holoStatusText) {
          const next = window.__sachinSpeaking
            ? 'SPEAKING'
            : (noticeTimer > 0 ? 'TRACKING VISITOR' : 'VISITOR DETECTED')
          if (holoStatusText.textContent !== next) holoStatusText.textContent = next
        }

        const aspect = hCanvas.width / Math.max(1, hCanvas.height)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

        // PASS 0: Depth-only pre-pass — guarantees ZERO X-ray bleed from inner mouth bag or eye sockets!
        gl.enable(gl.DEPTH_TEST)
        gl.depthMask(true)
        gl.depthFunc(gl.LEQUAL)
        gl.enable(gl.CULL_FACE)
        gl.cullFace(gl.BACK)
        gl.disable(gl.BLEND)
        gl.colorMask(false, false, false, false)

        gl.useProgram(meshProg)
        gl.bindBuffer(gl.ARRAY_BUFFER, meshPosBuf); gl.enableVertexAttribArray(mLoc.aPos); gl.vertexAttribPointer(mLoc.aPos, 3, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, meshNormBuf); gl.enableVertexAttribArray(mLoc.aNorm); gl.vertexAttribPointer(mLoc.aNorm, 3, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, meshPartBuf); gl.enableVertexAttribArray(mLoc.aPart); gl.vertexAttribPointer(mLoc.aPart, 1, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, meshToneBuf); gl.enableVertexAttribArray(mLoc.aTone); gl.vertexAttribPointer(mLoc.aTone, 1, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, meshFadeBuf); gl.enableVertexAttribArray(mLoc.aFade); gl.vertexAttribPointer(mLoc.aFade, 1, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)

        gl.uniform1f(mLoc.uAspect, aspect)
        gl.uniform1f(mLoc.uRoll, roll)
        gl.uniform1f(mLoc.uYaw, yaw)
        gl.uniform1f(mLoc.uPitch, pitch)
        gl.uniform1f(mLoc.uDist, dist)
        gl.uniform3f(mLoc.uBob, bobX, bobY, 0.0)
        gl.uniform1f(mLoc.uTime, t)
        gl.uniform1f(mLoc.uSpeak, speakAmp)
        gl.uniform1f(mLoc.uIntro, intro)
        gl.uniform3f(mLoc.uEyeFwd, eyeFwd[0], eyeFwd[1], eyeFwd[2])
        gl.drawElements(gl.TRIANGLES, head.nIndices, gl.UNSIGNED_SHORT, 0)

        // PASS 1: Closest-surface translucent 3D monochrome hologram mesh (zero internal ghosting!)
        gl.colorMask(true, true, true, true)
        gl.depthMask(false)
        gl.depthFunc(gl.EQUAL)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
        gl.drawElements(gl.TRIANGLES, head.nIndices, gl.UNSIGNED_SHORT, 0)

        // PASS 2: Shimmering 3D surface light-particles + halo rings + vocal pulse (occluded by head depth!)
        gl.disable(gl.CULL_FACE)
        gl.depthFunc(gl.LEQUAL)
        gl.depthMask(false)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE)

        gl.useProgram(grainProg)
        gl.bindBuffer(gl.ARRAY_BUFFER, gPosBuf); gl.enableVertexAttribArray(gLoc.aPos); gl.vertexAttribPointer(gLoc.aPos, 3, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, gNormBuf); gl.enableVertexAttribArray(gLoc.aNorm); gl.vertexAttribPointer(gLoc.aNorm, 3, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, gBrightBuf); gl.enableVertexAttribArray(gLoc.aBright); gl.vertexAttribPointer(gLoc.aBright, 1, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, gSeedBuf); gl.enableVertexAttribArray(gLoc.aSeed); gl.vertexAttribPointer(gLoc.aSeed, 1, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, gKindBuf); gl.enableVertexAttribArray(gLoc.aKind); gl.vertexAttribPointer(gLoc.aKind, 1, gl.FLOAT, false, 0, 0)

        gl.uniform1f(gLoc.uTime, t)
        gl.uniform1f(gLoc.uAspect, aspect)
        gl.uniform1f(gLoc.uDpr, dpr)
        gl.uniform1f(gLoc.uRoll, roll)
        gl.uniform1f(gLoc.uYaw, yaw)
        gl.uniform1f(gLoc.uPitch, pitch)
        gl.uniform1f(gLoc.uDist, dist)
        gl.uniform3f(gLoc.uBob, bobX, bobY, 0.0)
        gl.uniform1f(gLoc.uSpeak, speakAmp)
        gl.uniform1f(gLoc.uMouth, mouthAmp)
        gl.uniform1f(gLoc.uIntro, intro)
        gl.drawArrays(gl.POINTS, 0, head.nGrains)

        gl.depthMask(true)

        window.__sachinHoloReady = intro >= 0.99
        if (!greetFired && intro >= 0.99) {
          greetFired = true
          if (typeof startSachinGreeting === 'function') startSachinGreeting()
        }
        if (!reduced) requestAnimationFrame(draw)
      }
      requestAnimationFrame(draw)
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
        const head = parseSH3D(buf)
        if (!renderWebGL(head)) console.warn('WebGL unavailable for 3D hologram')
      })
      .catch(err => console.warn('3D hologram load failed', err))
  }
})()
