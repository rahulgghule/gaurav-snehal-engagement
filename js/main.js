/* Gaurav & Snehal
   Two gold lines and two butterflies, one from each side, keep meeting in the middle:
   the card, the "&", the heart, the date, the road to the hall, and the card again. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const NS = 'http://www.w3.org/2000/svg', stage = $('#stage'), M = window.VENUE_MAP;
  const route = $('#route'), glow = $('#routeGlow'), all = $('#routeAll'), mapEl = $('#map'), hall = $('#hall'), car = $('#car'), arrive = $('#arrive'), trail = $('#trail');
  const W = () => stage.clientWidth || innerWidth, screenBox = $('#screen'), H = () => screenBox.clientHeight, FULL = () => stage.clientHeight;

  /* ---------- things that stand on the map (map is 1000 x 1500) ---------- */
  [route, glow, all].forEach(e => e.setAttribute('d', M.route));
  const routeLen = route.getTotalLength(), [VX, VY] = M.venue, HALL = { w: 262, h: 262 * .62, y: VY + 6 };
  $('#stn').setAttribute('cx', M.station[0]); $('#stn').setAttribute('cy', M.station[1]);
  const stnTag = $('.t-stn'); stnTag.style.left = M.station[0] / 10 - 3 + '%'; stnTag.style.top = (M.station[1] - 34) / 15 + '%';
  const seat = () => { if (hall.naturalWidth) HALL.h = HALL.w * hall.naturalHeight / hall.naturalWidth;
    hall.style.width = HALL.w / 10 + '%'; hall.style.left = (VX - HALL.w / 2) / 10 + '%'; hall.style.top = (HALL.y - HALL.h) / 15 + '%';
    arrive.style.left = VX / 10 + '%'; arrive.style.top = (HALL.y - HALL.h + 10) / 15 + '%'; };
  seat(); hall.addEventListener('load', seat);

  /* ---------- music, full screen, and the closed card ---------- */
  const rest = ms => new Promise(f => setTimeout(f, ms));
  const note = $('#note'); let noteT; const say = t => { note.textContent = t; note.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => note.classList.remove('on'), 4200); };
  const label = (b, t) => { b.setAttribute('aria-label', t); b.title = t; };

  const song = $('#song'), music = $('#music'), LOUD = .5; let wanted = false, fade = 0;
  const volume = (to, ms, then) => { const id = ++fade, from = song.volume, t0 = performance.now(); (function step(t) { if (id !== fade) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); song.volume = from + (to - from) * k; k < 1 ? requestAnimationFrame(step) : then && then(); })(t0); };
  const face = on => { music.classList.toggle('on', on); music.setAttribute('aria-pressed', on); label(music, on ? 'Pause music' : 'Play music'); };
  const play = async () => { wanted = true; face(true); fade++; if (song.error) song.load(); song.volume = .12;
    try { await song.play(); if (wanted) volume(LOUD, 1800); else song.pause(); }
    catch (e) { if (e.name === 'AbortError') return; face(wanted = false); if (e.name !== 'NotAllowedError') say('The music could not be loaded. Please try again.'); } };
  const hush = () => { face(wanted = false); volume(0, 450, () => song.pause()); };
  music.addEventListener('click', () => wanted ? hush() : play());
  // quiet while the page is out of sight, and on again when the guest returns
  document.addEventListener('visibilitychange', () => { if (!wanted) return; document.hidden ? song.pause() : song.play().catch(() => face(wanted = false)); });
  song.addEventListener('pause', () => { if (!document.hidden && wanted && !song.ended) face(wanted = false); });

  const full = $('#full'), root = document.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen, inFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  const goFull = async () => { if (!ask) throw 0; await ask.call(root, { navigationUI: 'hide' }); };
  full.addEventListener('click', () => inFull() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
    : goFull().catch(() => say('This browser has no full screen. Scroll a little and its bars will tuck away.')));
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => { const on = !!inFull(); full.classList.toggle('on', on); label(full, on ? 'Leave full screen' : 'Full screen'); }));

  // one tap on the seal: the music starts, the screen fills (where the browser allows it), the card opens
  const gate = $('#gate'); stage.inert = true;
  const tapped = new Promise(done => { const go = () => { play(); gate.classList.add('wait'); done(Promise.race([goFull().then(() => rest(420)).catch(() => {}), rest(1600)])); }; window.isReady = 1; window.isTapped ? go() : $('#open').addEventListener('click', go, { once: true }); });

  if (window.isLost && !document.documentElement.classList.contains('still')) return;   // the page is about to load again
  if (document.documentElement.classList.contains('still')) {          // the simple page, chosen by the guest
    const fit = () => { const w = Math.min(560, W()), mw = w * 2.1, k = mw / 1000; mapEl.style.setProperty('--mw', mw);
      mapEl.style.transform = `translate(${w / 2 - VX * k}px,${w * .62 - VY * k}px)`; };
    fit(); addEventListener('resize', fit); tapped.then(() => { stage.inert = false; gate.classList.add('gone'); }); return;
  }

  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  const lenis = new Lenis({ lerp: .09, wheelMultiplier: .9, respectReducedMotion: false }); lenis.stop();
  const hold = e => e.preventDefault(), keys = e => { if (/^(Arrow|Page|Home|End)/.test(e.key) || (e.key === ' ' && e.target.id !== 'open')) e.preventDefault(); };
  ['touchmove', 'wheel'].forEach(n => gate.addEventListener(n, hold, { passive: false })); addEventListener('keydown', keys);
  lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

  const thread = $('#thread'), mini = $('#mini'), cue = $('#cue'), cueText = $('#cueText'), cueBar = $('#cueBar');
  const clamp = gsap.utils.clamp(0, 1), mix = (a, b, t) => a + (b - a) * t, part = (p, a, b) => clamp((p - a) / (b - a));
  const ease = gsap.parseEase('sine.inOut'), glide = gsap.parseEase('power2.inOut'), pop = gsap.parseEase('back.out(2)');
  // when each scene lives, on a 0 to 100 film, and where it rests
  const LIVE = { card: [0, 13], names: [9, 29], ring: [25, 47.5], date: [44, 62], venue: [59.5, 86], welcome: [83.5, 101] };
  const REST = { card: 0, names: 20, ring: 40, date: 55.5, venue: 80.5, welcome: 100 }, ORDER = Object.keys(REST);
  const SAY = { card: 'Scroll to begin', names: 'Keep scrolling', ring: 'See the date', date: 'See the way', venue: 'One more thing', welcome: 'See it again' };
  let tl, lines = [], blooms = [], view = {}, intro = 0, wide = 0, now = 0, K = [[], []];
  const lineTo = () => tl ? tl.time() : 0;

  /* ---------- the two gold lines ---------- */
  function drawLines() {
    const w = W(), h = H(), u = $('#names .amp').offsetWidth / 26, cx = w / 2, sh = $('#names .amp').offsetTop + $('#names .amp').offsetHeight / 2;
    const i = 4.2 * u, r = 2.2 * u, ar = 12.5 * u;
    const tall = FULL(), frame = `M${i} ${tall}V${i + r}Q${i} ${i} ${i + r} ${i}H${cx}`;
    const come = `M${cx - 30 * u} -30C${cx - 62 * u} ${sh * .5} ${cx - 50 * u} ${sh} ${cx - ar} ${sh}`;
    const up = `M${cx - ar} ${sh}A${ar} ${ar} 0 0 1 ${cx} ${sh - ar}`, down = `M${cx - ar} ${sh}A${ar} ${ar} 0 0 0 ${cx} ${sh + ar}`;
    const hb = $('.heart'), ht = hb.offsetTop + hb.offsetHeight * 352 / 1536, drop = `M${cx} -30V${ht}`;
    const dc = $('.date'), oy = dc.offsetTop - dc.offsetHeight / 2, y0 = oy + $('.day').offsetTop, y1 = oy + $('.time').offsetTop + $('.time').offsetHeight;
    const ey = (y0 + y1) / 2, erx = 42 * u, ery = (y1 - y0) / 2 + 11 * u;
    const date = `M${cx} -30V${ey - ery}A${erx} ${ery} 0 0 0 ${cx} ${ey + ery}`;
    view = { w, h, u, cx, sh, ar, ey, erx, ery, hx: hb.offsetLeft, hy: hb.offsetTop, hk: hb.offsetWidth / 1024 };
    thread.setAttribute('viewBox', `0 0 ${w} ${tall}`);
    thread.innerHTML = '<defs><linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a67f1d"/><stop offset=".5" stop-color="#dcbf5e"/><stop offset="1" stop-color="#b08a24"/></linearGradient></defs>';
    //         path   draw from..to   leave from..to   who leads a butterfly
    lines = [[frame, -2, -1, 1.5, 9], [come, 9, 15.5, 22, 27, 1], [up, 15.5, 18, 22, 26], [down, 15.5, 18, 22, 26], [drop, 26, 29.5, 29.6, 32.6], [date, 45.5, 53, 57.5, 61.5, 1], [frame, 87.5, 95.5, 200, 201, 1]].map(([p, a0, a1, b0, b1, lead]) => {
      const els = [0, 1].map(m => { const el = document.createElementNS(NS, 'path');
        el.setAttribute('d', p); el.setAttribute('fill', 'none'); el.setAttribute('stroke', p === drop ? '#c2a03c' : 'url(#au)'); el.setAttribute('stroke-width', Math.max(1.8, u * .55)); el.setAttribute('stroke-linecap', 'round');
        if (m) el.setAttribute('transform', `translate(${w} 0) scale(-1 1)`); thread.append(el); return el; });
      return { els, len: els[0].getTotalLength(), a0, a1, b0, b1, lead };
    });
    flightPlan();
  }
  function moveLines(p) {
    lines.forEach((l, i) => {
      const to = i ? ease(part(p, l.a0, l.a1)) : intro, from = ease(part(p, l.b0, l.b1)), on = to > 0 && from < 1;
      l.els.forEach(e => e.style.visibility = on ? 'visible' : 'hidden'); if (!on) return;
      const s = from * l.len, e = Math.max(to * l.len, s), d = `0 ${s} ${e - s} ${l.len + 9}`;
      l.els.forEach(x => x.style.strokeDasharray = d);
    });
  }

  /* ---------- the heart: painted flowers open behind the two butterflies ---------- */
  const hc = $('#heart'), hx = hc.getContext('2d'), art = $('#heartArt');
  const HALF = 'M512 352C560 210 690 150 800 190C930 240 965 430 900 620C840 810 650 1070 512 1330', half = document.createElementNS(NS, 'path'); half.setAttribute('d', HALF);
  const halfLen = half.getTotalLength(), halfPath = new Path2D(HALF); let drawn = -1;
  function drawHeart(t) {
    if (t === drawn || !art.naturalWidth) return; drawn = t;
    const cw = Math.round(Math.min(1024, $('.heart').offsetWidth * Math.min(devicePixelRatio, 2))); if (hc.width !== cw) { hc.width = cw; hc.height = cw * 1.5; }
    const k = cw / 1024; hx.globalCompositeOperation = 'source-over'; hx.setTransform(k, 0, 0, k, 0, 0); hx.clearRect(0, 0, 1024, 1536); if (!t) return;
    if (t < 1) {
      hx.lineWidth = 250; hx.lineCap = 'round'; hx.strokeStyle = 'rgba(0,0,0,.24)';
      for (let i = 0; i < 9; i++) { const L = t * (halfLen + 260) - 60 - i * 24; if (L <= 0) break; hx.setLineDash([L, 9999]);
        hx.setTransform(k, 0, 0, k, 0, 0); hx.stroke(halfPath); hx.setTransform(-k, 0, 0, k, 1024 * k, 0); hx.stroke(halfPath); }
      hx.setTransform(k, 0, 0, k, 0, 0); hx.globalCompositeOperation = 'source-in';
    }
    hx.drawImage(art, 0, 0, 1024, 1536);
  }

  /* ---------- two butterflies ---------- */
  const FLY = $$('.fly').map((el, i) => ({ el, i, x: 0, y: 0, r: 0, s: 1, on: 0 }));
  function flightPlan() {
    const { w, h, u, cx, sh, ar, ey, erx, ery } = view, m = i => i ? 1 : -1;
    // [moment, x, y, size]; between these the butterflies glide, except where they lead a line
    K = [0, 1].map(i => { const s = m(i); return [
      [0, cx + s * (w > h ? w / 2 - 34 * u : 33 * u), h * (i ? .375 : .345), 1], [4, cx + s * 24 * u, h * .5, 1.05], [9, cx + s * 30 * u, -4 * u, 1.1],
      [15.5, cx + s * ar, sh, 1], [18, cx + s * (ar + 7 * u), sh - 4 * u, 1], [22, cx + s * (ar + 9 * u), sh + 3 * u, 1], [26, cx + s * 20 * u, h * .1, 1.2],
      [28.5, view.hx + (512 + s * 10) * view.hk, view.hy + 352 * view.hk, .9], [35.5, cx + s * 4 * u, view.hy + 1330 * view.hk, .9],
      [38, cx + s * 31 * u, h * .4, .9], [42, cx + s * 30 * u, h * .37, .9], [45.5, cx + s * 8 * u, -6 * u, 1.3],
      [53, cx + s * 5 * u, ey + ery, .9], [55.5, cx + s * 36 * u, ey + ery * .72, .9], [58.5, cx + s * 30 * u, h * .3, 1.2], [63, cx + s * 12 * u, h * .3, .8],
      [68, cx + s * 16 * u, h * (i ? .25 : .2), .62], [78, cx + s * 30 * u, h * (i ? .2 : .24), .7], [81, cx + s * 33 * u, h * (i ? .17 : .2), .75], [87.5, cx + s * 8 * u, h + 4 * u, 1.2],
      [95.5, cx + s * 4 * u, 4.2 * u, .9], [100, cx + s * (w > h ? w / 2 - 34 * u : 37 * u), h * (i ? .345 : .325), .9]]; });
  }
  function spot(i, p) {
    for (const l of lines) if (l.lead && p > l.a0 && p < l.a1) { const q = l.els[0].getPointAtLength(ease(part(p, l.a0, l.a1)) * l.len); return [i ? view.w - q.x : q.x, q.y, 1]; }
    if (p > 28.5 && p < 35.5) { const q = half.getPointAtLength(ease(part(p, 28.5, 35.5)) * halfLen); return [view.hx + (i ? q.x : 1024 - q.x) * view.hk, view.hy + q.y * view.hk, .95]; }
    const k = K[i]; let n = k.findIndex(a => a[0] > p); if (n < 0) n = k.length - 1; const a = k[Math.max(0, n - 1)], b = k[n], t = ease(part(p, a[0], b[0] || 1));
    return [mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)];
  }
  function flutter(t, dt) {
    if (!view.u) return; const s = Math.min(dt, 50) / 1000;
    for (const f of FLY) {
      const [x, y, z] = spot(f.i, now), ph = f.i * 2.1, u = view.u;
      const tx = x + Math.sin(t * 1.3 + ph) * 1.5 * u, ty = y + Math.sin(t * 1.9 + ph) * 1.3 * u - (1 - f.on) * 60 * u;
      const k = 1 - Math.exp(-s * 9), ox = f.x, oy = f.y; if (!f.live) { f.x = tx; f.y = ty; f.live = 1; } f.x += (tx - f.x) * k; f.y += (ty - f.y) * k; f.s += (z - f.s) * k;
      const vx = (f.x - ox) / (s || .016), vy = (f.y - oy) / (s || .016), v = Math.hypot(vx, vy), moving = v > 13 * u;
      const aim = moving ? Math.atan2(vy, vx) * 57.3 + 90 : (f.i ? -18 : 18) + Math.sin(t * .8 + ph) * 9, d = ((aim - f.r + 540) % 360) - 180; f.r += d * (1 - Math.exp(-s * (moving ? 7 : 2.5)));
      f.el.style.transform = `translate3d(${f.x}px,${f.y}px,0) rotate(${f.r}deg) scale(${f.s})`; f.el.style.visibility = 'visible';
      if (f.rest !== !moving) { f.rest = !moving; f.el.classList.toggle('rest', !moving); }
    }
  }

  /* ---------- the drive ---------- */
  const ZOOM = .6, STOP = .972, crumbs = [];
  for (let i = 0; i < 18; i++) { const t = .03 + i * .05, q = route.getPointAtLength(t * routeLen), im = new Image(); im.src = `assets/petal-${i % 12}.webp`; im.alt = '';
    im.style.left = (q.x + (i * 37 % 26) - 13) / 10 + '%'; im.style.top = (q.y + (i * 53 % 24) - 9) / 15 + '%'; im.style.transform = 'scale(0)'; trail.append(im); crumbs.push({ im, t, r: i * 71 }); }
  function moveMap(p) {
    const { w, h, u } = view, low0 = w > h, base = low0 ? 165 * u : Math.max(165 * u, w * 1.04), k0 = base / 1000, low = low0 ? .8 : .78;
    const m = glide(part(p, 67.5, 78)) * STOP, s = m * routeLen, pt = route.getPointAtLength(s), a = route.getPointAtLength(Math.max(0, s - 16)), b = route.getPointAtLength(Math.min(routeLen, s + 16));
    const near = glide(part(p, 64.5, 68.5)), home = glide(part(p, 74.5, 79.5)), z = mix(mix(low, 1.62 * ZOOM, near), 1.42 * ZOOM, home);
    const X = mix(mix(470, pt.x + 30, near), VX, home), Y = mix(mix(690, pt.y - 20, near), HALL.y - HALL.h * .62, home), k = k0 * z;
    // the paper stays inside the screen when it is smaller, and covers it when it is larger; its edges melt into the background
    const within = (v, room) => Math.min(Math.max(0, room), Math.max(Math.min(0, room), v));
    const x = low0 ? w / 2 - X * k : within(w / 2 - X * k, w - 1000 * k), y = within(h * .345 - Y * k, h * .64 - 1500 * k);
    mapEl.style.transform = `translate3d(${x}px,${y}px,0) scale(${z / 1.4})`;
    const dash = `${s} ${routeLen + 20}`; route.style.strokeDasharray = glow.style.strokeDasharray = dash;
    const q = k0 * 1.4, cw = 82 * q, tilt = Math.max(-24, Math.min(20, Math.atan2(b.y - a.y, b.x - a.x) * 57.3)), hop = Math.abs(Math.sin(s / 7)) * 1.6 * q * (m > 0 && m < STOP);
    car.style.transform = `translate3d(${pt.x * q - cw / 2}px,${pt.y * q - car.offsetHeight * .9 - hop}px,0) rotate(${tilt}deg) scale(${pop(part(p, 64.5, 66.5))})`;
    if (mapEl._t !== m > .55) mapEl.classList.toggle('there', mapEl._t = m > .55);
    crumbs.forEach(c => { const g = pop(clamp((m - c.t) * 14)); if (g !== c.g) { c.g = g; c.im.style.transform = `rotate(${c.r}deg) scale(${g})`; } });
    hall.style.transform = `scale(${mix(.8, 1, pop(part(p, 75.5, 79)))})`; 
    arrive.style.transform = `translateY(${mix(-70, 0, gsap.parseEase('bounce.out')(part(p, 77.2, 80))) * q}px) scale(${mix(.001, 1, part(p, 77.2, 78))})`;
  }

  /* ---------- the film ---------- */
  const ALL = '.scene,.f,.ring-of-flowers,.hills,.wash,.couple,.card-words,.heart,.rings-couple,.say,.namaste,.end-words,.vine,.toran,.place,.mapbox,.tilt,.date>*,.num span,.full span,.full,.amp,.end-words>*,.place>*,.c,.g';
  function build() {
    if (tl) { tl.scrollTrigger.kill(); tl.kill(); gsap.set(ALL, { clearProps: 'all' }); blooms.forEach(b => b.remove()); $$('.scene').forEach(s => s._on = null); }
    wide = W(); drawLines();
    const { u, cx, ey, erx, ery } = view, h = H(), low = W() > h; mapEl.style.setProperty('--mw', (low ? 165 * u : Math.max(165 * u, wide * 1.04)) * 1.4);
    // flowers that open on the ring around the date, in pairs
    blooms = [['rose', -138, 17], ['blue', -42, 17], ['peach', -112, 9], ['peach', -68, 9], ['lily', 158, 14], ['lily', 22, 14], ['pink', 128, 10], ['pink', 52, 10]].map(([n, deg, s], i) => {
      const b = new Image(), a = deg * Math.PI / 180; b.src = `assets/flower-${n}.webp`; b.alt = ''; b.className = 'bloom'; b.style.width = s * u + 'px'; b._m = i % 2 ? 1 : -1;
      b._x = cx + Math.cos(a) * erx - s * u / 2; b._y = ey + Math.sin(a) * ery - s * u / 2; b._t = 47.4 + 4.6 * (Math.sin(a) + 1) / 2; $('#date').insertBefore(b, $('.date')); return b;
    });
    tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: tick });
    // the first time a property is touched it takes its starting value at once, so nothing shows before its moment
    const seen = new Map(), ft = (q, a, b, t0, t1, e = 'none') => {
      const s = seen.get(q) || seen.set(q, new Set()).get(q), fresh = Object.keys(a).some(k => !s.has(k)); Object.keys(a).forEach(k => s.add(k));
      tl.fromTo(q, a, { ...b, ease: e, duration: t1 - t0, immediateRender: fresh }, t0);
    };
    tl.set({}, {}, 100);
    ft('.wash', { yPercent: 0, scale: 1.12 }, { yPercent: -5, scale: 1.12 }, 0, 100);
    const m0 = low ? 60 : 0, m1 = low ? 60 : 30;
    // a blossom drifts past, close to the lens
    const pass = (g, t0, t1, x0, x1, r, up = 1) => { const y0 = up ? h * 1.08 : -70 * u, y1 = up ? -80 * u : h * 1.1;
      ft(g, { x: x0 * u, y: y0, xPercent: -50, rotation: r, autoAlpha: 1 }, { x: x1 * u, y: y1, xPercent: -50, rotation: -r, autoAlpha: 1 }, t0, t1); tl.set(g, { autoAlpha: 0 }, t1); };

    // 1. step through the card
    ft('.f-left', { x: 0, y: 0, scale: 1 }, { x: -132 * u, y: -60 * u, scale: 2.5 }, .5, 12, 'power2.in');
    ft('.f-right', { x: 0, y: 0, scale: 1 }, { x: 132 * u, y: -60 * u, scale: 2.5 }, .5, 12, 'power2.in');
    ft('.f-meadow', { yPercent: m0, scale: 1 }, { yPercent: 96, scale: 1.9 }, .5, 11.5, 'power2.in');
    ft('.card-words', { scale: 1, y: 0, xPercent: -50, x: 0 }, { scale: 1.3, y: -10 * u, xPercent: -50 }, 0, 8, 'power1.in');
    ft('.card-words', { opacity: 1 }, { opacity: 0 }, 3.5, 7.5);
    ft('.couple', { scale: 1, y: 0 }, { scale: 1.7, y: 26 * u }, .5, 12, 'power2.in');
    ft('.couple', { opacity: 1 }, { opacity: 0 }, 7.5, 11.5);
    pass('.g1', 3, 11, -44, -52, 30); pass('.g2', 5, 12.5, 48, 54, -30);

    // 2. through the wreath: two names come from two sides
    ft('.ring-of-flowers', { scale: .6, autoAlpha: 0, rotation: -5 }, { scale: 1, autoAlpha: 1, rotation: 0 }, 7, 14, 'power1.out');
    ft('.ring-of-flowers', { scale: 1 }, { scale: 1.08 }, 14, 22);
    ft('.ring-of-flowers', { scale: 1.08, rotation: 0 }, { scale: 3.3, rotation: 4 }, 22, 28.5, 'power2.in');
    ft('.ring-of-flowers', { autoAlpha: 1 }, { autoAlpha: 0 }, 26, 28.5);
    ft('.n1', { x: -34 * u }, { x: 0 }, 9.5, 16, 'power2.out'); ft('.n2', { x: 34 * u }, { x: 0 }, 9.5, 16, 'power2.out');
    ft('.n1 span', { '--w': -22 }, { '--w': 100 }, 10, 15.5, 'sine.inOut'); ft('.n2 span', { '--w': -22 }, { '--w': 100 }, 10.6, 16, 'sine.inOut');
    ft('.amp', { scale: 0, rotation: -60, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1 }, 15.5, 18.5, 'back.out(1.6)');
    ft('.s-names', { scale: 1, opacity: 1 }, { scale: 2.1, opacity: 0 }, 22, 27, 'power2.in');

    // 3. the heart, then the two of them step into it
    ft('.hills', { opacity: 0, scale: 1.45 }, { opacity: 1, scale: 1.2 }, 24.5, 31, 'power1.out');
    ft('.hills', { scale: 1.2, yPercent: 0 }, { scale: 1.02, yPercent: -3 }, 31, 47);
    ft('.hills', { opacity: 1 }, { opacity: 0 }, 43.5, 48);
    ft('.say', { y: 8 * u, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1 }, 32.4, 35.6, 'power2.out');
    ft('.rings-couple', { xPercent: -50, x: 0, yPercent: 22, scale: .92 }, { xPercent: -50, yPercent: 0, scale: 1 }, 33, 38.5, 'power2.out'); ft('.rings-couple', { opacity: 0 }, { opacity: 1 }, 33, 35);
    ft('.f-meadow', { yPercent: 104, scale: 1.15 }, { yPercent: m1, scale: 1.05 }, 25.5, 33, 'power2.out');
    ft('.heart', { scale: 1, opacity: 1 }, { scale: 3.1, opacity: 1 }, 41.5, 47.5, 'power2.in'); ft('.heart', { opacity: 1 }, { opacity: 0 }, 45, 47.5);
    ft('.rings-couple', { scale: 1 }, { scale: 1.55 }, 41.5, 47, 'power2.in'); ft('.rings-couple', { opacity: 1 }, { opacity: 0 }, 43, 46.2);
    ft('.say', { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.12 }, 41, 42.8);
    ft('.f-meadow', { yPercent: m1, scale: 1.05 }, { yPercent: 110, scale: 1.7 }, 41, 46.5, 'power1.in');
    pass('.g3', 41, 48, 50, 44, 34); pass('.g4', 42.5, 49, -52, -46, -30);

    // 4. the day
    ft('.toran', { y: -46 * u, rotation: -3 }, { y: 0, rotation: 0 }, 45.5, 51.5, 'back.out(1.5)');
    ft('.vine-l', { '--g': -20, y: 40 }, { '--g': 80, y: 0 }, 45, 53, 'power1.out');
    ft('.vine-r', { '--g': -20, y: 40 }, { '--g': 80, y: 0 }, 45, 53, 'power1.out');
    ft('.f-meadow', { yPercent: 110, scale: 1.2 }, { yPercent: m1 + 8, scale: 1 }, 47.5, 54, 'power2.out');
    blooms.forEach(b => ft(b, { x: b._x, y: b._y, scale: 0, rotation: 140 * b._m }, { x: b._x, y: b._y, scale: 1, rotation: 0 }, b._t, b._t + 2.4, 'back.out(1.7)'));
    ft('.day', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1 }, 47, 49.5, 'power2.out');
    ft('.num span:first-child', { x: -30 * u, rotation: -24, opacity: 0 }, { x: 0, rotation: 0, opacity: 1 }, 47.5, 52, 'back.out(1.3)');
    ft('.num span:last-child', { x: 30 * u, rotation: 24, opacity: 0 }, { x: 0, rotation: 0, opacity: 1 }, 47.5, 52, 'back.out(1.3)');
    ft('.month', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1 }, 50, 52.5, 'power2.out');
    ft('.time', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1 }, 51, 53.5, 'power2.out');
    ft('.date .btn', { autoAlpha: 0 }, { autoAlpha: 1 }, 52.8, 54.5);
    ft('.f-meadow', { yPercent: m1 + 8, scale: 1 }, { yPercent: 112, scale: 1.2 }, 57, 61, 'power1.in');
    ft('.s-date', { yPercent: 0, opacity: 1 }, { yPercent: -10, opacity: 0 }, 59, 62, 'power1.in');

    // 5. down through the clouds, onto the road
    [['.c1', -1, 57], ['.c2', 1, 57.6], ['.c3', -1, 57.2], ['.c4', 1, 57.8], ['.c5', -1, 57.4]].forEach(([c, s, t]) => {
      ft(c, { x: s * 190 * u, scale: 1, autoAlpha: 0 }, { x: 0, scale: 1.15, autoAlpha: 1 }, t, t + 4, 'power1.out');
      ft(c, { x: 0, scale: 1.15, autoAlpha: 1 }, { x: s * -120 * u, scale: 2.1, autoAlpha: 0 }, 61.8 + (t - 57) * .5, 66, 'power1.in');
    });
    ft('.mapbox', { opacity: 0 }, { opacity: 1 }, 60.3, 62);
    ft('.tilt', { rotationX: 46, scale: 1.2 }, { rotationX: 0, scale: 1 }, 61, 68, 'power1.out');
    ft('.place>*', { y: 6 * u, opacity: 0 }, { y: 0, opacity: 1, stagger: .4 }, 65.5, 68, 'power2.out');
    ft('.mapbox', { scale: 1, transformOrigin: '50% 34%' }, { scale: 1.9, transformOrigin: '50% 34%' }, 82, 86, 'power2.in');
    ft('.place', { y: 0, opacity: 1 }, { y: 14 * u, opacity: 0 }, 82, 84, 'power1.in');
    ft('.s-venue', { opacity: 1 }, { opacity: 0 }, 83.5, 86);

    // 6. welcome, and the card closes again
    ft('.hills', { opacity: 0, scale: 1.3, yPercent: 0 }, { opacity: .85, scale: 1.05, yPercent: 0 }, 83.5, 90, 'power1.out');
    ft('.namaste', { xPercent: -50, x: 0, yPercent: 24, scale: .92 }, { xPercent: -50, yPercent: 0, scale: 1 }, 85.5, 92, 'power2.out'); ft('.namaste', { opacity: 0 }, { opacity: 1 }, 85.5, 88);
    ft('.f-meadow', { yPercent: 112, scale: 1.4 }, { yPercent: m1 - 4, scale: 1 }, 85, 92.5, 'power2.out');
    ft('.f-left', { x: -60 * u, y: -40 * u, scale: 1.7 }, { x: 0, y: 0, scale: .74 }, 86, 94, 'power2.out');
    ft('.f-right', { x: 60 * u, y: -40 * u, scale: 1.7 }, { x: 0, y: 0, scale: .74 }, 86, 94, 'power2.out');
    ft('.end-words>*', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1, stagger: .8 }, 89, 92, 'power2.out');

    ScrollTrigger.create({ animation: tl, start: 0, end: () => ScrollTrigger.maxScroll(window) - 90, scrub: .7 });
    tick();
  }

  /* ---------- the scroll cue ---------- */
  let idle, at = '';
  const place = p => ORDER.reduce((a, k) => p >= REST[k] - 5 ? k : a, 'card');
  function hint(p) {
    const k = place(p); if (k !== at) { at = k; cueText.textContent = SAY[k]; cue.setAttribute('aria-label', SAY[k]); cue.classList.toggle('end', k === 'welcome'); }
    cueBar.style.strokeDasharray = `${p} 100`; cue.classList.toggle('go', p > 1.2); cue.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => cue.classList.add('idle'), 1100);
  }
  const goTo = (id, o) => lenis.scrollTo(REST[id] / 100 * (ScrollTrigger.maxScroll(window) - 90) + (id === 'welcome' ? 90 : 0), { duration: 2.4, ...o });
  cue.addEventListener('click', () => { const n = ORDER.find(k => REST[k] > now + 1.5); n ? goTo(n, { duration: 3.4 }) : goTo('card', { duration: 4 }); });
  mini.addEventListener('click', e => { e.preventDefault(); goTo('venue'); });
  // keyboard: tabbing to a link brings its scene on screen
  $$('.scene a').forEach(a => a.addEventListener('focus', () => { if (a.matches(':focus-visible')) goTo(a.closest('.scene').id, { duration: .8 }); }));

  function tick() {
    const p = now = lineTo();
    for (const id in LIVE) { const on = p >= LIVE[id][0] && p < LIVE[id][1], e = document.getElementById(id); if (e._on !== on) { e._on = on; e.style.visibility = on ? 'visible' : 'hidden'; } }
    moveLines(p); if (p > 25 && p < 48) drawHeart(ease(part(p, 28.5, 36.2))); if (p > 58 && p < 87) moveMap(p);
    hint(p);
  }

  /* ---------- petals in the air, a little depth when the phone or pointer moves ---------- */
  function air() {
    const c = $('#petals'), x = c.getContext('2d'), pics = Array.from({ length: 12 }, (_, i) => { const im = new Image(); im.onerror = () => { if (!im._r) { im._r = 1; setTimeout(() => im.src = `assets/petal-${i}.webp?again=1`, 1500); } }; im.src = `assets/petal-${i}.webp`; return im; });
    let w, h, k; const size = () => { k = Math.min(devicePixelRatio, 1.5); w = W(); h = FULL(); c.width = w * k; c.height = h * k; }; size(); new ResizeObserver(size).observe(stage);
    const N = w < 700 ? 15 : 26, R = Math.random, P = Array.from({ length: N }, (_, i) => ({ x: R(), y: R(), z: .35 + R() * R() * 1.1, r: R() * 6.3, s: (R() - .5) * .9, f: R() * 6.3, i: i % 12 }));
    let push = 0, tx = 0, ty = 0, px = 0, py = 0;
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    let b0 = null; addEventListener('deviceorientation', e => { if (e.gamma == null) return; if (b0 == null) b0 = e.beta; b0 += (e.beta - b0) * .01; tx = Math.max(-1, Math.min(1, e.gamma / 28)); ty = Math.max(-1, Math.min(1, (e.beta - b0) / 24)); });
    gsap.ticker.add((t, dt) => {
      if (document.hidden) return; const s = Math.min(dt, 50) / 1000; push += ((lenis.velocity || 0) - push) * .08; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
      if (Math.abs(tx - px) + Math.abs(ty - py) > .004) { px += (tx - px) * .06; py += (ty - py) * .06; stage.style.setProperty('--px', px.toFixed(3)); stage.style.setProperty('--py', py.toFixed(3)); }
      flutter(t, dt);
      for (const p of P) {
        p.y += (.035 * p.z - push * .00042 * p.z) * s * 1.6; p.x += Math.sin(t * .5 + p.f) * .012 * s * 3; p.r += p.s * s;
        if (p.y > 1.12) { p.y = -.12; p.x = R(); } if (p.y < -.12) { p.y = 1.12; p.x = R(); }
        const im = pics[p.i]; if (!im.complete || !im.naturalWidth) continue; const q = view.u * 5.6 * p.z;
        x.save(); x.globalAlpha = Math.min(.92, .4 + p.z * .5); x.translate(p.x * w, p.y * h); x.rotate(p.r); x.scale(Math.cos(t * .7 + p.f) * .55 + .6, 1); x.drawImage(im, -q / 2, -q / 2, q, q * im.naturalHeight / im.naturalWidth); x.restore();
      }
    });
  }

  const drop = () => { const extra = Math.min(Math.max(0, innerHeight - H()), 120); stage.style.setProperty('--drop', extra + 'px'); };
  drop(); addEventListener('resize', drop);

  /* ---------- the film plays by itself ----------
     After the card has opened the page drifts on, slowly where there is something to read and a little faster in between.
     Any touch, wheel, key or click stops it at once; three quiet seconds later it eases off again from wherever the guest is.
     At the bottom it is over for good. */
  const auto = { ready: false, over: false, playing: false };
  const autoplay = () => {
    const QUIET = 3, SLOW = .75, FAST = 3.4, DRIVE = 2.5, signs = ['wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mouseup', 'keydown'], opt = { passive: true, capture: true };
    let quiet = 0, fingers = 0, pos = 0, last = scrollY, gain = 0;
    const giveWay = () => { quiet = 0; gain = 0; auto.playing = false; };
    const sign = e => { if (e.touches) fingers = e.touches.length; giveWay(); };
    // film percent per second: slowest at the resting point of each scene
    const pace = p => { const d = Math.min(1, Math.min(...ORDER.map(k => Math.abs(p - REST[k]))) / 5.5); return SLOW + ((p > 64 && p < 78 ? DRIVE : FAST) - SLOW) * d * d * (3 - 2 * d); };
    const finish = () => { auto.over = true; auto.playing = false; gsap.ticker.remove(step); signs.forEach(n => removeEventListener(n, sign, opt)); document.removeEventListener('visibilitychange', giveWay); };
    const step = (t, ms) => {
      const dt = Math.min(ms, 100) / 1000, y = scrollY, end = document.documentElement.scrollHeight - innerHeight;
      if (W() !== wide || H() !== view.h) { giveWay(); last = y; return; }       // the phone is turning; the page is being laid out again
      if (y >= end - 2) return finish();
      if (auto.playing && Math.abs(y - pos) > 3) { if (y > end - 100 && pos > y) return finish(); giveWay(); }   // something else moved the page: a scrollbar, a button, a turn of the phone
      if (!auto.playing) {
        if (fingers || y !== last) quiet = 0; else quiet += dt;                  // a flick still gliding is not quiet yet
        last = y; if (!auto.ready || quiet < QUIET || document.hidden) return;
        auto.playing = true; pos = y;
      }
      gain = Math.min(1, gain + dt / 1.8);
      const film = end - 90; pos = Math.min(end, pos + pace(y / film * 100) * gain * gain * (3 - 2 * gain) * film / 100 * dt);
      scrollTo(0, pos); last = scrollY;
    };
    signs.forEach(n => addEventListener(n, sign, opt)); document.addEventListener('visibilitychange', giveWay); gsap.ticker.add(step);
  };

  /* ---------- opening ---------- */
  // a picture lost on a weak signal is asked for again, up to four times
  const again = i => { const n = i._try = (i._try || 0) + 1; if (n > 4) return; const src = i.getAttribute('src').replace(/[?&]again=\d/, '');
    setTimeout(() => { i.src = src + (src.includes('?') ? '&' : '?') + 'again=' + n; }, 500 * n * n); };
  stage.addEventListener('error', e => { if (e.target.tagName === 'IMG') again(e.target); }, true);
  $$('.stage img').forEach(i => { if (i.complete && !i.naturalWidth) again(i); });
  const first = $$('.wash,.couple,.f img').map(i => i.decode().catch(() => {}));
  Promise.race([Promise.all([...first, ...['40px "Great Vibes"', '20px Rosarivo'].map(f => document.fonts.load(f).catch(() => {}))]), rest(5000)]).then(async () => {
    build(); air(); stage.classList.add('on'); try { sessionStorage.removeItem('gs-tries'); } catch (e) {}
    song.preload = 'auto';
    // unpack the later pictures quietly, one after another, so no scene stutters when it arrives
    (async () => { for (const i of $$('.stage img')) { i.decoding = 'sync'; await i.decode().catch(() => {}); } })();
    let t, z;
    // where the guest was while the screen last had the size the film was built for
    let spot = 0; const same = () => W() === wide && H() === view.h; gsap.ticker.add(() => { if (same()) spot = tl.time(); });
    const fresh = () => { if (same()) return; const p = spot; t && t.progress(1); build(); ScrollTrigger.refresh(); lenis.resize(); __film.seek(p); ScrollTrigger.update(); const s = ScrollTrigger.getAll()[0].getTween(); s && s.progress(1); };
    // turning the phone or going full screen rebuilds the film and returns to the same moment; the address bar changes nothing
    new ResizeObserver(() => { clearTimeout(z); z = setTimeout(fresh, 160); }).observe(screenBox);
    window.__film = { auto, now: () => tl.time(), seek: p => lenis.scrollTo(p / 100 * (ScrollTrigger.maxScroll(window) - 90), { immediate: true, force: true }) };

    await await tapped; clearTimeout(z); fresh(); scrollTo(0, 0);
    // the seal gives way, the drawing splits, and the two doors swing toward the guest
    gate.classList.remove('wait'); gate.classList.add('opening'); stage.inert = false;
    gsap.timeline({ onComplete() { gate.remove(); gsap.set(stage, { clearProps: 'transform,willChange' }); } })
      .to('#open', { scale: .9, duration: .16, ease: 'power1.out' }, 0).to('#open', { scale: 1.7, autoAlpha: 0, duration: .55, ease: 'power2.in' }, .16)
      .to('.gate .wreath', { scale: 1.06, duration: .7, ease: 'sine.inOut' }, .1)
      .to('.l-left', { rotationY: -118, duration: 2.3, ease: 'power2.inOut' }, .55).to('.l-right', { rotationY: 118, duration: 2.3, ease: 'power2.inOut' }, .55)
      .to('.leaf', { opacity: 0, duration: .5, ease: 'none' }, 2.1)
      .fromTo(stage, { scale: 1.12, transformOrigin: '50% 40%' }, { scale: 1, duration: 2.6, ease: 'power2.out' }, .55);
    gsap.delayedCall(1.9, () => { lenis.start(); removeEventListener('keydown', keys); autoplay(); });
    const o = { v: 0 }; intro = 0; t = gsap.timeline({ delay: .75, onComplete: () => gsap.delayedCall(.8, () => { auto.ready = true; }) });
    t.to(o, { v: 1, duration: 2.6, ease: 'power2.inOut', onUpdate() { intro = o.v; moveLines(now); } }, 0)
      .from('.f-left img', { xPercent: -45, yPercent: -30, scale: .7, opacity: 0, duration: 1.9, ease: 'power3.out' }, .35)
      .from('.f-right img', { xPercent: 45, yPercent: -30, scale: .7, opacity: 0, duration: 1.9, ease: 'power3.out' }, .35)
      .from('.f-meadow img', { yPercent: 70, opacity: 0, duration: 1.8, ease: 'power3.out' }, .6)
      .fromTo('.couple', { '--dy': '12%', opacity: 0 }, { '--dy': '0%', opacity: 1, duration: 1.5, ease: 'power2.out' }, 1)
      .from('.card-words .lead,.card-words .names span,.card-words .names i', { y: 26, opacity: 0, duration: 1.1, stagger: .16, ease: 'power3.out' }, 1.35)
      .to(FLY, { on: 1, duration: 2.6, stagger: .25, ease: 'power2.inOut' }, 1.5)
      .to([cue, '.tool'], { opacity: 1, duration: .8 }, 2.3);
    const skip = () => { if (scrollY > 8) { t.progress(1); intro = 1; removeEventListener('scroll', skip); } }; addEventListener('scroll', skip, { passive: true });
  }).catch(e => { console.error(e); simple(); });   // whatever goes wrong, the guest still gets an invitation
  window.isFilm = 1;
})();
