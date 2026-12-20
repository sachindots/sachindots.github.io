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
      'Systems Builder & Engineer',
      'AI-Native Product Architect',
      'ML Evaluation & Security Builder',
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

  // 7. Speaking monochrome avatar audio players (mutual exclusion)
  const avatarBtns = Array.from(document.querySelectorAll('[data-avatar-audio]'))
  if (avatarBtns.length) {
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
        if (label) label.textContent = activeBtn.getAttribute('data-label-idle') || 'Hear intro'
        activeBtn.setAttribute('aria-pressed', 'false')
      }
      window.__sachinSpeaking = false
      activeAudio = null
      activeBtn = null
      activeCard = null
    }

    avatarBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', 'false')
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-avatar-audio')
        const audio = document.getElementById(id)
        const card = btn.closest('[data-avatar-card]')
        if (!audio) return
        if (activeBtn === btn && !audio.paused) {
          resetActive()
          return
        }
        resetActive()
        activeAudio = audio
        activeBtn = btn
        activeCard = card
        window.__sachinSpeaking = id === 'sachin-intro-audio'
        const label = btn.querySelector('.holo-label')
        if (card) card.classList.add('is-speaking')
        if (label) label.textContent = btn.getAttribute('data-label-stop') || 'Stop'
        btn.setAttribute('aria-pressed', 'true')
        audio.onended = resetActive
        audio.onerror = resetActive
        try {
          await audio.play()
        } catch {
          resetActive()
        }
      })
    })
  }

  // 8. Live WebGL 3D pure monochrome floating particle hologram (#sachin-hologram-canvas)
  const hCanvas = document.getElementById('sachin-hologram-canvas')
  if (hCanvas) {
    let targetRotX = 0.0
    let targetRotY = 0.08
    let rotX = 0.0
    let rotY = 0.08
    let speakAmp = 0.0

    if (!reduced) {
      hCanvas.addEventListener('pointermove', e => {
        const r = hCanvas.getBoundingClientRect()
        const nx = (e.clientX - r.left) / r.width - 0.5
        const ny = (e.clientY - r.top) / r.height - 0.5
        targetRotX = nx * 0.55
        targetRotY = 0.08 + ny * 0.34
      }, { passive: true })
      hCanvas.addEventListener('pointerleave', () => {
        targetRotX = 0.0
        targetRotY = 0.08
      }, { passive: true })
    }

    function parseCloud(buf) {
      const dv = new DataView(buf)
      const count = Math.floor(buf.byteLength / 8)
      const arr = new Float32Array(count * 6) // x, y, z, bright, kind, seed
      let s = 1337
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
      for (let i = 0; i < count; i++) {
        const off = i * 8
        arr[i * 6 + 0] = dv.getInt16(off, true) / 10000
        arr[i * 6 + 1] = dv.getInt16(off + 2, true) / 10000
        arr[i * 6 + 2] = dv.getInt16(off + 4, true) / 10000
        arr[i * 6 + 3] = dv.getUint8(off + 6) / 255
        arr[i * 6 + 4] = dv.getUint8(off + 7)
        arr[i * 6 + 5] = rnd()
      }
      return { count, arr }
    }

    function renderWebGL(cloud) {
      const gl = hCanvas.getContext('webgl', { alpha: true, antialias: false, preserveDrawingBuffer: true })
      if (!gl) return false

      const vs = `
        attribute vec3 aPos;
        attribute float aBright;
        attribute float aKind;
        attribute float aSeed;
        uniform float uTime, uAspect, uDpr, uSpeak;
        uniform vec2 uRot;
        varying float vAlpha;
        varying float vGlow;
        void main() {
          vec3 p = aPos;
          float isBust = step(aKind, 0.5);
          float isMist = step(0.5, aKind) * step(aKind, 1.5);
          float isRing = step(1.5, aKind);

          // Gentle floating levitation for head cloud
          float floatY = sin(uTime * 1.15) * 0.032 * (isBust + isMist);
          p.y += floatY;

          // Subtle organic drift & breathing shimmer
          float breath = sin(uTime * 1.8 + aSeed * 19.0);
          p += vec3(
            sin(uTime * 0.9 + aSeed * 37.0),
            cos(uTime * 1.1 + aSeed * 29.0),
            sin(uTime * 0.7 + aSeed * 43.0)
          ) * (0.0045 * isBust + 0.022 * isMist);

          // Rising ethereal mist particles
          if (isMist > 0.5) {
            p.y += mod(uTime * 0.065 + aSeed * 0.6, 0.48) - 0.24;
          }

          // Speaking resonance across hologram particles (subtle mouth/face energy)
          float speakPulse = uSpeak * isBust * (0.006 + 0.014 * abs(sin(uTime * 13.0 + aSeed * 25.0)));
          p.z += speakPulse * (0.5 + 0.5 * breath);

          // Rotate rings smoothly around Y axis
          if (isRing > 0.5) {
            float ra = uTime * (0.28 + uSpeak * 0.35);
            float cr = cos(ra), sr = sin(ra);
            p.xz = vec2(cr * p.x + sr * p.z, -sr * p.x + cr * p.z);
          }

          // Camera parallax + gentle autonomous sway
          float yaw = uRot.x + sin(uTime * 0.55) * 0.16;
          float pitch = uRot.y + 0.14;
          float cy = cos(yaw), sy = sin(yaw);
          float cx = cos(pitch), sx = sin(pitch);
          p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
          p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);

          float d = 2.65 - p.z;
          vec2 q = p.xy * 1.86 / d;
          gl_Position = vec4(q.x / uAspect, q.y + 0.08, 0.0, 1.0);

          // Gentle upward-sweeping pure-white holographic scan band (no blown-out clump)
          float bandY = mod(uTime * 0.34, 2.2) - 1.1;
          float band = smoothstep(0.22, 0.0, abs(aPos.y - bandY));

          float depth = clamp((p.z + 0.85) / 1.45, 0.25, 1.0);
          float basePt = mix(1.3, 2.5, aBright * isBust + 0.20 * isRing) * uDpr / d;
          gl_PointSize = clamp(basePt + band * 0.45 * uDpr + uSpeak * isBust * 0.35 * uDpr, 1.0, 4.2);

          vGlow = clamp(band * 0.38 + uSpeak * 0.22 * isBust, 0.0, 1.0);
          vAlpha = aBright * depth * (isMist > 0.5 ? 0.42 : (isRing > 0.5 ? 0.65 : 0.68)) * (1.0 + band * 0.32 + uSpeak * 0.18 * isBust);
        }
      `
      const fs = `
        precision mediump float;
        varying float vAlpha;
        varying float vGlow;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float soft = pow(1.0 - d * d, 1.45);
          // STRICT pure monochrome white/silver/grey — ZERO colors or skin tones
          float lum = mix(0.76, 1.0, vGlow);
          float a = soft * vAlpha;
          gl_FragColor = vec4(vec3(lum) * a, a);
        }
      `
      function compile(type, src) {
        const sh = gl.createShader(type)
        gl.shaderSource(sh, src)
        gl.compileShader(sh)
        return sh
      }
      const prog = gl.createProgram()
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs))
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false
      gl.useProgram(prog)

      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, cloud.arr, gl.STATIC_DRAW)

      const stride = 24
      const locPos = gl.getAttribLocation(prog, 'aPos')
      const locB = gl.getAttribLocation(prog, 'aBright')
      const locK = gl.getAttribLocation(prog, 'aKind')
      const locS = gl.getAttribLocation(prog, 'aSeed')
      gl.enableVertexAttribArray(locPos); gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, stride, 0)
      gl.enableVertexAttribArray(locB); gl.vertexAttribPointer(locB, 1, gl.FLOAT, false, stride, 12)
      gl.enableVertexAttribArray(locK); gl.vertexAttribPointer(locK, 1, gl.FLOAT, false, stride, 16)
      gl.enableVertexAttribArray(locS); gl.vertexAttribPointer(locS, 1, gl.FLOAT, false, stride, 20)

      const uTime = gl.getUniformLocation(prog, 'uTime')
      const uAspect = gl.getUniformLocation(prog, 'uAspect')
      const uDpr = gl.getUniformLocation(prog, 'uDpr')
      const uRot = gl.getUniformLocation(prog, 'uRot')
      const uSpeak = gl.getUniformLocation(prog, 'uSpeak')

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.clearColor(0, 0, 0, 1)

      let dpr = 1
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

      function draw(ms) {
        const t = reduced ? 0.6 : ms / 1000
        rotX += (targetRotX - rotX) * 0.08
        rotY += (targetRotY - rotY) * 0.08
        const goalSpeak = window.__sachinSpeaking ? 1.0 : 0.0
        speakAmp += (goalSpeak - speakAmp) * 0.12

        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform1f(uTime, t)
        gl.uniform1f(uAspect, hCanvas.width / Math.max(1, hCanvas.height))
        gl.uniform1f(uDpr, dpr)
        gl.uniform2f(uRot, rotX, rotY)
        gl.uniform1f(uSpeak, speakAmp)
        gl.drawArrays(gl.POINTS, 0, cloud.count)
        window.__sachinHoloReady = true
        if (!reduced) requestAnimationFrame(draw)
      }
      requestAnimationFrame(draw)
      return true
    }

    function renderFallback2D(cloud) {
      const ctx = hCanvas.getContext('2d')
      if (!ctx) return
      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        hCanvas.width = Math.max(1, Math.round(hCanvas.clientWidth * dpr))
        hCanvas.height = Math.max(1, Math.round(hCanvas.clientHeight * dpr))
      }
      resize()
      window.addEventListener('resize', resize, { passive: true })
      function draw(ms) {
        const t = reduced ? 0.6 : ms / 1000
        const W = hCanvas.width, H = hCanvas.height
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, W, H)
        const yaw = Math.sin(t * 0.55) * 0.16
        const cy = Math.cos(yaw), sy = Math.sin(yaw)
        const cx = Math.cos(0.22), sx = Math.sin(0.22)
        for (let i = 0; i < cloud.count; i += 2) {
          const base = i * 6
          let x = cloud.arr[base], y = cloud.arr[base + 1], z = cloud.arr[base + 2]
          const b = cloud.arr[base + 3]
          const rx = cy * x + sy * z, rz0 = -sy * x + cy * z
          const ry = cx * y - sx * rz0, rz = sx * y + cx * rz0
          const d = 2.65 - rz
          const sxp = W * 0.5 + (rx * 0.72 / d) * H
          const syp = H * 0.48 - (ry * 0.72 / d) * H
          const lum = Math.round(180 + b * 75)
          ctx.fillStyle = `rgba(${lum},${lum},${lum},${(b * 0.75).toFixed(2)})`
          ctx.fillRect(sxp, syp, 2, 2)
        }
        window.__sachinHoloReady = true
        if (!reduced) requestAnimationFrame(draw)
      }
      requestAnimationFrame(draw)
    }

    fetch('/assets/data/sachin-cloud.bin')
      .then(r => r.arrayBuffer())
      .then(buf => {
        const cloud = parseCloud(buf)
        if (!renderWebGL(cloud)) renderFallback2D(cloud)
      })
      .catch(err => console.warn('hologram load failed', err))
  }
})()
