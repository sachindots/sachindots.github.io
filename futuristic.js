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
      'AI Agentic Engineer',
      'LLM Evaluation & Systems Builder',
      'Python & Security Developer',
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

  // 7. Real-time 60fps interactive WebGL2 Dot monochrome hologram (#dot-hero-canvas)
  const dotCanvas = document.getElementById('dot-hero-canvas')
  const heroCard = document.getElementById('meet-sachin')
  const holoStatusText = document.querySelector('#holo-status span')
  const holoQuoteEl = document.getElementById('holo-quote')
  const promptChips = Array.from(document.querySelectorAll('.holo-chip[data-dot-line]'))
  const dotLabBtn = document.querySelector('[data-avatar-audio="dot-intro-audio"]')
  const dotLabAudio = document.getElementById('dot-intro-audio')
  const dotLabCard = dotLabBtn ? dotLabBtn.closest('[data-avatar-card]') : null
  const tourVideo = document.querySelector('#arimaops video')

  window.__dotHeroReady = false
  window.__dotHeroSpeaking = false
  window.__dotHeroRot = { x: 0, y: 0 }
  window.__dotHeroMouth = 0
  window.__dotSpeakLine = () => false

  const LINE_ORDER = ['builds', 'hire', 'roast', 'intro']
  let linesMap = {}
  let cycleIdx = 0
  let currentLine = null
  let currentLineId = null
  let voiceEl = null
  let silentTimer = 0
  let greetAttempted = false
  let userUnlocked = false

  function setActiveChip(id) {
    promptChips.forEach(btn => {
      const on = btn.getAttribute('data-dot-line') === id
      btn.classList.toggle('is-active', on)
      btn.setAttribute('aria-pressed', on ? 'true' : 'false')
    })
  }

  function setStatus(label, speaking) {
    window.__dotHeroSpeaking = !!speaking
    if (heroCard) heroCard.classList.toggle('is-speaking', !!speaking)
    if (holoStatusText && holoStatusText.textContent !== label) {
      holoStatusText.textContent = label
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

  function hushDot(nextStatus) {
    if (voiceEl) {
      voiceEl.onended = null
      voiceEl.onerror = null
      voiceEl.pause()
      voiceEl = null
    }
    currentLine = null
    currentLineId = null
    setActiveChip(null)
    setStatus(nextStatus || "DOT · SACHIN'S ASSISTANT", false)
  }

  if (dotLabBtn && dotLabAudio) {
    dotLabBtn.setAttribute('aria-pressed', 'false')
    dotLabBtn.addEventListener('click', async () => {
      if (!dotLabAudio.paused) {
        stopDotLabAudio()
        return
      }
      hushDot()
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
      hushDot()
    })
  }

  if (dotCanvas) {
    const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform float t, form, level, think, alert, aspect, px, breath, mouth;
uniform vec2 gaze, body; uniform vec3 head; uniform int movers;
uniform highp sampler2D moved;
float h(float q){return fract(sin(q*91.7)*47453.5453);}
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),f=q-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
mat2 spin(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
void flex(int id,float w,inout vec3 p,inout vec3 n){if(id<movers){ivec2 a=ivec2(id%256*2,id/256);p+=w*texelFetch(moved,a,0).xyz;n+=w*texelFetch(moved,a+ivec2(1,0),0).xyz;}}
vec3 pose(vec3 p){
  float k=smoothstep(-.82,-.46,p.y);vec3 pivot=vec3(0.,-.46,-.10),a=head*k;
  p-=pivot;p.xy=spin(a.z)*p.xy;p.yz=spin(a.y)*p.yz;p.xz=spin(a.x)*p.xz;p+=pivot;
  p.y+=breath*.0035;p.z+=breath*.008*smoothstep(-.45,-.9,p.y);
  vec3 foot=vec3(0.,-1.2,0.);p-=foot;p.yz=spin(body.y)*p.yz;p+=foot;p.xz=spin(body.x)*p.xz;
  return p;
}
vec3 sway(vec3 p){float w=smoothstep(.22,.42,abs(p.x))*smoothstep(.15,-.7,p.y)*smoothstep(-.98,-.6,p.y);p.x+=w*(sin(t*.8+p.y*4.)*.006+sin(t*1.7+p.y*9.+p.x*6.)*.002);return p;}
vec4 project(vec3 q){float z=4.4-q.z;return vec4(q.x*4.4*1.12/aspect,(q.y+.20)*4.4*1.12,(z-4.4)*.4*z,z);}
float written(vec3 r,float s){
  float front=mix(-1.45,1.,form),up=smoothstep(0.,.14,front-r.y+(s-.5)*.22);
  float low=smoothstep(-.93,-.52,r.y+(s-.5)*.22-.14*abs(r.x)),side=1.-smoothstep(.40,.585,abs(r.x)+(s-.5)*.14);
  return up*low*side;
}
`
    const BODY_V = COMMON + `
layout(location=0)in vec3 p;layout(location=1)in vec2 kind;layout(location=2)in vec3 n;
uniform float sheet;out vec3 r;out float strength;
void main(){r=p;strength=sheet>.5?1.:kind.y;vec3 q=p,m=n;flex(gl_VertexID,1.,q,m);if(sheet>.5)q=sway(q);gl_Position=project(pose(q));}`
    const BODY_F = COMMON + `
in vec3 r;in float strength;out vec4 o;
void main(){if(strength<.3||written(r,noise(r.xy*34.))<.5)discard;o=vec4(0.,0.,0.,1.);}`
    const DUST_V = COMMON + `
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 ids;layout(location=3)in vec2 share;layout(location=4)in vec3 k;
out vec4 c;
void main(){
  float s=k.x,kind=k.y,light=k.z,size=1.,lum=0.;vec3 q=p,m=n;
  if(kind<4.5){
    if(kind<3.5){flex(int(ids.x),1.-share.x-share.y,q,m);flex(int(ids.y),share.x,q,m);flex(int(ids.z),share.y,q,m);}else q=sway(q);
    float slid=p.y-q.y;
    if(kind<.5){vec3 L=normalize(vec3(-.12,.55,.82));float foldK=smoothstep(-.36,-.24,p.y);light*=clamp(1.+(dot(normalize(m),L)-dot(normalize(n),L))*1.15*foldK,.35,1.55);}
    if(kind>.5&&kind<1.5){vec2 iris=vec2(p.x<0.?-.1344:.1355,p.x<0.?.0490:.0504);q.xy+=gaze*.068*exp(-pow(length(p.xy-iris)/.034,4.));}
    if(kind>1.5&&kind<2.5)light*=smoothstep(.02,.16,mouth)*smoothstep(.36,.45,p.z);
    if(kind>2.5&&kind<3.5)light*=smoothstep(.004,.030,slid);
    float front=mix(-1.45,1.,form),edge=front-p.y+(h(s*77.)-.5)*.6,arrive=smoothstep(-.05,.55,edge),born=arrive*(1.-arrive)*4.;
    float life=fract(t*(.035+h(s*31.)*.06)+s*9.);
    float lost=max(1.-smoothstep(-.88,-.36,p.y-.12*abs(p.x)+(h(s*5.)-.5)*.34),smoothstep(.30,.54,abs(p.x)+(h(s*15.)-.5)*.16)*.95);
    lost*=step(h(s*41.),.8);
    float loose=step(.90,h(s*19.))*(kind<1.5?.45:1.);
    q+=m*loose*(.012+.035*h(s*29.))*(.6+.4*sin(t*(.4+h(s*43.))+s*40.));
    q+=vec3(sin(t*(1.1+h(s*3.)*1.6)+s*91.),cos(t*(.9+h(s*7.)*1.7)+s*57.),sin(t*(1.3+h(s*9.))+s*33.))*(kind>.5&&kind<3.5?.0004:.0011);
    q+=m*level*.006*sin(length(p.xy-vec2(0.,-.22))*60.-t*11.)*smoothstep(.55,.05,length(p.xy-vec2(0.,-.22)));
    q+=vec3((h(s*7.)-.5)*.7,-.8*h(s*9.),(h(s*11.)-.3)*.9)*(1.-arrive)*(1.-arrive);
    q+=vec3(sign(p.x)*(.04+.26*h(s*37.)),.34*h(s*17.)-.06,(h(s*21.)-.4)*.45)*life*life*lost;
    q=pose(q);
    float twinkle=.72+.28*sin(t*(1.5+h(s*47.)*4.)+s*70.),spark=step(.992,h(s*53.+floor(t*2.5+s*20.)));
    float scan=1.+exp(-abs(q.y-(fract(t*.11)*2.8-1.5))*30.)*.5;
    lum=(.48+light*1.22)*twinkle*scan*(1.+spark*2.3+born*.9+lost*.35);
    lum*=smoothstep(0.,.12,arrive)*mix(1.,(1.-life)*smoothstep(-1.12,-.80,p.y)*(1.-smoothstep(.57,.62,abs(p.x))),lost);
    size=(.80+h(s*23.)*h(s*25.)*.85+light*.30)*(kind>.5&&kind<3.5?.78:1.)+born*.5+loose*.35+spark*.6;
    gl_Position=project(q);gl_Position.z-=(.004+.02*loose)*gl_Position.w;
  }else{
    if(kind<5.5){q.xz=spin(t*(.10+think*.9+level*.28)*(fract(s*37.)>.5?1.:-1.))*q.xz;lum=(.16+.30*level+.22*think)*smoothstep(0.,.25,form);}
    else{q.y=-1.0+mod(p.y+1.0+t*(.02+.05*s),1.7);q.x+=sin(t*.3+s*30.)*.03;lum=.20*s*smoothstep(.1,.5,form)*(1.-smoothstep(.3,1.6,q.y+1.0));size=1.3*s+.5;}
    gl_Position=project(q);
  }
  c=vec4(vec3(lum),1.);gl_PointSize=size*px*4.4/max(1.0,4.4-q.z);
}`
    const DUST_F = `#version 300 es
precision highp float;in vec4 c;out vec4 o;
void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(c.rgb*smoothstep(1.,.25,d),0.);}`
    const QUAD = `#version 300 es
out vec2 uv;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);uv=q;gl_Position=vec4(q*2.-1.,0.,1.);}`
    const BLUR = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D tex;uniform vec2 dir;uniform float cut;out vec4 o;
vec3 get(vec2 q){vec3 c=texture(tex,q).rgb;return c*smoothstep(cut,cut+.7,max(c.r,max(c.g,c.b))+.0001);}
void main(){vec3 s=get(uv)*.1964;for(int i=1;i<5;i++){float w=float[](.0,.1747,.1209,.0651,.0273)[i];s+=(get(uv+dir*float(i)*1.5)+get(uv-dir*float(i)*1.5))*w;}o=vec4(s,1.);}`
    const FINAL = `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D tex,glow,wide;uniform float tall,t,form;out vec4 o;
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec4 mid=texture(tex,uv);vec3 a=mid.rgb;float solid=mid.a;
  vec3 b=texture(glow,uv).rgb,g=texture(wide,uv).rgb;
  float line=.93+.07*sin(uv.y*tall*2.1),roll=.95+.05*sin(uv.y*7.-t*2.3);
  vec3 c=a*1.25*line*roll+b*.52+g*.52;
  vec2 w=vec2((uv.x-.5)*1.1,uv.y);
  c+=vec3(1.)*smoothstep(.30+w.y*.14,0.,abs(w.x))*exp(-w.y*4.2)*.075*smoothstep(0.,.3,form);
  c*=.965+.035*h2(floor(gl_FragCoord.xy)+fract(t)*91.);
  vec2 rim=smoothstep(vec2(0.),vec2(.07,.05),uv)*smoothstep(vec2(0.),vec2(.07,.05),1.-uv);
  c*=rim.x*rim.y;solid*=rim.x*rim.y;
  c=1.-exp(-c*1.55);
  float mono=dot(c,vec3(.30,.45,.25))*1.08;
  vec3 outC=vec3(mono*.97,mono*.985,mono);
  o=vec4(outC,max(mono,solid*.42));
}`

    const gl = dotCanvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      preserveDrawingBuffer: true,
    })
    if (!gl) {
      console.warn('WebGL2 unavailable for interactive Dot hologram')
    } else {
      const sh = (k, s) => {
        const x = gl.createShader(k)
        gl.shaderSource(x, s)
        gl.compileShader(x)
        if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x))
        return x
      }
      const mkProg = (v, f) => {
        const g = gl.createProgram()
        gl.attachShader(g, sh(gl.VERTEX_SHADER, v))
        gl.attachShader(g, sh(gl.FRAGMENT_SHADER, f))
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
      const attr = (l, n, type, norm, stride, off) => {
        gl.enableVertexAttribArray(l)
        gl.vertexAttribPointer(l, n, type, norm, stride, off)
      }

      const MOODS = {
        calm: { f: { smile: 0.08, blink_l: 0.08, blink_r: 0.08 }, h: [0, 0, 0.02] },
        attend: { f: { smile: 0.14, brow_l: 0.28, brow_r: 0.22, widen: 0.22, part: 0.16 }, h: [0.02, -0.01, 0.08], lean: 0.035 },
        warm: { f: { smile: 0.36, squint: 0.20, worry: 0.18, brow_l: 0.10, brow_r: 0.10 }, h: [0.02, 0, 0.06], lean: 0.03 },
        delight: { f: { worry: 0.36, smile: 0.68, squint: 0.18, widen: 0.14, brow_l: 0.66, brow_r: 0.62, part: 0.28, lift: 0.14 }, h: [0, 0.04, 0.04], lean: 0.03 },
        sure: { f: { smile: 0.28, squint: 0.28, brow_l: -0.08, brow_r: -0.08 }, h: [-0.02, 0.03, 0.02], lean: 0.045 },
        playful: { f: { smile: 0.56, squint: 0.40, brow_l: 0.78, brow_r: -0.08, lateral: 0.18 }, h: [0.03, -0.01, 0.14], lean: 0.05 },
      }
      const PACE = { blink_l: 26, blink_r: 26, widen: 9, squint: 7, worry: 7, brow_l: 9, brow_r: 7.5 }
      const LIPS = ['jaw', 'wide', 'round', 'press', 'pout', 'lift', 'lower', 'push']
      const QUICK = [15, 16, 15, 24, 16, 18, 16, 15]
      const LIP_SCALE = { jaw: 0.62, wide: 0.36, round: 0.38, press: 0.68, pout: 0.25, lift: 0.45, lower: 0.48, push: 0.25 }
      const SPARKS = [
        { smile: 0.22, squint: 0.18 },
        { brow_l: 0.34, brow_r: 0.28 },
        { brow_l: 0.32, smile: 0.12 },
        { squint: 0.22, worry: 0.10 },
      ]

      function sampleLips(l, at) {
        const f = at * l.rate
        const i = Math.floor(f)
        const n = l.track.length / 9
        const o = { voice: 0 }
        for (const k of LIPS) o[k] = 0
        if (f < 0 || i + 1 >= n) return o
        for (let k = 0; k < 9; k++) {
          const a = l.track[i * 9 + k] / 255
          const b = l.track[i * 9 + 9 + k] / 255
          o[LIPS[k] || 'voice'] = a + (b - a) * (f - i)
        }
        return o
      }

      // Pointer tracking, hover smile, hero button glance, and drag-to-orbit!
      let ptrX = 0, ptrY = 0, ptrActive = false, hoverHero = false, glanceBtn = false
      let dragging = false, dragMoved = false, dragStartX = 0, dragStartY = 0
      let orbitX = 0, orbitY = 0, lastOrbitX = 0, lastOrbitY = 0
      let clickSpark = -9

      if (!reduced) {
        window.addEventListener('pointermove', e => {
          const r = dotCanvas.getBoundingClientRect()
          if (dragging) {
            const dx = e.clientX - dragStartX
            const dy = e.clientY - dragStartY
            if (Math.hypot(dx, dy) > 6) dragMoved = true
            orbitX = Math.max(-0.11, Math.min(0.11, lastOrbitX + dx / 420))
            orbitY = Math.max(-0.08, Math.min(0.08, lastOrbitY + dy / 460))
            return
          }
          const cx = r.left + r.width * 0.5
          const cy = r.top + r.height * 0.45
          ptrX = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(240, window.innerWidth * 0.46)))
          ptrY = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(240, window.innerHeight * 0.44)))
          ptrActive = true
        }, { passive: true })
        window.addEventListener('pointerleave', () => { ptrActive = false }, { passive: true })
      }

      dotCanvas.addEventListener('pointerenter', () => { hoverHero = true })
      dotCanvas.addEventListener('pointerleave', () => { hoverHero = false })
      dotCanvas.addEventListener('pointerdown', e => {
        if (e.button !== 0) return
        dragging = true
        dragMoved = false
        dragStartX = e.clientX
        dragStartY = e.clientY
        lastOrbitX = orbitX
        lastOrbitY = orbitY
        dotCanvas.setPointerCapture?.(e.pointerId)
      })
      window.addEventListener('pointerup', () => {
        if (!dragging) return
        dragging = false
        lastOrbitX = 0
        lastOrbitY = 0
      })

      document.querySelectorAll('.hero .actions a').forEach(a => {
        a.addEventListener('mouseenter', () => { glanceBtn = true })
        a.addEventListener('mouseleave', () => { glanceBtn = false })
      })

      function startLine(id, allowFallback = false) {
        const l = linesMap[id]
        if (!l) return false
        stopDotLabAudio()
        if (tourVideo && !tourVideo.paused) tourVideo.pause()
        hushDot()
        currentLine = l
        currentLineId = id
        setActiveChip(id === 'intro' ? null : id)
        if (holoQuoteEl && l.quote) holoQuoteEl.textContent = '“' + l.quote + '”'
        setStatus('SPEAKING', true)

        const audio = new Audio(l.audio)
        audio.preload = 'auto'
        voiceEl = audio
        l._from = performance.now() / 1000
        audio.onended = () => { if (voiceEl === audio) hushDot() }
        audio.onerror = () => { if (voiceEl === audio) hushDot() }

        audio.play().then(() => {
          userUnlocked = true
        }).catch(() => {
          if (voiceEl === audio) {
            voiceEl = null
            if (!allowFallback) {
              hushDot()
            } else {
              // Autoplay blocked: animate lips silently? No, stay gently alive until first user interaction!
              hushDot()
            }
          }
        })
        return true
      }

      window.__dotSpeakLine = id => startLine(id, false)

      promptChips.forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-dot-line')
          userUnlocked = true
          greetAttempted = true
          if (currentLineId === id && voiceEl && !voiceEl.paused) {
            hushDot()
          } else {
            startLine(id, false)
          }
        })
      })

      dotCanvas.addEventListener('click', () => {
        if (dragMoved) return
        userUnlocked = true
        greetAttempted = true
        clickSpark = performance.now() / 1000
        const nextId = LINE_ORDER[cycleIdx % LINE_ORDER.length]
        cycleIdx++
        startLine(nextId, false)
      })

      function onFirstGesture(e) {
        if (userUnlocked) return
        if (e.target && e.target.closest && e.target.closest('[data-avatar-audio], [data-dot-line], #dot-hero-canvas, #arimaops video')) {
          userUnlocked = true
          return
        }
        userUnlocked = true
        if (!currentLine && linesMap.intro) startLine('intro', false)
      }

      Promise.all([
        fetch('/assets/data/dot-hologram.bin').then(r => {
          if (!r.ok) throw new Error('dot-hologram HTTP ' + r.status)
          return r.arrayBuffer()
        }),
        fetch('/assets/data/dot-hero-lines.json').then(r => {
          if (!r.ok) throw new Error('dot-hero-lines HTTP ' + r.status)
          return r.json()
        }),
      ]).then(([raw, linesJson]) => {
        linesMap = linesJson || {}
        for (const k in linesMap) {
          const l = linesMap[k]
          l.track = Uint8Array.from(atob(l.lips), x => x.charCodeAt(0))
        }

        const view = new DataView(raw)
        const [VN, IN, MN, MOVERS, SN, TN, PN] = [4, 8, 12, 16, 20, 24, 28].map(x => view.getUint32(x, true))
        const at = { v: 32, i: 32 + VN * 12, m: 32 + VN * 12 + IN * 2 }

        const mesh = new Float32Array(VN * 8)
        for (let i = 0; i < VN; i++) {
          const o = at.v + i * 12, m = i * 8
          for (let k = 0; k < 3; k++) {
            mesh[m + k] = view.getInt16(o + k * 2, true) / 8192
            mesh[m + 5 + k] = view.getInt8(o + 8 + k) / 127
          }
          mesh[m + 3] = view.getUint8(o + 6) / 255
          mesh[m + 4] = view.getUint8(o + 7) / 255
        }
        const index = new Uint16Array(raw.slice(at.i, at.i + IN * 2))

        // Fade jaw drop smoothly down through the chin so the neck NEVER bulges when speaking!
        const jawFade = new Float32Array(VN)
        for (let i = 0; i < VN; i++) {
          const y = mesh[i * 8 + 1]
          if (y >= -0.27) jawFade[i] = 1.0
          else if (y > -0.39) {
            const t = (y - (-0.39)) / (-0.27 - (-0.39))
            jawFade[i] = 0.20 + 0.80 * (t * t * (3 - 2 * t))
          } else if (y > -0.43) {
            const t = (y - (-0.43)) / (-0.39 - (-0.43))
            jawFade[i] = 0.20 * (t * t * (3 - 2 * t))
          } else {
            jawFade[i] = 0.0
          }
        }

        const flesh = mkProg(BODY_V, BODY_F)
        const grainsProg = mkProg(DUST_V, DUST_F)
        const blur = mkProg(QUAD, BLUR)
        const finalP = mkProg(QUAD, FINAL)

        const bodyArray = mkVao(() => {
          mkBuf(mesh)
          attr(0, 3, gl.FLOAT, false, 32, 0)
          attr(1, 2, gl.FLOAT, false, 32, 12)
          attr(2, 3, gl.FLOAT, false, 32, 20)
          mkBuf(index, gl.ELEMENT_ARRAY_BUFFER)
        })

        const muscles = {}
        for (let m = 0, o = at.m; m < MN; m++) {
          const name = String.fromCharCode(...new Uint8Array(raw, o, 8)).replace(/\0+$/, '')
          const unit = view.getFloat32(o + 8, true)
          const n = view.getUint32(o + 12, true)
          muscles[name] = {
            unit,
            ids: new Uint16Array(raw.slice(o + 16, o + 16 + n * 2)),
            move: new Int16Array(raw.slice(o + 16 + n * 2, o + 16 + n * 8)),
          }
          at.s = o += 16 + n * 8
        }

        const ROWS = Math.ceil(MOVERS / 256)
        const shifted = new Float32Array(ROWS * 2048)
        const place = new Float32Array(VN * 3)
        const rest = new Float32Array(MOVERS * 3)
        const sum = new Float32Array(MOVERS * 3)
        const near = []
        for (let i = 0; i < VN; i++) for (let k = 0; k < 3; k++) place[i * 3 + k] = mesh[i * 8 + k]
        for (let i = 0; i < IN; i += 3) {
          if (Math.min(index[i], index[i + 1], index[i + 2]) < MOVERS) {
            near.push(index[i] * 3, index[i + 1] * 3, index[i + 2] * 3)
          }
        }
        function facets(to) {
          to.fill(0)
          const p = place, M = MOVERS * 3
          for (let i = 0; i < near.length; i += 3) {
            const a = near[i], b = near[i + 1], c = near[i + 2]
            const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2]
            const u = p[c] - p[a], v = p[c + 1] - p[a + 1], w = p[c + 2] - p[a + 2]
            const X = y * w - z * v, Y = z * u - x * w, Z = x * v - y * u
            if (a < M) { to[a] += X; to[a + 1] += Y; to[a + 2] += Z }
            if (b < M) { to[b] += X; to[b + 1] += Y; to[b + 2] += Z }
            if (c < M) { to[c] += X; to[c + 1] += Y; to[c + 2] += Z }
          }
          for (let i = 0; i < M; i += 3) {
            const l = Math.hypot(to[i], to[i + 1], to[i + 2]) || 1
            to[i] /= l; to[i + 1] /= l; to[i + 2] /= l
          }
        }
        facets(rest)

        const movedTex = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, movedTex)
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 512, ROWS)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)

        function pull(faceState) {
          shifted.fill(0)
          for (const k in faceState) {
            const w = faceState[k], m = muscles[k]
            if (!m || Math.abs(w) < 0.002) continue
            const f = w * m.unit
            for (let i = 0; i < m.ids.length; i++) {
              const id = m.ids[i]
              const fv = k === 'jaw' ? f * jawFade[id] : f
              const o = id * 8
              shifted[o] += m.move[i * 3] * fv
              shifted[o + 1] += m.move[i * 3 + 1] * fv
              shifted[o + 2] += m.move[i * 3 + 2] * fv
            }
          }
          for (let i = 0; i < MOVERS; i++) {
            for (let k = 0; k < 3; k++) place[i * 3 + k] = mesh[i * 8 + k] + shifted[i * 8 + k]
          }
          facets(sum)
          for (let i = 0; i < MOVERS; i++) {
            for (let k = 0; k < 3; k++) shifted[i * 8 + 4 + k] = sum[i * 3 + k] - rest[i * 3 + k]
          }
          gl.activeTexture(gl.TEXTURE7)
          gl.bindTexture(gl.TEXTURE_2D, movedTex)
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, ROWS, gl.RGBA, gl.FLOAT, shifted)
          gl.activeTexture(gl.TEXTURE0)
        }

        const sheet = Float32Array.from(new Int16Array(raw.slice(at.s, at.s + SN * 6)), x => x / 8192)
        const sheetArray = mkVao(() => {
          mkBuf(sheet)
          attr(0, 3, gl.FLOAT, false, 0, 0)
          mkBuf(new Uint16Array(raw.slice(at.s + SN * 6, at.s + SN * 6 + TN * 2)), gl.ELEMENT_ARRAY_BUFFER)
        })

        let sd = 17
        const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647
        const grain = [], P0 = at.s + SN * 6 + TN * 2
        for (let i = 0; i < PN; i++) {
          const o = P0 + i * 22
          grain.push(
            view.getInt16(o, true) / 8192,
            view.getInt16(o + 2, true) / 8192,
            view.getInt16(o + 4, true) / 8192,
            view.getInt8(o + 14) / 127,
            view.getInt8(o + 15) / 127,
            view.getInt8(o + 16) / 127,
            view.getUint16(o + 6, true),
            view.getUint16(o + 8, true),
            view.getUint16(o + 10, true),
            view.getUint8(o + 18) / 255,
            view.getUint8(o + 19) / 255,
            view.getUint16(o + 12, true) / 65536,
            view.getUint8(o + 17),
            view.getUint8(o + 20) / 200
          )
        }
        for (let i = 0; i < 4200; i++) {
          const a = rnd() * 6.283185, r = [0.42, 0.46, 0.60][i % 3] + (rnd() - 0.5) * 0.006
          grain.push(Math.cos(a) * r, -1.0, Math.sin(a) * r, 0, 1, 0, 0, 0, 0, 0, 0, rnd(), 5, 1)
        }
        for (let i = 0; i < 1400; i++) {
          const a = rnd() * 6.283185, r = 0.1 + rnd() * 0.5
          grain.push(Math.cos(a) * r, -1.0 + rnd() * 1.7, Math.sin(a) * r, 0, 0, 0, 0, 0, 0, 0, 0, rnd(), 6, 1)
        }
        const GN = grain.length / 14
        const grainArray = mkVao(() => {
          mkBuf(new Float32Array(grain))
          for (const [l, n, o] of [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36], [4, 3, 44]]) {
            attr(l, n, gl.FLOAT, false, 56, o)
          }
        })

        const half = gl.getExtension('EXT_color_buffer_float') ? gl.RGBA16F : gl.RGBA8
        const mkT = () => ({ f: gl.createFramebuffer(), x: gl.createTexture(), w: 1, h: 1 })
        const full = mkT(), bA = mkT(), bB = mkT(), bC = mkT(), bD = mkT()
        const multi = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() }
        function shape(o, w, h) {
          o.w = Math.max(1, w); o.h = Math.max(1, h)
          gl.bindTexture(gl.TEXTURE_2D, o.x)
          gl.texImage2D(gl.TEXTURE_2D, 0, half, o.w, o.h, 0, gl.RGBA, half === gl.RGBA8 ? gl.UNSIGNED_BYTE : gl.HALF_FLOAT, null)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.bindFramebuffer(gl.FRAMEBUFFER, o.f)
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.x, 0)
        }
        function fit() {
          const d = Math.min(window.devicePixelRatio || 1, 2)
          const W = Math.max(64, Math.round(dotCanvas.clientWidth * d))
          const H = Math.max(64, Math.round(dotCanvas.clientHeight * d))
          if (dotCanvas.width === W && dotCanvas.height === H) return
          dotCanvas.width = W; dotCanvas.height = H
          shape(full, W, H)
          shape(bA, W >> 2, H >> 2)
          shape(bB, W >> 2, H >> 2)
          shape(bC, W >> 4, H >> 4)
          shape(bD, W >> 4, H >> 4)
          const smp = Math.min(4, gl.getParameter(gl.MAX_SAMPLES))
          gl.bindFramebuffer(gl.FRAMEBUFFER, multi.f)
          gl.bindRenderbuffer(gl.RENDERBUFFER, multi.c)
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, half, W, H)
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, multi.c)
          gl.bindRenderbuffer(gl.RENDERBUFFER, multi.d)
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, gl.DEPTH_COMPONENT24, W, H)
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, multi.d)
        }
        fit()
        window.addEventListener('resize', fit, { passive: true })

        const tex = (i, o) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, o.x); return i }
        const pass = (o, prog) => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null)
          gl.viewport(0, 0, o ? o.w : dotCanvas.width, o ? o.h : dotCanvas.height)
          gl.useProgram(prog.g)
          gl.clearColor(0, 0, 0, 0)
          gl.clear(gl.COLOR_BUFFER_BIT)
        }

        const face = {}, pose3 = { h: [0, 0, 0], v: [0, 0, 0], lean: 0, turn: 0 }
        const eyes = { x: 0, y: 0, hop: [0, 0], next: 0, blink: -9, nextBlink: 1.8, woken: 0 }
        const muscleNames = Object.keys(muscles)
        for (const k of muscleNames) face[k] = 0
        const flow = LIPS.map(() => [0, 0])
        let form = reduced ? 1 : 0, level = 0, think = 0, stress = 0, hushed = 0, spark = { k: 0, at: -9, next: 2 }
        let last = 0, start = null
        const motion = { head: [0, 0, 0], body: [0, 0], breath: 0, mouth: 0 }

        function uniforms(prog, t) {
          gl.useProgram(prog.g)
          const u = prog.u
          gl.uniform1f(u.t, t)
          gl.uniform1f(u.form, form)
          gl.uniform1f(u.level, level)
          gl.uniform1f(u.think, think)
          gl.uniform1f(u.alert, 0)
          gl.uniform1f(u.aspect, dotCanvas.width / Math.max(1, dotCanvas.height))
          gl.uniform1f(u.px, dotCanvas.height / 620)
          gl.uniform1f(u.breath, motion.breath)
          gl.uniform1f(u.mouth, motion.mouth)
          gl.uniform2f(u.gaze, eyes.x, eyes.y)
          gl.uniform2f(u.body, motion.body[0], motion.body[1])
          gl.uniform3f(u.head, ...motion.head)
          gl.uniform1i(u.movers, MOVERS)
          gl.activeTexture(gl.TEXTURE7)
          gl.bindTexture(gl.TEXTURE_2D, movedTex)
          gl.uniform1i(u.moved, 7)
          gl.activeTexture(gl.TEXTURE0)
        }

        let debugSpeech = null
        window.__dotDebugSpeech = (id, sec) => {
          if (!id) debugSpeech = null
          else debugSpeech = { id, sec: +sec }
        }

        function frame(ms) {
          if (start === null) start = ms
          const t = reduced ? 2.5 : (ms - start) / 1000
          const dt = Math.max(0.001, Math.min(0.05, t - last))
          last = t

          form = reduced ? 1 : Math.min(1, form + 0.92 * dt)
          if (!dragging) {
            orbitX *= Math.exp(-3.4 * dt)
            orbitY *= Math.exp(-3.4 * dt)
          }

          let say_ = null, mName = hoverHero ? 'playful' : 'warm'
          if (debugSpeech && linesMap[debugSpeech.id]) {
            const dl = linesMap[debugSpeech.id]
            say_ = sampleLips(dl, debugSpeech.sec)
            mName = 'attend'
            for (const [w, k] of dl.moods) if (debugSpeech.sec >= w - 0.12) mName = k
          } else if (currentLine && voiceEl) {
            const atSec = voiceEl.currentTime
            say_ = sampleLips(currentLine, atSec + 0.05)
            mName = 'attend'
            for (const [w, k] of currentLine.moods) if (atSec >= w - 0.12) mName = k
            if (atSec > currentLine.length + 0.45) hushDot()
          }
          const M = MOODS[mName] || MOODS.warm
          const want = {}
          for (const k of muscleNames) want[k] = M.f[k] || 0
          want.brow_l += 0.05 * Math.sin(t * 0.61 + 2) + 0.03
          want.smile += 0.04 * Math.sin(t * 0.37)
          want.worry += 0.03 * Math.sin(t * 0.47 + 1)

          const v = say_ ? say_.voice : 0
          stress += (v - stress) * (1 - Math.exp(-(v > stress ? 7 : 1.8) * dt))
          hushed = v < 0.12 ? hushed + dt : 0
          if (say_) {
            want.smile = Math.min(0.20, want.smile * 0.45)
            want.part = 0
            want.lateral = 0
            want.brow_l += stress * 0.28
            want.brow_r += stress * 0.22
            want.widen += stress * 0.08
          }
          if (t > spark.next) {
            spark.k = Math.floor(Math.random() * SPARKS.length)
            spark.at = t
            spark.next = t + 1.8 + Math.random() * 2.4
          }
          const s_ = t - spark.at
          const glw = s_ < 0.22 ? s_ / 0.22 : Math.exp(-(s_ - 0.22) * 1.6)
          for (const k in SPARKS[spark.k]) want[k] += SPARKS[spark.k][k] * glw * (say_ ? 0.9 : 0.55)
          if (performance.now() / 1000 - clickSpark < 0.9) {
            want.smile += 0.35
            want.brow_l += 0.42
            want.brow_r += 0.30
          }
          want.squint += Math.max(0, want.smile - 0.15) * 0.42
          want.lift += Math.max(0, want.smile - 0.3) * 0.12

          for (const k of muscleNames) face[k] += (want[k] - face[k]) * (1 - Math.exp(-(PACE[k] || 6) * dt))
          const now_ = { ...face }
          LIPS.forEach((k, i) => {
            const targetVal = say_ ? say_[k] * (LIP_SCALE[k] ?? 0.45) : 0
            const f = flow[i], w = QUICK[i], y = f[0] - targetVal, j = f[1] + w * y, e = Math.exp(-w * dt)
            f[0] = f[0] - y + (y + j * dt) * e
            f[1] = (f[1] - w * j * dt) * e
            now_[k] = (now_[k] || 0) * (say_ ? 0.35 : 1) + Math.max(0, f[0])
          })
          // Smooth, natural lip caps (zero duck-face, zero wide-stretch contortion!)
          now_.jaw = Math.min(0.44, now_.jaw || 0)
          now_.round = Math.min(0.42, now_.round || 0)
          now_.wide = Math.min(0.36, now_.wide || 0)
          now_.smile *= Math.max(0.25, 1 - 0.35 * flow[2][0] - 0.25 * flow[3][0])

          // Real-time eye gaze tracking + glances toward hero buttons + blinking
          if (t > eyes.next) {
            eyes.next = t + 0.6 + Math.random() * 1.6
            eyes.hop = [(Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.035]
            if (Math.abs(eyes.hop[0]) > 0.021 && t - eyes.blink > 2.2) eyes.nextBlink = Math.min(eyes.nextBlink, t)
          }
          const gTx = glanceBtn ? -0.22 : (ptrActive ? ptrX * 0.20 : 0)
          const gTy = glanceBtn ? -0.10 : (ptrActive ? -ptrY * 0.14 : 0)
          const gRate = 1 - Math.exp(-22 * dt)
          eyes.x += (Math.max(-0.24, Math.min(0.24, gTx + eyes.hop[0])) - eyes.x) * gRate
          eyes.y += (Math.max(-0.18, Math.min(0.18, gTy + eyes.hop[1])) - eyes.y) * gRate

          if (say_ && hushed > 0.16 && hushed < 0.16 + dt * 1.5 && t - eyes.blink > 1.4) eyes.nextBlink = t
          if (t >= eyes.nextBlink) { eyes.blink = t; eyes.nextBlink = t + 2.0 + Math.random() * 3.2 }
          const b = t - eyes.blink
          const lid = b < 0.07 ? b / 0.07 : (b < 0.10 ? 1 : Math.max(0, 1 - (b - 0.10) / 0.17))
          const shut = lid * lid * (3 - 2 * lid)
          now_.blink_l = Math.min(1, Math.max(now_.blink_l, shut) + Math.max(0, -eyes.y) * 0.45)
          now_.blink_r = Math.min(1, Math.max(now_.blink_r, shut) + Math.max(0, -eyes.y) * 0.45)
          now_.widen = (now_.widen + Math.max(0, eyes.y) * 0.65) * (1 - shut)

          eyes.woken = form > 0.96 ? Math.min(1, eyes.woken + dt / 0.6) : 0
          const wake = 1 - eyes.woken * eyes.woken * (3 - 2 * eyes.woken)
          if (wake > 0) {
            now_.blink_l = Math.max(now_.blink_l, wake)
            now_.blink_r = Math.max(now_.blink_r, wake)
          }

          pull(now_)
          motion.mouth = now_.jaw + (now_.lift || 0) * 0.45 + (now_.lower || 0) * 0.42 + (now_.part || 0) * 0.18
          window.__dotHeroMouth = motion.mouth

          // Smooth spring-driven 3D head tracking within natural distortion-free 2.5D range (~8° total turn)
          const trackYaw = dragging ? orbitX : (glanceBtn ? -0.085 : (ptrActive ? ptrX * 0.095 : 0)) + orbitX
          const trackPitch = dragging ? orbitY : (glanceBtn ? 0.04 : (ptrActive ? ptrY * 0.06 : 0)) + orbitY
          const H = [
            trackYaw + M.h[0] + Math.sin(t * 0.53) * 0.022 + (say_ ? Math.sin(t * 1.1) * 0.022 : 0),
            trackPitch + M.h[1] + Math.sin(t * 0.71 + 1) * 0.014 + (say_ ? 0.025 : 0) - stress * 0.075,
            M.h[2] + Math.sin(t * 0.41 + 2) * 0.016 + (say_ ? Math.sin(t * 0.83 + 1) * 0.028 : 0),
          ]
          for (let k = 0; k < 3; k++) {
            pose3.v[k] += ((H[k] - pose3.h[k]) * 34 - pose3.v[k] * 9.5) * dt
            pose3.h[k] += pose3.v[k] * dt
            motion.head[k] = pose3.h[k]
          }
          pose3.lean += (((hoverHero ? 0.05 : M.lean) || 0) - pose3.lean) * (1 - Math.exp(-2.8 * dt))
          pose3.turn += ((trackYaw * 0.45 + Math.sin(t * 0.17) * 0.02) - pose3.turn) * (1 - Math.exp(-2.4 * dt))
          motion.body[0] = pose3.turn
          motion.body[1] = pose3.lean
          motion.breath = Math.sin(t * 1.5) + 0.25 * Math.sin(t * 3)
          window.__dotHeroRot = { x: motion.head[0], y: motion.head[1] }

          const loud = say_ ? Math.min(1, v * 1.3) : 0
          level += (loud - level) * Math.min(1, 11 * dt)
          think += ((hoverHero && !say_ ? 0.45 : 0) - think) * Math.min(1, 3.5 * dt)

          // PASS 1: invisible black depth occluder
          gl.bindFramebuffer(gl.FRAMEBUFFER, multi.f)
          gl.viewport(0, 0, dotCanvas.width, dotCanvas.height)
          gl.clearColor(0, 0, 0, 0)
          gl.enable(gl.DEPTH_TEST)
          gl.depthMask(true)
          gl.depthFunc(gl.LEQUAL)
          gl.disable(gl.BLEND)
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
          if (form > 0.02) {
            uniforms(flesh, t)
            gl.uniform1f(flesh.u.sheet, 1)
            gl.uniform1i(flesh.u.movers, 0)
            gl.bindVertexArray(sheetArray)
            gl.drawElements(gl.TRIANGLES, TN, gl.UNSIGNED_SHORT, 0)
            gl.clear(gl.DEPTH_BUFFER_BIT)
            gl.enable(gl.POLYGON_OFFSET_FILL)
            gl.polygonOffset(1, 2)
            gl.uniform1f(flesh.u.sheet, 0)
            gl.uniform1i(flesh.u.movers, MOVERS)
            gl.bindVertexArray(bodyArray)
            gl.drawElements(gl.TRIANGLES, IN, gl.UNSIGNED_SHORT, 0)
            gl.disable(gl.POLYGON_OFFSET_FILL)
          }

          // PASS 2: additive pure silver-white points of light
          gl.depthMask(false)
          gl.enable(gl.BLEND)
          gl.blendFunc(gl.ONE, gl.ONE)
          uniforms(grainsProg, t)
          gl.bindVertexArray(grainArray)
          gl.drawArrays(gl.POINTS, 0, GN)
          gl.disable(gl.BLEND)
          gl.disable(gl.DEPTH_TEST)
          gl.bindVertexArray(null)

          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multi.f)
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, full.f)
          gl.blitFramebuffer(0, 0, dotCanvas.width, dotCanvas.height, 0, 0, dotCanvas.width, dotCanvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST)

          for (const [to, from, x, y, cut] of [
            [bA, full, 1, 0, 0.25], [bB, bA, 0, 1, 0],
            [bC, bB, 1, 0, 0], [bD, bC, 0, 1, 0],
            [bC, bD, 2, 0, 0], [bD, bC, 0, 2, 0],
          ]) {
            pass(to, blur)
            gl.uniform1i(blur.u.tex, tex(0, from))
            gl.uniform2f(blur.u.dir, x / to.w, y / to.h)
            gl.uniform1f(blur.u.cut, cut || -9)
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
          }

          // FINAL composite directly to transparent hero canvas (ZERO black box!)
          pass(null, finalP)
          gl.uniform1i(finalP.u.tex, tex(0, full))
          gl.uniform1i(finalP.u.glow, tex(1, bB))
          gl.uniform1i(finalP.u.wide, tex(2, bD))
          gl.uniform1f(finalP.u.tall, dotCanvas.height)
          gl.uniform1f(finalP.u.t, t)
          gl.uniform1f(finalP.u.form, form)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

          window.__dotHeroReady = form >= 0.99
          if (!greetAttempted && form >= 0.99) {
            greetAttempted = true
            startLine('intro', true)
            if (!userUnlocked) {
              window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true })
              window.addEventListener('keydown', onFirstGesture, { once: true, passive: true })
            }
          }
          if (!reduced) requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      }).catch(err => console.warn('Dot hologram init failed:', err))
    }
  }
})()
