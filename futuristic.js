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

  // 7. Hero Dot hologram video controller (auto-speaks on arrival, muted loop after, click to replay)
  const heroVideo = document.getElementById('dot-hero-video')
  const heroCard = document.getElementById('meet-sachin')
  const holoStatusText = document.querySelector('#holo-status span')
  const dotLabBtn = document.querySelector('[data-avatar-audio="dot-intro-audio"]')
  const dotLabAudio = document.getElementById('dot-intro-audio')
  const dotLabCard = dotLabBtn ? dotLabBtn.closest('[data-avatar-card]') : null
  const tourVideo = document.querySelector('#arimaops video')

  window.__dotHeroReady = false
  window.__dotHeroSpeaking = false

  function setHeroUi(speaking) {
    window.__dotHeroSpeaking = !!speaking
    if (heroCard) heroCard.classList.toggle('is-speaking', !!speaking)
    if (holoStatusText) {
      holoStatusText.textContent = speaking ? 'SPEAKING' : "DOT · SACHIN'S ASSISTANT"
    }
  }

  function stopDotLabAudio() {
    if (dotLabAudio && !dotLabAudio.paused) {
      dotLabAudio.pause()
      dotLabAudio.currentTime = 0
    }
    if (dotLabCard) dotLabCard.classList.remove('is-speaking')
    if (dotLabBtn) {
      const lbl = dotLabBtn.querySelector('.holo-label')
      if (lbl) lbl.textContent = dotLabBtn.getAttribute('data-label-idle') || 'Hear Dot'
      dotLabBtn.setAttribute('aria-pressed', 'false')
    }
  }

  function quietHeroToLoop() {
    if (!heroVideo) return
    heroVideo.muted = true
    heroVideo.loop = true
    setHeroUi(false)
    heroVideo.play().catch(() => {})
  }

  if (dotLabBtn && dotLabAudio) {
    dotLabBtn.setAttribute('aria-pressed', 'false')
    dotLabBtn.addEventListener('click', async () => {
      if (!dotLabAudio.paused) {
        stopDotLabAudio()
        return
      }
      quietHeroToLoop()
      if (tourVideo && !tourVideo.paused) tourVideo.pause()
      if (dotLabCard) dotLabCard.classList.add('is-speaking')
      const lbl = dotLabBtn.querySelector('.holo-label')
      if (lbl) lbl.textContent = dotLabBtn.getAttribute('data-label-stop') || 'Stop'
      dotLabBtn.setAttribute('aria-pressed', 'true')
      dotLabAudio.onended = stopDotLabAudio
      dotLabAudio.onerror = stopDotLabAudio
      try {
        await dotLabAudio.play()
      } catch {
        stopDotLabAudio()
      }
    })
  }

  if (tourVideo) {
    tourVideo.addEventListener('play', () => {
      stopDotLabAudio()
      if (heroVideo && !heroVideo.muted) quietHeroToLoop()
    })
  }

  if (heroVideo) {
    let userUnlocked = false
    const fallbackEvents = ['pointerdown', 'keydown']
    const removeFallback = () => {
      fallbackEvents.forEach(ev => window.removeEventListener(ev, onFirstGesture))
    }

    const markReady = () => {
      if (heroVideo.readyState >= 2) window.__dotHeroReady = true
    }
    heroVideo.addEventListener('loadeddata', markReady)
    heroVideo.addEventListener('canplay', markReady)
    markReady()

    async function playHeroWithSound() {
      stopDotLabAudio()
      if (tourVideo && !tourVideo.paused) tourVideo.pause()
      heroVideo.loop = false
      heroVideo.muted = false
      heroVideo.currentTime = 0
      try {
        await heroVideo.play()
        userUnlocked = true
        removeFallback()
        setHeroUi(true)
        return true
      } catch {
        heroVideo.muted = true
        heroVideo.loop = true
        setHeroUi(false)
        heroVideo.play().catch(() => {})
        return false
      }
    }

    function onFirstGesture(e) {
      if (userUnlocked) { removeFallback(); return }
      if (e.target && e.target.closest && e.target.closest('[data-avatar-audio], #arimaops video, #dot-hero-video')) {
        userUnlocked = true
        removeFallback()
        return
      }
      playHeroWithSound()
    }

    heroVideo.addEventListener('ended', () => {
      if (!heroVideo.muted) quietHeroToLoop()
    })

    heroVideo.addEventListener('click', () => {
      if (!heroVideo.muted && !heroVideo.paused) {
        quietHeroToLoop()
      } else {
        playHeroWithSound()
      }
    })

    playHeroWithSound().then(ok => {
      if (!ok) {
        fallbackEvents.forEach(ev => window.addEventListener(ev, onFirstGesture, { once: true, passive: true }))
      }
    })

    // Subtle pointer parallax 3D tilt (respects prefers-reduced-motion)
    if (!reduced) {
      window.addEventListener('pointermove', e => {
        const r = heroVideo.getBoundingClientRect()
        const cx = r.left + r.width * 0.5
        const cy = r.top + r.height * 0.48
        const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(240, window.innerWidth * 0.45)))
        const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(240, window.innerHeight * 0.45)))
        heroVideo.style.transform = `perspective(900px) rotateY(${(dx * 5.5).toFixed(2)}deg) rotateX(${(-dy * 3.5).toFixed(2)}deg)`
      }, { passive: true })
      window.addEventListener('pointerleave', () => {
        heroVideo.style.transform = ''
      }, { passive: true })
    }
  }
})()
