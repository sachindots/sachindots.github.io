// One fixed 3D world behind the whole page: a lead "core" with worker agents in orbit,
// passing tasks back and forth (how ArimaOps works). Each section has a pose the scene
// flies to as you scroll; DotKIOS turns it LED blue with its ring. Still frame under reduced motion.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const canvas = document.getElementById("scene");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const AMBER = new THREE.Color(0xf2a93b), EMBER = new THREE.Color(0xe2643a);
const BLUE = new THREE.Color(0x4fc3ff), DEEP = new THREE.Color(0x1f5fd1), CREAM = 0xf3eee5;

// x/y/z: where the team sits; s: scale; o: canvas opacity; b: 0 amber .. 1 DotKIOS blue; ring: DotKIOS ring.
const POSES = {
  top:      { x: 3.4, y: 0.1, z: 0, s: 1.0, o: 1.0, b: 0, ring: 0 },
  arimaops: { x: 0, y: 2.2, z: -8, s: 1.7, o: 0.3, b: 0, ring: 0 },
  dotkios:  { x: 3.9, y: 0.2, z: -3, s: 1.15, o: 0.95, b: 1, ring: 1 },
  work:     { x: 4.6, y: -0.6, z: -3, s: 0.8, o: 0.4, b: 0.3, ring: 0 },
  reels:    { x: -4.4, y: 0.6, z: -3, s: 0.8, o: 0.45, b: 1, ring: 0.6 },
  about:    { x: 4.4, y: 0, z: -4, s: 0.75, o: 0.35, b: 0, ring: 0 },
  contact:  { x: 0, y: -0.2, z: -1, s: 1.25, o: 0.9, b: 0, ring: 0 },
};
// Behind long text on narrow screens the world is a faint glow; the home hero can take more.
const NARROW_DIM = document.body.classList.contains("home") ? 0.45 : 0.22;
const FALLBACK = { x: 4.6, y: 0, z: -5, s: 0.85, o: 0.22, b: 0.5, ring: 0.3 };

// Post text is centred, so on posts the world opens far right and quieter.
if (document.body.classList.contains("post")) POSES.top = { x: 5.6, y: 0.4, z: -3, s: 0.8, o: 0.55, b: 0.4, ring: 0.4 };
const sections = Object.keys(POSES).map((id) => [id === "top" ? document.querySelector(".hero, .page-head, .post-head") : document.getElementById(id), POSES[id]]).filter(([el]) => el);
let spans = [];
const measure = () => { spans = sections.map(([el]) => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; }); };
measure();
addEventListener("resize", measure);
addEventListener("load", measure);
new ResizeObserver(measure).observe(document.body);

// The pose of whichever section owns the middle of the screen, blended with the next one.
function targetPose() {
  const mid = innerHeight / 2;
  for (let i = 0; i < sections.length; i++) {
    const r = { top: spans[i][0] - scrollY, bottom: spans[i][1] - scrollY };
    if (r.top <= mid && r.bottom > mid) {
      const next = sections[i + 1];
      const k = next ? Math.max(0, (mid - (r.bottom - innerHeight * 0.35)) / (innerHeight * 0.35)) : 0;
      if (!next || k <= 0) return sections[i][1];
      const a = sections[i][1], b = next[1], t = Math.min(1, k);
      return Object.fromEntries(Object.keys(a).map((key) => [key, a[key] + (b[key] - a[key]) * t]));
    }
  }
  return FALLBACK;
}


let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 1.5, alpha: true, powerPreference: "low-power" });
} catch {
  canvas.remove();
  cssWorld();
}

if (renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const glow = new THREE.PointLight(AMBER, 60, 20);
  scene.add(glow);
  const rim = new THREE.DirectionalLight(0x8fa8ff, 0.8);
  rim.position.set(-5, 4, 3);
  scene.add(rim);

  const team = new THREE.Group();
  scene.add(team);

  const coreMat = new THREE.MeshStandardMaterial({ color: AMBER.clone(), emissive: EMBER.clone(), emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.2, flatShading: true });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 1), coreMat);
  const shellMat = new THREE.LineBasicMaterial({ color: AMBER.clone(), transparent: true, opacity: 0.35 });
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.5, 1)), shellMat);
  const ringMat = new THREE.MeshStandardMaterial({ color: BLUE, emissive: BLUE, emissiveIntensity: 1.2, transparent: true, opacity: 0 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.06, 16, 120), ringMat);
  team.add(core, shell, ring);

  const workerGeo = new THREE.OctahedronGeometry(0.17, 0);
  const workers = Array.from({ length: 6 }, (_, i) => {
    const plane = new THREE.Group();
    plane.rotation.set(0.35 + i * 0.42, i * 1.05, 0.2 * i);
    const radius = 2.3 + (i % 3) * 0.55;
    const path = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, radius, radius).getPoints(96).map((p) => new THREE.Vector3(p.x, p.y, 0))),
      new THREE.LineBasicMaterial({ color: CREAM, transparent: true, opacity: 0.07 })
    );
    const mesh = new THREE.Mesh(workerGeo, new THREE.MeshStandardMaterial({ color: i === 0 ? 0x9fb4ff : CREAM, emissive: i === 0 ? 0x4455aa : 0x553311, roughness: 0.4, flatShading: true }));
    plane.add(path, mesh);
    team.add(plane);
    return { mesh, radius, angle: i * 1.7, speed: 0.12 + (i % 3) * 0.05, world: new THREE.Vector3() };
  });

  const linkPos = new Float32Array(workers.length * 6);
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPos, 3));
  const linkMat = new THREE.LineBasicMaterial({ color: AMBER.clone(), transparent: true, opacity: 0.18 });
  team.add(new THREE.LineSegments(linkGeo, linkMat));

  const packetGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const packets = Array.from({ length: 8 }, (_, i) => {
    const m = new THREE.Mesh(packetGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? CREAM : AMBER.clone() }));
    team.add(m);
    return { m, w: i % workers.length, t: Math.random(), speed: 0.25 + Math.random() * 0.35, out: i % 2 === 0 };
  });

  // Dust fills a tall column so there is always depth to fly through while scrolling.
  const dustCount = 1100;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos.set([(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 40, -Math.random() * 18 + 2], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xd9b98a, size: 0.035, transparent: true, opacity: 0.55 });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  const cur = { ...POSES.top };
  let narrow = false, lastOpacity = "";
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  // Quality governor: start sharp, and if frames run slow, lower the render resolution,
  // then render every other frame. Strong GPUs never notice; weak ones stay smooth.
  let quality = 1, skipOdd = false, slowAvg = 1 / 60, sinceCheck = 0, frameNo = 0;
  const pixelRatio = () => Math.min(devicePixelRatio, narrow ? 1 : 1.5) * quality;
  function govern(dt) {
    slowAvg += (dt - slowAvg) * 0.1;
    sinceCheck += dt;
    if (sinceCheck < 1) return;
    sinceCheck = 0;
    if (slowAvg > 1 / 40 && quality > 0.5) { quality = Math.max(0.5, quality * 0.75); renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight, false); }
    else if (slowAvg > 1 / 40) skipOdd = true;
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    narrow = w < 900;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const tmp = new THREE.Color();
  const clock = new THREE.Clock();
  function frame(snap) {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;

    const goal = targetPose(), ease = snap ? 1 : 1 - Math.pow(0.02, dt);
    for (const k in cur) cur[k] += (goal[k] - cur[k]) * ease;

    // Narrow screens: keep the team centred and up top, behind the text, and quieter.
    team.position.set(narrow ? 0 : cur.x, narrow ? cur.y + 2.2 : cur.y, narrow ? cur.z - 3 : cur.z);
    team.scale.setScalar(cur.s * (narrow ? 0.8 : 1));
    const op = (cur.o * (narrow ? NARROW_DIM : 1)).toFixed(2);
    if (op !== lastOpacity) canvas.style.opacity = lastOpacity = op;

    tmp.copy(AMBER).lerp(BLUE, cur.b);
    coreMat.color.copy(tmp); shellMat.color.copy(tmp); linkMat.color.copy(tmp); glow.color.copy(tmp);
    coreMat.emissive.copy(EMBER).lerp(DEEP, cur.b);
    packets.forEach((p, i) => { if (i % 2 === 0) p.m.material.color.copy(tmp); });
    ringMat.opacity = cur.ring;
    ring.scale.setScalar(0.6 + cur.ring * 0.4);
    ring.rotation.set(Math.PI / 2.4 + Math.sin(t * 0.6) * 0.15, t * 0.4, 0);

    const scrollTurn = scrollY / innerHeight;
    team.rotation.y = t * 0.08 + pointer.x * 0.35 + scrollTurn * 0.6;
    team.rotation.x = pointer.y * 0.2 + Math.sin(scrollTurn) * 0.15;
    core.rotation.set(t * 0.15, t * 0.22, 0);
    shell.rotation.set(-t * 0.1, t * 0.05, 0);
    coreMat.emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.12;
    // Dust drifts up as you scroll down, so the page feels like a descent through space.
    dust.position.y = scrollTurn * 1.6;
    dust.rotation.y = t * 0.01;

    team.updateMatrixWorld();
    const inv = team.matrixWorld.clone().invert();
    workers.forEach((w, i) => {
      w.angle += w.speed * dt;
      w.mesh.position.set(Math.cos(w.angle) * w.radius, Math.sin(w.angle) * w.radius, 0);
      w.mesh.rotation.y += dt;
      w.mesh.getWorldPosition(w.world).applyMatrix4(inv);
      linkPos.set([0, 0, 0, w.world.x, w.world.y, w.world.z], i * 6);
    });
    linkGeo.attributes.position.needsUpdate = true;

    packets.forEach((p) => {
      p.t += p.speed * dt;
      if (p.t > 1) { p.t = 0; p.w = Math.floor(Math.random() * workers.length); p.out = !p.out; }
      p.m.position.copy(workers[p.w].world).multiplyScalar(p.out ? p.t : 1 - p.t);
    });

    renderer.render(scene, camera);
  }

  resize();
  addEventListener("resize", resize);

  if (reduce) {
    clock.elapsedTime = 4;
    frame(true);
    let still = false;
    addEventListener("scroll", () => { if (!still) { still = true; requestAnimationFrame(() => { still = false; frame(true); }); } }, { passive: true });
  } else {
    frame(true);
    let prev = performance.now();
    renderer.setAnimationLoop((now) => {
      const dt = (now - prev) / 1000; prev = now;
      if (document.hidden) { clock.getDelta(); return; }
      govern(dt);
      if (skipOdd && frameNo++ % 2) return;
      frame(false);
    });
  }
}

// Browsers without WebGL get the same idea in CSS 3D: a core of crossed rings, workers on
// tilted orbits, and the same per-section poses. Only transforms animate, so it stays cheap.
function cssWorld() {
  const world = document.createElement("div");
  world.className = "css-world";
  world.setAttribute("aria-hidden", "true");
  const orbits = Array.from({ length: 6 }, (_, i) =>
    `<div class="cw-orbit" style="--r:${210 + (i % 3) * 52}px;--tilt:${-60 + i * 22}deg;--spin:${-i * 37}deg;--dur:${16 + (i % 3) * 7}s"><div class="cw-spin"><i></i></div></div>`).join("");
  const rings = Array.from({ length: 5 }, (_, i) => `<b style="--a:${i * 36}deg"></b>`).join("");
  world.innerHTML = `<div class="cw-team"><div class="cw-core">${rings}<span></span></div><div class="cw-ring"></div>${orbits}</div>`;
  document.body.prepend(world);
  const cur = { ...POSES.top };
  const step = () => {
    const goal = targetPose(), narrow = innerWidth < 900;
    for (const k in cur) cur[k] += (goal[k] - cur[k]) * (reduce ? 1 : 0.06);
    // One scene unit is about 9% of the viewport width in the WebGL camera; match that here.
    world.style.setProperty("--x", narrow ? "0px" : (cur.x * innerWidth * 0.075).toFixed(1) + "px");
    world.style.setProperty("--y", ((narrow ? -2.2 - cur.y : -cur.y) * innerHeight * 0.08).toFixed(1) + "px");
    world.style.setProperty("--s", (cur.s * (narrow ? 0.7 : 1) * (1 + cur.z * 0.06)).toFixed(3));
    world.style.setProperty("--o", (cur.o * (narrow ? NARROW_DIM : 1)).toFixed(3));
    world.style.setProperty("--b", cur.b.toFixed(3));
    world.style.setProperty("--ring", cur.ring.toFixed(3));
    if (!reduce) requestAnimationFrame(step);
  };
  step();
  if (reduce) addEventListener("scroll", () => requestAnimationFrame(step), { passive: true });
}
