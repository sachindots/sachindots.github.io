(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const onFrame = (fn) => { let busy = false; return (...a) => { if (busy) return; busy = true; requestAnimationFrame(() => { busy = false; fn(...a); }); }; };

  // Blog topic filter. Works with or without motion.
  const chips = $$(".chip[data-filter]");
  const applyFilter = (tag) => {
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === tag)));
    $$("#posts .reel").forEach((card) => {
      card.hidden = tag !== "" && !card.dataset.tags.split("|").includes(tag);
    });
  };
  chips.forEach((c) => c.addEventListener("click", () => {
    applyFilter(c.dataset.filter);
    history.replaceState(null, "", c.dataset.filter ? "#" + c.id : location.pathname);
  }));
  if (chips.length && location.hash) {
    const hit = chips.find((c) => "#" + c.id === location.hash);
    if (hit) applyFilter(hit.dataset.filter);
  }

  // Nav: solid once you leave the hero, tucked away while reading down, back on any scroll up.
  const nav = document.querySelector("nav.bar");
  let lastY = scrollY;
  const onNav = () => {
    nav.classList.toggle("solid", scrollY > 40 || !document.body.classList.contains("home"));
    if (!reduce) nav.classList.toggle("away", scrollY > lastY && scrollY > innerHeight * 0.6 && !nav.contains(document.activeElement));
    lastY = scrollY;
  };
  onNav();
  addEventListener("scroll", onFrame(onNav), { passive: true });

  // Videos play only while on screen, and never on their own under reduced motion.
  $$(".screen video, .phone video").forEach((video) => {
    if (reduce) { video.removeAttribute("autoplay"); video.controls = true; return; }
    new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()), { threshold: 0.25 }).observe(video);
  });
  const unmute = document.querySelector(".unmute");
  if (unmute) unmute.addEventListener("click", () => {
    const v = unmute.parentElement.querySelector("video");
    v.muted = !v.muted;
    if (!v.muted) v.play().catch(() => {});
    unmute.setAttribute("aria-pressed", String(!v.muted));
    unmute.textContent = v.muted ? "Sound on" : "Sound off";
  });
  if (reduce && unmute) unmute.hidden = true;

  if (reduce) return;
  const root = document.documentElement;
  root.classList.add("anim");

  // Split headings into words. Elements like <em> keep their styling; their words split inside them.
  let wordIndex = 0;
  const splitNode = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span"), wi = document.createElement("span");
          w.className = "w"; wi.className = "wi"; wi.textContent = part;
          wi.style.setProperty("--i", wordIndex++);
          w.append(wi); frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        splitNode(child);
      }
    });
  };
  $$(".split").forEach((el) => { wordIndex = 0; splitNode(el); });

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(e.target);
    // Once a tilt card has landed, hand its transform back to the quick pointer tilt.
    if (e.target.classList.contains("tilt")) setTimeout(() => e.target.classList.remove("reveal", "in"), 1300);
  }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + "ms"; io.observe(el); });
  $$(".split").forEach((el) => io.observe(el));

  function countUp(el) {
    const m = el.textContent.trim().match(/^([\d.]+)(.*)$/);
    if (!m) return;
    const target = parseFloat(m[1]), decimals = (m[1].split(".")[1] || "").length, suffix = m[2];
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 1400), eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Long-form pieces arrive one by one: headings, figures, diagrams, tables.
  $$(".prose > h2, .prose > figure, .prose > table, .prose > pre, .prose > blockquote, .prose .diagram, .prose .stat-row").forEach((el) => {
    el.classList.add("reveal");
    io.observe(el);
  });

  // Scroll-driven 3D: screens and post covers lie flat as they arrive; the Dot coin flips as you pass.
  const screens = $$("[data-tilt-scroll]");
  const bar = document.querySelector(".read-progress");
  const article = document.querySelector(".prose");
  const coin = document.querySelector(".coin");
  const parallax = $$(".work-media img");
  const progress = (el) => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))); };
  const onScroll3d = () => {
    const sr = screens.map((s) => s.getBoundingClientRect());
    screens.forEach((s, i) => {
      const p = Math.min(1, Math.max(0, (innerHeight - sr[i].top) / (innerHeight * 0.9)));
      s.style.setProperty("--rx", (32 * (1 - p)).toFixed(2) + "deg");
      s.style.setProperty("--sc", (0.86 + 0.14 * p).toFixed(3));
    });
    if (bar && article) {
      const r = article.getBoundingClientRect();
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * 0.6))).toFixed(3)})`;
    }
    const rects = parallax.map((img) => img.parentElement.getBoundingClientRect());
    parallax.forEach((img, i) => {
      const r = rects[i];
      if (r.bottom < 0 || r.top > innerHeight) return;
      img.style.setProperty("--par", (((r.top + r.height / 2) / innerHeight - 0.5) * -36).toFixed(1) + "px");
    });
    if (coin) {
      // Rest on a face most of the way, then flip quickly, so the coin is rarely seen edge-on.
      const raw = progress(coin) * 3, n = Math.floor(raw), f = Math.min(1, Math.max(0, (raw - n - 0.4) / 0.2));
      coin.style.setProperty("--spin", ((n + f) * 180).toFixed(1) + "deg");
    }
  };
  addEventListener("scroll", onFrame(onScroll3d), { passive: true });
  onScroll3d();

  if (!finePointer) return;

  // Cards tilt toward the pointer, with a glare that follows it.
  $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(1100px) rotateX(${((0.5 - y) * 9).toFixed(2)}deg) rotateY(${((x - 0.5) * 11).toFixed(2)}deg) translateZ(10px)`;
      card.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  // Facts, phone and coin lean with the pointer across their whole section.
  const lean = (zone, apply) => {
    if (!zone) return;
    zone.addEventListener("pointermove", (e) => {
      const r = zone.getBoundingClientRect();
      apply((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    });
    zone.addEventListener("pointerleave", () => apply(null, null));
  };
  lean(document.querySelector(".feature-body"), (x, y) => $$(".fact").forEach((f, i) => {
    f.style.setProperty("--fx", x === null ? "0deg" : (x * (14 + i * 3)).toFixed(2) + "deg");
    f.style.setProperty("--fy", y === null ? "0deg" : (-y * (12 + i * 2)).toFixed(2) + "deg");
  }));
  const phone = document.querySelector(".phone");
  lean(document.querySelector(".kios"), (x, y) => {
    if (!phone) return;
    phone.style.setProperty("--py", x === null ? "-14deg" : (x * 30 - 6).toFixed(2) + "deg");
    phone.style.setProperty("--px", y === null ? "6deg" : (-y * 18).toFixed(2) + "deg");
  });

  // Buttons lean toward the pointer when it comes close.
  $$(".btn").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });

  const ring = document.createElement("div");
  ring.className = "cursor";
  ring.setAttribute("aria-hidden", "true");
  document.body.append(ring);
  let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, trailing = false;
  const trail = () => {
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    ring.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
    trailing = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5;
    if (trailing) requestAnimationFrame(trail);
  };
  addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    ring.classList.toggle("hot", !!e.target.closest("a, button, .tilt"));
    if (!trailing) { trailing = true; requestAnimationFrame(trail); }
  }, { passive: true });
})();
