// Hero scene: a lead "core" with worker agents in orbit, passing tasks back and forth.
// A picture of how ArimaOps works. Renders one still frame under reduced motion.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const canvas = document.getElementById("scene");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const AMBER = 0xf2a93b, EMBER = 0xe2643a, CREAM = 0xf3eee5;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
} catch {
  canvas.remove(); // no WebGL: the CSS glow behind the hero stays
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

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshStandardMaterial({ color: AMBER, emissive: EMBER, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.2, flatShading: true })
  );
  const shell = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.5, 1)),
    new THREE.LineBasicMaterial({ color: AMBER, transparent: true, opacity: 0.35 })
  );
  team.add(core, shell);

  const workerGeo = new THREE.OctahedronGeometry(0.17, 0);
  const workers = Array.from({ length: 6 }, (_, i) => {
    const plane = new THREE.Group();
    plane.rotation.set(0.35 + i * 0.42, i * 1.05, 0.2 * i);
    const radius = 2.3 + (i % 3) * 0.55;
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, radius, radius).getPoints(96).map((p) => new THREE.Vector3(p.x, p.y, 0))),
      new THREE.LineBasicMaterial({ color: CREAM, transparent: true, opacity: 0.07 })
    );
    const mesh = new THREE.Mesh(workerGeo, new THREE.MeshStandardMaterial({ color: i === 0 ? 0x9fb4ff : CREAM, emissive: i === 0 ? 0x4455aa : 0x553311, roughness: 0.4, flatShading: true }));
    plane.add(ring, mesh);
    team.add(plane);
    return { plane, mesh, radius, angle: i * 1.7, speed: 0.12 + (i % 3) * 0.05, world: new THREE.Vector3() };
  });

  // Links from the core to each worker, rewritten every frame.
  const linkPos = new Float32Array(workers.length * 6);
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPos, 3));
  const links = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({ color: AMBER, transparent: true, opacity: 0.18 }));
  team.add(links);

  // Packets travel along a link: a task out to a worker, or a pull request back to the core.
  const packetGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const packets = Array.from({ length: 8 }, (_, i) => {
    const m = new THREE.Mesh(packetGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? CREAM : AMBER }));
    team.add(m);
    return { m, w: i % workers.length, t: Math.random(), speed: 0.25 + Math.random() * 0.35, out: i % 2 === 0 };
  });

  const dustCount = 700;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 5 + Math.random() * 9, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    dustPos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) - 3], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xd9b98a, size: 0.035, transparent: true, opacity: 0.55, sizeAttenuation: true }));
  scene.add(dust);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 720 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Wide screens: the team sits right of the headline. Narrow: centred, smaller, behind the text.
    const wide = w >= 900;
    team.position.set(wide ? 3.4 : 0, wide ? 0.1 : 2.2, wide ? 0 : -3);
    team.scale.setScalar(wide ? 1 : 0.8);
    canvas.style.opacity = wide ? "1" : "0.4";
  }

  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;
    const scroll = Math.min(1, scrollY / innerHeight);

    team.rotation.y = t * 0.08 + pointer.x * 0.35 + scroll * 1.2;
    team.rotation.x = pointer.y * 0.2 - scroll * 0.3;
    camera.position.z = 11 + scroll * 4;
    core.rotation.set(t * 0.15, t * 0.22, 0);
    shell.rotation.set(-t * 0.1, t * 0.05, 0);
    core.material.emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.12;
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
      const k = p.out ? p.t : 1 - p.t;
      p.m.position.copy(workers[p.w].world).multiplyScalar(k);
    });

    renderer.render(scene, camera);
  }

  resize();
  addEventListener("resize", resize);

  if (reduce) {
    clock.elapsedTime = 4;
    frame();
  } else {
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    renderer.setAnimationLoop(() => { if (visible && !document.hidden) frame(); else clock.getDelta(); });
  }
}
