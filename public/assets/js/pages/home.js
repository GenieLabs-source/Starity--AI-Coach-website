/* ═══════════════════════════════════════════════════════════════════
   STARITY — S1 HERO SCROLL ENGINE

   VIDEO SCRUB STRATEGY
   ─────────────────────────────────────────────────────────────────
   video.currentTime seeks are async. If you fire 60/sec they queue
   up and fall further behind — that's the "stuck" feeling.
   Fix: gate seeks with the `seeked` event. Only one seek in flight
   at a time; always update to the LATEST target so we never chase
   stale positions. On desktop also use requestVideoFrameCallback
   when available (fires when frame is actually painted = zero lag).

   SCROLL PHASES  (hero progress 0 → 1 over 480vh)
   ──────────────────────────────────────────────────────────────────
   0.00 – 0.08   Scroll hint fades out
   0.00 – 0.15   Init overlay + copy fade OUT; video 75→100%
   0.00 – 1.00   Video scrubs (linear, raw scroll — no lerp lag)
   0.40 – 0.58   Story overlay (#1A050D) fades IN
   0.55 – 0.68   Story line 1 (translateY 28→0)
   0.62 – 0.74   Story line 2
   0.68 – 0.80   Story line 3
   0.76 – 0.87   Subheading
   0.83 – 0.95   CTA
   past hero     Nav + S2 fade in
   ═══════════════════════════════════════════════════════════════════ */

// ── Elements ──────────────────────────────────────────────────────
const nav      = document.getElementById('s0-nav');
const heroSec  = document.getElementById('s1-hero');
const video    = document.getElementById('hero-video');
const initOvl  = document.getElementById('hero-init-overlay');
const initCopy = document.getElementById('hero-init-copy');
const scrollInd= document.getElementById('scroll-indicator');
const storyOvl = document.getElementById('hero-story-overlay');
const line1    = document.getElementById('story-line-1');
const line2    = document.getElementById('story-line-2');
const line3    = document.getElementById('story-line-3');
const storySub = document.getElementById('story-sub');
const storyCta = document.getElementById('story-cta');

// ── Config ────────────────────────────────────────────────────────
const VIDEO_SRC = './assets/video/hero.mp4';
const LERP      = 0.14;   // CSS transitions only — NOT used for video

// ── Scroll state ──────────────────────────────────────────────────
let targetProg = 0;   // raw, updated on every scroll event
let smoothProg = 0;   // lerped, only for CSS
let heroRunway = 0;

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Math ──────────────────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t;
function ss(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
function fade(el, a, ty = 0) {
  el.style.opacity   = a;
  el.style.transform = `translateY(${ty.toFixed(2)}px)`;
}

// ── Video seek gate ───────────────────────────────────────────────
// Never queue stale seeks. One seek in flight; always chase latest.
let vidReady    = false;
let seekBusy    = false;
let wantedTime  = 0;      // latest desired currentTime

function flushSeek() {
  if (!vidReady || seekBusy) return;
  const t = Math.min(wantedTime, video.duration - 0.001);
  if (Math.abs(video.currentTime - t) < 0.001) return; // already there
  seekBusy = true;
  video.currentTime = t;
}

video.addEventListener('seeked', () => {
  seekBusy = false;
  flushSeek();           // immediately apply any position that arrived while we were busy
});

// ── Video load & decoder warm-up ─────────────────────────────────
video.muted    = true;
video.src      = VIDEO_SRC;
video.preload  = 'auto';
video.load();

video.addEventListener('loadedmetadata', () => {
  vidReady = true;
  // Warm up the decoder (required for iOS Safari to allow seeking)
  video.play().then(() => {
    video.pause();
    video.currentTime = 0;
  }).catch(() => {});
}, { once: true });

// ── Measure runway ────────────────────────────────────────────────
function measure() {
  heroRunway = heroSec.offsetHeight - window.innerHeight;
}
measure();
window.addEventListener('resize', measure, { passive: true });

// ── Scroll → targetProg ───────────────────────────────────────────
window.addEventListener('scroll', () => {
  const scrolled = -heroSec.getBoundingClientRect().top;
  targetProg  = Math.max(0, Math.min(1, scrolled / heroRunway));
  // Update seek target immediately on scroll (don't wait for rAF)
  if (vidReady && video.duration > 0) {
    wantedTime = targetProg * video.duration;
    flushSeek();
  }
}, { passive: true });

// ── rAF loop — CSS animations only ───────────────────────────────
function tick() {
  smoothProg = lerp(smoothProg, targetProg, LERP);
  const p = smoothProg;

  if (!prefersReduced) {

    scrollInd.style.opacity = 1 - ss(0, 0.08, p);

    const ia = 1 - ss(0, 0.15, p);
    initOvl.style.opacity  = ia * 0.30;
    initCopy.style.opacity = ia;

    const bri = lerp(75, 100, ss(0, 0.15, p));
    video.style.filter = `brightness(${bri.toFixed(1)}%)`;

    storyOvl.style.opacity = ss(0.40, 0.58, p);

    const f1 = ss(0.55, 0.68, p);
    fade(line1, f1, lerp(28, 0, f1));

    const f2 = ss(0.62, 0.74, p);
    fade(line2, f2, lerp(28, 0, f2));

    const f3 = ss(0.68, 0.80, p);
    fade(line3, f3, lerp(28, 0, f3));

    const fsub = ss(0.76, 0.87, p);
    fade(storySub, fsub, lerp(20, 0, fsub));

    const fcta = ss(0.83, 0.95, p);
    fade(storyCta, fcta, lerp(16, 0, fcta));
  }

  // Nav + S2 — trigger once the hero bottom is halfway past viewport
  const heroBtm  = heroSec.getBoundingClientRect().bottom;
  const pastHero = heroBtm < window.innerHeight * 0.5;
  nav.classList.toggle('visible', pastHero);

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);

/* ═══════════════════════════════════════════════════════════════════
   S2 — STUCK: CARD FAN SCROLL ENGINE
   Scroll phases (0 → 1 over 300vh):
     0.00–0.12  Eyebrow + "Feeling stuck?" fades up
     0.08–0.48  Cards fan from stacked center outward (center first)
     0.54–0.76  Cards scatter/explode (outer cards first)
     0.55–0.70  Heading fades out
     0.68–0.90  "You're not alone." rises in
     0.76–0.94  Sub-text fades in
   ═══════════════════════════════════════════════════════════════════ */
{
  const sec    = document.getElementById('s2-stuck');
  const head   = document.getElementById('s2-head');
  const cards  = [...document.querySelectorAll('.s2-card')];
  const res    = document.getElementById('s2-resolution');
  const resSub = document.getElementById('s2-res-sub');

  // Fan geometry (spec: 178px, 17deg)
  const FAN_X   = 178;
  const FAN_ROT = 17;
  const CTR     = 2;   // center card index

  // Scatter vectors — from fully-fanned position
  const SCATTER = [
    { dx: -440, dy: -130, dr: -60 },
    { dx: -240, dy: -270, dr: -30 },
    { dx:   10, dy: -310, dr:   5 },
    { dx:  250, dy: -260, dr:  32 },
    { dx:  460, dy: -120, dr:  62 },
  ];

  let s2Raw = 0, s2Smooth = 0, s2Runway = 0;

  function s2ss(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  function s2Measure() {
    s2Runway = sec.offsetHeight - window.innerHeight;
  }
  s2Measure();
  window.addEventListener('resize', s2Measure, { passive: true });

  window.addEventListener('scroll', () => {
    const scrolled = -sec.getBoundingClientRect().top;
    s2Raw = Math.max(0, Math.min(1, scrolled / s2Runway));
  }, { passive: true });

  function s2Render(p) {
    // ── Heading: up 0–0.12, hold, out 0.55–0.70 ─────────────────
    const hIn  = s2ss(0.00, 0.12, p);
    const hOut = s2ss(0.55, 0.70, p);
    const hA   = hIn * (1 - hOut);
    head.style.opacity   = hA;
    head.style.transform =
      `translate(-50%, calc(-50% + ${(lerp(22, 0, hIn) - lerp(0, 18, hOut)).toFixed(1)}px))`;

    // ── Cards ─────────────────────────────────────────────────────
    cards.forEach((card, i) => {
      const off  = i - CTR;
      const dist = Math.abs(off);

      // Fan in: center card first, then outward (dist=0 earliest)
      const fStart = 0.08 + dist * 0.05;
      const fEnd   = fStart + 0.24;
      const fT     = s2ss(fStart, fEnd, p);

      const fanX   = off  * FAN_X;
      const fanRot = off  * FAN_ROT;
      // Spec: Y-drop = |offset| × (spacing × 0.17)
      const fanY   = dist * (FAN_X * 0.17);

      // Scatter out: outer cards exit first
      const sc     = SCATTER[i];
      const eStart = 0.54 + (2 - dist) * 0.04;
      const eEnd   = eStart + 0.20;
      const eT     = s2ss(eStart, eEnd, p);

      const x   = fanX * fT + sc.dx * eT;
      const y   = fanY * fT + sc.dy * eT;
      const rot = fanRot * fT + (sc.dr - fanRot) * eT * fT;

      // Fade in quickly as fan starts; fade out on scatter
      const fadeIn  = Math.min(1, fT * 5);
      const opacity = fadeIn * (1 - eT);

      card.style.opacity   = opacity;
      card.style.transform =
        `translate(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px)) rotate(${rot.toFixed(2)}deg)`;
      card.style.zIndex    = 10 - dist;
    });

    // ── Resolution: main 0.68–0.90, sub 0.76–0.94 ────────────────
    const rA  = s2ss(0.68, 0.90, p);
    const rY  = lerp(38, 0, rA);
    res.style.opacity   = rA;
    res.style.transform =
      `translate(-50%, calc(-50% + ${rY.toFixed(1)}px))`;
    resSub.style.opacity = s2ss(0.76, 0.94, p);
  }

  function s2Raf() {
    s2Smooth = lerp(s2Smooth, s2Raw, 0.10);
    s2Render(s2Smooth);
    requestAnimationFrame(s2Raf);
  }
  requestAnimationFrame(s2Raf);
}

/* ═══════════════════════════════════════════════════════════════════
   S3 — CAREER DNA REVEAL SCROLL ENGINE
   ═════════════════════════════════════════════════════════════════ */
{
  const sec        = document.getElementById('s3-dna');
  const scene1     = document.getElementById('s3-scene1');
  const resumeWrap = document.getElementById('s3-resume-wrap');
  const chips      = [...document.querySelectorAll('.s3-chip')];
  const cvs        = document.getElementById('s3-canvas');
  const finalCopy  = document.getElementById('s3-final-copy');
  const ctx        = cvs.getContext('2d');

  let W = 0, H = 0;
  function s3ResizeCanvas() {
    W = cvs.width  = cvs.offsetWidth;
    H = cvs.height = cvs.offsetHeight;
  }
  s3ResizeCanvas();
  window.addEventListener('resize', s3ResizeCanvas, { passive: true });

  /* Node definitions: px/py are proportions of canvas W/H */
  const NODES = [
    { label: 'Experience',      type: 'resume',  px: 0.38, py: 0.44 },
    { label: 'Skills',          type: 'resume',  px: 0.52, py: 0.36 },
    { label: 'Projects',        type: 'resume',  px: 0.64, py: 0.44 },
    { label: 'Education',       type: 'resume',  px: 0.43, py: 0.57 },
    { label: 'Achievements',    type: 'resume',  px: 0.60, py: 0.57 },
    { label: 'Career Goals',    type: 'insight', px: 0.20, py: 0.27 },
    { label: 'Strengths',       type: 'insight', px: 0.50, py: 0.17 },
    { label: 'Work Style',      type: 'insight', px: 0.81, py: 0.27 },
    { label: 'Values',          type: 'insight', px: 0.14, py: 0.50 },
    { label: 'Personality',     type: 'insight', px: 0.27, py: 0.70 },
    { label: 'Motivation',      type: 'insight', px: 0.50, py: 0.77 },
    { label: 'Leadership',      type: 'insight', px: 0.73, py: 0.70 },
    { label: 'Market Fit',      type: 'insight', px: 0.86, py: 0.50 },
    { label: 'Salary Potential',type: 'insight', px: 0.79, py: 0.34 },
    { label: 'Confidence',      type: 'insight', px: 0.33, py: 0.19 },
    { label: 'Communication',   type: 'insight', px: 0.67, py: 0.19 },
    { label: 'Decision Making', type: 'insight', px: 0.51, py: 0.50 },
  ];

  const EDGES = [
    [0,1],[1,2],[0,3],[2,4],[3,4],[3,1],      // inter-resume
    [0,5],[0,8],[0,14],[1,6],[1,15],[1,16],    // resume→insight
    [2,7],[2,13],[2,15],[3,5],[3,14],
    [4,10],[4,11],[4,12],
    [5,6],[6,7],[7,13],[8,9],[9,10],           // insight→insight
    [10,11],[11,12],[12,13],[6,14],[7,15],
    [5,8],[9,16],[10,16],[11,7],
  ];

  /* 36 particles distributed across edges */
  const PARTS = Array.from({ length: 36 }, (_, i) => ({
    edge:  i % EDGES.length,
    t:     Math.random(),
    speed: 0.0008 + Math.random() * 0.0014,
    dir:   Math.random() > 0.5 ? 1 : -1,
  }));

  /* Chip scatter vectors (px from center) */
  const SCATTER = [
    { tx:-310, ty:-100 },{ tx:-160, ty: 95 },{ tx: -50, ty:-195 },
    { tx: 130, ty: 145 },{ tx: 285, ty: -75 },{ tx:-385, ty:  55 },
    { tx:-225, ty:-175 },{ tx: 345, ty:-155 },{ tx:-410, ty: 195 },
    { tx:-175, ty: 275 },{ tx:   5, ty: 305 },{ tx: 195, ty: 255 },
    { tx: 385, ty: 175 },{ tx: 315, ty: -45 },{ tx: -95, ty:-265 },
    { tx: 165, ty:-215 },{ tx: 100, ty:  75 },
  ];

  function s3ss(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  function nxy(node) {
    return { x: node.px * W, y: node.py * H };
  }

  /* Draw one edge at progress t (0→1 = full line drawn) */
  function drawEdge(a, b, t) {
    if (t <= 0) return;
    const f = nxy(a), g = nxy(b);
    const isI = (a.type === 'insight' || b.type === 'insight');
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.lineTo(f.x + (g.x - f.x) * t, f.y + (g.y - f.y) * t);
    ctx.strokeStyle = isI
      ? `rgba(198,9,63,${0.12 + t * 0.14})`
      : `rgba(249,241,243,${0.06 + t * 0.07})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  /* Draw one node at draw-progress t, with time for pulse */
  function drawNode(node, t, time) {
    if (t <= 0) return;
    const { x, y } = nxy(node);
    const pulse = 1 + 0.11 * Math.sin(time * 1.6 + node.px * 9.4);
    const r = t * 7 * pulse;

    if (node.type === 'insight' && t > 0.4) {
      const grd = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
      grd.addColorStop(0, `rgba(198,9,63,${0.22 * t})`);
      grd.addColorStop(1, 'rgba(198,9,63,0)');
      ctx.beginPath();
      ctx.arc(x, y, r * 4, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (node.type === 'insight') {
      ctx.fillStyle = `rgba(198,9,63,${0.65 + 0.35 * t})`;
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(249,241,243,${0.10 * t})`;
      ctx.strokeStyle = `rgba(249,241,243,${0.52 * t})`;
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
    }

    if (t > 0.55) {
      ctx.font = `10px 'JetBrains Mono', monospace`;
      ctx.fillStyle = `rgba(249,241,243,${(t - 0.55) * 0.80})`;
      ctx.textAlign = 'center';
      ctx.fillText(node.label, x, y + r + 15);
    }
  }

  function drawParticle(p) {
    p.t += p.speed * p.dir;
    if (p.t > 1) p.t = 0;
    if (p.t < 0) p.t = 1;
    const [ai, bi] = EDGES[p.edge];
    const f = nxy(NODES[ai]), g = nxy(NODES[bi]);
    const isI = (NODES[ai].type === 'insight' || NODES[bi].type === 'insight');
    ctx.beginPath();
    ctx.arc(
      f.x + (g.x - f.x) * p.t,
      f.y + (g.y - f.y) * p.t,
      1.4, 0, Math.PI * 2
    );
    ctx.fillStyle = isI ? 'rgba(198,9,63,0.75)' : 'rgba(249,241,243,0.45)';
    ctx.fill();
  }

  function renderCanvas(dp, time) {
    ctx.clearRect(0, 0, W, H);
    if (dp <= 0) return;

    EDGES.forEach((e, i) => {
      const s = (i / EDGES.length) * 0.62;
      drawEdge(NODES[e[0]], NODES[e[1]], s3ss(s, s + 0.38, dp));
    });

    NODES.forEach((node, i) => {
      const s = (i / NODES.length) * 0.44;
      drawNode(node, s3ss(s, s + 0.26, dp), time);
    });

    if (dp > 0.28) PARTS.forEach(drawParticle);
  }

  let s3Raw = 0, s3Smooth = 0, s3Runway = 0, drawProg = 0;

  function s3Measure() {
    s3Runway = sec.offsetHeight - window.innerHeight;
  }
  s3Measure();
  window.addEventListener('resize', s3Measure, { passive: true });

  window.addEventListener('scroll', () => {
    const scrolled = -sec.getBoundingClientRect().top;
    s3Raw = Math.max(0, Math.min(1, scrolled / s3Runway));
  }, { passive: true });

  const pctEl   = document.getElementById('s3-pct');
  const hlPre   = document.getElementById('s3-hl-pre');
  const hlPost  = document.getElementById('s3-hl-post');

  function s3Render(p, t) {
    /* Scene 1 — counter then headline text */
    const h1i  = s3ss(0.00, 0.08, p);   // scene fades in
    const h1o  = s3ss(0.22, 0.32, p);   // scene exits upward
    const h1a  = h1i * (1 - h1o);

    // Counter: 0% → 10% as progress moves 0→0.09
    const countVal = Math.round(s3ss(0.00, 0.09, p) * 10);
    pctEl.textContent = countVal + '%';

    // Surrounding text fades in AFTER counter lands at 10%
    const textA = s3ss(0.08, 0.14, p) * (1 - h1o);
    hlPre.style.opacity  = textA;
    hlPost.style.opacity = textA;

    scene1.style.opacity = h1a;
    // Entry: slides up from below. Exit: continues sliding up.
    const entryY = lerp(48, 0, h1i);
    const exitY  = lerp(0, -52, h1o);
    scene1.style.transform =
      `translate(-50%, calc(-50% + ${(entryY + exitY).toFixed(1)}px))`;

    /* Scene 2 — resume card: slides in from below, exits upward */
    const r2i = s3ss(0.28, 0.42, p);
    const r2o = s3ss(0.44, 0.57, p);
    const r2a = r2i * (1 - r2o);
    const fy  = Math.sin(t * 0.52) * 8 + lerp(70, 0, r2i) + lerp(0, -50, r2o);
    const fr  = Math.sin(t * 0.35) * 1.4;
    resumeWrap.style.opacity   = r2a;
    resumeWrap.style.transform =
      `translate(-50%, calc(-50% + ${fy.toFixed(2)}px)) rotate(${fr.toFixed(2)}deg)`;

    /* Scene 3 — chips scatter from center then float */
    const chipOut = s3ss(0.56, 0.70, p);
    chips.forEach((chip, i) => {
      const sc = SCATTER[i];
      const si = s3ss(0.34 + i * 0.012, 0.54 + i * 0.010, p);
      const cf = Math.sin(t * 0.42 + i * 0.72) * 7;
      chip.style.opacity   = si * (1 - chipOut);
      chip.style.transform =
        `translate(calc(-50% + ${(sc.tx * si).toFixed(1)}px), calc(-50% + ${(sc.ty * si + cf).toFixed(1)}px))`;
    });

    /* Scene 4 — canvas */
    drawProg          = s3ss(0.54, 0.90, p);
    const canvasA     = s3ss(0.54, 0.68, p) * (1 - s3ss(0.90, 1.00, p));
    cvs.style.opacity = canvasA;

    /* Scene 5 — final copy */
    const fci = s3ss(0.76, 0.90, p);
    const fco = s3ss(0.90, 1.00, p);
    finalCopy.style.opacity   = fci * (1 - fco);
    finalCopy.style.transform =
      `translate(-50%, calc(-50% + ${lerp(28, 0, fci).toFixed(1)}px))`;

    /* Scene 6 — sticky exit fade */
    document.getElementById('s3-sticky').style.opacity =
      (1 - s3ss(0.90, 1.00, p) * 0.55).toFixed(3);
  }

  function s3Raf(now) {
    s3Smooth = lerp(s3Smooth, s3Raw, 0.10);
    const t  = now / 1000;
    s3Render(s3Smooth, t);
    renderCanvas(drawProg, t);
    requestAnimationFrame(s3Raf);
  }
  requestAnimationFrame(s3Raf);
}

/* ═══════════════════════════════════════════════════════════════════
   S4 — HOW IT WORKS — NEW STEPS + ORIGINAL SCREENS
   ═════════════════════════════════════════════════════════════════ */
{
  const newSteps = [...document.querySelectorAll('.s4-new-step')];
  const screens  = [0,1,2,3,4].map(i => document.getElementById('s4-sc'+i));
  const urlTxt   = document.getElementById('s4-burl-txt');

  const URLS = [
    'starity.app/upload',
    'starity.app/ambitions',
    'starity.app/dna',
    'starity.app/plan',
    'starity.app/coach',
  ];

  let current = 0;

  function goTo(n) {
    n = Math.max(0, Math.min(4, n));
    if (n === current) return;

    const dir = n > current ? 1 : -1;
    const old = screens[current];
    old.style.transform = `translateX(${-100 * dir}%)`;
    old.classList.remove('s4-sc-active');

    const neo = screens[n];
    neo.style.transition = 'none';
    neo.style.transform  = `translateX(${100 * dir}%)`;
    neo.classList.add('s4-sc-active');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        neo.style.transition = '';
        neo.style.transform  = 'translateX(0)';
      });
    });

    newSteps.forEach((s, i) => s.classList.toggle('s4-ns-active', i === n));

    if (urlTxt) urlTxt.textContent = URLS[n];
    current = n;
  }

  newSteps.forEach((s, i) => s.addEventListener('click', () => goTo(i)));

  document.querySelectorAll('.s4-sncont[data-cont]').forEach(btn => {
    btn.addEventListener('click', () => goTo(+btn.dataset.cont + 1));
  });
  document.querySelectorAll('.s4-snbk[data-back]').forEach(btn => {
    btn.addEventListener('click', () => goTo(+btn.dataset.back - 1));
  });
}

/* S5 removed */

/* ═══════════════════════════════════════════════════════════════════
   S6 — WHAT YOU GET: SCI-FI ORBIT DIAGRAM
   Glowing energy lines · holographic cards · rotating SVG rings
   Bidirectional particles · mouse parallax · hover interactivity
═══════════════════════════════════════════════════════════════════ */
{
  const section = document.getElementById('s6-whatyouget');
  const wrap    = document.getElementById('s6-orbit-wrap');
  const svgEl   = document.getElementById('s6-svg');
  const cards   = [...document.querySelectorAll('.s6-card')];
  const cis     = cards.map(c => c.querySelector('.s6-ci'));
  const N = 5, RF = 0.376, C_GAP = 68, CARD_PULL = 88;

  /* ── Mini DNA canvas (140×140) ── */
  const dnaEl  = document.getElementById('s6-dna');
  const dnaCtx = dnaEl.getContext('2d');
  const W_DNA = 140, H_DNA = 140;
  const DN = [
    {x:.50,y:.13},{x:.83,y:.27},{x:.87,y:.60},
    {x:.65,y:.86},{x:.35,y:.86},{x:.13,y:.60},
    {x:.17,y:.27},{x:.50,y:.50}
  ];
  const DE = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[7,0],[7,2],[7,4],[7,6]];
  const DP = DE.map((e,i) => ({ ei:i, t:i/DE.length, spd:.0024+Math.random()*.0020 }));

  function drawDNA(t) {
    dnaCtx.clearRect(0,0,W_DNA,H_DNA);
    DE.forEach(([a,b]) => {
      const na=DN[a], nb=DN[b];
      const grd=dnaCtx.createLinearGradient(na.x*W_DNA,na.y*H_DNA,nb.x*W_DNA,nb.y*H_DNA);
      grd.addColorStop(0,'rgba(198,9,63,0.50)');
      grd.addColorStop(1,'rgba(198,9,63,0.15)');
      dnaCtx.beginPath(); dnaCtx.moveTo(na.x*W_DNA,na.y*H_DNA); dnaCtx.lineTo(nb.x*W_DNA,nb.y*H_DNA);
      dnaCtx.strokeStyle=grd; dnaCtx.lineWidth=1.2; dnaCtx.stroke();
    });
    DN.forEach((n,i) => {
      const pulse=1+.32*Math.sin(t*1.5+i*.95);
      const r=(i===7?6:3.5)*pulse;
      dnaCtx.beginPath(); dnaCtx.arc(n.x*W_DNA,n.y*H_DNA,r*2.2,0,Math.PI*2);
      const g=dnaCtx.createRadialGradient(n.x*W_DNA,n.y*H_DNA,0,n.x*W_DNA,n.y*H_DNA,r*2.2);
      g.addColorStop(0,i===7?'rgba(198,9,63,0.50)':'rgba(198,9,63,0.28)');
      g.addColorStop(1,'transparent');
      dnaCtx.fillStyle=g; dnaCtx.fill();
      dnaCtx.beginPath(); dnaCtx.arc(n.x*W_DNA,n.y*H_DNA,r,0,Math.PI*2);
      dnaCtx.fillStyle=i===7?'#C6093F':'rgba(198,9,63,0.82)'; dnaCtx.fill();
    });
    DP.forEach(p => {
      p.t=(p.t+p.spd)%1;
      const [a,b]=DE[p.ei]; const na=DN[a],nb=DN[b];
      const px=(na.x+(nb.x-na.x)*p.t)*W_DNA, py=(na.y+(nb.y-na.y)*p.t)*H_DNA;
      dnaCtx.beginPath(); dnaCtx.arc(px,py,2,0,Math.PI*2);
      dnaCtx.fillStyle='rgba(255,60,100,0.92)'; dnaCtx.fill();
    });
  }

  /* ── Orbit state ── */
  let lineBaseEls=[], lineGlowEls=[], lineData=[];
  let dotEls=[], dots=[];
  let ringEl1, ringEl2, ringEl3;
  let ring1Off=0, ring2Off=0, ring3Off=0;
  let s6t=0, revealed=false;
  let tMX=0, tMY=0, mouseX=0, mouseY=0;

  function buildOrbit() {
    if (window.innerWidth < 680) return;
    const W=wrap.offsetWidth, cx=W/2, cy=W/2, R=W*RF;

    cards.forEach((card,i) => {
      const a=-Math.PI/2+(i/N)*2*Math.PI;
      card.style.left = (cx+R*Math.cos(a))+'px';
      card.style.top  = (cy+R*Math.sin(a))+'px';
      card.style.transform='translate(-50%,-50%)';
    });

    svgEl.innerHTML='';

    /* SVG glow filters */
    const defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
    defs.innerHTML=`
      <filter id="s6glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3.5" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>`;
    svgEl.appendChild(defs);

    /* Outer dashed orbit ring */
    const orbitRing=document.createElementNS('http://www.w3.org/2000/svg','circle');
    orbitRing.setAttribute('cx',cx); orbitRing.setAttribute('cy',cy);
    orbitRing.setAttribute('r',R); orbitRing.setAttribute('fill','none');
    orbitRing.setAttribute('stroke','rgba(26,5,13,0.07)');
    orbitRing.setAttribute('stroke-width','1');
    orbitRing.setAttribute('stroke-dasharray','4 9');
    svgEl.appendChild(orbitRing);

    /* Three rotating rings (dashoffset driven in rAF) */
    const ringSpecs=[
      {r:R*.28, dash:'7 5',  stroke:'rgba(198,9,63,0.28)', sw:'1.5'},
      {r:R*.40, dash:'11 8', stroke:'rgba(198,9,63,0.12)', sw:'1'},
      {r:R*.54, dash:'5 9',  stroke:'rgba(198,9,63,0.20)', sw:'1.2'},
    ];
    const ringEls=ringSpecs.map(spec=>{
      const c=document.createElementNS('http://www.w3.org/2000/svg','circle');
      c.setAttribute('cx',cx); c.setAttribute('cy',cy);
      c.setAttribute('r',spec.r); c.setAttribute('fill','none');
      c.setAttribute('stroke',spec.stroke);
      c.setAttribute('stroke-width',spec.sw);
      c.setAttribute('stroke-dasharray',spec.dash);
      svgEl.appendChild(c);
      return c;
    });
    ringEl1=ringEls[0]; ringEl2=ringEls[1]; ringEl3=ringEls[2];
    ring1Off=0; ring2Off=0; ring3Off=0;

    /* Connector lines + particles */
    lineBaseEls=[]; lineGlowEls=[]; lineData=[];
    dotEls=[]; dots=[];
    for (let i=0;i<N;i++) {
      const a=-Math.PI/2+(i/N)*2*Math.PI;
      const cos=Math.cos(a), sin=Math.sin(a);
      const x1=cx+C_GAP*cos, y1=cy+C_GAP*sin;
      const x2=cx+(R-CARD_PULL)*cos, y2=cy+(R-CARD_PULL)*sin;
      const len=Math.hypot(x2-x1,y2-y1);

      const lineBase=document.createElementNS('http://www.w3.org/2000/svg','line');
      lineBase.setAttribute('x1',x1); lineBase.setAttribute('y1',y1);
      lineBase.setAttribute('x2',x2); lineBase.setAttribute('y2',y2);
      lineBase.setAttribute('stroke','rgba(198,9,63,0.15)');
      lineBase.setAttribute('stroke-width','2.5');
      lineBase.style.strokeDasharray=len;
      lineBase.style.strokeDashoffset=len;
      svgEl.appendChild(lineBase);
      lineBaseEls.push(lineBase);

      const lineGlow=document.createElementNS('http://www.w3.org/2000/svg','line');
      lineGlow.setAttribute('x1',x1); lineGlow.setAttribute('y1',y1);
      lineGlow.setAttribute('x2',x2); lineGlow.setAttribute('y2',y2);
      lineGlow.setAttribute('stroke','rgba(198,9,63,0.50)');
      lineGlow.setAttribute('stroke-width','1');
      lineGlow.setAttribute('filter','url(#s6glow)');
      lineGlow.style.strokeDasharray=len;
      lineGlow.style.strokeDashoffset=len;
      svgEl.appendChild(lineGlow);
      lineGlowEls.push(lineGlow);

      lineData.push({x1,y1,x2,y2,len});

      /* 3 particles per line: 2 outward + 1 inward */
      for (let j=0;j<3;j++) {
        const inward=(j===2);
        const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
        dot.setAttribute('r', inward?'1.6':'2.1');
        dot.setAttribute('fill', inward?'rgba(255,120,150,0.72)':'rgba(198,9,63,0.90)');
        dot.setAttribute('filter','url(#s6glow)');
        dot.style.display='none';
        svgEl.appendChild(dot);
        dotEls.push(dot);
        dots.push({
          li:i, inward,
          t: inward ? Math.random() : j*0.5,
          spd: inward ? -(.0025+Math.random()*.0015) : (.0030+Math.random()*.0018)
        });
      }
    }
  }

  /* ── Hover interactivity ── */
  cis.forEach((ci,i) => {
    ci.addEventListener('mouseenter', () => {
      if (!revealed) return;
      cards.forEach((c,j) => {
        c.classList.toggle('s6-focused', j===i);
        c.classList.toggle('s6-dimmed',  j!==i);
      });
      if (lineGlowEls[i]) {
        lineGlowEls[i].setAttribute('stroke','rgba(255,60,100,0.95)');
        lineBaseEls[i].setAttribute('stroke','rgba(198,9,63,0.50)');
      }
    });
    ci.addEventListener('mouseleave', () => {
      cards.forEach(c => { c.classList.remove('s6-focused'); c.classList.remove('s6-dimmed'); });
      if (lineGlowEls[i]) {
        lineGlowEls[i].setAttribute('stroke','rgba(198,9,63,0.50)');
        lineBaseEls[i].setAttribute('stroke','rgba(198,9,63,0.15)');
      }
    });
  });
  section.addEventListener('mousemove', e => {
    const r=wrap.getBoundingClientRect();
    tMX=((e.clientX-r.left)/r.width-.5)*2;
    tMY=((e.clientY-r.top)/r.height-.5)*2;
  });
  section.addEventListener('mouseleave', () => { tMX=0; tMY=0; });

  /* ── Reveal ── */
  function reveal() {
    if (revealed) return;
    revealed=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      lineBaseEls.forEach((l,i)=>{
        l.style.transition=`stroke-dashoffset .80s cubic-bezier(.16,1,.3,1) ${.04+i*.09}s`;
        l.style.strokeDashoffset='0';
      });
      lineGlowEls.forEach((l,i)=>{
        l.style.transition=`stroke-dashoffset .80s cubic-bezier(.16,1,.3,1) ${.04+i*.09}s`;
        l.style.strokeDashoffset='0';
      });
    }));
    cards.forEach((card,i) => {
      setTimeout(()=>card.classList.add('s6-in'), 220+i*130);
    });
    setTimeout(()=>{ dotEls.forEach(d=>d.style.display=''); }, 1200);
  }

  const obs6=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){ reveal(); obs6.disconnect(); }
  },{threshold:.15});
  obs6.observe(section);

  /* ── rAF loop ── */
  function s6Loop() {
    s6t+=.009;
    drawDNA(s6t);

    if (window.innerWidth>=680) {
      const W=wrap.offsetWidth, cx=W/2, cy=W/2, R=W*RF;

      /* Smooth mouse parallax */
      mouseX=lerp(mouseX,tMX,.06);
      mouseY=lerp(mouseY,tMY,.06);
      wrap.style.transform=`perspective(1000px) rotateX(${-mouseY*3.5}deg) rotateY(${mouseX*3.5}deg)`;

      /* Rotate rings via dashoffset */
      ring1Off-=.12; ring2Off+=.08; ring3Off-=.055;
      if(ringEl1) ringEl1.style.strokeDashoffset=ring1Off;
      if(ringEl2) ringEl2.style.strokeDashoffset=ring2Off;
      if(ringEl3) ringEl3.style.strokeDashoffset=ring3Off;

      /* Float cards */
      cards.forEach((card,i)=>{
        const a=-Math.PI/2+(i/N)*2*Math.PI;
        const fy=Math.sin(s6t+i*1.05)*5;
        card.style.left=(cx+R*Math.cos(a))+'px';
        card.style.top =(cy+R*Math.sin(a)+fy)+'px';
      });

      /* Flow particles */
      if (revealed) {
        dots.forEach((p,idx)=>{
          p.t+=p.spd;
          if (p.inward) { if(p.t<0) p.t=1; } else { if(p.t>1) p.t=0; }
          const ld=lineData[p.li]; if(!ld) return;
          const frac=Math.max(0,Math.min(1,p.t));
          dotEls[idx].setAttribute('cx', ld.x1+(ld.x2-ld.x1)*frac);
          dotEls[idx].setAttribute('cy', ld.y1+(ld.y2-ld.y1)*frac);
        });
      }
    }

    requestAnimationFrame(s6Loop);
  }
  requestAnimationFrame(s6Loop);

  buildOrbit();
  window.addEventListener('resize', buildOrbit);
}

/* ═══════════════════════════════════════════════════════════════════
   S7 — WHY AI CAREER COACH
   Chat window · IntersectionObserver · animated message reveal
═══════════════════════════════════════════════════════════════════ */
{
  const reveals = document.querySelectorAll('#s7-split .s7-reveal');
  if (reveals.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('s7-in'); obs.unobserve(e.target); } });
    }, { threshold: 0.15 });
    reveals.forEach(el => obs.observe(el));
  }
  const chatL = document.getElementById('s7-chat-l');
  const chatR = document.getElementById('s7-chat-r');
  if (chatL && chatR) {
    let s7fired = false;
    const msgsL = chatL.querySelectorAll('.s7-msg');
    const msgsR = chatR.querySelectorAll('.s7-msg');
    const allMsgs = [];
    const maxLen = Math.max(msgsL.length, msgsR.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < msgsL.length) allMsgs.push(msgsL[i]);
      if (i < msgsR.length) allMsgs.push(msgsR[i]);
    }
    const chatObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && !s7fired) {
          s7fired = true;
          let base = 300;
          allMsgs.forEach((msg, idx) => {
            const delay = base + idx * 500;
            setTimeout(() => msg.classList.add('s7-msg-in'), delay);
          });
          chatObs.unobserve(e.target);
        }
      });
    }, { threshold: 0.2 });
    chatObs.observe(chatL.closest('.s7-windows'));
  }
}

/* ═══════════════════════════════════════════════════════════════════
   S8 — TRANSFORMATION
   Static section · IntersectionObserver · count-up · ambient canvas
═══════════════════════════════════════════════════════════════════ */
{
  const section   = document.getElementById('s8-transform');
  const eye       = document.getElementById('s8-eye');
  const trackFill = document.getElementById('s8-track-fill');
  const punch     = document.getElementById('s8-punch');
  const shakeN    = document.getElementById('s8-shake-n');
  const a0n       = document.getElementById('s8-a0n');
  const a1n       = document.getElementById('s8-a1n');
  const bStats    = [0,1,2].map(i=>document.getElementById('s8-b'+i));
  const aStats    = [0,1,2].map(i=>document.getElementById('s8-a'+i));
  const bTags     = document.querySelectorAll('#s8-before .s8-tag');
  const aTags     = document.querySelectorAll('#s8-after .s8-tag');

  /* ── Ambient particle background ── */
  const bgC   = document.getElementById('s8-bg-canvas');
  const bgCtx = bgC.getContext('2d');
  let bgPts   = [];

  function s8ResizeBg() {
    bgC.width  = section.offsetWidth  || 1200;
    bgC.height = section.offsetHeight ||  600;
  }
  s8ResizeBg();
  window.addEventListener('resize', s8ResizeBg);

  for (let i=0; i<48; i++) {
    bgPts.push({
      x:  Math.random() * bgC.width,
      y:  Math.random() * bgC.height,
      r:  0.8 + Math.random() * 1.6,
      vx: (Math.random()-.5) * 0.16,
      vy: (Math.random()-.5) * 0.10,
      a:  Math.random() * Math.PI * 2
    });
  }

  function s8DrawBg() {
    requestAnimationFrame(s8DrawBg);
    bgCtx.clearRect(0,0,bgC.width,bgC.height);
    for (const p of bgPts) {
      p.a  += 0.007;
      p.x  += p.vx + Math.cos(p.a) * 0.07;
      p.y  += p.vy + Math.sin(p.a) * 0.05;
      if (p.x < 0) p.x = bgC.width;
      if (p.x > bgC.width)  p.x = 0;
      if (p.y < 0) p.y = bgC.height;
      if (p.y > bgC.height) p.y = 0;
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      bgCtx.fillStyle = 'rgba(198,9,63,0.07)';
      bgCtx.fill();
    }
  }
  s8DrawBg();

  /* ── DNA center node ── */
  const dnaC   = document.getElementById('s8-dna-canvas');
  const dnaCtx = dnaC.getContext('2d');
  let   dnaT   = 0;

  function s8DrawDna() {
    requestAnimationFrame(s8DrawDna);
    dnaT += 0.022;
    const W=dnaC.width, H=dnaC.height, cx=W/2, cy=H/2;
    dnaCtx.clearRect(0,0,W,H);
    const grd = dnaCtx.createRadialGradient(cx,cy,0,cx,cy,cx);
    grd.addColorStop(0,'rgba(198,9,63,0.20)');
    grd.addColorStop(1,'rgba(198,9,63,0)');
    dnaCtx.fillStyle = grd;
    dnaCtx.fillRect(0,0,W,H);
    const R=20;
    for (let i=0; i<6; i++) {
      const ang = (i/6)*Math.PI*2 + dnaT*0.38;
      const nx  = cx + R*Math.cos(ang);
      const ny  = cy + R*Math.sin(ang);
      const pk  = 0.72 + 0.28*Math.sin(dnaT*1.5 + i);
      dnaCtx.beginPath();
      dnaCtx.moveTo(cx,cy); dnaCtx.lineTo(nx,ny);
      dnaCtx.strokeStyle = `rgba(198,9,63,${(0.22*pk).toFixed(2)})`;
      dnaCtx.lineWidth = 1;
      dnaCtx.stroke();
      dnaCtx.beginPath();
      dnaCtx.arc(nx,ny, 3.5*pk, 0, Math.PI*2);
      dnaCtx.fillStyle = `rgba(198,9,63,${(0.60*pk).toFixed(2)})`;
      dnaCtx.fill();
    }
    const cp = 0.82 + 0.18*Math.sin(dnaT*2.1);
    dnaCtx.beginPath();
    dnaCtx.arc(cx,cy, 5.5*cp, 0, Math.PI*2);
    dnaCtx.fillStyle = `rgba(198,9,63,${(0.92*cp).toFixed(2)})`;
    dnaCtx.fill();
  }
  s8DrawDna();

  /* ── Count-up ── */
  function countUp(el, target, duration) {
    const t0 = performance.now();
    (function tick(now) {
      const frac = Math.min((now - t0) / duration, 1);
      el.textContent = Math.round(frac * target);
      if (frac < 1) requestAnimationFrame(tick);
    })(t0);
  }

  const headline  = document.getElementById('s8-headline');
  const ctaRow    = document.getElementById('s8-cta');

  /* ── Reveal on scroll-into-view ── */
  let revealed = false;
  new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting || revealed) return;
    revealed = true;

    eye.classList.add('s8-in');
    setTimeout(() => headline && headline.classList.add('s8-in'), 80);

    bStats.forEach((s,i) => setTimeout(() => {
      s.classList.add('s8-in');
      if (i === 2) setTimeout(() => shakeN.classList.add('s8-shake'), 380);
    }, 280 + i * 130));

    aStats.forEach((s,i) => setTimeout(() => {
      s.classList.add('s8-in');
      if (i === 0) countUp(a0n, 40, 1400);
      if (i === 1) countUp(a1n,  3, 1000);
    }, 380 + i * 140));

    setTimeout(() => { if(trackFill) trackFill.style.height = '100%'; }, 320);

    bTags.forEach((t,i) => setTimeout(() => t.classList.add('s8-in'), 700 + i*80));
    aTags.forEach((t,i) => setTimeout(() => t.classList.add('s8-in'), 780 + i*80));

    setTimeout(() => punch.classList.add('s8-in'), 980);
    setTimeout(() => ctaRow && ctaRow.classList.add('s8-in'), 1150);

  }, { threshold: 0.18 }).observe(section);
}
