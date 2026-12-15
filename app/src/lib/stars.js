/* Champ d'étoiles qui scintille : le fond « wow » sobre des grands moments (booster, MyCard+).
   Des étoiles fines, de vraies couleurs d'étoiles (blanc, bleuté, ambré), un scintillement lent
   et une dérive presque imperceptible vers l'extérieur, comme si l'on avançait dans l'espace.
   Les plus brillantes portent de fines aigrettes de diffraction, à la façon des photos de télescope.
   Rien ne tourne, rien ne rayonne : en mouvement réduit, le ciel reste immobile. */
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const TINTS = [[255, 255, 255], [255, 255, 255], [255, 255, 255], [214, 226, 255], [196, 214, 255], [255, 240, 222], [255, 226, 196]];

export function starfield(cv, { density = 1, drift = 1 } = {}) {
  const g = cv.getContext('2d'), still = calm();
  let W = 0, H = 0, D = 1, S = [], run = true, last = 0, boost = 0, meteor = null, nextMeteor = 4 + Math.random() * 5;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const star = (fresh) => {
    const z = Math.pow(Math.random(), 2.2);                              /* beaucoup d'étoiles lointaines, peu de proches */
    const a = Math.random() * 6.283, d = fresh ? rnd(.02, .25) : Math.sqrt(Math.random()) * .75;
    const bright = z > .86 && Math.random() < .5;
    return { a, d, z, r: .35 + z * 1.25 + (bright ? .5 : 0), base: .45 + z * .5, c: TINTS[(Math.random() * TINTS.length) | 0],
      f: rnd(.12, .45), ph: Math.random() * 6.283, tw: rnd(.25, .6), bright, born: fresh ? 0 : 1 };
  };
  const size = () => {
    D = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    const n = Math.round(Math.min(280, Math.max(130, W * H / 1900)) * density);
    while (S.length < n) S.push(star(false)); S.length = n;
  };
  function spikes(x, y, len, al, c) {                                      /* aigrettes : une croix fine qui s'efface vers les pointes */
    g.lineWidth = .6;
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const gr = g.createLinearGradient(x - dx * len, y - dy * len, x + dx * len, y + dy * len);
      gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(.5, `rgba(${c},${al})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.strokeStyle = gr; g.beginPath(); g.moveTo(x - dx * len, y - dy * len); g.lineTo(x + dx * len, y + dy * len); g.stroke();
    }
  }
  function draw(t, dt) {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    const R = Math.hypot(W, H) * .5, cx = W / 2, cy = H * .42, glow = 1 + boost * .8;
    for (let i = 0; i < S.length; i++) {
      const s = S[i];
      if (!still) {
        s.d *= 1 + dt * .018 * drift * (.3 + s.z) * (1 + boost * 3);    /* parallaxe : les proches filent un peu plus vite */
        if (s.born < 1) s.born = Math.min(1, s.born + dt * .6);
        if (s.d > 1.05) { S[i] = star(true); continue; }
      }
      const x = cx + Math.cos(s.a) * s.d * R, y = cy + Math.sin(s.a) * s.d * R;
      if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const tw = still ? 1 : 1 - s.tw * (.5 + .5 * Math.sin(t * s.f * 6.283 + s.ph));
      const al = Math.min(1, s.base * tw * s.born * glow), c = s.c.join(',');
      if (s.bright) {
        const h = g.createRadialGradient(x, y, 0, x, y, s.r * 6);
        h.addColorStop(0, `rgba(${c},${al * .35})`); h.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = h; g.beginPath(); g.arc(x, y, s.r * 6, 0, 6.283); g.fill();
        spikes(x, y, s.r * (7 + 5 * tw), al * .55, c);
      }
      g.fillStyle = `rgba(${c},${al})`; g.beginPath(); g.arc(x, y, s.r, 0, 6.283); g.fill();
    }
    if (!still) meteorStep(dt);
  }
  function meteorStep(dt) {                                                 /* de loin en loin, une étoile filante très fine */
    nextMeteor -= dt;
    if (!meteor && nextMeteor <= 0) {
      const a = rnd(.35, .6);                                               /* 20 à 35° sous l'horizontale */
      meteor = { x: rnd(.15, .85) * W, y: rnd(.05, .4) * H, vx: Math.cos(a) * (Math.random() < .5 ? 1 : -1), vy: Math.sin(a), l: 0, ttl: rnd(.5, .8), sp: rnd(420, 620) };
      nextMeteor = rnd(7, 13);
    }
    if (!meteor) return;
    meteor.l += dt; const k = meteor.l / meteor.ttl; if (k >= 1) { meteor = null; return; }
    const hx = meteor.x + meteor.vx * meteor.sp * meteor.l, hy = meteor.y + meteor.vy * meteor.sp * meteor.l, len = 70;
    const al = Math.sin(Math.PI * k) * .55, gr = g.createLinearGradient(hx, hy, hx - meteor.vx * len, hy - meteor.vy * len);
    gr.addColorStop(0, `rgba(255,255,255,${al})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - meteor.vx * len, hy - meteor.vy * len); g.stroke();
  }
  function frame(t) {
    if (!run) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - last) / 1e3 || .016); last = t;
    boost = Math.max(0, boost - dt * .9);
    draw(t / 1e3, dt);
  }
  const onResize = () => { size(); if (still) draw(0, 0); };
  size(); addEventListener('resize', onResize);
  if (still) draw(0, 0); else { last = performance.now(); requestAnimationFrame(frame); }
  return {
    pulse(k = 1) { boost = Math.min(1.5, boost + k); },                      /* un sursaut d'éclat aux moments forts */
    stop() { run = false; removeEventListener('resize', onResize); g.clearRect(0, 0, cv.width, cv.height); },
  };
}
