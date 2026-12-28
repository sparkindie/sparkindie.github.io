/* ------------------------------------------------------------------
   PUT YOUR REAL LINKS HERE, between the quotes. Empty ones do nothing.
------------------------------------------------------------------- */
const LINKS = {
  facebook: "",
  instagram: "https://www.instagram.com/spark.indie",
  twitter: "",
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);
const replay = (el, cls, ms) => {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  clearTimeout(el["t_" + cls]);
  el["t_" + cls] = setTimeout(() => el.classList.remove(cls), ms);
};

/* ---------- headline letters ---------- */
$$(".letters").forEach(h => {
  const text = h.textContent;
  let i = 0;
  const words = text.split(" ").map(w => {
    const word = document.createElement("span");
    word.className = "word";
    for (const c of w) {
      const b = document.createElement("b");
      b.textContent = c;
      b.style.setProperty("--i", i++);
      b.style.setProperty("--r", rand(-14, 14).toFixed(1) + "deg");
      word.append(b);
    }
    return word;
  });
  const show = document.createElement("span");
  show.setAttribute("aria-hidden", "true");
  words.forEach((w, n) => show.append(...(n ? [" ", w] : [w])));
  const say = document.createElement("span");
  say.textContent = text;
  say.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
  h.replaceChildren(say, show);
});

/* ---------- social links ---------- */
$$("[data-link]").forEach(a => {
  const url = LINKS[a.dataset.link];
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", () => replay(a, "nope", 400));
});
if ($("#year")) $("#year").textContent = new Date().getFullYear();

/* ---------- everything that follows the pointer ---------- */
const buddies = $$(".buddy").map(el => ({ el, eyes: $(".eyes", el), tall: el.classList.contains("tall") }));
const layers = $$("[data-depth]");
const runner = $(".runner"), games = $("#games");
let runX = innerWidth * .15, goal = runX, lastRun = 0, running = false;
let mx = innerWidth / 2, my = innerHeight / 2, queued = false;

function look() {
  queued = false;
  for (const b of buddies) {
    const r = b.el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height * .3);
    const d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / 160), k = b.tall ? 9 : 2.4;
    b.eyes.style.setProperty("--ex", (dx / d * pull * k).toFixed(2) + "px");
    b.eyes.style.setProperty("--ey", (dy / d * pull * k).toFixed(2) + "px");
  }
  if (!calm) for (const l of layers) l.style.setProperty("--px", ((.5 - mx / innerWidth) * l.dataset.depth).toFixed(1) + "px");
  document.body.style.setProperty("--mx", mx + "px");
  document.body.style.setProperty("--my", my + "px");
}
function moved(e) {
  mx = e.clientX; my = e.clientY;
  if (!queued) { queued = true; requestAnimationFrame(look); }
  if (runner && !calm) {
    const r = games.getBoundingClientRect();
    if (my > r.top && my < r.bottom) {
      goal = Math.max(8, Math.min(innerWidth - runner.offsetWidth - 8, mx - runner.offsetWidth / 2));
      if (!running && Math.abs(goal - runX) > 30) { running = true; lastRun = performance.now(); runner.classList.add("run"); requestAnimationFrame(run); }
    }
  }
}
function run(t) {
  const dt = Math.min(.05, (t - lastRun) / 1000); lastRun = t;
  const d = goal - runX, step = Math.min(Math.abs(d), Math.min(620, 140 + Math.abs(d) * 1.6) * dt);
  runX += Math.sign(d) * step;
  runner.style.setProperty("--x", runX.toFixed(1) + "px");
  if (Math.abs(d) > 2) { runner.style.setProperty("--face", d < 0 ? -1 : 1); requestAnimationFrame(run); }
  else { running = false; runner.classList.remove("run"); look(); }
}
addEventListener("pointermove", moved, { passive: true });
addEventListener("pointerdown", moved, { passive: true });
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(look); } }, { passive: true });
if (runner) {
  const home = () => { runX = goal = Math.min(innerWidth - 60, innerWidth * .152); runner.style.setProperty("--x", runX + "px"); };
  home(); addEventListener("resize", home);
}

/* ---------- tilt ---------- */
if (!calm && matchMedia("(hover: hover)").matches) $$("[data-tilt]").forEach(el => {
  const zone = el.closest(".card, .phone-wrap"), max = +el.dataset.tilt;
  zone.addEventListener("pointermove", e => {
    const r = zone.getBoundingClientRect();
    el.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * 2 * max).toFixed(1) + "deg");
    el.style.setProperty("--rx", ((.5 - (e.clientY - r.top) / r.height) * 2 * max).toFixed(1) + "deg");
  });
  zone.addEventListener("pointerleave", () => { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
});

/* ---------- characters ---------- */
function fly(host, el, x, y, frames, ms) {
  el.style.left = x + "px"; el.style.top = y + "px";
  host.append(el);
  if (calm) return el.remove();
  el.animate(frames, { duration: ms, easing: "cubic-bezier(.2,.7,.5,1)" }).onfinish = () => el.remove();
}
function heart(host, x, y) {
  const s = document.createElement("span");
  s.className = "heart";
  const w = rand(20, 44);
  s.innerHTML = `<svg width="${w}" viewBox="0 0 40 38"><path fill="#e40a13" d="M20 37L3 20L1 9L9 1L18 4L21 10L25 3L34 2L39 11L36 21Z"/></svg>`;
  const dx = rand(-70, 70);
  fly(host, s, x, y, [{ transform: "scale(0)" }, { transform: `translate(${dx * .5}px,-60px) scale(1.1) rotate(${rand(-20, 20)}deg)`, offset: .3 }, { transform: `translate(${dx}px,-190px) rotate(${rand(-30, 30)}deg)`, opacity: 0 }], 1700);
}
buddies.forEach(({ el, tall }) => el.addEventListener("click", () => {
  replay(el, "jump", 760);
  if (!tall) return;
  const host = el.closest(".screen, body"), h = host.getBoundingClientRect(), r = el.getBoundingClientRect();
  for (let i = 0; i < 5; i++) setTimeout(heart, i * 90, host, r.left - h.left + r.width * .4, r.top - h.top);
}));

const tree = $(".big-tree");
if (tree) {
  const host = $("#contact");
  tree.addEventListener("click", () => {
    replay(tree, "shake", 500);
    const h = host.getBoundingClientRect(), r = tree.getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      const l = document.createElement("span"), w = rand(9, 24);
      l.className = "leaf";
      l.style.cssText = `width:${w}px;height:${w * .8}px;background:${i % 5 ? "#282828" : "#e40a13"};clip-path:polygon(0 35%,40% 0,100% 20%,82% 78%,35% 100%)`;
      const y = r.top - h.top + rand(.08, .7) * r.height, fall = r.bottom - h.top - y, s = rand(-90, 60);
      fly(host, l, r.left - h.left + rand(.05, .9) * r.width, y, [{ transform: "none" }, { transform: `translate(${s}px,${fall * .5}px) rotate(200deg)`, offset: .5 }, { transform: `translate(${s * .3}px,${fall}px) rotate(${rand(300, 520)}deg)`, offset: .92 }, { transform: `translate(${s * .3}px,${fall}px) rotate(400deg)`, opacity: 0 }], rand(1600, 3000));
    }
  });
}

/* ---------- game cards: alive on hover, focus or tap ---------- */
const cards = $$(".card");
cards.forEach(c => {
  c.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") c.classList.add("live"); });
  c.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") c.classList.remove("live"); });
  c.addEventListener("focus", () => { if (c.matches(":focus-visible")) c.classList.add("live"); });
  c.addEventListener("blur", () => c.classList.remove("live"));
  c.addEventListener("click", e => {
    if (e.pointerType === "mouse") return;
    const on = c.classList.contains("live") && e.pointerType;
    cards.forEach(o => o.classList.remove("live"));
    c.classList.toggle("live", !on);
  });
});

/* ---------- click the paper: ink ---------- */
function blot(host, x, y) {
  const size = rand(70, 170), n = 13, red = Math.random() < .35;
  let d = "", drops = "";
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283, long = Math.random() < .32, r = long ? rand(34, 48) : rand(20, 25), w = .11;
    const p = (ang, rad) => `${(50 + Math.cos(ang) * rad).toFixed(1)} ${(50 + Math.sin(ang) * rad).toFixed(1)}`;
    d += `${i ? "L" : "M"}${p(a - .2, 20)}Q${p(a - w, 21)} ${p(a - w * .55, r)}Q${p(a, r + 4)} ${p(a + w * .55, r)}Q${p(a + w, 21)} ${p(a + .2, 20)}`;
    if (Math.random() < .5) { const q = rand(34, 48), b = a + .24; drops += `<circle cx="${50 + Math.cos(b) * q}" cy="${50 + Math.sin(b) * q}" r="${rand(.7, 2.4)}"/>`; }
  }
  const s = document.createElement("span");
  s.className = "blot";
  s.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px`;
  s.innerHTML = `<svg viewBox="0 0 100 100" fill="${red ? "#e40a13" : "#282828"}"><path d="${d}Z"/>${drops}</svg>`;
  host.append(s);
  setTimeout(() => s.remove(), 6700);
  const all = $$(".blot"); if (all.length > 14) all[0].remove();
}
$$(".screen").forEach(s => s.addEventListener("click", e => {
  if (e.target.closest("a,button,.phone") || String(getSelection())) return;
  const r = s.getBoundingClientRect();
  blot(s, e.clientX - r.left, e.clientY - r.top);
}));

/* ---------- which screen are we on ---------- */
const screens = $$("[data-screen]");
if (screens.length) {
  const dots = $$(".dots a");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    dots.forEach(d => d.getAttribute("href") === "#" + e.target.id ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
    if (e.target.id === "contact") replay($(".tall.big"), "wave", 2600);
  }), { rootMargin: "-50% 0px -49% 0px" });
  screens.forEach(s => io.observe(s));
}

/* ---------- the little game inside the phone ---------- */
const cv = $("#play");
if (cv) {
  const glass = $(".glass"), over = $(".over"), g = cv.getContext("2d");
  const W = 320, bird = new Image(), pine = new Image();
  bird.src = "assets/splat.webp"; pine.src = "assets/pine.svg";
  let H = 660, state = "menu", y, v, trees, bits, score, dist, last, raf = 0, best = 0, lift = 0;
  try { best = +localStorage.getItem("splat-best") || 0; } catch {}
  const X = 92, R = 15;

  function size() {
    const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    if (!w) return;
    cv.width = w * r; cv.height = h * r; H = W * h / w;
    g.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0);
  }
  function start() {
    size();
    y = H * .42; v = 0; trees = []; bits = []; score = 0; dist = 0; state = "ready";
    over.hidden = true; glass.classList.remove("ended"); glass.classList.add("playing");
    cv.focus({ preventScroll: true });
    loop();
  }
  function flap() {
    if (state === "ready") state = "on";
    if (state === "on") { v = -330; lift = 1; for (let i = 0; i < 3; i++) bits.push({ x: X - 6, y: y + 14, vx: rand(-90, -20), vy: rand(20, 120), r: rand(1.5, 4), c: "#282828", t: .6 }); }
  }
  function die() {
    state = "dead";
    for (let i = 0; i < 46; i++) { const a = rand(0, 6.28), s = rand(40, 360); bits.push({ x: X, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(2, 10), c: i % 3 ? "#e40a13" : "#282828", t: 1.4 }); }
    if (score > best) { best = score; try { localStorage.setItem("splat-best", best); } catch {} }
    setTimeout(() => {
      if (state !== "dead") return;
      $("#score").textContent = score; $("#best").textContent = best;
      over.hidden = false; glass.classList.add("ended"); $("#again").focus({ preventScroll: true });
    }, 650);
  }
  function add() {
    const gap = Math.max(158, 205 - score * 3), top = rand(H * .12, H * .88 - gap - 40);
    trees.push({ x: W + 60, top, bot: top + gap, done: false });
  }
  /* a pine is a triangle: thin at the tip, wide at the base */
  const hits = (t, depth) => depth > 0 && Math.abs(X - t.x) < R * .7 + 5 + Math.min(1, depth / 190) * 36;
  function step(dt) {
    if (state === "ready") { y = H * .42 + Math.sin(performance.now() / 260) * 9; return; }
    if (state === "on") {
      const speed = 128 + Math.min(70, score * 3);
      v += 980 * dt; y += v * dt; dist -= speed * dt;
      if (dist <= 0) { add(); dist = 205; }
      for (const t of trees) {
        t.x -= speed * dt;
        if (!t.done && t.x < X) { t.done = true; score++; }
        if (hits(t, y + R - t.bot) || hits(t, t.top - (y - R))) return die();
      }
      trees = trees.filter(t => t.x > -70);
      if (y > H - R) { y = H - R; die(); }
      if (y < R) { y = R; v = 0; }
    }
    lift = Math.max(0, lift - dt * 5);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; b.t -= dt; }
    bits = bits.filter(b => b.t > 0);
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    for (const t of trees) {
      const lb = Math.max(190, H - t.bot), lt = Math.max(190, t.top);
      g.drawImage(pine, t.x - 50, t.bot, 100, lb);
      g.save(); g.translate(t.x, t.top); g.scale(1, -1); g.drawImage(pine, -50, 0, 100, lt); g.restore();
    }
    if (state !== "dead") {
      g.save(); g.translate(X, y); g.rotate(Math.max(-.45, Math.min(.9, v / 620))); g.scale(1 - lift * .14, 1 + lift * .2);
      g.drawImage(bird, -31, -24, 62, 84.3); g.restore();
    }
    for (const b of bits) { g.globalAlpha = Math.min(1, b.t * 2); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.3); g.fill(); }
    g.globalAlpha = 1; g.textAlign = "center"; g.fillStyle = "#e40a13";
    if (state === "ready") { g.font = '30px "Stone Punk"'; g.fillText("Tap to flap", W / 2, H * .66); }
    else if (state === "on") { g.font = '64px "Stone Punk"'; g.fillText(score, W / 2, 112); }
  }
  function loop() {
    cancelAnimationFrame(raf); last = performance.now();
    const f = t => {
      const dt = Math.min(.033, Math.max(0, (t - last) / 1000)); last = t;
      step(dt); draw();
      if (state === "menu" || (state === "dead" && !bits.length)) return;
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  }
  function menu() {
    state = "menu"; cancelAnimationFrame(raf);
    over.hidden = true; glass.classList.remove("playing", "ended");
  }
  $(".splat").addEventListener("click", start);
  $("#again").addEventListener("click", start);
  $("#quit").addEventListener("click", () => { menu(); $(".splat").focus({ preventScroll: true }); });
  cv.addEventListener("pointerdown", e => { e.preventDefault(); flap(); });
  addEventListener("keydown", e => {
    if (state !== "ready" && state !== "on") return;
    if (e.code === "Escape") return menu();
    if (e.target === cv && (e.code === "Space" || e.code === "ArrowUp")) { e.preventDefault(); if (!e.repeat) flap(); }
  });
  addEventListener("resize", () => { if (state !== "menu") size(); });
  /* scrolled away or switched tab mid-game: back to the phone menu */
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && state !== "menu") menu(); }).observe(cv);
  document.addEventListener("visibilitychange", () => { if (document.hidden && state === "on") menu(); });
}
