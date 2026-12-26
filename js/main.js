/* Gaurav & Snehal: one gold line, from the frame of the card to the door of the hall. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const M = window.VENUE_MAP, route = $('#route'), glow = $('#routeGlow'), pin = $('#pin'), stn = $('#stn');
  route.setAttribute('d', M.route); glow.setAttribute('d', M.route);
  stn.setAttribute('cx', M.station[0]); stn.setAttribute('cy', M.station[1]);
  const stnTag = $('.t-stn'); stnTag.style.left = M.station[0] / 10 - 3 + '%'; stnTag.style.top = (M.station[1] - 34) / 15 + '%';
  const mapEl = $('#map'), W = () => innerWidth, H = () => $('#stage').clientHeight;

  if (document.documentElement.classList.contains('still')) {          // reduced motion: a calm page
    pin.setAttribute('transform', `translate(${M.venue})`);
    const fit = () => { const w = Math.min(560, W()), mw = w * 1.7, k = mw / 1000; mapEl.style.setProperty('--mw', mw);
      mapEl.style.transform = `translate(${w * .55 - M.venue[0] * k}px,${w * .42 - M.venue[1] * k}px)`; };
    fit(); addEventListener('resize', fit); return;
  }

  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  const lenis = new Lenis({ lerp: .09, wheelMultiplier: .9 });
  lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

  const stage = $('#stage'), thread = $('#thread'), rider = $('#rider'), mini = $('#mini'), hint = $('.scroll-hint');
  const clamp = gsap.utils.clamp(0, 1), part = (p, a, b) => clamp((p - a) / (b - a)), ease = gsap.parseEase('sine.inOut'), glide = gsap.parseEase('power2.inOut');
  const routeLen = route.getTotalLength();
  // when each scene lives, on a 0 to 100 film
  const LIVE = { card: [0, 13], names: [10, 30], ring: [27, 46], date: [43, 62.5], venue: [59.5, 85], welcome: [83, 101] };
  const REST = { card: 0, names: 20, ring: 36.5, date: 55, venue: 79, welcome: 100 };
  let tl, lines = [], blooms = [], view = {}, intro = 0, wide = 0;

  /* ---------- the gold line ---------- */
  const circle = (x, y, rx, ry, sweep = 1) => `a${rx} ${ry} 0 1 ${sweep} ${2 * rx} 0a${rx} ${ry} 0 1 ${sweep} ${-2 * rx} 0`;
  function drawLines() {
    const w = W(), h = H(), u = Math.min(w / 100, h * .0056), cx = w / 2, box = q => { const e = $(q); let x = 0, y = 0, n = e; while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
    const i = 4.2 * u, r = 2 * u;
    const frame = `M${cx} ${h - i}H${i + r}Q${i} ${h - i} ${i} ${h - i - r}V${i + r}Q${i} ${i} ${i + r} ${i}H${w - i - r}Q${w - i} ${i} ${w - i} ${i + r}V${h - i - r}Q${w - i} ${h - i} ${w - i - r} ${h - i}H${cx}`;
    const a = box('.amp'), ay = a.y + a.h * .5, ar = 12.5 * u;
    const names = `M${cx} -30C${cx - 60 * u} ${h * .16} ${cx - 48 * u} ${ay} ${cx - ar} ${ay}${circle(0, 0, ar, ar)}` + `c${-30 * u} 0 ${-54 * u} ${h * .2} ${-24 * u} ${h * .36}S${cx} ${h * .9} ${cx} ${h + 40}`.replace('S', 'S');
    const ry = h * .5, rr = 33 * u;
    const rings = `M${cx} -30C${cx - 30 * u} ${h * .08} ${cx - 70 * u} ${h * .3} ${cx - 17 * u - rr} ${ry}${circle(0, 0, rr, rr)}C${cx - 60 * u} ${ry + 90 * u} ${cx + 17 * u - rr} ${ry + 60 * u} ${cx + 17 * u - rr} ${ry}${circle(0, 0, rr, rr, 1)}C${cx - 10 * u} ${ry + 60 * u} ${cx} ${h * .9} ${cx} ${h + 40}`;
    const d = box('.day'), t = box('.time'), dc = $('.date'), oy = dc.offsetTop - dc.offsetHeight / 2, y0 = oy + $('.day').offsetTop, y1 = oy + $('.time').offsetTop + $('.time').offsetHeight;
    const ey = (y0 + y1) / 2, erx = 41 * u, ery = (y1 - y0) / 2 + 11 * u;
    const date = `M${cx} -30C${cx} ${h * .04} ${cx - erx} ${ey - ery * 1.25} ${cx - erx} ${ey}${circle(0, 0, erx, ery)}C${cx - erx} ${ey + ery * 1.2} ${cx} ${h * .86} ${cx} ${h + 40}`;
    view = { w, h, u, cx, ey, erx, ery };
    thread.setAttribute('viewBox', `0 0 ${w} ${h}`);
    thread.innerHTML = '<defs><linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a67f1d"/><stop offset=".5" stop-color="#dcbf5e"/><stop offset="1" stop-color="#b08a24"/></linearGradient></defs>';
    //        path   draw from..to   leave from..to
    lines = [[frame, -2, -1, 1.5, 9], [names, 9, 19, 22, 30], [rings, 27, 37, 40, 46], [date, 44, 54, 57.5, 62.5], [frame, 87, 98, 200, 201]].map(([p, a0, a1, b0, b1]) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      el.setAttribute('d', p); el.setAttribute('fill', 'none'); el.setAttribute('stroke', 'url(#au)'); el.setAttribute('stroke-width', Math.max(1.8, u * .55)); el.setAttribute('stroke-linecap', 'round');
      thread.append(el); return { el, len: el.getTotalLength(), a0, a1, b0, b1 };
    });
  }
  function moveLines(p) {
    let head = null;
    lines.forEach((l, i) => {
      let to = ease(part(p, l.a0, l.a1)); if (!i) to = intro;
      const from = ease(part(p, l.b0, l.b1)), on = to > 0 && from < 1;
      l.el.style.visibility = on ? 'visible' : 'hidden';
      if (!on) return;
      const s = from * l.len, e = Math.max(to * l.len, s);
      l.el.style.strokeDasharray = `0 ${s} ${e - s} ${l.len + 9}`;
      if (i && to > 0 && to < 1) head = l.el.getPointAtLength(e);
    });
    if (head) gsap.set(rider, { x: head.x, y: head.y, rotation: p * 42, visibility: 'visible' }); else rider.style.visibility = 'hidden';
  }

  /* ---------- the road to the hall ---------- */
  function moveMap(p) {
    const m = glide(part(p, 63.5, 76)), { w, h, u } = view, base = Math.max(165 * u, w * 1.04), k0 = base / 1000;
    const pt = route.getPointAtLength(m * routeLen), z = 1.75 - .75 * m, k = k0 * z;
    const fx = w / 2 - m * 8 * u, fy = h * (.4 - .04 * m);
    // never let the paper's edge enter the screen
    const x = Math.min(0, Math.max(w - 1000 * k, fx - pt.x * k)), y = Math.min(0, Math.max(h * .7 - 1500 * k, fy - pt.y * k));
    mapEl.style.transform = `translate3d(${x}px,${y}px,0) scale(${z})`;
    const dash = `${m * routeLen} ${routeLen + 20}`; route.style.strokeDasharray = glow.style.strokeDasharray = dash;
    const grow = .62 + .5 * gsap.parseEase('back.out(2.2)')(part(p, 75, 78));
    pin.setAttribute('transform', `translate(${pt.x} ${pt.y}) scale(${grow}) rotate(${m * 540})`);
  }

  /* ---------- the film ---------- */
  function build() {
    if (tl) { tl.scrollTrigger.kill(); tl.kill(); gsap.set('.scene,.f,.ring-of-flowers,.hills,.wash,.couple,.card-words,.rings-couple,.say,.namaste,.end-words,.vine,.place,.mapbox,.tilt,.date>*,.full span,.amp,.end-words>*', { clearProps: 'all' }); blooms.forEach(b => b.remove()); }
    wide = W();
    mapEl.style.setProperty('--mw', Math.max(165 * Math.min(W() / 100, H() * .0056), W() * 1.04));
    drawLines();
    const { u, cx, ey, erx, ery } = view;
    // flowers that open on the ring around the date
    blooms = [['rose', -128, 17], ['peach', -106, 10], ['blue', -58, 19], ['pink', -34, 10], ['lily', 148, 16], ['deep', 34, 14], ['peach', 54, 9]].map(([n, deg, s]) => {
      const b = new Image(), a = deg * Math.PI / 180; b.src = `assets/flower-${n}.webp`; b.alt = ''; b.className = 'bloom'; b.style.width = s * u + 'px';
      b._x = cx + Math.cos(a) * erx - s * u / 2; b._y = ey + Math.sin(a) * ery - s * u / 2; b._t = 47 + 5.5 * (((deg + 180) % 360) / 360); $('#date').prepend(b); return b;
    });

    tl = gsap.timeline({ defaults: { ease: 'none', immediateRender: false }, onUpdate: tick });
    // the first time a property is touched it takes its starting value at once, so nothing shows before its moment
    const seen = new Map(), ft = (q, a, b, t0, t1, e = 'none') => {
      const s = seen.get(q) || seen.set(q, new Set()).get(q), fresh = Object.keys(a).some(k => !s.has(k)); Object.keys(a).forEach(k => s.add(k));
      tl.fromTo(q, a, { ...b, ease: e, duration: t1 - t0, immediateRender: fresh }, t0);
    };
    tl.set({}, {}, 100);
    ft('.wash', { yPercent: 0, scale: 1.12 }, { yPercent: -5, scale: 1.12 }, 0, 100);

    // 1. step through the card (on wide screens the flower bed sits lower)
    const low = W() > H(), m0 = low ? 60 : 0, m1 = low ? 60 : 46;
    ft('.f-left', { x: 0, y: 0, scale: 1 }, { x: -132 * u, y: -60 * u, scale: 2.5 }, .5, 12, 'power2.in');
    ft('.f-right', { x: 0, y: 0, scale: 1 }, { x: 132 * u, y: -60 * u, scale: 2.5 }, .5, 12, 'power2.in');
    ft('.f-meadow', { yPercent: m0, scale: 1 }, { yPercent: 96, scale: 1.9 }, .5, 11.5, 'power2.in');
    ft('.card-words', { scale: 1, y: 0, xPercent: -50, x: 0 }, { scale: 1.3, y: -10 * u, xPercent: -50 }, 0, 8, 'power1.in');
    ft('.card-words', { opacity: 1 }, { opacity: 0 }, 3.5, 7.5);
    ft('.couple', { scale: 1, y: 0 }, { scale: 1.7, y: 26 * u }, .5, 12, 'power2.in');
    ft('.couple', { opacity: 1 }, { opacity: 0 }, 7.5, 11.5);

    // 2. through the wreath, where the names are
    ft('.ring-of-flowers', { scale: .6, autoAlpha: 0, rotation: -5 }, { scale: 1, autoAlpha: 1, rotation: 0 }, 7, 14, 'power1.out');
    ft('.ring-of-flowers', { scale: 1 }, { scale: 1.09 }, 14, 23.5);
    ft('.ring-of-flowers', { scale: 1.09, rotation: 0 }, { scale: 3.3, rotation: 4 }, 23.5, 30, 'power2.in');
    ft('.ring-of-flowers', { autoAlpha: 1 }, { autoAlpha: 0 }, 27.5, 30);
    const [g, s] = $$('.full');
    ft(g.children, { '--w': -22 }, { '--w': 100, stagger: 1.4 }, 10.8, 14.2, 'sine.inOut');
    ft('.amp', { scale: 0, rotation: -60, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1 }, 14.5, 17.5, 'back.out(1.6)');
    ft(s.children, { '--w': -22 }, { '--w': 100, stagger: 1.4 }, 15, 18.4, 'sine.inOut');
    ft('.s-names', { scale: 1, opacity: 1 }, { scale: 1.5, opacity: 0 }, 23, 28, 'power1.in');

    // 3. the ring
    ft('.hills', { opacity: 0, scale: 1.45 }, { opacity: 1, scale: 1.22 }, 25, 32, 'power1.out');
    ft('.hills', { scale: 1.22, yPercent: 0 }, { scale: 1.02, yPercent: -3 }, 32, 46);
    ft('.hills', { opacity: 1 }, { opacity: 0 }, 42.5, 47);
    ft('.rings-couple', { xPercent: -50, x: 0, yPercent: 26, scale: .8, opacity: 0 }, { xPercent: -50, yPercent: 0, scale: 1, opacity: 1 }, 27.5, 33.5, 'power2.out');
    ft('.rings-couple', { scale: 1 }, { scale: 1.16 }, 33.5, 41.5);
    ft('.rings-couple', { scale: 1.16, opacity: 1 }, { scale: 1.6, opacity: 0 }, 41.5, 45.5, 'power1.in');
    ft('.say', { y: 40, opacity: 0 }, { y: 0, opacity: 1 }, 30, 33.5, 'power2.out');
    ft('.say', { y: 0, opacity: 1 }, { y: -60, opacity: 0 }, 40.5, 44);
    ft('.f-meadow', { yPercent: 104, scale: 1.15 }, { yPercent: m1, scale: 1.05 }, 27, 34, 'power2.out');
    ft('.f-meadow', { yPercent: m1, scale: 1.05 }, { yPercent: 110, scale: 1.7 }, 40, 45.5, 'power1.in');

    // 4. the day
    ft('.vine-l', { '--g': -20, y: 40 }, { '--g': 100, y: 0 }, 44, 53, 'power1.out');
    ft('.vine-r', { '--g': -20, rotation: 180, y: -40 }, { '--g': 100, rotation: 180, y: 0 }, 45, 54, 'power1.out');
    blooms.forEach((b, i) => {
      ft(b, { x: b._x, y: b._y, scale: 0, rotation: -140 }, { x: b._x, y: b._y, scale: 1, rotation: 0 }, b._t, b._t + 2.6, 'back.out(1.7)');
      ft(b, { rotation: 0, y: b._y }, { rotation: i % 2 ? 26 : -26, y: b._y - (6 + i * 2) * u }, 54.5, 62);
    });
    ft('.day', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1 }, 45.5, 48, 'power2.out');
    ft('.num', { scale: .3, opacity: 0 }, { scale: 1, opacity: 1 }, 46, 50.5, 'back.out(1.35)');
    ft('.month', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1 }, 48.5, 51, 'power2.out');
    ft('.time', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1 }, 49.5, 52, 'power2.out');
    ft('.date .btn', { autoAlpha: 0 }, { autoAlpha: 1 }, 51.5, 53.5);
    ft('.s-date', { yPercent: 0, opacity: 1 }, { yPercent: -22, opacity: 0 }, 58, 62.5, 'power1.in');

    // 5. the way there
    ft('.mapbox', { opacity: 0 }, { opacity: 1 }, 60.5, 64);
    ft('.tilt', { rotationX: 42, scale: 1.25 }, { rotationX: 0, scale: 1 }, 61, 76, 'power1.inOut');
    ft('.place>*', { y: 6 * u, opacity: 0 }, { y: 0, opacity: 1, stagger: .5 }, 64.5, 67.5, 'power2.out');
    ft('.s-venue', { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.12 }, 81.5, 85, 'power1.in');

    // 6. welcome, and the card closes again
    ft('.hills', { opacity: 0, scale: 1.3, yPercent: 0 }, { opacity: .8, scale: 1.05, yPercent: 0 }, 83.5, 91, 'power1.out');
    ft('.namaste', { xPercent: -50, x: 0, yPercent: 30, opacity: 0, scale: .9 }, { xPercent: -50, yPercent: 0, opacity: 1, scale: 1 }, 85, 92, 'power2.out');
    ft('.f-meadow', { yPercent: 110, scale: 1.4 }, { yPercent: m1 - 4, scale: 1 }, 84.5, 93, 'power2.out');
    ft('.f-left', { x: -60 * u, y: -40 * u, scale: 1.7 }, { x: 0, y: 0, scale: .74 }, 86, 95, 'power2.out');
    ft('.f-right', { x: 60 * u, y: -40 * u, scale: 1.7 }, { x: 0, y: 0, scale: .74 }, 86, 95, 'power2.out');
    ft('.end-words>*', { y: 5 * u, opacity: 0 }, { y: 0, opacity: 1, stagger: .8 }, 89.5, 92.5, 'power2.out');

    ScrollTrigger.create({ animation: tl, start: 0, end: 'max', scrub: .7 });
    tick();
  }

  function tick() {
    const p = tl ? tl.time() : 0;
    for (const id in LIVE) { const on = p >= LIVE[id][0] && p < LIVE[id][1], e = document.getElementById(id); if (e._on !== on) { e._on = on; e.style.visibility = on ? 'visible' : 'hidden'; } }
    moveLines(p); if (p > 59 && p < 86) moveMap(p);
    const m = (p > 11 && p < 64) || p > 87; if (mini._on !== m) { mini._on = m; gsap.to(mini, { autoAlpha: m ? 1 : 0, duration: .4 }); }
    if (p > .8 && !hint._off) { hint._off = 1; gsap.to(hint, { opacity: 0, duration: .4, overwrite: true }); }
  }
  const goTo = (id, o) => lenis.scrollTo(REST[id] / 100 * (document.documentElement.scrollHeight - innerHeight), { duration: 2.4, ...o });
  mini.addEventListener('click', e => { e.preventDefault(); goTo('venue'); });
  // keyboard: tabbing to a link brings its scene on screen
  $$('.scene a').forEach(a => a.addEventListener('focus', () => { if (a.matches(':focus-visible')) goTo(a.closest('.scene').id, { duration: .8 }); }));

  /* ---------- petals in the air ---------- */
  function air() {
    const c = $('#petals'), x = c.getContext('2d'), pics = Array.from({ length: 12 }, (_, i) => { const im = new Image(); im.src = `assets/petal-${i}.webp`; return im; });
    let w, h, k; const size = () => { k = Math.min(devicePixelRatio, 1.5); w = W(); h = H(); c.width = w * k; c.height = h * k; }; size(); addEventListener('resize', size);
    const N = w < 700 ? 13 : 24, R = Math.random, P = Array.from({ length: N }, (_, i) => ({ x: R(), y: R(), z: .35 + R() * R() * 1.1, r: R() * 6.3, s: (R() - .5) * .9, f: R() * 6.3, i: i % 12 }));
    let push = 0;
    gsap.ticker.add((t, dt) => {
      if (document.hidden) return; const s = Math.min(dt, 50) / 1000; push += ((lenis.velocity || 0) - push) * .08; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
      for (const p of P) {
        p.y += (.035 * p.z - push * .00042 * p.z) * s * 1.6; p.x += Math.sin(t * .5 + p.f) * .012 * s * 3; p.r += p.s * s;
        if (p.y > 1.12) { p.y = -.12; p.x = R(); } if (p.y < -.12) { p.y = 1.12; p.x = R(); }
        const im = pics[p.i]; if (!im.complete || !im.naturalWidth) continue; const q = view.u * 5.6 * p.z;
        x.save(); x.globalAlpha = Math.min(.92, .4 + p.z * .5); x.translate(p.x * w, p.y * h); x.rotate(p.r); x.scale(Math.cos(t * .7 + p.f) * .55 + .6, 1); x.drawImage(im, -q / 2, -q / 2, q, q * im.naturalHeight / im.naturalWidth); x.restore();
      }
    });
  }

  /* ---------- opening ---------- */
  const first = $$('.wash,.couple,.f img,.ring-of-flowers img').map(i => i.decode().catch(() => {}));
  Promise.race([Promise.all([...first, document.fonts.load('40px "Great Vibes"'), document.fonts.load('20px Rosarivo')]), new Promise(r => setTimeout(r, 7000))]).then(() => {
    build(); air(); stage.classList.add('on');
    const o = { v: 0 }, t = gsap.timeline();
    t.to(o, { v: 1, duration: 2.6, ease: 'power2.inOut', onUpdate() { intro = o.v; tick(); } }, 0)
      .from('.f-left img', { xPercent: -45, yPercent: -30, scale: .7, opacity: 0, duration: 1.9, ease: 'power3.out' }, .35)
      .from('.f-right img', { xPercent: 45, yPercent: -30, scale: .7, opacity: 0, duration: 1.9, ease: 'power3.out' }, .5)
      .from('.f-meadow img', { yPercent: 70, opacity: 0, duration: 1.8, ease: 'power3.out' }, .6)
      .fromTo('.couple', { '--dy': '12%', opacity: 0 }, { '--dy': '0%', opacity: 1, duration: 1.5, ease: 'power2.out' }, 1)
      .from('.card-words .lead,.card-words .names span,.card-words .names i', { y: 26, opacity: 0, duration: 1.1, stagger: .16, ease: 'power3.out' }, 1.35)
      .to(hint, { opacity: 1, duration: .8 }, 3);
    const skip = () => { if (scrollY > 8) { t.progress(1); intro = 1; removeEventListener('scroll', skip); } }; addEventListener('scroll', skip, { passive: true });
    let z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(() => { if (W() !== wide) { build(); ScrollTrigger.refresh(); } }, 200); });
    window.__film = { now: () => tl.time(), seek: p => lenis.scrollTo(p / 100 * ScrollTrigger.maxScroll(window), { immediate: true, force: true }) };
  });
})();
