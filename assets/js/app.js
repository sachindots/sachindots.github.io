(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Blog topic filter. Works with or without motion.
  const chips = $$(".chip[data-filter]");
  const applyFilter = (tag) => {
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === tag)));
    $$("#posts .reel").forEach((card) => {
      card.hidden = tag !== "" && !card.dataset.tags.split(" ").includes(tag);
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

  const nav = document.querySelector("nav.bar");
  const solidNav = () => nav.classList.toggle("solid", scrollY > 40 || !document.body.classList.contains("home"));
  solidNav();
  addEventListener("scroll", solidNav, { passive: true });

  // The featured video only plays while on screen, and never on its own under reduced motion.
  const video = document.querySelector(".screen video");
  if (video) {
    if (reduce) { video.removeAttribute("autoplay"); video.controls = true; }
    else new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()), { threshold: 0.2 }).observe(video);
  }

  if (reduce) return;
  document.documentElement.classList.add("anim");

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + "ms"; io.observe(el); });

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

  // The featured screen starts tilted back and lies flat as it scrolls into view.
  const screen = document.querySelector("[data-tilt-scroll]");
  if (screen) {
    let ticking = false;
    const tilt = () => {
      ticking = false;
      const r = screen.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.9)));
      screen.style.setProperty("--rx", (28 * (1 - p)).toFixed(2) + "deg");
      screen.style.setProperty("--sc", (0.88 + 0.12 * p).toFixed(3));
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(tilt); } }, { passive: true });
    tilt();
  }

  if (finePointer) $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
})();
