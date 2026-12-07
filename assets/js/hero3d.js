// One fixed 3D world behind the whole page: a network graph of the work, as a sphere that
// regroups into labelled clusters as you scroll. Each section has a pose the graph flies to.
// Monochrome, with DotKIOS blue only for hubs and signals. Still frame under reduced motion.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const canvas = document.getElementById("scene");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const WHITE = 0xf4f4f2, BLUE = 0x4fc3ff;

// x/y/z: where the graph sits; s: scale; o: opacity; b: 0 sphere .. 1 labelled clusters; ring: signal strength.
const POSES = {
  top:      { x: 3.4, y: 0.1, z: 0, s: 1.0, o: 1.0, b: 0, ring: 0 },
  arimaops: { x: 0, y: 2.2, z: -8, s: 1.7, o: 0.3, b: 0, ring: 0 },
  dotkios:  { x: 3.9, y: 0.2, z: -3, s: 1.15, o: 0.95, b: 1, ring: 1 },
  work:     { x: 4.6, y: -0.6, z: -3, s: 0.8, o: 0.45, b: 1, ring: 0.4 },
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

  const team = new THREE.Group();
  scene.add(team);

  // Two layouts for the same nodes: a sphere (everything connected) and six clusters
  // around labelled hubs (the work, grouped). Scrolling morphs between them via pose.b.
  const HUBS = ["ArimaOps", "MalBro", "DotKIOS", "Rust", "Python", "Security"];
  const N = 110;
  const sphere = [], clusters = [], owner = [];
  const hubAt = HUBS.map((_, h) => {
    const a = (h / HUBS.length) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 2.9, Math.sin(a * 2) * 0.7, Math.sin(a) * 2.9);
  });
  const fib = (k) => { const y = 1 - (k / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = k * 2.399963; return new THREE.Vector3(Math.cos(th) * r * 2.6, y * 2.6, Math.sin(th) * r * 2.6); };
  const hubSlots = HUBS.map((_, h) => Math.round((h + 0.5) * N / HUBS.length));
  const rest = [...Array(N).keys()].filter((k) => !hubSlots.includes(k));
  for (let i = 0; i < N; i++) {
    sphere.push(fib(i < HUBS.length ? hubSlots[i] : rest[i - HUBS.length]));
    const h = i < HUBS.length ? i : Math.floor(Math.random() * HUBS.length);
    owner.push(h);
    clusters.push(i < HUBS.length ? hubAt[h].clone() : hubAt[h].clone().add(new THREE.Vector3().randomDirection().multiplyScalar(0.35 + Math.random() * 0.75)));
  }

  // Edges: each node to its two nearest neighbours on the sphere, plus every node to its hub.
  const edges = new Set();
  const key = (a, b) => (a < b ? a * 1000 + b : b * 1000 + a);
  for (let i = 0; i < N; i++) {
    sphere.map((p, j) => [j, p.distanceToSquared(sphere[i])]).filter(([j]) => j !== i)
      .sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => edges.add(key(i, j)));
  }
  const hubLinks = [];
  for (let i = HUBS.length; i < N; i++) if (!edges.has(key(i, owner[i]))) hubLinks.push([owner[i], i]);
  const edgeList = [...[...edges].map((k) => [Math.floor(k / 1000), k % 1000]), ...hubLinks];
  const meshEdges = edgeList.length - hubLinks.length;

  const nodePos = new Float32Array(N * 3);
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
  nodeGeo.setDrawRange(HUBS.length, N - HUBS.length);
  team.add(new THREE.Points(nodeGeo, new THREE.PointsMaterial({ color: WHITE, size: 0.06 })));
  const hubGeo = new THREE.BufferGeometry();
  hubGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
  hubGeo.setDrawRange(0, HUBS.length);
  const hubMat = new THREE.PointsMaterial({ color: BLUE, size: 0.16 });
  team.add(new THREE.Points(hubGeo, hubMat));

  const edgePos = new Float32Array(edgeList.length * 6);
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePos, 3));
  edgeGeo.setDrawRange(0, meshEdges * 2);
  const edgeMat = new THREE.LineBasicMaterial({ color: WHITE, transparent: true, opacity: 0.13 });
  team.add(new THREE.LineSegments(edgeGeo, edgeMat));
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.BufferAttribute(edgePos, 3));
  linkGeo.setDrawRange(meshEdges * 2, hubLinks.length * 2);
  const linkMat = new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0 });
  team.add(new THREE.LineSegments(linkGeo, linkMat));

  // Signal packets: blue points travelling along random edges.
  const packets = Array.from({ length: 16 }, () => ({ e: Math.floor(Math.random() * edgeList.length), t: Math.random(), speed: 0.4 + Math.random() * 0.6 }));
  const packetPos = new Float32Array(packets.length * 3);
  const packetGeo = new THREE.BufferGeometry();
  packetGeo.setAttribute("position", new THREE.BufferAttribute(packetPos, 3));
  team.add(new THREE.Points(packetGeo, new THREE.PointsMaterial({ color: BLUE, size: 0.09 })));

  const dustCount = 900;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) dustPos.set([(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 40, -Math.random() * 18 + 2], i * 3);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: WHITE, size: 0.025, transparent: true, opacity: 0.35 }));
  scene.add(dust);

  // Hub labels are HTML, projected from 3D each frame, so they stay crisp at any resolution.
  const labelBox = document.createElement("div");
  labelBox.className = "graph-labels";
  labelBox.setAttribute("aria-hidden", "true");
  labelBox.innerHTML = HUBS.map((h) => `<span>${h}</span>`).join("");
  document.body.append(labelBox);
  const labels = [...labelBox.children];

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

  const v = new THREE.Vector3();
  const clock = new THREE.Clock();
  function frame(snap) {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;

    const goal = targetPose(), ease = snap ? 1 : 1 - Math.pow(0.02, dt);
    for (const k in cur) cur[k] += (goal[k] - cur[k]) * ease;

    // Narrow screens: keep the graph centred and up top, behind the text, and quieter.
    team.position.set(narrow ? 0 : cur.x, narrow ? cur.y + 2.2 : cur.y, narrow ? cur.z - 3 : cur.z);
    team.scale.setScalar(cur.s * (narrow ? 0.8 : 1));
    const op = (cur.o * (narrow ? NARROW_DIM : 1)).toFixed(2);
    if (op !== lastOpacity) { canvas.style.opacity = labelBox.style.opacity = lastOpacity = op; }

    // Ease the morph so nodes travel in an arc, not a straight line, between layouts.
    const m = cur.b * cur.b * (3 - 2 * cur.b);
    for (let i = 0; i < N; i++) {
      v.lerpVectors(sphere[i], clusters[i], m);
      v.y += Math.sin(t * 0.8 + i) * 0.03;
      nodePos.set([v.x, v.y, v.z], i * 3);
    }
    nodeGeo.attributes.position.needsUpdate = true;
    hubGeo.attributes.position.needsUpdate = true;
    edgeList.forEach(([a, b], i) => edgePos.set([nodePos[a * 3], nodePos[a * 3 + 1], nodePos[a * 3 + 2], nodePos[b * 3], nodePos[b * 3 + 1], nodePos[b * 3 + 2]], i * 6));
    edgeGeo.attributes.position.needsUpdate = true;
    linkGeo.attributes.position.needsUpdate = true;
    // Sphere links stretch across the page once nodes cluster, so they fade as the hub links take over.
    edgeMat.opacity = (0.1 + cur.ring * 0.08) * (1 - 0.8 * m);
    linkMat.opacity = m * 0.35;
    hubMat.size = 0.14 + cur.ring * 0.06;

    packets.forEach((p, i) => {
      p.t += p.speed * dt;
      if (p.t > 1) { p.t = 0; p.e = Math.floor(Math.random() * edgeList.length); }
      const o = p.e * 6;
      packetPos.set([0, 1, 2].map((k) => edgePos[o + k] + (edgePos[o + 3 + k] - edgePos[o + k]) * p.t), i * 3);
    });
    packetGeo.attributes.position.needsUpdate = true;

    const scrollTurn = scrollY / innerHeight;
    team.rotation.y = t * 0.06 + pointer.x * 0.35 + scrollTurn * 0.5;
    team.rotation.x = pointer.y * 0.2 + Math.sin(scrollTurn) * 0.12 + 0.18;
    dust.position.y = scrollTurn * 1.6;

    renderer.render(scene, camera);

    team.updateMatrixWorld();
    labels.forEach((el, h) => {
      v.set(nodePos[h * 3], nodePos[h * 3 + 1], nodePos[h * 3 + 2]).applyMatrix4(team.matrixWorld).project(camera);
      const show = !narrow && v.z < 1 && cur.b > 0.35;
      el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(0)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(0)}px)`;
      el.style.opacity = show ? Math.min(1, (cur.b - 0.35) * 3).toFixed(2) : "0";
    });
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
