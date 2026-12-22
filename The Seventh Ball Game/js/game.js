// game.js - THE SEVENTH BALL
// A prologue told in comic panels, then an over of seven balls locked to
// "its now or never dhoni.mp3" (120 BPM, one bar = 2 s, one ball = 4 bars).
// Ball 6 lands in the song's quiet breakdown; ball 7 is released on the drop.
(function () {
  "use strict";

  // ================= tuning =================
  const DIFF = {
    easy:   { six: 55, win: 260 },
    medium: { six: 70, win: 180 },
    hard:   { six: 85, win: 110 }
  };
  const EARLY = 0.6, LATE = 1.4;                 // window leans late: play it as it arrives

  const BPM = 120.06, BEAT = 60 / BPM, BEAT0 = 0.37;
  const barT = n => BEAT0 + n * 4 * BEAT;
  const RELEASE_BARS = [9, 13, 17, 21, 25, 29, 36];   // ball 7 on the drop (bar 36 = 72.3 s)

  const TROPHIES = [
    { y: "2007", n: "World T20", b: 0, big: 1 },
    { y: "2010", n: "IPL", b: 1 }, { y: "2010", n: "CLT20", b: 1 },
    { y: "2011", n: "IPL", b: 2 }, { y: "2013", n: "Champions Trophy", b: 2, big: 1 },
    { y: "2014", n: "CLT20", b: 3 }, { y: "2018", n: "IPL", b: 3 },
    { y: "2021", n: "IPL", b: 4 }, { y: "2023", n: "IPL", b: 4 },
    { y: "2011", n: "World Cup", b: 5, big: 1 }
  ];
  const MEMORY = ["m1", "m2", "m3", "m4", "m5", "m6"];   // one panel per ball 1-6
  const VHS_DATES = ["SEP. 24 2007", "APR. 25 2010", "JUN. 23 2013", "MAY 27 2018", "MAY 29 2023", "APR. 2 2011"];
  const TONES = ["#2E7F8C", "#3B3F9E", "#6A3FA8", "#9A3290", "#B0263E", "#7A0A1E", "#5A0010"];
  const PROLOGUE = [["intro", 5.0], ["a1", 4.0], ["a2", 3.6], ["a3", 3.0], ["a4", 4.4], ["a5", 4.0], ["freeze", 4.4], ["log", 13.0], ["a7", 3.6], ["pull", 2.6]];
  // captions live outside the art so they stay still while the picture moves underneath
  const CAPS = {
    a1: [["tl", "16 November 2026. 11:58 PM.", "black"]],
    a2: [["tl", "His retirement post. Written.", "white"], ["bl", "Tomorrow, the world reads it.", "black"]],
    a3: [["tr", "He couldn't press send.", "white"]],
    a4: [["tl", "He never got one last walk out.", "white"], ["bl", "A calf injury took his whole final season.", "black"]],
    a5: [["tl", "Across the city, a floodlight came on.", "white"], ["bl", "No match. No crew. Nobody switched it on.", "black"]],
    a7: [["tl", "The light came through his window.", "white"], ["bl", "It found him. And it pulled him in.", "black"]],
    freeze: [["tl", "11:59:47 PM", "black"], ["bl", "Then the rain stopped.", "white"], ["bl", "Not on the ground. In the air.", "black"]],
    u0: [["tl", "The umpire went missing.", "white"]],
    u1: [["tl", "He was standing right behind him.", "white"], ["bl", "\u201CSix balls were for what you won. The seventh is for them.\u201D", "red"]],
    f1: [["tl", "Them.", "white"], ["bl", "Every kid who copied his shot with a plank in a gully.", "white"], ["bl", "Every kid who believed a small town could make it.", "black"]],
    f2: [["tl", "The kid hit his shot.", "gold"], ["bl", "The boy on the platform caught his train to the trials.", "black"]],
    f3: [["tl", "The kid put the plank down.", "white"], ["bl", "The boy on the platform went home.", "red"]],
    m1: [["tl", "Johannesburg, 2007. World T20 final.", "gold"], ["bl", "13 to defend in the last over. He gave the ball to Joginder Sharma.", "white"], ["bl", "Told him not to fear getting hit. India won by five runs.", "black"]],
    m2: [["tl", "Navi Mumbai, 2010.", "gold"], ["bl", "Chennai's first IPL title. The Champions League followed that year.", "white"], ["bl", "Chennai made him theirs.", "black"]],
    m3: [["tl", "Edgbaston, 2013. Champions Trophy final.", "gold"], ["bl", "Almost six hours of rain. Twenty overs a side.", "white"], ["bl", "129 was enough. India won by five runs.", "black"]],
    m4: [["tl", "Mumbai, 2018.", "gold"], ["bl", "Two years banned. First season back.", "white"], ["bl", "Chennai won it all again.", "black"]],
    m5: [["tl", "Ahmedabad, 2023.", "gold"], ["bl", "Rain, a reserve day, and 10 needed off 2 balls past 1:30 AM.", "white"], ["bl", "Jadeja: six, then four. Title number five.", "black"]],
    m6: [["tl", "Wankhede, 2 April 2011. World Cup final.", "gold"], ["bl", "Four needed. Kulasekara bowls it full.", "white"], ["bl", "Dhoni, over long-on. A 28-year wait, over.", "black"]],
    w4: [["tl", "17 November 2026.", "white"], ["bl", "\u201CFans proved me wrong.\u201D", "gold"]],
    l2: [["bl", "17 November 2026. The post went up. Nobody felt a thing.", "black"]]
  };
  let capKey = null, proPhase = null, proPhaseT0 = 0;
  function syncCaps() {
    const key = proPhase === "freeze" ? "freeze" : panel && panel.kind !== "vortex" ? panel.key.replace("panel_", "") : null;
    if (key === capKey) return;
    capKey = key;
    const box = $("caps");
    box.classList.remove("show");
    for (const c of ["tl", "tr", "bl"]) $("cap_" + c).innerHTML = "";
    if (!key || !CAPS[key]) return;
    for (const [pos, text, kind] of CAPS[key]) {
      const d = document.createElement("div"); d.className = "cap " + kind; d.textContent = text; $("cap_" + pos).appendChild(d);
    }
    requestAnimationFrame(() => box.classList.add("show"));
  }
  const POSTERS = [
    ["THALA FOR A REASON", "#F5C542", "#141414"], ["7", "#F5C542", "#1B2A5C"], ["MAHI", "#FFFFFF", "#1B2A5C"],
    ["CAPTAIN COOL", "#1B2A5C", "#F5C542"], ["ONE LAST TIME", "#F5C542", "#141414"], ["THALA FOREVER", "#FFFFFF", "#B0263E"],
    ["DEFINITELY NOT", "#F5C542", "#141414"], ["MSD 7", "#141414", "#F5C542"], ["DHONI! DHONI!", "#F5C542", "#141414"],
    ["THE KING RETURNS", "#FFFFFF", "#1B2A5C"], ["7 FOREVER", "#F5C542", "#1B2A5C"], ["THALA", "#141414", "#F5C542"],
    ["FINISH IT MAHI", "#FFFFFF", "#141414"], ["WE ARE WITH YOU", "#F5C542", "#141414"],
    ["RANCHI TO THE WORLD", "#F5C542", "#1B2A5C"], ["WE BELIEVE", "#FFFFFF", "#B0263E"]
  ];

  // ================= basics =================
  const $ = id => document.getElementById(id);
  const cv = $("cv"); let ctx = cv.getContext("2d", { alpha: false });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

  function fit() {
    const s = Math.min(innerWidth / 1280, innerHeight / 720), st = $("stage");
    st.style.transform = `scale(${s})`;
    st.style.left = (innerWidth - 1280 * s) / 2 + "px";
    st.style.top = (innerHeight - 720 * s) / 2 + "px";
  }
  addEventListener("resize", fit); fit();

  // ---------- quality ----------
  // auto: starts high, drops to low by itself if frames get slow. Low keeps the look but
  // blurs at a quarter of the resolution and thins the particles.
  let QUAL = store.get("tlo_q", "auto"), lowQ = QUAL === "low";
  const fpsMeter = { ema: 16.7, slow: 0 };
  function setQual(q) {
    QUAL = q; store.set("tlo_q", q); lowQ = q === "low"; fpsMeter.slow = 0; makeBlurBuffers();
    const b = $("bQual"); if (b) b.textContent = "QUALITY · " + q.toUpperCase();
  }

  // ---------- art: every SVG is drawn into a bitmap once, so the browser never re-rasterises
  // vector art while the camera zooms ----------
  const IMG = {};
  const rasterSize = (k, im) =>
    k.startsWith("hero_") ? [920, 1380] : k.startsWith("panel_") ? [1280, 720] :
    ["sky", "stands", "ground", "near", "ump"].includes(k) ? [1600, 900] :
    [im.naturalWidth || 800, im.naturalHeight || 760];
  let artPending = 0;
  for (const k of Object.keys(window.ART)) {
    const im = new Image(); artPending++;
    im.onload = () => {
      try {
        const [w, h] = rasterSize(k, im), c = document.createElement("canvas");
        c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h); c._ok = true; IMG[k] = c;
        if (/^panel_m\d/.test(k)) {
          const g = document.createElement("canvas"); g.width = w; g.height = h; const gx = g.getContext("2d");
          gx.filter = "grayscale(1) contrast(1.25) brightness(0.92)"; gx.drawImage(c, 0, 0); g._ok = true; IMG[k + "_bw"] = g;
        }
      } catch (e) { IMG[k] = im; }
      artPending--;
    };
    im.src = URL.createObjectURL(new Blob([window.ART[k]], { type: "image/svg+xml" }));
    IMG[k] = im;
  }
  const ok = im => im && (im._ok || (im.complete && im.naturalWidth > 0));

  // ---------- blur at low resolution ----------
  // Anything soft is drawn into a small buffer, blurred there, and scaled back up.
  // A blurred picture has no fine detail to lose, so this looks the same and costs 4-16x less.
  let BQ = 0.5, BB = null, BB2 = null, bctx = null, bctx2 = null;
  function makeBlurBuffers() {
    BQ = lowQ ? 0.25 : 0.5;
    BB = document.createElement("canvas"); BB.width = 1280 * BQ; BB.height = 720 * BQ; bctx = BB.getContext("2d");
    BB2 = document.createElement("canvas"); BB2.width = BB.width; BB2.height = BB.height; bctx2 = BB2.getContext("2d");
  }
  makeBlurBuffers();
  function withBlur(r, fn, setup) {
    if (r < 0.35) { ctx.save(); if (setup) setup(); fn(); ctx.restore(); return; }
    const main = ctx;
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.globalAlpha = 1; bctx.globalCompositeOperation = "source-over"; bctx.filter = "none";
    bctx.clearRect(0, 0, BB.width, BB.height);
    const m = main.getTransform();            // keep the camera (tilt, shake) the main canvas is using
    bctx.setTransform(BQ * m.a, BQ * m.b, BQ * m.c, BQ * m.d, BQ * m.e, BQ * m.f);
    ctx = bctx;
    try { ctx.save(); if (setup) setup(); fn(); ctx.restore(); } finally { ctx = main; }
    bctx2.setTransform(1, 0, 0, 1, 0, 0); bctx2.clearRect(0, 0, BB2.width, BB2.height);
    bctx2.filter = `blur(${(r * BQ).toFixed(2)}px)`; bctx2.drawImage(BB, 0, 0); bctx2.filter = "none";
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.globalCompositeOperation = "source-over";
    main.drawImage(BB2, 0, 0, 1280, 720); main.restore();
  }
  // a pre-blurred copy of a bitmap, made once and reused (vortex echoes)
  const softCache = {};
  function soft(key, im, r) {
    const id = key + "|" + r + "|" + lowQ;
    if (softCache[id]) return softCache[id];
    if (!ok(im)) return null;
    const q = lowQ ? 0.25 : 0.5, c = document.createElement("canvas"); c.width = 1280 * q; c.height = 720 * q;
    const g = c.getContext("2d"); g.filter = `blur(${r * q}px)`; g.drawImage(im, 0, 0, c.width, c.height);
    return (softCache[id] = c);
  }

  const F = 1100, YH = 250, EYE = 1.2;
  const P = (X, Z, Y = 0) => [640 + F * X / Z, YH + F * (EYE - Y) / Z];

  // ================= settings =================
  let diff = store.get("tlo_diff", "hard");
  let offset = store.get("tlo_offset", 0);
  let mirrorBat = store.get("tlo_mirror", false);
  $("offset").value = offset; $("offVal").textContent = offset;
  function setDiff(d) {
    diff = d; store.set("tlo_diff", d);
    document.querySelectorAll("#diffSeg button").forEach(b => b.classList.toggle("on", b.dataset.d === d));
    $("sDiff").textContent = d.toUpperCase();
    $("modeTag").textContent = d.toUpperCase();
  }
  setDiff(diff);
  $("diffSeg").onclick = e => { if (e.target.dataset.d) setDiff(e.target.dataset.d); };
  $("offset").oninput = e => { offset = +e.target.value; $("offVal").textContent = offset; store.set("tlo_offset", offset); };

  // ================= recorded swings =================
  let lib = store.get("tlo_lib", { pos: [], neg: [] });
  function applyLib() {
    Detector.setLibrary(lib.pos, lib.neg);
    const t = lib.pos.length
      ? `${lib.pos.length} helicopter${lib.pos.length === 1 ? "" : "s"} · ${lib.neg.length} wrong shot${lib.neg.length === 1 ? "" : "s"}`
      : "None loaded. Using default helicopter numbers.";
    $("libText").textContent = t; $("dLib").textContent = "Swings: " + t;
  }
  applyLib();
  $("bLoad").onclick = () => $("fileIn").click();
  $("fileIn").onchange = async e => {
    const pos = [], neg = [];
    for (const file of e.target.files) {
      if (!/\.json$/i.test(file.name)) continue;
      const path = (file.webkitRelativePath || file.name).toLowerCase().split("/");
      const inNeg = path.includes("negatives"), inPos = path.includes("positives");
      if (!inNeg && !inPos) continue;
      let j; try { j = JSON.parse(await file.text()); } catch (err) { continue; }
      const list = Array.isArray(j) ? j : Array.isArray(j.swings) ? j.swings : [j];
      for (const s of list) {
        if (!s || !Array.isArray(s.data)) continue;
        const sw = { label: s.label || "", data: s.data.map(d => ({ t: +d.t, ax: +d.ax, ay: +d.ay, az: +d.az, gx: +d.gx, gy: +d.gy, gz: +d.gz })) };
        if (inNeg || (sw.label && sw.label !== "helicopter")) neg.push(sw); else pos.push(sw);
      }
    }
    lib = { pos, neg };
    if (!store.set("tlo_lib", lib)) $("libText").textContent = "Loaded, but too big to remember. Load again next time.";
    applyLib();
    e.target.value = "";
  };

  // ================= live bat (first person) =================
  // The on-screen bat follows the real bat only while the detector says a real swing is on.
  // Everything else (fidgets, adjusting grip, walking) is ignored and the bat stays in stance.
  const LB = {
    u: [0, 1, 0],           // handle direction in sensor axes, learnt from gravity when the bat is still
    still: [], recent: [],  // samples for calibration / pre-roll
    q: null, active: false, // orientation since swing start
    ang: 0, len: 1, angV: 0, // what we draw (screen angle of the blade, foreshortening)
    trail: [], releaseT: 0
  };
  const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  function qrot(q, v) { const p = qmul(qmul(q, [0, v[0], v[1], v[2]]), [q[0], -q[1], -q[2], -q[3]]); return [p[1], p[2], p[3]]; }
  const norm = v => { const L = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / L, v[1] / L, v[2] / L]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function lbIntegrate(s, prev) {
    const dt = Math.min(0.03, Math.max(0, (s.t - prev.t) / 1000)), k = Math.PI / 180;
    const w = [s.gx * k, s.gy * k, s.gz * k], m = Math.hypot(w[0], w[1], w[2]), th = m * dt;
    if (th < 1e-9) return;
    const sn = Math.sin(th / 2) / m;
    LB.q = qmul(LB.q, [Math.cos(th / 2), w[0] * sn, w[1] * sn, w[2] * sn]);
  }
  function lbStart() {
    LB.q = [1, 0, 0, 0]; LB.active = true;
    const pre = LB.recent.slice(-30);                       // the pre-roll (~300 ms)
    for (let i = 1; i < pre.length; i++) lbIntegrate(pre[i], pre[i - 1]);
  }
  function lbSample(s) {
    LB.recent.push(s); if (LB.recent.length > 60) LB.recent.shift();
    const w = Math.hypot(s.gx, s.gy, s.gz);
    if (w < 25) { LB.still.push(s); if (LB.still.length > 40) LB.still.shift(); } else LB.still = [];
    if (LB.still.length >= 30 && !LB.active) {               // 300 ms still: learn which way is "up the handle"
      const a = LB.still.reduce((m, x) => [m[0] + x.ax, m[1] + x.ay, m[2] + x.az], [0, 0, 0]);
      if (Math.hypot(...a) > 15) LB.u = norm(a);
    }
    if (LB.active && LB.recent.length > 1) lbIntegrate(s, LB.recent[LB.recent.length - 2]);
  }
  function lbScreen() {
    // stance frame: U = handle up, F = blade normal (sensor Z) flattened, R = right
    const U = LB.u;
    let f = [0, 0, 1]; f = norm([f[0] - dot(f, U) * U[0], f[1] - dot(f, U) * U[1], f[2] - dot(f, U) * U[2]]);
    if (!isFinite(f[0])) f = [1, 0, 0];
    let R = cross(U, f); if (mirrorBat) R = R.map(v => -v);
    const a = qrot(LB.q, U), b = a.map(v => -v);            // b = blade direction (toe)
    const sx = dot(b, R), sy = -dot(b, U);
    return { ang: Math.atan2(-sx, sy), len: clamp(Math.hypot(sx, sy), 0.3, 1) };
  }
  // canned helicopter for test keys / no sensor
  let fakeSwing = null, lastPracticeAnim = 0, leftHanded = store.get("tlo_left", false);

  // ================= bat connection =================
  Sensor.onStatus = c => { $("sDot").classList.toggle("on", c); $("sText").textContent = c ? "BAT LINKED" : "BAT NOT CONNECTED"; };
  Sensor.onSample = s => { lbSample(s); Detector.push(s); };
  Sensor.start();

  // ================= audio =================
  const MUSIC = {
    menu: new Audio(encodeURI("leberch-tense-piano-313611.mp3")),
    match: new Audio(encodeURI("its now or never dhoni.mp3"))
  };
  MUSIC.menu.loop = true; MUSIC.match.loop = false;
  for (const a of Object.values(MUSIC)) a.volume = 0;
  const AMB = new Audio("sounds/ambience.mp3"); AMB.loop = true; AMB.volume = 0;
  const RAIN = new Audio(encodeURI("liecio-calming-rain-257596.mp3")); RAIN.loop = true; RAIN.volume = 0;
  let hushed = false, musicGone = false, lightsOut = null;
  let muted = store.get("tlo_muted", false), want = "menu", menuVol = 0.8, unlocked = false, duckUntil = 0, actx = null, sfxBuf = {}, reverb = null;

  setInterval(() => {
    const inPlay = mode === "match" || mode === "practice" || mode === "prologue";
    const fade = (a, target, step) => {
      a.volume = clamp(a.volume + Math.sign(target - a.volume) * Math.min(step, Math.abs(target - a.volume)), 0, 1);
      if (target > 0 && a.paused && unlocked && !muted && a !== MUSIC.match) a.play().catch(() => {});
      if (target === 0 && a.volume === 0 && !a.paused && a !== MUSIC.match) a.pause();
    };
    const duck = (performance.now() < duckUntil ? 0.7 : 1) * (hushed ? 0.1 : 1) * (musicGone ? 0 : 1);
    fade(MUSIC.menu, !muted && want === "menu" ? menuVol * (mode === "prologue" && proPhase === "log" ? 1.25 : 1) : 0, 0.04);
    fade(MUSIC.match, !muted && want === "match" ? 0.9 * duck : 0, musicGone ? 0.03 : 0.06);
    fade(AMB, !muted && unlocked && inPlay ? 0.35 : 0, 0.03);
    // indoors (the room panels) the rain is behind glass, so softer
    const indoors = mode === "prologue" && proPhase === "log" ? 0.5 : mode === "prologue" && panel && /a[1-7]/.test(panel.key) ? 0.55 : 1;
    fade(RAIN, !muted && unlocked ? clamp(rain, 0, 1) * 0.6 * indoors : 0, 0.02);
  }, 50);
  function setMusic(which, vol = 0.8) { want = which; menuVol = vol; if (unlocked && !muted && which === "menu" && MUSIC.menu.paused) MUSIC.menu.play().catch(() => {}); }

  const firstTouch = () => { unlock(); const h = document.getElementById("soundHint"); if (h) h.classList.add("gone"); };
  addEventListener("pointerdown", firstTouch, { once: true }); addEventListener("keydown", firstTouch, { once: true });
  MUSIC.menu.play().then(() => { unlocked = true; const h = document.getElementById("soundHint"); if (h) h.classList.add("gone"); }).catch(() => {});
  function unlock() {
    if (unlocked && actx) return;
    unlocked = true; setMusic(want, menuVol);
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      // a big empty-stadium reverb, generated
      const len = actx.sampleRate * 2.8, ir = actx.createBuffer(2, len, actx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      reverb = actx.createConvolver(); reverb.buffer = ir; reverb.connect(actx.destination);
      for (const [k, b64] of Object.entries(window.SOUNDS || {})) {
        const bin = atob(b64), arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        actx.decodeAudioData(arr.buffer).then(buf => { sfxBuf[k] = buf; }).catch(() => {});
      }
    } catch (e) {}
  }
  addEventListener("pointerdown", unlock, true);
  addEventListener("keydown", unlock, true);

  function sfx(name, vol, rate = 1, wet = 0.4) {
    if (muted || !actx || !sfxBuf[name]) return;
    const src = actx.createBufferSource(); src.buffer = sfxBuf[name]; src.playbackRate.value = rate;
    const dry = actx.createGain(); dry.gain.value = vol;
    const send = actx.createGain(); send.gain.value = vol * wet;
    src.connect(dry); dry.connect(actx.destination); src.connect(send); send.connect(reverb); src.start();
  }
  function hitSound(out, score) {
    const q = score == null ? 0.85 : clamp(score / 100, 0, 1);
    if (out === 6) { sfx("crack", 1, 0.9, 0.7); sfx("crowd", 0.22 + 0.12 * q, 1, 0.5); duckUntil = performance.now() + 900; }
    else if (out === 4) { sfx("crack", 0.75, 1, 0.5); sfx("crowd", 0.15, 1, 0.4); }
    else if (out === 2) sfx("crack", 0.5, 1.08, 0.4);
    else if (out === 1) sfx("crack", 0.35, 1.15, 0.35);
    else if (out === 0 && score != null) sfx("crack", 0.15, 1.25, 0.3);
  }
  // a funeral bell: inharmonic partials, long ring, into the stadium reverb
  function bell(delay = 0, power = 1) {
    if (!actx || muted) return;
    const t0 = actx.currentTime + delay, base = 98;
    for (const [r, a, d] of [[0.5, 0.55, 13], [1, 0.6, 11], [1.19, 0.35, 8], [1.56, 0.3, 6], [2, 0.28, 5], [2.66, 0.18, 3.6], [3.01, 0.12, 2.8], [4.1, 0.08, 1.8]]) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = "sine"; o.frequency.value = base * r * (1 + (Math.random() - 0.5) * 0.003);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(a * 0.32 * power, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
      o.connect(g); g.connect(actx.destination); if (reverb) g.connect(reverb);
      o.start(t0); o.stop(t0 + d + 0.1);
    }
  }
  function footsteps(n = 3, gap = 0.55) {
    if (!actx || muted) return;
    for (let i = 0; i < n; i++) {
      const t0 = actx.currentTime + 0.05 + i * gap;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(95, t0); o.frequency.exponentialRampToValueAtTime(38, t0 + 0.22);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.85, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.4);
      const len = 0.12, b = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = b.getChannelData(0);
      for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / d.length, 3);
      const ns = actx.createBufferSource(); ns.buffer = b; const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
      const ng = actx.createGain(); ng.gain.value = 0.5;
      o.connect(g); ns.connect(lp); lp.connect(ng);
      for (const node of [g, ng]) { node.connect(actx.destination); if (reverb) node.connect(reverb); }
      o.start(t0); o.stop(t0 + 0.45); ns.start(t0);
    }
  }
  function thunder(delay = 0.4, power = 1) {
    if (!actx || muted) return;
    const len = 3.5, buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; }
    const src = actx.createBufferSource(); src.buffer = buf;
    const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 180 + 120 * power;
    const g = actx.createGain(), t0 = actx.currentTime + delay;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.7 * power, t0 + 0.06);
    g.gain.exponentialRampToValueAtTime(0.2 * power, t0 + 0.8); g.gain.exponentialRampToValueAtTime(0.001, t0 + len);
    src.connect(lp); lp.connect(g); g.connect(actx.destination); src.start(t0);
  }

  // ================= state =================
  let mode = "title";                 // title | prologue | match | summary | practice
  let proStart = 0, proIdx = -1;
  let songStartPerf = 0, events = [], evIdx = 0;
  let balls = [], ballIdx = -1;
  let del = null, res = null;
  let trophyState = TROPHIES.map(() => "hide"), nameState = "hide";
  let domain = 0, domainTarget = 0, rain = 0, rainTarget = 0, dawn = 0, dawnTarget = 0;
  let tone = [120, 160, 170], toneTarget = null, toneMix = 0, toneMixTarget = 0;
  let bowlerVis = 0, bowlerVisTarget = 0, heroVis = 0, heroVisTarget = 0, heroPose = "walk";
  let awake = 0, awakeTarget = 0;     // how much of the crowd has turned back into real fans (0..1)
  let auraPower = 1, auraFlicker = 0;
  let lightning = [], bounceFx = null, sixWash = 0, lastWicket = false;
  let panel = null;                   // full-screen comic panel {key, t0, dur, tear, kind}
  let skyTrophies = { mode: "menu", t0: performance.now() };
  let sunFx = null, panScene = null, burn = null, umpAtPost = true, dawnScene = null, umpA = 1;
  let tiltY = 0, tiltAnim = null, ballUp = null, sunUp = 0, sunUpTarget = 0, walkT0 = 0, awakeRate = 1.2;
  let hudOn = false, fpvOn = false;
  let dof = 0, dofTarget = 0, dofMode = "hero";   // background blur for close-ups

  // camera
  let trauma = 0;
  const addTrauma = v => { trauma = Math.min(1, trauma + v); };
  const cam = { x: 0, y: 0, z: 1 };
  let camAnim = null;
  function camTo(x, y, z, dur, kind = "inout") { camAnim = { f: { x: cam.x, y: cam.y, z: cam.z }, t: { x, y, z }, t0: performance.now(), dur: Math.max(1, dur * 1000), kind }; }
  const EASE = { inout: u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, out: u => 1 - Math.pow(1 - u, 4), whip: u => 1 - Math.pow(2, -10 * u) };
  const mouse = { x: 640, y: 360, sx: 0, sy: 0 };
  addEventListener("pointermove", e => { const r = $("stage").getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * 1280; mouse.y = (e.clientY - r.top) / r.height * 720; });

  // the song can be held: the music stops, the story plays in near-silence, then it picks up where it left off
  let hold = null, pev = [];
  const songNow = () => hold ? hold.t : (performance.now() - songStartPerf) / 1000;
  function startHold(seq) {
    hold = { t: songNow(), p0: performance.now() };
    // the song fades away (about a second and a half), then stops
    musicGone = true;
    setTimeout(() => { if (hold) MUSIC.match.pause(); }, 1700);
    const n = performance.now(); pev = seq.map(([d, fn]) => ({ t: n + d * 1000, fn }));
  }
  function endHold() {
    if (!hold) return;
    const t = hold.t;
    songStartPerf += performance.now() - hold.p0; hold = null; pev = [];
    const a = MUSIC.match;
    try { a.currentTime = t; } catch (e) {}
    a.volume = 0; hushed = false; musicGone = false;     // the volume loop brings it back up over a moment
    if (unlocked && !muted && mode === "match") a.play().catch(() => {});
  }
  const perfAt = t => songStartPerf + t * 1000;

  // ================= DOM helpers =================
  function card(main, sub = "", cls = "") { $("cardMain").textContent = main; $("cardSub").textContent = sub; $("card").className = "show " + cls; }
  function cardOff() { $("card").className = ""; }
  const cine = on => $("stage").classList.toggle("cine", on);
  function flash(a = 0.8, ms = 500) {
    const f = $("flash"); f.style.transition = "none"; f.style.opacity = a;
    requestAnimationFrame(() => { f.style.transition = `opacity ${ms}ms`; f.style.opacity = 0; });
  }
  function showScreen() {
    $("title").classList.toggle("hidden", mode !== "title");
    $("summary").classList.toggle("hidden", mode !== "summary");
    $("hud").classList.toggle("hidden", mode !== "match" || !hudOn);
    $("stage").classList.toggle("playing", mode === "match" || mode === "prologue" || mode === "title");
    $("skipHint").classList.toggle("hidden", mode !== "prologue");
    if (mode !== "match" && mode !== "practice") $("result").classList.add("hidden");
  }
  const CUP = big => big
    ? `<svg viewBox="0 0 26 30" aria-hidden="true"><path class="cup" d="M6,2 H20 L19,10 Q18,17 13,18 Q8,17 7,10 Z M11,18 H15 L16,23 H19 V28 H7 V23 H10 Z"></path><path d="M6,4 Q1,5 3,10 Q4,12 7,12 M20,4 Q25,5 23,10 Q22,12 19,12" stroke="#05070d" stroke-width="1.2" fill="none"></path><polyline class="crack" points="9,3 13,9 11,13 15,17 13,24" fill="none" stroke="#FF2E4D" stroke-width="1.6"></polyline></svg>`
    : `<svg viewBox="0 0 26 30" aria-hidden="true"><path class="cup" d="M5,4 H21 V9 Q21,17 13,18 Q5,17 5,9 Z M10,18 H16 V22 H19 V27 H7 V22 H10 Z"></path><polyline class="crack" points="9,5 13,10 11,14 15,18 13,25" fill="none" stroke="#FF2E4D" stroke-width="1.6"></polyline></svg>`;
  function legacyHTML(withNow) {
    let h = "";
    for (let b = 0; b < 6; b++) {
      h += `<div class="grp${withNow && b === ballIdx && mode === "match" ? " now" : ""}">`;
      TROPHIES.forEach((t, i) => { if (t.b === b) h += `<div class="tro ${trophyState[i]}" title="${t.y} ${t.n}">${CUP(t.big)}<div class="yr">${t.y}</div></div>`; });
      h += "</div>";
    }
    h += `<div class="grp${withNow && ballIdx === 6 ? " now" : ""}"><div class="tro name ${nameState}" title="The fans"><div class="seven">7</div><div class="yr">FANS</div></div></div>`;
    return h;
  }
  const pipClass = b => b === 6 ? "r6" : b === 4 ? "r4" : b === "W" ? "rW" : "rn";
  function updateHud() {
    $("hSix").textContent = balls.filter(b => b === 6).length;
    $("hSafe").textContent = trophyState.filter(s => s === "safe").length;
    $("hBall").textContent = `BALL ${clamp(ballIdx + 1, 1, 7)} OF 7`;
    $("pipRow").innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => {
      const b = balls[i];
      if (b === undefined) return `<div class="pip${i === ballIdx ? " cur" : ""}${i === 6 ? " seventh" : ""}"></div>`;
      return `<div class="pip ${pipClass(b)}">${b}</div>`;
    }).join("");
    $("legacy").innerHTML = legacyHTML(true);
  }

  function showPanel(p) { panel = p; cine(false); $("result").classList.add("hidden"); }
  // ---------- the anomaly log: the "science" of what happened ----------
  const LOG = [
    ["ANOMALY LOG  ·  CHENNAI  ·  16.11.2026  23:59:47", "h"],
    ["LOCAL TIME .................. STOPPED  (7.000 s)", ""],
    ["RAINFALL .................... SUSPENDED IN AIR", ""],
    ["GEOMAGNETIC FIELD ........... +3,400 nT SPIKE", ""],
    ["SOURCE ...................... 1 FLOODLIGHT TOWER, CHEPAUK", ""],
    ["STORED MOMENTUM ............. 19 YEARS, UNSPENT", "w"],
    ["", ""],
    ["Momentum does not disappear. It has to go somewhere.", "q"]
  ];
  let logTimer = null;
  function keyClick(loud = 1) {   // a mechanical key: a sharp click on top of a small thock
    if (!actx || muted) return;
    if (actx.state === "suspended") actx.resume();
    const t0 = actx.currentTime, len = 0.035, b = actx.createBuffer(1, Math.floor(actx.sampleRate * len), actx.sampleRate), d = b.getChannelData(0);
    for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / d.length, 4);
    const src = actx.createBufferSource(); src.buffer = b;
    const hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1400 + Math.random() * 900;
    const g = actx.createGain(); g.gain.value = (0.16 + Math.random() * 0.06) * loud;
    src.connect(hp); hp.connect(g); g.connect(actx.destination); src.start(t0);
    const o = actx.createOscillator(), og = actx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(190 + Math.random() * 40, t0); o.frequency.exponentialRampToValueAtTime(90, t0 + 0.04);
    og.gain.setValueAtTime(0.07 * loud, t0); og.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
    o.connect(og); og.connect(actx.destination); o.start(t0); o.stop(t0 + 0.06);
  }
  function startLog() {
    const el = $("log"); el.innerHTML = ""; el.classList.remove("hidden", "final");
    let i = 0, c = 0, line = null, tick = 0, wait = 0;
    clearInterval(logTimer);
    logTimer = setInterval(() => {
      if (mode !== "prologue" || proPhase !== "log") { clearInterval(logTimer); return; }
      if (i >= LOG.length) { clearInterval(logTimer); return; }
      if (wait > 0) { wait--; return; }
      const [txt, cls] = LOG[i];
      if (cls === "q" && !el.classList.contains("final")) {
        // the frame changes: everything else drops away, a low hit, and the one line that matters
        el.classList.add("final"); flash(0.35, 500); addTrauma(0.5); thunder(0, 0.9); bell(0.05, 0.5);
        wait = 14; return;
      }
      if (!line) { line = document.createElement("div"); line.className = "ll " + cls; el.appendChild(line); }
      const slow = cls === "q";
      c += slow ? 1 : 2; line.textContent = txt.slice(0, c) + (c < txt.length ? "\u258C" : "");
      if (txt.charAt(c - 1) !== " " && (slow || ++tick % 2 === 0)) keyClick(slow ? 1.3 : 1);
      if (c >= txt.length) {
        if (cls === "w") { line.classList.add("glitch"); wait = 60; keyClick(1.6); setTimeout(() => { keyClick(1.4); keyClick(1.2); }, 400); }   // hold and glitch the 19 years
        else wait = slow ? 0 : 6;
        i++; c = 0; line = null; if (actx && !muted) blip();
      }
    }, 34);
  }
  function blip() { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.value = 0.04; g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.08); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.1); }
  function hum(dur) {           // the moment time stops: a low electrical hum
    if (!actx || muted) return;
    const o = actx.createOscillator(), o2 = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = "sawtooth"; o.frequency.value = 55; o2.type = "sine"; o2.frequency.value = 110;
    const lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 240;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.6); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(actx.destination); o.start(); o2.start(); o.stop(t + dur); o2.stop(t + dur);
  }
  function vortexSound(dur) {   // the pull: a rising roar of air
    if (!actx || muted) return;
    const len = dur + 0.6, buf = actx.createBuffer(1, actx.sampleRate * len, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = actx.createBufferSource(); src.buffer = buf;
    const bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4;
    const g = actx.createGain(), t = actx.currentTime;
    bp.frequency.setValueAtTime(120, t); bp.frequency.exponentialRampToValueAtTime(2400, t + dur);
    g.gain.setValueAtTime(0.02, t); g.gain.exponentialRampToValueAtTime(0.5, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp); bp.connect(g); g.connect(actx.destination); src.start();
    const o = actx.createOscillator(), og = actx.createGain(); o.frequency.setValueAtTime(40, t); o.frequency.exponentialRampToValueAtTime(160, t + dur);
    og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.35, t + dur); og.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(og); og.connect(actx.destination); o.start(); o.stop(t + len);
  }

  // ================= prologue (comic panels, before the song) =================
  function startPrologue() {
    clearAll(); unlock();
    mode = "prologue"; proStart = performance.now(); proIdx = -1;
    resetMatchState();
    setMusic("menu", 0.65); cine(false); showScreen();
  }
  function updatePrologue(now) {
    const t = (now - proStart) / 1000;
    let acc = 0, idx = PROLOGUE.length;
    for (let i = 0; i < PROLOGUE.length; i++) { if (t < acc + PROLOGUE[i][1]) { idx = i; break; } acc += PROLOGUE[i][1]; }
    if (idx >= PROLOGUE.length) { startMatch(); return; }
    if (idx !== proIdx) {
      proIdx = idx;
      const [key, dur] = PROLOGUE[idx];
      proPhase = key; proPhaseT0 = now; $("log").classList.add("hidden");
      if (key === "intro") { panel = null; card("16 November 2026", "The night before MS Dhoni retires from the IPL"); return; }
      cardOff();
      if (key === "freeze") { showPanel({ key: "panel_a1", t0: now, dur: dur * 1000, kind: "push" }); hum(dur); return; }
      if (key === "log") { panel = null; startLog(); return; }
      if (key === "pull") { showPanel({ key: "panel_a7", t0: now - 3000, dur: 3000 + dur * 1000, kind: "vortex" }); vortexSound(dur); return; }
      showPanel({ key: "panel_" + key, t0: now, dur: dur * 1000, kind: idx % 2 ? "panL" : "panR" });
      addTrauma(0.25);
      if (key === "a5") { flash(0.5, 700); thunder(0.3, 0.5); }
      if (key === "a6" || key === "a7") addTrauma(0.35);
    }
  }

  // ================= the match timeline =================
  const at = (t, fn) => events.push({ t, fn });
  function buildTimeline() {
    events = []; evIdx = 0;
    // walk out (in the stadium, still a normal night)
    at(0.0, () => {
      flash(1, 2600); cam.x = 0; cam.y = 200; cam.z = 1.9; heroPose = "stand"; heroVis = 1; heroVisTarget = 1; cine(true);
      camTo(0, 40, 1.08, 9); skyTrophies = null; dofMode = "hero"; dof = 1; dofTarget = 1;
      domain = 1; domainTarget = 1; rainTarget = 0.25; toneTarget = hex(TONES[0]); toneMixTarget = 1; tone = hex(TONES[0]); toneMix = 1;
    });
    at(barT(1), () => card("He was in the middle", "In the yellow 7. He never put it on."));
    at(barT(3.4), cardOff);
    // the domain
    at(barT(4) + 1.0, () => {
      addTrauma(0.8); camTo(0, 30, 1.22, 0.25, "out"); setTimeout(() => camTo(0, 20, 1.1, 1.2), 300);
      strike(true); rainTarget = 0.3;
      card("The stands were full", "of shadows.");
    });
    at(barT(4) + 2.6, () => { heroVisTarget = 0; camTo(0, 0, 1, 1.4); dofTarget = 0; });
    at(barT(5) + 1.0, cardOff);
    at(barT(6) - 0.15, () => { bowlerVisTarget = 1; camTo(40, -95, 2.1, 0.35, "whip"); dofMode = "ground"; dofTarget = 1; });
    at(barT(6), () => { addTrauma(0.6); strike(true); card("Six balls. Every trophy he won.", "Miss one, and those trophies are erased.", "red"); });
    at(barT(6) + 1.7, () => { cardOff(); camTo(0, 0, 1, 0.9); dofTarget = 0; });
    at(barT(7), () => {
      card("Hit every ball for six", "");
      hudOn = true; showScreen(); ballIdx = 0; skyTrophies = { mode: "intro", t0: performance.now() };
      TROPHIES.forEach((_, i) => setTimeout(() => { trophyState[i] = "dim"; updateHud(); }, i * 160));
    });
    at(barT(8) - 0.4, () => { cardOff(); cine(false); });

    // seven balls
    RELEASE_BARS.forEach((bar, k) => {
      const R = barT(bar);
      at(R - 4 * BEAT, () => { startDelivery(k, R); camTo(0, -8, k >= 5 ? 1.14 : 1.04, 4 * BEAT); });
      at(R + 2.6, () => camTo(0, 0, 1, 1.4));
      if (k < 5) {
        at(R + 2.7, () => showMemory(k));
        at(R + 5.9, () => { panel = null; cardOff(); });
      } else if (k === 5) {
        at(R + 3.2, () => showMemory(k));
        at(R + 5.5, () => { panel = null; cardOff(); });
      }
    });
    // after six: everything he won, in gold. It feels like it's over.
    const R6 = barT(29);
    const HOLD_AT = 68.0;
    at(R6 + 5.6, () => {
      panel = null; cine(true); hudOn = false; showScreen(); bowlerVisTarget = 0; fpvOn = false;
      panScene = { t0: performance.now(), dur: (HOLD_AT - R6 - 5.6) * 1000 };
      const safe = trophyState.filter(x => x === "safe").length;
      card("The over was done", safe === TROPHIES.length ? "Every trophy kept." : `${safe} of ${TROPHIES.length} trophies kept.`, "gold low");
    });
    at(HOLD_AT - 0.3, cardOff);
    // it isn't. The song stops dead. Footsteps. His shadow, then him.
    at(HOLD_AT, () => {
      startHold([
        [0.0, () => {
          panScene = null; panel = null; cine(true); hudOn = false; showScreen(); bowlerVisTarget = 0; dofTarget = 0;
          toneTarget = hex(TONES[6]); nameState = "dim"; updateHud();
          camTo(0, -100, 1.8, 2.4);
        }],
        [1.2, () => { umpAtPost = false; }],
        [2.0, () => card("The umpire went missing.", "", "")],
        [3.3, () => {
          camTo(0, -30, 1.12, 3);
          lightsOut = { t0: performance.now(), flashT: 0 }; sfx("rumble", 0.7, 1, 0.5);
          card("Then the stadium went dark.", "", "");
        }],
        [3.9, () => footsteps(1, 0)], [4.5, () => footsteps(1, 0)], [5.1, () => footsteps(1, 0)], [5.7, () => footsteps(1, 0)],
        [6.0, () => cardOff()],
        // black. Lightning shows the empty stadium for an instant, twice.
        [7.2, () => { if (lightsOut) lightsOut.flashT = performance.now(); flash(0.25, 260); thunder(0.15, 0.8); }],
        [9.0, () => { if (lightsOut) lightsOut.flashT = performance.now(); flash(0.15, 200); thunder(0.1, 0.55); }],
        // a bell in the dark. Thunder. Lightning, and he is right behind him.
        [10.6, () => { sfx("bell", 1, 0.92, 0.7); bell(0.05, 0.6); }],
        [11.8, () => {
          lightsOut = null; flash(1, 900); sfx("clap", 1, 1, 0.4); addTrauma(0.7);
          showPanel({ key: "panel_u1", t0: performance.now(), dur: 7200, kind: "slam" });
        }],
        [19.0, () => { showPanel({ key: "panel_f1", t0: performance.now(), dur: 4600, kind: "flicker" }); }],
        [23.6, () => {
          panel = null; bowlerVisTarget = 0; dofTarget = 0; awakeTarget = 0; awake = 0;
          cam.x = 0; cam.y = -200; cam.z = 1.6; camTo(0, -260, 1.85, 1.4);
          burn = { st: "burning", t0: performance.now(), p: 0 }; addTrauma(0.3);
          card("Miss this one", "and they all stop believing.", "red foot");
        }],
        [24.6, () => { if (burn) { burn.st = "frozen"; burn.t0 = performance.now(); } hum(1.6); }],
        [26.0, () => endHold()]
      ]);
    });
    // the song comes back in under the frozen fire; the camera finds the pitch again
    at(HOLD_AT + 0.1, () => camTo(0, -40, 1.2, 1.4));
    at(HOLD_AT + 0.7, cardOff);
    at(HOLD_AT + 1.2, () => { cine(false); hudOn = true; showScreen(); bowlerVisTarget = 1; updateHud(); camTo(0, 0, 1, 1.0); });
    // endings
    // the win runs the whole song out, then a quiet epilogue after it ends (it ends at 111 s)
    [[barT(37.5), 1], [barT(39), 2], [barT(42.5), 3], [barT(45), 4], [barT(48.5), 5], [barT(51.5), 6], [111.4, 7], [112.6, 8], [119.4, 9], [125.5, 10]]
      .forEach(([t, n]) => at(t, () => { if (won7()) winStep(n); }));
    [[barT(37.5), 1], [barT(39), 2], [barT(42), 3], [barT(46), 4], [barT(49), 5], [barT(53) - 0.2, 6]]
      .forEach(([t, n]) => at(t, () => { if (!won7()) loseStep(n); }));

    for (let n = 5; n < 52; n++) at(barT(n), () => {
      if (dawnTarget > 0 || sunUpTarget > 0 || hold || domain < 0.5) return;
      if (Math.random() < 0.1 + 0.08 * Math.max(0, ballIdx)) strike(false);
    });
    events.sort((a, b) => a.t - b.t);
  }

  function showMemory(k) {
    const won = balls[k] === 6;
    showPanel({ key: "panel_" + MEMORY[k], t0: performance.now(), dur: k === 5 ? 2400 : 3200, kind: "slam", tear: !won, vhs: VHS_DATES[k] });
    const mine = TROPHIES.filter(t => t.b === k).map(t => `${t.y} ${t.n}`).join(" · ");
    card(won ? "Kept" : "Erased", mine, won ? "gold low" : "red low");
    addTrauma(won ? 0.2 : 0.4);
  }

  const won7 = () => balls[6] === 6;
  function winStep(step) {
    const tag = diff === "hard" ? "" : " (Rehearsal. Only Hard is canon.)";
    const lost = trophyState.filter(x => x === "lost").length;
    if (step === 1) { cine(true); hudOn = false; showScreen(); fpvOn = false; card("The ball never came down", "", "gold"); }
    if (step === 2) {
      // the camera comes back down the same sky: the sun is up behind the far stands, the crowd is still there
      cardOff(); toneMixTarget = 0; rainTarget = 0; sunUpTarget = 1; domainTarget = 0.2; lightning = [];
      heroPose = "standBig"; heroVisTarget = 1; heroVis = 1; dofMode = "hero"; dofTarget = 0.85;
      tiltAnim = { from: tiltY, to: 200, t0: performance.now(), dur: 3600 };
      cam.x = 0; cam.y = 0; cam.z = 1.0;
      setTimeout(() => { if (mode === "match" && heroPose === "standBig") camTo(0, -55, 1.3, 5.5, "inout"); }, 3500);
      // as the camera lands: the shadows in the stands become people, from the middle outward, and they roar
      setTimeout(() => { if (mode === "match") { awakeRate = 0.32; awakeTarget = 1; sfx("roar", 0.55, 1, 0.6); } }, 1600);
      setTimeout(() => sfx("crowd", 0.35, 0.9, 0.6), 2600); setTimeout(() => sfx("roar", 0.45, 0.94, 0.7), 4200);
      setTimeout(() => { if (mode === "match") card("It became the sunrise", "and the shadows in the stands became people.", "gold low"); }, 1300);
    }
    if (step === 3) { cardOff(); showPanel({ key: "panel_f2", t0: performance.now(), dur: (barT(45) - barT(42.5)) * 1000, kind: "push" }); }
    if (step === 4) {
      // close on his head, hands and bat against the light, then easing back to show the stands
      panel = null; heroPose = "victory"; heroVisTarget = 1; heroVis = 1;
      cam.x = 0; cam.y = -70; cam.z = 1.45; camTo(0, -20, 1.12, 7.5, "inout"); dofMode = "hero"; dofTarget = 1;
      confettiOn = true; addTrauma(0.15); sfx("roar", 0.7, 1.02, 0.6); setTimeout(() => sfx("crowd", 0.4, 1, 0.5), 600);
      card("He raised his bat to the stands", "To every one of them.", "gold low");
    }
    if (step === 5) {
      cardOff(); confettiOn = false;
      panScene = { t0: performance.now(), dur: (barT(51.5) - barT(48.5)) * 1000 };
      card(lost ? `${TROPHIES.length - lost} of ${TROPHIES.length} trophies` : "Every trophy", lost ? `${lost} lost forever. But every fan stayed.` : "and everyone who believed.", "gold low");
    }
    if (step === 6) {
      // helmet off, he walks away from us toward the sunrise; the camera rises and lets him go
      panScene = null; cardOff(); confettiOn = true; heroPose = "walkAway"; walkT0 = performance.now(); heroVis = 1; heroVisTarget = 1;
      cam.x = 0; cam.y = 0; cam.z = 1.1; camTo(0, 0, 1.0, 9, "inout"); dofTarget = 0;
      tiltAnim = { from: tiltY, to: 280, t0: performance.now(), dur: 8400 };
      setTimeout(() => { if (mode === "match") card("Thank you, Mahi.", "", "gold foot"); }, 3600);
    }
    if (step === 7) { cardOff(); confettiOn = false; $("black").classList.add("on"); setMusic("menu", 0.45); want = "menu"; }
    if (step === 8) { showPanel({ key: "panel_w4", t0: performance.now(), dur: 6600, kind: "push" }); $("black").classList.remove("on"); }
    if (step === 9) {
      $("black").classList.add("on");
      setTimeout(() => { if (mode === "match") { panel = null; card("THE SEVENTH BALL", "A tribute to MS Dhoni", ""); } }, 1300);
    }
    if (step === 10) { cardOff(); $("black").classList.remove("on"); endOver(); }
  }
  function loseStep(step) {
    const tag = diff === "hard" ? "" : " (Rehearsal. Only Hard is canon.)";
    if (step === 1) { cine(true); hudOn = false; showScreen(); fpvOn = false; rainTarget = 1; strike(true); hushed = true; card("The seventh ball got through", "and the fire started again.", "red"); }
    if (step === 2) { cardOff(); showPanel({ key: "panel_f3", t0: performance.now(), dur: (barT(42) - barT(39)) * 1000, kind: "push" }); }
    if (step === 3) {
      panel = null; heroPose = "slump"; heroVisTarget = 1; bowlerVisTarget = 0;
      cam.x = 0; cam.y = 40; cam.z = 1.0; camTo(0, 60, 1.18, 7); dofMode = "hero"; dofTarget = 1;
      card("He retired anyway", "17 November 2026", "red");
    }
    if (step === 4) { cardOff(); heroVisTarget = 0; dofTarget = 0; camTo(0, -250, 1.7, 5); card("The stands stayed quiet", "", "red foot"); }
    if (step === 5) { cardOff(); showPanel({ key: "panel_l2", t0: performance.now(), dur: (barT(53) - barT(49)) * 1000, kind: "push" }); }
    if (step === 6) { hushed = false; endOver(); }
  }

  // sparks of light lifting through the sunrise (embers turned to gold), baked glow sprite
  const confetti = []; let confettiOn = false, sparkSpr = null;
  function sparkSprite() {
    if (sparkSpr) return sparkSpr;
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,240,1)"); gr.addColorStop(0.12, "rgba(255,236,170,0.9)"); gr.addColorStop(0.4, "rgba(255,190,80,0.25)"); gr.addColorStop(1, "rgba(255,170,60,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (sparkSpr = c);
  }
  // yellow and white paper at three depths: near pieces big and out of focus, mid sharp, far small and soft
  let paperSpr = null;
  function paperSprites() {
    if (paperSpr) return paperSpr;
    paperSpr = {};
    for (const [name, col] of [["y", "#E9B82A"], ["w", "#EDEAE2"]]) for (const bl of [0, 2.5, 6]) {
      const c = document.createElement("canvas"); c.width = 64; c.height = 40; const g = c.getContext("2d");
      g.filter = bl ? `blur(${bl}px)` : "none"; g.fillStyle = col; g.fillRect(32 - 12, 20 - 7, 24, 14);
      if (!bl) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(32 - 12, 20 + 3, 24, 4); }
      paperSpr[name + bl] = c;
    }
    return paperSpr;
  }
  function drawConfetti(dt) {
    if (confettiOn && confetti.length < (lowQ ? 70 : 140)) for (let i = 0; i < 2; i++) {
      const z = Math.random(), layer = z < 0.18 ? 2 : z < 0.75 ? 1 : 0;   // 2 = near the lens
      confetti.push({ x: Math.random() * 1340 - 30, y: -40, layer, c: Math.random() < 0.65 ? "y" : "w",
        vx: (Math.random() - 0.5) * 30, vy: [40, 70, 120][layer] + Math.random() * 40, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 5,
        s: [0.18, 0.3, 0.55][layer] * (0.8 + Math.random() * 0.4), sw: Math.random() * 6.28 });
    }
    if (!confetti.length) return;
    const spr = paperSprites();
    for (let i = confetti.length - 1; i >= 0; i--) {
      const f = confetti[i];
      f.x += (f.vx + Math.sin(f.y / 60 + f.sw) * 22) * dt; f.y += f.vy * dt; f.r += f.vr * dt;
      if (f.y > 780) { confetti.splice(i, 1); continue; }
      const im = spr[f.c + [2.5, 2.5, 6][f.layer]] || spr[f.c + "2.5"];
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.r); ctx.scale(f.s, f.s * (0.2 + Math.abs(Math.cos(f.r * 1.3 + f.sw))));
      ctx.globalAlpha = f.layer === 2 ? 0.55 : f.layer === 0 ? 0.6 : 0.9;
      ctx.drawImage(im, -32, -20); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function resetMatchState() {
    balls = []; ballIdx = -1; trophyState = TROPHIES.map(() => "hide"); nameState = "hide";
    domain = 0; domainTarget = 0; rain = 0; rainTarget = 0.15; toneMix = 0; toneMixTarget = 0; dawn = 0; dawnTarget = 0;
    bowlerVis = 0; bowlerVisTarget = 0; heroVis = 0; heroVisTarget = 0; sixWash = 0; awake = 0; awakeTarget = 0;
    auraPower = 1; auraFlicker = 0; lastWicket = false; skyTrophies = null; sunFx = null; panScene = null; panel = null; burn = null; hushed = false; EMBERS.length = 0;
    hold = null; pev = []; confetti.length = 0; $("black").classList.remove("on"); umpAtPost = true; umpA = 1; lightsOut = null; musicGone = false; dawnScene = null;
    tiltY = 0; tiltAnim = null; ballUp = null; sunUp = 0; sunUpTarget = 0; awakeRate = 1.2;
    camAnim = null; cam.x = 0; cam.y = 0; cam.z = 1; hudOn = false; fpvOn = false; del = null; res = null; dof = 0; dofTarget = 0;
  }

  function startMatch() {
    events = []; panel = null; mode = "match"; proPhase = null; $("log").classList.add("hidden");
    MUSIC.match.pause(); MUSIC.match.currentTime = 0;
    want = "match"; MUSIC.match.volume = muted ? 0 : 0.9;
    if (unlocked && !muted) MUSIC.match.play().catch(() => {});
    songStartPerf = performance.now() + 30;
    showScreen(); buildTimeline(); updateHud();
  }

  function clearAll() {
    hold = null; pev = []; confettiOn = false; $("debug").classList.add("hidden");
    events = []; del = null; res = null; lightning = []; panel = null; panScene = null; proPhase = null; $("log").classList.add("hidden");
    cardOff(); cine(false); $("black").classList.remove("on"); $("result").classList.add("hidden");
  }

  function syncClock() {
    const a = MUSIC.match;
    if (mode !== "match" || a.paused || a.readyState < 2) return;
    const drift = a.currentTime - songNow();
    if (Math.abs(drift) > 0.06) songStartPerf -= drift * 1000;
  }

  // ================= deliveries =================
  function startDelivery(k, releaseSong) {
    ballIdx = k; res = null; fpvOn = true;
    $("result").classList.add("hidden");
    del = {
      k, runStart: perfAt(releaseSong - 4 * BEAT), release: perfAt(releaseSong),
      arrive: perfAt(releaseSong + 2 * BEAT), resolved: false, freeze: false, bounced: false, hist: [],
      ballCam: k === 0 || k === 6 || lastWicket
    };
    del.flight = del.arrive - del.release;
    toneTarget = hex(TONES[k]); rainTarget = 0.35 + 0.1 * k; bowlerVisTarget = 1;
    if (k === 6) $("modeTag").textContent = "THE SEVENTH BALL";
    updateHud();
  }

  function runsFor(score, T) {
    if (score >= T) return 6; if (score >= T - 12) return 4; if (score >= T - 22) return 2;
    if (score >= T - 32) return 1; if (score >= T - 42) return 0; return "W";
  }
  function judgeSwing(sw) {
    const d = DIFF[diff], sc = Detector.score(sw.features), err = sw.tPeak + offset - del.arrive;
    let out, why;
    if (sc.wrongShot) { out = "W"; why = "Read as a wrong shot"; }
    else {
      out = runsFor(sc.total, d.six);
      if (out === "W") why = `Not a helicopter · match ${sc.total}`;
      else if (err < -d.win * EARLY || err > d.win * LATE) { out = 0; why = `Too ${err < 0 ? "early" : "late"} by ${Math.abs(Math.round(err))} ms`; }
      else why = out === 6 ? "" : out === 0 ? "Barely a helicopter" : "Not clean enough for six";
    }
    showDebug(sw.features, sc, err, out);
    return { out, why, score: sc.total };
  }

  Detector.onSwingStart = t => {
    lbStart();
    // the bat on screen plays the clean helicopter animation the moment a real swing starts
    const nowT = performance.now();
    if (mode === "match" && del && !del.anim && fpvOn && !fakeSwing) { del.anim = true; startFakeSwing(6); }
    else if (mode === "practice" && fpvOn && !fakeSwing && nowT - lastPracticeAnim > 1500) { lastPracticeAnim = nowT; startFakeSwing(6); }
    if (mode === "match" && del && !del.resolved && t > del.arrive - 450 && t < del.arrive + DIFF[diff].win * LATE) del.freeze = true;
  };
  Detector.onSwing = sw => {
    LB.active = false; LB.releaseT = performance.now();
    if (mode === "practice") {
      const sc = Detector.score(sw.features), out = sc.wrongShot ? "W" : runsFor(sc.total, DIFF[diff].six);
      showDebug(sw.features, sc, null, out); hitSound(out, sc.total);
      showResultText(out, `MATCH ${sc.total}`, sc.wrongShot ? "Read as a wrong shot" : out === "W" ? "Not a helicopter" : "");
      setTimeout(() => { if (mode === "practice") $("result").classList.add("hidden"); }, 2500);
      return;
    }
    if (mode !== "match" || !del || del.resolved) { showDebug(sw.features, Detector.score(sw.features), null, "practice"); return; }
    if (sw.tPeak < del.release - 200) return;
    const j = judgeSwing(sw); resolve(j.out, j.why, j.score);
  };

  function resolve(out, why, score) {
    if (!del || del.resolved) return;
    del.resolved = true; del.hist = [];
    const k = del.k, now = performance.now();
    balls[k] = out;
    const contact = P(ARR.X, ARR.Z, ARR.Y);
    res = { out, t0: now, why, score, k, from: (out === 6 || out === 4 || out === 2 || out === 1) ? contact : null };
    if (!(typeof why === "string" && why.startsWith("Too "))) hitSound(out, score);
    if (k < 6) TROPHIES.forEach((t, i) => { if (t.b === k) trophyState[i] = out === 6 ? "safe" : "lost"; });
    else {
      nameState = out === 6 ? "safe" : "lost";
      if (burn) { burn.st = out === 6 ? "reverse" : "out"; burn.t0 = now; }
    }
    lastWicket = out === "W";
    if (out === 6) {
      addTrauma(0.6); flash(0.7, 600); sixWash = 1; awakeTarget = Math.min(1, awakeTarget + 1 / 7);
      auraFlicker = 1; auraPower = Math.max(0.6, auraPower - 0.08);
      if (k === 6) { awakeTarget = 0; setTimeout(() => { if (mode === "match") {
          hudOn = false; showScreen(); cine(true); fpvOn = false; bowlerVisTarget = 0; $("result").classList.add("hidden");
        } }, 700);
        ballUp = { t0: now, x0: contact[0], y0: contact[1], hist: [] }; setTimeout(() => sfx("roar", 0.45, 1, 0.5), 250); }
      else camTo(-40, -80, 1.02, 0.9, "out");
    } else {
      auraPower = Math.min(1.8, auraPower + 0.15);
      if (out === "W") { addTrauma(0.95); strike(true); camTo(0, 30, 1.1, 0.2, "out"); }
      if (out === 4) { addTrauma(0.3); camTo(-30, 0, 1.03, 0.8, "out"); }
    }
    if (!fakeSwing && why === "Test key" && !del.anim) startFakeSwing(out);
    updateHud();
    setTimeout(() => showResultText(out, score != null ? `HELICOPTER · MATCH ${score}` : "", why), out === 6 ? 260 : 140);
    setTimeout(() => { if (res && res.t0 === now) $("result").classList.add("hidden"); }, 3200);
  }

  function showResultText(out, sub, why) {
    const label = { 6: "SIX", 4: "FOUR", 2: "TWO", 1: "ONE", 0: "DOT", W: "WICKET" }[out];
    const num = $("rNum");
    num.textContent = out === "W" ? "OUT" : out;
    num.style.color = out === 6 ? "#F5C542" : "#F2F4F8";
    num.style.fontSize = out === "W" ? "170px" : "210px";
    $("rLabel").textContent = label;
    $("rLabel").style.background = out === 6 ? "#F5C542" : out === "W" ? "#D11E36" : "#F2F4F8";
    $("rLabel").style.color = out === "W" ? "#FFFFFF" : "#0B0B0E";
    $("rSub").textContent = out === "W" ? "" : sub;
    $("rWhy").textContent = why || "";
    $("result").classList.remove("hidden");
  }

  function endOver() {
    mode = "summary"; fpvOn = false; showScreen();
    const six = balls.filter(b => b === 6).length;
    $("sumSix").textContent = six;
    $("sumLine").textContent = (won7() ? (six === 7 ? "EVERY TROPHY. EVERY FAN." : "THE FANS STAYED") : "THE STANDS WENT QUIET") + "";
    $("sumPips").innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => { const b = balls[i] === undefined ? 0 : balls[i]; return `<div class="pip ${pipClass(b)}">${b}</div>`; }).join("");
    $("sumLegacy").innerHTML = legacyHTML(false);
    cine(false); cardOff(); panel = null;
  }

  // ================= buttons & keys =================
  $("bStart").onclick = () => startPrologue();
  $("bAgain").onclick = () => startPrologue();
  $("bMenu").onclick = () => toMenu();
  $("bPractice").onclick = () => { clearAll(); resetMatchState(); mode = "practice"; setMusic("menu", 0.5); showScreen(); fpvOn = true; $("debug").classList.remove("hidden"); rainTarget = 0.4; domainTarget = 1; toneTarget = hex(TONES[2]); toneMixTarget = 1; };
  function toMenu() {
    clearAll(); resetMatchState(); mode = "title"; MUSIC.match.pause(); setMusic("menu", 0.8); showScreen(); TITLE.t0 = performance.now();
    dofMode = "hero"; dofTarget = 0.35;
  }
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (k === "d") $("debug").classList.toggle("hidden");
    if (k === "m") { muted = !muted; store.set("tlo_muted", muted); if (muted) MUSIC.match.volume = 0; }
    if (k === "escape") toMenu();
    if (k === " " && mode === "title") startPrologue();
    else if ((k === " " || k === "s") && mode === "prologue") startMatch();
    if (mode === "match" && del && !del.resolved && performance.now() > del.release) {
      if (["6", "4", "2", "1", "0"].includes(k)) resolve(+k, "Test key", null);
      if (k === "w") resolve("W", "Test key", null);
      if (k === "h") {
        const L = Detector.lib.pos;
        if (!L.length) { resolve(6, "Test key (no swings loaded)", null); return; }
        const f = L[Math.floor(Math.random() * L.length)].f;
        const j = judgeSwing({ features: f, tPeak: del.arrive - offset + (Math.random() - 0.3) * 120 });
        resolve(j.out, j.why, j.score);
      }
    }
  });
  $("mirror").checked = mirrorBat;
  $("mirror").onchange = e => { mirrorBat = e.target.checked; store.set("tlo_mirror", mirrorBat); };

  // ================= debug panel =================
  function showDebug(f, sc, err, out) {
    $("dScore").textContent = sc.total;
    $("dParts").textContent = `${sc.pattern == null ? "–" : sc.pattern} / ${sc.spin} / ${sc.radius}`;
    $("dSpin").textContent = Math.round(f.spin) + "°";
    $("dRad").textContent = f.radius == null ? "n/a" : Math.round(f.radius) + " cm";
    $("dTime").textContent = err == null ? "–" : `${err > 0 ? "+" : ""}${Math.round(err)} ms`;
    $("dVerdict").textContent = out === "W" ? "OUT" : String(out).toUpperCase();
  }
  function bars() {
    const s = Sensor.last;
    $("dHz").textContent = Sensor.hz + " HZ";
    if (!s) return;
    const set = (id, vid, v) => { const f = clamp(v / 2000, -1, 1), el = $(id); el.style.left = (f >= 0 ? 50 : 50 + f * 50) + "%"; el.style.width = Math.abs(f) * 50 + "%"; $(vid).textContent = Math.round(v); };
    set("bx", "vx", s.gx); set("by", "vy", s.gy); set("bz", "vz", s.gz);
    const g = Math.hypot(s.ax, s.ay, s.az);
    $("bg").style.width = Math.min(100, g / 16 * 100) + "%"; $("vg").textContent = g.toFixed(1) + " g";
  }

  // ================= drawing helpers =================
  function boltPts(x0, y0, x1, y1, jit, n = 10) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [[x0, y0]];
    for (let i = 1; i < n; i++) { const t = i / n, j = (Math.random() * 2 - 1) * jit; pts.push([x0 + dx * t + nx * j, y0 + dy * t + ny * j]); }
    pts.push([x1, y1]); return pts;
  }
  function polyline(pts, lw, col, a) {
    ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineJoin = "miter"; ctx.lineCap = "butt";
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  }
  function bolt(x0, y0, x1, y1, col, w, jit, branches = 1) {
    const pts = boltPts(x0, y0, x1, y1, jit), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    polyline(pts, w + 4, col, 0.22); polyline(pts, w, col, 0.95); polyline(pts, Math.max(1, w * 0.35), "#fff", 1);
    for (let b = 0; b < branches; b++) {
      const k = 2 + Math.floor(Math.random() * 7), [bx, by] = pts[k];
      const a = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6), bl = L * (0.12 + Math.random() * 0.12);
      const bp = [[bx, by]];
      for (let m = 1; m <= 3; m++) bp.push([bx + Math.cos(a) * bl * m / 3 + (Math.random() - 0.5) * jit, by + Math.sin(a) * bl * m / 3 + (Math.random() - 0.5) * jit]);
      polyline(bp, Math.max(1.2, w * 0.5), col, 0.9); polyline(bp, 0.8, "#fff", 0.9);
    }
    ctx.globalAlpha = 1;
  }
  function star(x, y, R, col, rot = 0) {
    for (const [rr, c, a] of [[R * 1.15, col, 0.35], [R, col, 0.95], [R * 0.6, "#fff", 1]]) {
      ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = rot + i * Math.PI / 4; let rad = i % 2 === 0 ? rr : rr * 0.07; if (i % 4 === 2) rad = rr * 0.55;
        const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function ring(x, y, rx, ry, col, w, a) {
    if (a <= 0) return;
    ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  function shards(x, y, n, r0, r1, col, a, seed) {
    let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const ang = rnd() * Math.PI * 2, d0 = r0 + rnd() * (r1 - r0), L = 10 + rnd() * 26, wd = 1.5 + rnd() * 3;
      const cx = x + Math.cos(ang) * d0, cy = y + Math.sin(ang) * d0 * 0.6, px = -Math.sin(ang) * wd, py = Math.cos(ang) * wd;
      ctx.beginPath(); ctx.moveTo(cx + px, cy + py); ctx.lineTo(cx + Math.cos(ang) * L, cy + Math.sin(ang) * L * 0.6); ctx.lineTo(cx - px, cy - py); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function ball(x, y, r, spin) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, "#fff"); g.addColorStop(0.7, "#E6E9EF"); g.addColorStop(1, "#9AA3B5");
    ctx.fillStyle = g; ctx.strokeStyle = "#05070d"; ctx.lineWidth = Math.max(1, r * 0.14);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (r > 4) { ctx.strokeStyle = "#9AA3B5"; ctx.lineWidth = Math.max(0.8, r * 0.1); ctx.beginPath(); ctx.ellipse(x, y, r * 0.85, r * 0.3, spin, 0, Math.PI * 2); ctx.stroke(); }
  }
  const qb = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  const draw = im => { if (ok(im)) ctx.drawImage(im, 0, 0, 1280, 720); };

  // ---------- lightning ----------
  function strike(big) {
    const x0 = 120 + Math.random() * 1040, x1 = x0 + (Math.random() - 0.5) * 300, y1 = 110 + Math.random() * 120;
    lightning.push({ t0: performance.now(), x0, x1, y1, big });
    flash(big ? 0.55 : 0.3, big ? 700 : 400); thunder(0.25 + Math.random() * 0.6, big ? 1 : 0.6);
  }
  function drawLightning(now) {
    lightning = lightning.filter(l => now - l.t0 < 320);
    for (const l of lightning) {
      const t = now - l.t0;
      if ((t > 60 && t < 100) || (t > 150 && t < 190)) continue;
      bolt(l.x0, -10, l.x1, l.y1, "#CFEFFF", l.big ? 5 : 3, 34, 4);
      if (l.big) bolt(l.x0, -10, l.x1 + 80, l.y1 - 30, "#CFEFFF", 2, 26, 2);
    }
  }
  // ---------- rain ----------
  const drops = Array.from({ length: 520 }, () => ({ x: Math.random() * 1400, y: Math.random() * 720, z: 0.3 + Math.random() * 0.7 }));
  function drawRain(dt) {
    const n = Math.floor(drops.length * rain); if (!n) return;
    const nn = lowQ ? n >> 1 : n;
    ctx.strokeStyle = "#DDEBFF"; ctx.lineCap = "butt";
    for (let band = 0; band < 3; band++) {          // three depth bands, one path each
      const zc = 0.3 + 0.7 * (band + 0.5) / 3;
      ctx.globalAlpha = 0.18 + 0.4 * zc; ctx.lineWidth = 0.6 + 1.2 * zc; ctx.beginPath();
      for (let i = band; i < nn; i += 3) {
        const d = drops[i], sp = 1500 * d.z, len = 16 + 26 * d.z;
        d.y += sp * dt; d.x -= sp * 0.22 * dt;
        if (d.y > 720) { d.y = -40; d.x = Math.random() * 1400; }
        if (d.x < -60) d.x += 1400;
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + len * 0.22, d.y - len);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = "#E8F4FF";
    if (mode !== "prologue") {
      ctx.globalAlpha = 0.35; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < nn * 0.12; i++) {
        const x = Math.random() * 1280, y = 290 + Math.pow(Math.random(), 0.7) * 430, s = (y - 270) / 450 * 7;
        ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.4, y - s * 0.8); ctx.moveTo(x + s, y); ctx.lineTo(x + s * 0.4, y - s * 0.8);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // ---------- fog ----------
  function drawFog(now) {
    const a = 0.08 + 0.12 * domain;
    for (const [y, amp, sp, h, al] of [[284, 6, 18, 20, 1], [560, 14, -26, 60, 0.8], [660, 18, 34, 80, 0.9]]) {
      const yy = x => y + Math.sin(x / 90 + now / 1000 * sp / 20) * amp + Math.sin(x / 37 - now / 1700) * amp * 0.4;
      ctx.globalAlpha = a * al; ctx.fillStyle = "#D6F2EC";
      ctx.beginPath(); ctx.moveTo(-20, y + h); for (let x = -20; x <= 1300; x += 40) ctx.lineTo(x, yy(x)); ctx.lineTo(1300, y + h); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = a * al * 1.4; ctx.strokeStyle = "#EFFFFB"; ctx.lineWidth = 1;
      ctx.beginPath(); for (let x = -20; x <= 1300; x += 40) x === -20 ? ctx.moveTo(x, yy(x)) : ctx.lineTo(x, yy(x)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // ---------- the crowd: shadows that turn back into fans, section by section ----------
  const FANS = (() => {
    const r = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280)(7), out = [];
    const cols = ["#F5C542", "#E8B923", "#F5C542", "#2B6CB0", "#F2F4F8", "#F28C28"];
    for (let i = 0; i < 1100; i++) {
      const x = r() * 1280, t = (x - 640) / 640, tier = Math.floor(r() * 3);
      const y0 = [266, 210, 154][tier] + [-20, -30, -52][tier] * t * t, y1 = [215, 161, 96][tier] + [-28, -50, -90][tier] * t * t;
      out.push({ x, y: lerp(y1 + 3, y0 - 3, r()), c: cols[Math.floor(r() * cols.length)], s: Math.floor(x / 1280 * 7), r: 1.4 + r() * 1.3, ph: r() * 6.28 });
    }
    return out;
  })();
  const sectionOrder = [3, 2, 4, 1, 5, 0, 6];             // middle first, spreading out
  function drawFans(now) {
    if (awake < 0.01 && mode !== "title") return;
    const level = mode === "title" ? 7 : awake * 7, beatPh = (((mode === "match" ? songNow() : now / 1000) - BEAT0) / BEAT) % 1;
    const paths = {};
    const step = lowQ ? 2 : 1;
    for (let i = 0; i < FANS.length; i += step) {
      const f = FANS[i], rank = sectionOrder.indexOf(f.s), a = clamp(level - rank, 0, 1);
      if (a <= 0) continue;
      const jump = -2.2 * Math.exp(-((beatPh + f.ph / 6.28) % 1) * 5), key = f.c + (a >= 1 ? "" : "|" + Math.round(a * 4));
      const P = paths[key] || (paths[key] = new Path2D());
      P.moveTo(f.x + f.r, f.y + jump); P.arc(f.x, f.y + jump, f.r * (lowQ ? 1.3 : 1), 0, 7);
    }
    for (const k in paths) { const [c, q] = k.split("|"); ctx.globalAlpha = q ? q / 4 : 1; ctx.fillStyle = c; ctx.fill(paths[k]); }
    ctx.globalAlpha = 1;
  }
  const posterSpots = (() => {
    const xs = [70, 175, 265, 360, 450, 535, 800, 880, 965, 1050, 1135, 1220, 310, 1000];
    return POSTERS.map((p, i) => {
      const x = xs[i % xs.length], tier = i < 12 ? (i % 2) : 2;
      const yc = [236, 190, 140][tier], sag = [-22, -36, -70][tier], t = (x - 640) / 640;
      return { text: p[0], bg: p[1], fg: p[2], x, y: yc + sag * t * t, rot: (((i * 37) % 11) - 5) / 100, ph: (i * 0.37) % 1, s: Math.floor(x / 1280 * 7) };
    });
  })();
  // ---------- the banners: they burn, and then the fire is held still ----------
  const EMBERS = [];
  const hash01 = i => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
  function burnLevel(now) {
    if (!burn) return 0;
    const t = now - burn.t0, P = 0.42;
    if (burn.st === "burning") return P * smooth(t / 750);
    if (burn.st === "frozen") return P;
    if (burn.st === "reverse") return P * (1 - smooth(t / 700));
    return P + (1 - P) * smooth(t / 2600);   // out
  }
  function drawPosters(now) {
    const sT = mode === "match" ? songNow() : now / 1000, beatPh = ((sT - BEAT0) / BEAT) % 1;
    const level = mode === "title" || mode === "summary" || burn ? 7 : awake * 7;
    const bp = burnLevel(now), live = burn && (burn.st === "burning" || burn.st === "out");
    const frozen = burn && burn.st === "frozen", pulse = hold ? 0.6 + 0.4 * Math.abs(Math.sin(now / 520)) : 0.6 + 0.4 * Math.exp(-beatPh * 4);
    const flare = burn && burn.st === "reverse" ? clamp(1 - (now - burn.t0 - 650) / 1400, 0, 1) * (now - burn.t0 > 650 ? 1 : 0) : 0;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    posterSpots.forEach((p, i) => {
      const a = clamp(level - sectionOrder.indexOf(p.s), 0, 1); if (a <= 0) return;
      const b = clamp(bp * (0.75 + 0.5 * hash01(i)), 0, 1);
      if (burn && burn.st === "out" && b >= 0.995) return;
      const bob = frozen ? 0 : -4 * Math.exp(-((beatPh + p.ph) % 1) * 5), fs = (p.text.length <= 2 ? 16 : 11) * (burn && burn.st !== "reverse" ? 1.45 : 1);
      ctx.font = `${fs}px "Permanent Marker", Impact, sans-serif`;
      const w = ctx.measureText(p.text).width + 12, h = fs + 9;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y + bob + (1 - a) * 20); ctx.rotate(p.rot);
      if (flare > 0) {
        ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(255,214,120,${0.7 * flare})`;
        ctx.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16); ctx.globalCompositeOperation = "source-over";
      }
      ctx.fillStyle = "#05070d"; ctx.fillRect(-1.5, h / 2, 3, 12);
      ctx.fillStyle = p.bg; ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeStyle = "#05070d"; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = p.fg; ctx.fillText(p.text, 0, 1);
      if (b > 0.01) {
        // the burnt part climbs from the bottom edge; the edge is a ragged line of fire
        const top = h / 2 - b * (h + 4), wob = live ? now / 90 : 0, edge = [];
        for (let xx = -w / 2 - 1; xx <= w / 2 + 1; xx += 3) edge.push([xx, top + Math.sin(xx * 0.9 + i * 2 + wob) * 1.8 + Math.sin(xx * 0.31 + i) * 1.4]);
        ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2); ctx.clip();
        ctx.beginPath(); ctx.moveTo(-w / 2 - 2, h / 2 + 2); edge.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(w / 2 + 2, h / 2 + 2); ctx.closePath();
        ctx.fillStyle = "#120806"; ctx.fill();
        ctx.restore();
        if (b < 0.99) {
          const heat = frozen ? pulse : 0.8 + 0.2 * Math.random();
          ctx.globalCompositeOperation = "lighter";
          ctx.beginPath(); edge.forEach((q, k) => k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
          ctx.strokeStyle = `rgba(255,120,30,${0.8 * heat})`; ctx.lineWidth = 2.4; ctx.stroke();
          ctx.strokeStyle = `rgba(255,230,160,${heat})`; ctx.lineWidth = 0.8; ctx.stroke();
          // tongues of flame; when frozen they keep their shape exactly, only the glow breathes
          ctx.beginPath();
          edge.forEach((q, k) => {
            if (k % 2) return;
            const hf = (4 + 4 * hash01(i * 31 + k)) * (live ? 0.7 + 0.5 * Math.sin(now / 70 + k * 1.7) : 1);
            ctx.moveTo(q[0] - 2, q[1]); ctx.quadraticCurveTo(q[0] - 1, q[1] - hf * 0.6, q[0] + (live ? Math.sin(now / 50 + k) : 0.6), q[1] - hf);
            ctx.quadraticCurveTo(q[0] + 1.4, q[1] - hf * 0.5, q[0] + 2, q[1]);
          });
          ctx.fillStyle = `rgba(255,140,40,${0.75 * heat})`; ctx.fill();
          ctx.globalCompositeOperation = "source-over";
          // embers leave the fire (in world space so they can hang in the air)
          if (live && EMBERS.length < (lowQ ? 120 : 300) && Math.random() < 0.5) {
            const q = edge[Math.floor(Math.random() * edge.length)], c = Math.cos(p.rot), sn = Math.sin(p.rot);
            const wx = p.x + q[0] * c - q[1] * sn, wy = p.y + bob + q[0] * sn + q[1] * c;
            EMBERS.push({ x: wx, y: wy, ox: wx, oy: wy, vx: (Math.random() - 0.5) * 14, vy: -18 - Math.random() * 30, life: 1, ash: burn.st === "out" && Math.random() < 0.4 });
          }
        }
      }
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    drawEmbers(now, pulse);
  }
  let emberT = performance.now();
  function drawEmbers(now, pulse) {
    const dt = Math.min(0.05, (now - emberT) / 1000); emberT = now;
    if (!EMBERS.length) return;
    const st = burn ? burn.st : "out";
    ctx.globalCompositeOperation = "lighter";
    const hot = new Path2D(), ash = new Path2D();
    for (let i = EMBERS.length - 1; i >= 0; i--) {
      const e = EMBERS[i];
      if (st === "frozen") { /* held exactly where they were */ }
      else if (st === "reverse") { e.x += (e.ox - e.x) * Math.min(1, dt * 6); e.y += (e.oy - e.y) * Math.min(1, dt * 6); e.life -= dt * 1.2; }
      else { e.x += e.vx * dt; e.y += (e.ash ? 22 : e.vy) * dt; e.vx += Math.sin(now / 300 + i) * 4 * dt; e.life -= dt * (e.ash ? 0.25 : 0.55); }
      if (e.life <= 0) { EMBERS.splice(i, 1); continue; }
      const r = e.ash ? 1.3 : 0.8 + e.life * 0.9;
      (e.ash ? ash : hot).moveTo(e.x + r, e.y); (e.ash ? ash : hot).arc(e.x, e.y, r, 0, 7);
    }
    ctx.fillStyle = "#FF9A3A"; ctx.globalAlpha = st === "frozen" ? 0.55 + 0.45 * pulse : 0.85; ctx.fill(hot);
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#8A8E96"; ctx.globalAlpha = 0.6; ctx.fill(ash);
    ctx.globalAlpha = 1;
  }
  function drawEyes(now) {
    const pulse = 0.55 + 0.45 * Math.sin(now / 260);
    ctx.fillStyle = "#B8FFE6";
    if (umpA < 0.5) return;
    for (const [x, y] of [[619.7, 228.2], [624.7, 228.2]]) {
      ctx.globalAlpha = 0.25 * pulse * domain; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.9 * domain; ctx.beginPath(); ctx.arc(x, y, 0.9, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- the bowler and his flame aura (particles, not an outline) ----------
  const flames = [];
  function auraIntensity(now) {
    let k = 0.45;
    if (del) {
      const t = now - del.runStart;
      if (t >= 0 && now < del.release) k = 0.45 + 0.6 * (t / (del.release - del.runStart));
      else if (now >= del.release) { const s = (now - del.release) / 1000; k = s < 0.25 ? 1.5 : Math.max(0.5, 1.5 - (s - 0.25) * 0.8); }
    }
    const sT = mode === "match" ? songNow() : now / 1000, beatPh = ((sT - BEAT0) / BEAT) % 1;
    k *= (1 + 0.35 * Math.exp(-beatPh * 6)) * auraPower;
    if (auraFlicker > 0.02) k *= (0.35 + 0.4 * Math.random()) * (1 - auraFlicker * 0.3) + (1 - auraFlicker) * 0.3;
    return k;
  }
  function spawnFlames(cx, cy, rx, ry, k, H, running, dt) {
    let n = Math.floor((30 + 70 * k) * dt * 10 * (0.6 + Math.random() * 0.8)) / 10 * 10;
    if (lowQ) n *= 0.5;
    if (flames.length > (lowQ ? 140 : 280)) n = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, rr = 0.75 + Math.random() * 0.35;
      flames.push({ x: cx + Math.cos(a) * rx * rr, y: cy + Math.sin(a) * ry * rr * 0.95, vx: (Math.random() - 0.5) * H * 0.4 + (running ? 0 : 0), vy: -(0.6 + Math.random() * 0.9) * H * (running ? 1.4 : 1),
        life: 1, decay: 1.6 + Math.random() * 1.6, size: H * (0.05 + Math.random() * 0.07) * (0.7 + k * 0.4), hot: k > 1.2 && Math.random() < 0.5 });
    }
  }
  function drawFlames(dt) {
    for (let i = flames.length - 1; i >= 0; i--) {
      const f = flames[i];
      f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.96; f.life -= f.decay * dt;
      if (f.life <= 0) { flames.splice(i, 1); continue; }
      const s = f.size * (0.4 + f.life * 0.6), h = s * 2.6;
      ctx.globalAlpha = Math.min(1, f.life * 1.4) * bowlerVis * bvMul;
      ctx.beginPath(); ctx.moveTo(f.x, f.y - h); ctx.quadraticCurveTo(f.x + s, f.y - h * 0.3, f.x + s * 0.55, f.y + s * 0.4);
      ctx.quadraticCurveTo(f.x, f.y + s * 0.8, f.x - s * 0.55, f.y + s * 0.4); ctx.quadraticCurveTo(f.x - s, f.y - h * 0.3, f.x, f.y - h); ctx.closePath();
      ctx.fillStyle = f.hot ? "rgba(255,230,235,0.55)" : "rgba(255,46,77,0.22)"; ctx.fill();
      ctx.strokeStyle = f.hot ? "#FFFFFF" : "#FF2E4D"; ctx.lineWidth = 1.2; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  let bvMul = 1;
  function drawBowler(now, dt) {
    if (bowlerVis < 0.02) return;
    // after he lets go he fades away; he reappears at the top of his next run-up (never seen sliding back)
    bvMul = 1;
    if (del) {
      if (now >= del.release) bvMul = 1 - clamp((now - del.release - 900) / 500, 0, 1);
      else bvMul = clamp((now - del.runStart) / 280, 0, 1);
    }
    if (bvMul <= 0.01) { flames.length = 0; return; }
    let Z = 34, pose = "run1", running = false;
    if (del) {
      const t = now - del.runStart;
      if (t >= 0 && now < del.release) {
        const u = t / (del.release - del.runStart); Z = 34 - 14.4 * (0.6 * u + 0.4 * u * u);
        pose = Math.floor(t / (BEAT * 500)) % 2 ? "run2" : "run1"; running = true;
      } else if (now >= del.release) { Z = 19.6; pose = "release"; }
    }
    const [cx, fy] = P(0.8, Z), H = F * 1.86 / Z, s = H / 300, rel = pose === "release";
    const k = auraIntensity(now);
    spawnFlames(cx + (rel ? 10 : 0) * H / 100, fy - 52 * H / 100, (rel ? 34 : 22) * H / 100, 50 * H / 100, k, H, running, dt);
    drawFlames(dt);
    // faint crisp silhouette ring so he always reads
    ctx.globalAlpha = 0.5 * bowlerVis * bvMul; ctx.strokeStyle = "#FF2E4D"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(cx + (rel ? 10 : 0) * H / 100, fy - 50 * H / 100, (rel ? 40 : 27) * H / 100, 56 * H / 100, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = bowlerVis * bvMul;
    const im = IMG[pose];
    if (ok(im)) ctx.drawImage(im, cx - 200 * s, fy - 350 * s, 400 * s, 380 * s);
    // lightning crawling over him when he is white-hot
    if (k > 1.15) for (let i = 0; i < 2; i++) {
      const y0 = fy - (20 + Math.random() * 70) * H / 100;
      bolt(cx - 20 * H / 100, y0, cx + 24 * H / 100, y0 + (Math.random() - 0.5) * 30 * H / 100, "#FF2E4D", 1.6, 5, 0);
    }
    ctx.globalAlpha = 0.6 * Math.min(1, k) * bowlerVis * bvMul; ctx.fillStyle = "#FF2E4D";
    ctx.beginPath(); ctx.arc(cx, fy - 91 * H / 100, H * 0.06, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ---------- the ball ----------
  const REL = { X: 1.6, Y: 1.49, Z: 19.6 }, ARR = { X: 0.3, Y: 0.15, Z: 3.2 }, PITCH_Z = 4.3;
  function ballAt(tau) {
    let Z, X, Y;
    if (tau <= 1) {
      const s = 1 - Math.pow(1 - tau, 1.35);
      Z = lerp(REL.Z, ARR.Z, s); X = REL.X + (ARR.X - REL.X) * Math.pow(s, 1.7);
      const sp = (REL.Z - PITCH_Z) / (REL.Z - ARR.Z);
      if (s <= sp) { const q = s / sp; Y = (1 - q) * (REL.Y + 0.8 * q); } else { const q = (s - sp) / (1 - sp); Y = ARR.Y * Math.sin(q * Math.PI / 2); }
    } else { Z = Math.max(0.7, ARR.Z - (tau - 1) * 6); X = ARR.X - (tau - 1) * 0.4; Y = ARR.Y; }
    const [x, y] = P(X, Z, Y);
    return { x, y, r: F * 0.036 / Z * 1.6, Z };
  }
  function drawDelivery(now) {
    const sinceRel = now - del.release;
    if (sinceRel > -40 && sinceRel < 340) {
      const [hx, hy] = P(REL.X, REL.Z, REL.Y), H = F * 1.86 / REL.Z, a = 1 - Math.max(0, sinceRel) / 340;
      if (sinceRel > 0 && !del.whipped) {
        del.whipped = true; addTrauma(0.45);
        if (del.ballCam) { dofMode = "ground"; dofTarget = 1; camTo(hx - 640 - 20, hy - 360, 2.3, 0.12, "whip"); setTimeout(() => { camTo(0, 0, 1.04, 0.5); dofTarget = 0; }, 230); }
      }
      ctx.strokeStyle = "#fff";
      for (let i = 0; i < 60; i++) {
        const ang = Math.random() * Math.PI * 2, r0 = 240 + Math.random() * 90, r1 = r0 + 160 + Math.random() * 380;
        ctx.globalAlpha = a * (0.25 + Math.random() * 0.3); ctx.lineWidth = 0.8 + Math.random() * 1.6;
        ctx.beginPath(); ctx.moveTo(hx + Math.cos(ang) * r0, hy + Math.sin(ang) * r0); ctx.lineTo(hx + Math.cos(ang) * r1, hy + Math.sin(ang) * r1); ctx.stroke();
      }
      const sx = hx - 31 * H / 100, sy = hy;
      for (const [lw, col, al] of [[14, "#FF2E4D", 0.25], [6, "#FF2E4D", 0.9], [2, "#fff", 1]]) {
        ctx.globalAlpha = a * al; ctx.strokeStyle = col; ctx.lineWidth = lw * H / 100;
        ctx.beginPath(); ctx.arc(sx, sy, 34 * H / 100, Math.PI * 1.05, Math.PI * 2.02); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      bolt(hx - 70, hy - 34, hx, hy, "#FF2E4D", 3, 10); bolt(hx - 24, hy + 46, hx, hy, "#FF2E4D", 2.4, 9);
      star(hx, hy, 30 * a + 8, "#FF2E4D", sinceRel / 300);
    }
    if (sinceRel <= 0 || (res && res.from)) return;
    let tau = sinceRel / del.flight;
    if (del.ballCam) tau = tau < 0.15 ? tau * 0.3 : 0.045 + (tau - 0.15) * (0.955 / 0.85);   // slow-mo out of the hand
    if (del.freeze && !del.resolved && tau > 1) tau = 1;
    if (del.resolved && tau > 1.35) return;
    const b = ballAt(tau);
    if (b.y > 760 || b.x < -60 || b.x > 1340) return;                      // off screen: no trail left behind
    del.hist.push([b.x, b.y, b.r]); if (del.hist.length > 12) del.hist.shift();
    if (!del.bounced && b.Z <= PITCH_Z) { del.bounced = true; bounceFx = { t0: now, x: b.x, y: b.y + b.r }; addTrauma(0.17); }
    if (bounceFx && now - bounceFx.t0 < 380) {
      const t = (now - bounceFx.t0) / 380;
      ring(bounceFx.x, bounceFx.y, 20 + 120 * t, 5 + 22 * t, "#FFE3E6", 2, 1 - t);
      shards(bounceFx.x, bounceFx.y, 14, 8 + 50 * t, 30 + 90 * t, "#E8D9B4", 1 - t, 7);
    }
    const h = del.hist;
    for (let i = 1; i < h.length; i++) {
      const f = i / h.length; ctx.lineCap = "round";
      ctx.globalAlpha = 0.35 * f; ctx.strokeStyle = "#FF2E4D"; ctx.lineWidth = h[i][2] * 2.2 * f;
      ctx.beginPath(); ctx.moveTo(h[i - 1][0], h[i - 1][1]); ctx.lineTo(h[i][0], h[i][1]); ctx.stroke();
      ctx.globalAlpha = 0.9 * f; ctx.strokeStyle = "#fff"; ctx.lineWidth = h[i][2] * 0.7 * f;
      ctx.beginPath(); ctx.moveTo(h[i - 1][0], h[i - 1][1]); ctx.lineTo(h[i][0], h[i][1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ball(b.x, b.y, b.r, now / 40);
  }

  // the same comet trail as the delivery, in gold, with a glow and sparks shed from the ball
  const goldSparks = [];
  function goldTrail(h, now) {
    if (h.length < 2) return;
    ctx.lineCap = "round";
    for (let i = 1; i < h.length; i++) {
      const f = i / h.length;
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.28 * f; ctx.strokeStyle = "#FFB020"; ctx.lineWidth = h[i][2] * 3.4 * f;
      ctx.beginPath(); ctx.moveTo(h[i - 1][0], h[i - 1][1]); ctx.lineTo(h[i][0], h[i][1]); ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.55 * f; ctx.strokeStyle = "#FFD54A"; ctx.lineWidth = h[i][2] * 1.9 * f;
      ctx.beginPath(); ctx.moveTo(h[i - 1][0], h[i - 1][1]); ctx.lineTo(h[i][0], h[i][1]); ctx.stroke();
      ctx.globalAlpha = 0.95 * f; ctx.strokeStyle = "#FFFBEA"; ctx.lineWidth = h[i][2] * 0.65 * f;
      ctx.beginPath(); ctx.moveTo(h[i - 1][0], h[i - 1][1]); ctx.lineTo(h[i][0], h[i][1]); ctx.stroke();
    }
    const head = h[h.length - 1];
    for (let k = 0; k < 2; k++) goldSparks.push({ x: head[0], y: head[1], vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, t0: now, r: 0.8 + Math.random() * 1.6 });
    ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "#FFD54A";
    for (let i = goldSparks.length - 1; i >= 0; i--) {
      const sp = goldSparks[i], st = (now - sp.t0) / 1000;
      if (st > 0.45) { goldSparks.splice(i, 1); continue; }
      ctx.globalAlpha = 1 - st / 0.45; ctx.beginPath(); ctx.arc(sp.x + sp.vx * st, sp.y + sp.vy * st + 60 * st * st, sp.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  function drawResult(now) {
    const t = now - res.t0, o = res.out, C = res.from;
    if (C) {
      if (t < 160) star(C[0], C[1], 80 + t * 0.7, o === 6 ? "#FFD54A" : "#6FE3FF", t / 200);
      const seventh = res.k === 6 && o === 6;
      const spec = seventh ? { to: [640, 150], c: [700, 360], dur: 1300, r1: 2 } : {
        6: { to: [300, -60], c: [520, 120], dur: 1500, r1: 3 }, 4: { to: [40, 330], c: [330, 560], dur: 1200, r1: 4 },
        2: { to: [250, 380], c: [450, 560], dur: 1300, r1: 5 }, 1: { to: [430, 400], c: [570, 560], dur: 1300, r1: 6 }
      }[o];
      const u = clamp((t - 90) / spec.dur, 0, 1), e = 1 - Math.pow(1 - u, 2);
      const [x, y] = qb(C, spec.c, spec.to, e), r = 23 + (spec.r1 - 23) * e;
      if (o === 6) {
        for (let k = 0; k < 3; k++) ring(C[0], C[1] + 30, 60 + t * (0.5 + k * 0.25), 16 + t * (0.12 + k * 0.06), "#FFD54A", 3 - k, 0.9 - t / 900);
        if (t < 700) shards(C[0], C[1], 22, 20 + t * 0.4, 80 + t * 0.6, "#FFD54A", 1 - t / 700, 31);
        if (seventh) return;                  // the seventh is followed by the camera (ballUp), one continuous path
        if (u < 1) { res.hist = res.hist || []; res.hist.push([x, y, r]); if (res.hist.length > 14) res.hist.shift(); goldTrail(res.hist, now); }
      } else if (o === 4) {
        const [a0x, a0y] = qb(C, spec.c, spec.to, Math.max(0, e - 0.3));
        if (u < 1) bolt(a0x, a0y, x, y, "#6FE3FF", 3, 12, 2);
      } else if (u < 1) {
        const [a0x, a0y] = qb(C, spec.c, spec.to, Math.max(0, e - 0.2));
        ctx.globalAlpha = 0.7; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a0x, a0y); ctx.lineTo(x, y); ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (u < 1 && y > -20) ball(x, y, r, now / 30);
    } else {
      if (t < 260) { const b = ballAt(1 + t / 260 * 0.25); if (b.y < 760) ball(b.x, b.y, b.r, now / 30); }
      if (o === "W" && t < 700) {
        for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.45; bolt(640, 720, 640 + Math.cos(a) * 520, 720 + Math.sin(a) * 520, "#FF2E4D", 4 - k % 2, 22, 2); }
        star(640, 700, 160, "#FF2E4D", 0.15); shards(640, 690, 26, 30 + t * 0.3, 120 + t * 0.5, "#FFE3E6", 1 - t / 700, 55);
      }
    }
  }

  // ---------- the legend from behind ----------
  function drawHero(now) {
    let im, s, x, fy, a = heroVis;
    if (mode === "title") {
      im = IMG.hero_stand; s = 2.25; x = TITLE.heroX; fy = 940 + Math.sin(now / 1400) * 2.5; a = 1;
      const gl = heroGlow();
      if (gl) { ctx.globalAlpha = 0.6; ctx.drawImage(gl, x - 200 * s - gl._pad, fy - 580 * s - gl._pad, 400 * s + gl._pad * 2, 600 * s + gl._pad * 2); ctx.globalAlpha = 1; }
    }
    else {
      const sT = songNow(), ph = ((sT - BEAT0) / BEAT) % 1, beat = Math.floor((sT - BEAT0) / BEAT);
      if (heroPose === "stand") { im = IMG.hero_stand; s = lerp(0.95, 0.74, clamp(sT / 9, 0, 1)); x = 640; fy = lerp(800, 750, clamp(sT / 9, 0, 1)) + Math.sin(now / 900) * 2; }
      else if (heroPose === "walk") {
        const p = clamp(sT / 9, 0, 1);
        im = IMG[beat % 2 ? "hero_walk2" : "hero_walk1"]; s = lerp(0.9, 0.7, p); x = lerp(610, 640, p); fy = lerp(790, 745, p) - 8 * Math.exp(-ph * 5);
      } else if (heroPose === "victory") { im = IMG.hero_victory; s = sunUp > 0.05 ? 2.0 : 1.1; x = 640; fy = (sunUp > 0.05 ? 770 : 840) - 6 * Math.exp(-ph * 4); }
      else if (heroPose === "standBig") { im = IMG.hero_stand; s = 2.15; x = 640; fy = 720 + Math.sin(now / 1100) * 2; }
      else if (heroPose === "walkAway") {
        const wt = (now - walkT0) / 1000, u = 1 - Math.pow(1 - clamp(wt / 8.6, 0, 1), 1.6), step = Math.floor(wt * 1.9) % 2;
        im = IMG[step ? "hero_walk2_bare" : "hero_walk1_bare"]; s = lerp(2.0, 0.62, u); x = 640;
        fy = lerp(760, 455, u) - 5 * s * Math.abs(Math.sin(wt * Math.PI * 1.9));
      }
      else { im = IMG.hero_slump; s = 1.1; x = 640; fy = 830; }
    }
    if (!ok(im)) return;
    if (sunUp > 0.02 && mode === "match") {
      // backlit by the sunrise: a warm halo behind him, then a black figure with a gold edge
      const key = im === IMG.hero_victory ? "hero_victory" : im === IMG.hero_walk1_bare ? "hero_walk1_bare" : im === IMG.hero_walk2_bare ? "hero_walk2_bare" : "hero_stand", sil = silhouetteOf(key);
      const hx = x, hy = fy - 300 * s, g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 420 * s);
      g.addColorStop(0, `rgba(255,214,150,${0.45 * sunUp})`); g.addColorStop(1, "rgba(255,180,110,0)");
      ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(hx - 420 * s, hy - 420 * s, 840 * s, 840 * s); ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = a; if (sunUp < 0.98 || !sil) ctx.drawImage(im, x - 200 * s, fy - 580 * s, 400 * s, 600 * s);
      if (sil) { const pp = sil._pad * (400 * s) / im.width; ctx.globalAlpha = a * Math.min(1, sunUp * 1.25); ctx.drawImage(sil, x - 200 * s - pp, fy - 580 * s - pp, 400 * s + pp * 2, 600 * s + pp * 2); }
      ctx.globalAlpha = 1; return;
    }
    ctx.globalAlpha = a; ctx.drawImage(im, x - 200 * s, fy - 580 * s, 400 * s, 600 * s); ctx.globalAlpha = 1;
  }

  // ---------- the sunrise: a world three screens tall, the camera tilts through it ----------
  const silCache = {};
  function silhouetteOf(key) {      // black figure with a warm glowing edge, as if the sun is behind him
    if (silCache[key]) return silCache[key];
    const im = IMG[key]; if (!im || !im._ok) return null;
    const pad = 40, w = im.width + pad * 2, h = im.height + pad * 2;
    const tint = col => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.drawImage(im, pad, pad); g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, w, h); return c; };
    const gold = tint("#FFB458"), black = tint("#0A0708");
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    g.filter = "blur(10px)"; g.globalAlpha = 0.9; g.drawImage(gold, 0, 0); g.filter = "blur(3px)"; g.globalAlpha = 1; g.drawImage(gold, 0, 0);
    g.filter = "none"; g.drawImage(black, 0, 0);
    c._pad = pad; return (silCache[key] = c);
  }
  const DAWN_CLOUDS = Array.from({ length: 9 }, (_, i) => ({ x: (i * 397) % 1700, y: 28 + (i * 53) % 150, w: 160 + (i * 71) % 220, h: 9 + (i * 13) % 14, v: 6 + (i % 4) * 3, a: 0.6 + (i % 3) * 0.2 }));
  const DAWN_BIRDS = Array.from({ length: 6 }, (_, i) => ({ y: 70 + (i * 29) % 90, v: 55 + (i * 17) % 40, s: 5 + (i % 3) * 2, ph: i * 4.3 }));
  const DAWN_STARS = Array.from({ length: 160 }, (_, i) => [((i * 7919) % 1280), ((i * 104729) % 1500), 0.5 + (i % 3) * 0.5]);
  const STAND_LIGHTS = Array.from({ length: 420 }, (_, i) => { const x = (i * 2654435761 % 1000) / 1000 * 1280, t = (x - 640) / 640; return [x, 1752 + ((i * 40503) % 1000) / 1000 * 86 - 26 * t * t, (i * 7) % 100 / 100]; });
  const lerpHex = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };
  function drawDawn(now) {
    const D = dawnScene, T = (now - D.t0) / 1000, HZ = 1840;
    // camera height: up with the ball, hold, then back down once the sun comes
    let viewY, d = 0;
    if (!D.down) viewY = lerp(1440, 0, EASE.inout(clamp(T / 3.2, 0, 1)));
    else { const u = clamp((now - D.down) / 3400, 0, 1); viewY = lerp(0, 1440, EASE.inout(u)); d = smooth((now - D.down) / 4200); }
    let z = 1; if (D.zoom) z = lerp(D.zoom.a, D.zoom.b, EASE.inout(clamp((now - D.zoom.t0) / D.zoom.dur, 0, 1)));
    ctx.save(); ctx.translate(640, 400); ctx.scale(z, z); ctx.translate(-640, -400); ctx.translate(0, -viewY);
    // sky: night blue to dawn, by d
    const sky = ctx.createLinearGradient(0, 0, 0, HZ);
    const N = ["#04060E", "#0A1124", "#142140", "#22335A"], Dw = ["#0E1430", "#3A2D58", "#B0505A", "#F2A45E"];
    [0, 0.45, 0.82, 1].forEach((o, i) => sky.addColorStop(o, lerpHex(N[i], Dw[i], d)));
    ctx.fillStyle = sky; ctx.fillRect(-200, -200, 1680, HZ + 200);
    // stars go as the light comes
    ctx.fillStyle = "#E8F0FF";
    for (const [x, y, r] of DAWN_STARS) { ctx.globalAlpha = 0.6 * (1 - d) * (0.6 + 0.4 * Math.sin(now / 700 + x)); ctx.fillRect(x, y, r, r); }
    ctx.globalAlpha = 1;
    // the sun, rising behind the stadium
    if (d > 0.01) {
      const sy = HZ - 40 + (1 - d) * 140, sx = 640;
      ctx.globalCompositeOperation = "lighter";
      for (const [r, a, c] of [[900, 0.22, "255,150,90"], [420, 0.35, "255,190,120"], [150, 0.6, "255,228,180"]]) {
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(${c},${a * d})`); g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = d; ctx.fillStyle = "#FFF2D8"; ctx.beginPath(); ctx.arc(sx, sy, 58, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    // the stadium as a silhouette: roofline, stands, two floodlight towers
    ctx.fillStyle = lerpHex("#0B1222", "#120B10", d);
    ctx.beginPath(); ctx.moveTo(-60, 1700); ctx.quadraticCurveTo(640, 1745, 1340, 1700); ctx.lineTo(1340, 1880); ctx.lineTo(-60, 1880); ctx.closePath(); ctx.fill();
    for (const tx of [130, 1150]) {
      ctx.fillRect(tx - 5, 1520, 10, 200); ctx.fillRect(tx - 30, 1505, 60, 26);
      if (d < 0.9) { const g = ctx.createRadialGradient(tx, 1518, 0, tx, 1518, 160); g.addColorStop(0, `rgba(240,250,255,${0.8 * (1 - d)})`); g.addColorStop(1, "rgba(240,250,255,0)"); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(tx - 160, 1360, 320, 320); ctx.globalCompositeOperation = "source-over"; }
    }
    // the stands come alive: warm lights, row by row from the middle out
    if (D.down) {
      const lit = smooth((now - D.down - 1400) / 4200);
      ctx.globalCompositeOperation = "lighter";
      for (const [x, y, ph] of STAND_LIGHTS) {
        const order = Math.abs(x - 640) / 640; if (order > lit * 1.1) continue;
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(now / 300 + ph * 20); ctx.fillStyle = ph < 0.7 ? "#FFD27A" : "#FFFFFF";
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    // the ground, catching a thin line of light
    const gr = ctx.createLinearGradient(0, 1880, 0, 2160); gr.addColorStop(0, lerpHex("#0E1A14", "#2A1A12", d)); gr.addColorStop(1, "#050404");
    ctx.fillStyle = gr; ctx.fillRect(-60, 1880, 1400, 400);
    ctx.globalAlpha = 0.5 * d; ctx.fillStyle = "#FFB46A"; ctx.fillRect(-60, 1880, 1400, 2); ctx.globalAlpha = 1;
    // him: lit by floodlight at night, a silhouette against the sun at dawn
    const key = D.pose === "victory" ? "hero_victory" : "hero_stand", s = D.pose === "victory" ? 1.75 : 1.6, fy = D.pose === "victory" ? 2290 : 2140;
    const im = IMG[key];
    if (ok(im)) {
      if (d < 0.99) { ctx.globalAlpha = 1 - d; ctx.drawImage(im, 640 - 200 * s, fy - 580 * s, 400 * s, 600 * s); }
      const sil = d > 0.01 ? silhouetteOf(key) : null;
      if (sil) { const pp = sil._pad * (400 * s) / im.width; ctx.globalAlpha = d; ctx.drawImage(sil, 640 - 200 * s - pp, fy - 580 * s - pp, 400 * s + pp * 2, 600 * s + pp * 2); }
      ctx.globalAlpha = 1;
    }
    // the ball, going up and up; at the top it flares
    if (!D.down && T < 4.2) {
      const by = viewY + 400 - 160 * clamp(T / 3.2, 0, 1), fl = clamp((T - 3.0) / 0.5, 0, 1);
      ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(637, by + 6, 6, 120);
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(640, by, 6 + fl * 4, 0, 7); ctx.fill();
      if (fl > 0) {
        const g = ctx.createRadialGradient(640, by, 0, 640, by, 40 + fl * 700); g.addColorStop(0, `rgba(255,252,240,${0.95 * (1 - clamp((T - 3.6) / 0.6, 0, 1))})`); g.addColorStop(1, "rgba(255,240,210,0)");
        ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(0, by - 800, 1280, 1600); ctx.globalCompositeOperation = "source-over";
      }
    }
    ctx.restore();
    // a little film: soft vignette and grain
    const vg = ctx.createRadialGradient(640, 380, 300, 640, 380, 820); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
  }

  // ---------- the title: drawn on the canvas so his head can sit in front of the words ----------
  const TITLE = { heroX: 760, cv: null, font: "", t0: performance.now() };
  function buildTitle(font) {
    const c = document.createElement("canvas"); c.width = 1280; c.height = 300; const g = c.getContext("2d");
    let fs = 150; g.font = `${fs}px ${font}`;
    try { g.letterSpacing = "3px"; } catch (e) {}
    const text = "THE SEVENTH BALL", wmax = 1150;
    const w0 = g.measureText(text).width; if (w0 > wmax) { fs = Math.floor(fs * wmax / w0); g.font = `${fs}px ${font}`; }
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    const base = 236;
    // deep shadow first, then the steel face
    g.shadowColor = "rgba(0,0,0,0.85)"; g.shadowBlur = 30; g.shadowOffsetY = 10;
    g.fillStyle = "#000"; g.fillText(text, 640, base);
    g.shadowColor = "transparent";
    const gr = g.createLinearGradient(0, base - fs * 0.75, 0, base);
    gr.addColorStop(0, "#F4F6F9"); gr.addColorStop(0.55, "#D3D9E2"); gr.addColorStop(1, "#8E98A8");
    g.fillStyle = gr; g.fillText(text, 640, base);
    // worn edge: a thin cold line along the tops of the letters
    g.globalCompositeOperation = "source-atop";
    const hl = g.createLinearGradient(0, base - fs * 0.75, 0, base - fs * 0.62);
    hl.addColorStop(0, "rgba(255,226,150,0.6)"); hl.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = hl; g.fillRect(0, 0, 1280, 300);
    // fine grain so it isn't flat vector type
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,0.16)" : "rgba(255,255,255,0.06)"; g.fillRect(Math.random() * 1280, Math.random() * 300, 1.4, 1.4); }
    g.globalCompositeOperation = "source-over";
    // the line above it, small and quiet
    g.font = "500 15px Oswald, Arial Narrow, sans-serif"; try { g.letterSpacing = "7px"; } catch (e) {}
    g.fillStyle = "rgba(255,214,120,0.95)"; g.fillText("A TRIBUTE  \u00B7  16 NOVEMBER 2026", 640, base - fs * 0.78 - 26);
    TITLE.cv = c; TITLE.font = font;
  }
  buildTitle("Impact, 'Arial Black', sans-serif");
  if (document.fonts && document.fonts.load) document.fonts.load("150px Anton").then(f => { if (f && f.length) buildTitle("Anton, Impact, sans-serif"); }).catch(() => {});
  function drawTitleWords(now) {
    if (!TITLE.cv) return;
    const a = smooth((now - TITLE.t0) / 1800);
    ctx.globalAlpha = a; ctx.drawImage(TITLE.cv, 0, -6 + (1 - a) * 14); ctx.globalAlpha = 1;
  }
  // stadium lights out of focus, baked once
  let bokehCv = null;
  function bokeh() {
    if (bokehCv) return bokehCv;
    const c = document.createElement("canvas"); c.width = 1400; c.height = 800; const g = c.getContext("2d");
    const R = (s => () => (s = (s * 9301 + 49297) % 233280) / 233280)(77);
    const cols = ["255,236,190", "255,214,120", "255,190,90", "160,240,220", "200,230,255", "255,245,225"];
    for (let i = 0; i < 38; i++) {
      // a band of stand lights behind his shoulders, a few big soft ones at the top edge; the title stays clear
      const top = i < 8, x = R() * 1400, y = top ? 10 + R() * 40 : 290 + R() * 130, r = top ? 40 + R() * 40 : 8 + Math.pow(R(), 2) * 30;
      const col = cols[Math.floor(R() * cols.length)], a = (top ? 0.08 : 0.14) + R() * 0.2;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.75, `rgba(${col},${a * 0.8})`); gr.addColorStop(0.92, `rgba(${col},${a * 1.1})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    return (bokehCv = c);
  }
  // the light behind his head, then the glow around him, baked once
  let heroGlowCv = null;
  function heroGlow() {
    if (heroGlowCv) return heroGlowCv;
    const im = IMG.hero_stand; if (!im || !im._ok) return null;
    const pad = 90, c = document.createElement("canvas"); c.width = im.width + pad * 2; c.height = im.height + pad * 2;
    const g = c.getContext("2d");
    g.shadowColor = "rgba(255,214,130,0.85)"; g.shadowBlur = 60; g.drawImage(im, pad, pad); g.shadowColor = "rgba(120,240,220,0.5)"; g.shadowBlur = 26; g.drawImage(im, pad, pad);
    g.shadowBlur = 0; g.shadowColor = "transparent"; g.drawImage(im, pad, pad);
    c._pad = pad * (400 * 2.25) / im.width; heroGlowCv = c; return c;
  }
  if ($("bHand")) {
    const showHand = () => { $("bHand").textContent = leftHanded ? "LEFT-HANDED" : "RIGHT-HANDED"; };
    showHand(); $("bHand").onclick = () => { leftHanded = !leftHanded; store.set("tlo_left", leftHanded); showHand(); };
  }
  if ($("bQual")) { $("bQual").textContent = "QUALITY · " + QUAL.toUpperCase(); $("bQual").onclick = () => setQual(QUAL === "auto" ? "high" : QUAL === "high" ? "low" : "auto"); }

  // ---------- first-person bat ----------
  function startFakeSwing(out) { fakeSwing = { t0: performance.now(), dur: 650, turns: out === "swing" ? 1.5 : out === 6 ? 1.6 : out === "W" ? 0.6 : 1.1 }; }
  let fpvVis = 0, slashes = [];
  function drawFpvBat(now, dt) {
    if (!fpvOn || !ok(IMG.fpv_bat)) return;
    let ang = null, len = 1;
    if (fakeSwing) {
      const u = (now - fakeSwing.t0) / fakeSwing.dur;
      if (u >= 1) fakeSwing = null;
      else { const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; ang = -0.6 + e * fakeSwing.turns * Math.PI * 2; len = 0.55 + 0.45 * Math.abs(Math.cos(e * fakeSwing.turns * Math.PI * 2)); }
    }
    const live = ang !== null;
    fpvVis += ((live ? 1 : 0) - fpvVis) * Math.min(1, dt * (live ? 14 : 5));
    if (fpvVis < 0.02) { slashes = []; return; }
    if (live) { const prev = LB.ang; LB.ang = ang; LB.len = len; if (slashes.length === 0 || Math.abs(prev - ang) > 0.02) slashes.push({ a0: prev, a1: ang, t: now }); }
    ctx.save(); if (leftHanded) { ctx.translate(1280, 0); ctx.scale(-1, 1); }   // a left-hander's bat comes round the other way
    const px = 930, py = 640 + (1 - fpvVis) * 260, R = 560 * 0.62;
    // the slash: crisp gold-white bands swept by the blade's tip
    slashes = slashes.filter(sl => now - sl.t < 260);
    for (const sl of slashes) {
      const life = 1 - (now - sl.t) / 260, a0 = sl.a0 + Math.PI / 2, a1 = sl.a1 + Math.PI / 2;
      for (const [r, w, c, al] of [[R * 0.95, 26, "#F5C542", 0.25], [R * 0.9, 8, "#FFE7A3", 0.8], [R * 0.86, 2.5, "#FFFFFF", 1]]) {
        ctx.globalAlpha = al * life * fpvVis; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "butt";
        ctx.beginPath(); ctx.arc(px, py, r, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
      }
    }
    ctx.globalAlpha = fpvVis;
    ctx.save(); ctx.translate(px, py); ctx.rotate(LB.ang); ctx.scale(1, LB.len);
    ctx.drawImage(IMG.fpv_bat, -150 * 0.62, -165 * 0.62, 300 * 0.62, 960 * 0.62);
    ctx.restore(); ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------- trophies in the sky ----------
  function cupPath(x, y, k, big) {
    ctx.beginPath();
    if (big) { ctx.moveTo(x - 7 * k, y - 14 * k); ctx.lineTo(x + 7 * k, y - 14 * k); ctx.lineTo(x + 6 * k, y - 5 * k); ctx.quadraticCurveTo(x + 5 * k, y + 2 * k, x, y + 3 * k); ctx.quadraticCurveTo(x - 5 * k, y + 2 * k, x - 6 * k, y - 5 * k); ctx.closePath(); }
    else { ctx.moveTo(x - 8 * k, y - 12 * k); ctx.lineTo(x + 8 * k, y - 12 * k); ctx.lineTo(x + 8 * k, y - 7 * k); ctx.quadraticCurveTo(x + 8 * k, y + 2 * k, x, y + 3 * k); ctx.quadraticCurveTo(x - 8 * k, y + 2 * k, x - 8 * k, y - 7 * k); ctx.closePath(); }
    ctx.rect(x - 2 * k, y + 3 * k, 4 * k, 5 * k); ctx.rect(x - 6 * k, y + 8 * k, 12 * k, 4 * k);
  }
  function drawCup(x, y, k, state, big, label, a, rot = 0) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.translate(-x, -y);
    const col = state === "safe" ? "#F5C542" : state === "lost" ? "#5A0A14" : "#C9D1E2";
    if (state === "safe") { ctx.strokeStyle = "#FFE7A3"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y - 2 * k, 17 * k, 0, 7); ctx.stroke(); }
    cupPath(x, y, k, big); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = Math.max(2, k * 0.9); ctx.strokeStyle = state === "lost" ? "#FF2E4D" : "#05070d"; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(x - 4 * k, y - 11 * k, 2 * k, 9 * k);
    if (state === "lost") { ctx.strokeStyle = "#FF2E4D"; ctx.lineWidth = Math.max(1.6, k * 0.6); ctx.beginPath(); ctx.moveTo(x - 3 * k, y - 12 * k); ctx.lineTo(x + 1 * k, y - 6 * k); ctx.lineTo(x - 1 * k, y - 2 * k); ctx.lineTo(x + 3 * k, y + 3 * k); ctx.stroke(); }
    if (label) {
      const fs = Math.min(24, Math.max(13, Math.round(k * 2.2)));
      ctx.font = `600 ${fs}px Oswald, Impact, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = "#05070d"; ctx.fillRect(x - w / 2, y + 15 * k, w, fs + 6);
      ctx.fillStyle = state === "safe" ? "#F5C542" : state === "lost" ? "#FF4D63" : "#F2F4F8"; ctx.fillText(label, x, y + 15 * k + fs / 2 + 3);
    }
    ctx.restore();
  }
  function drawSkyTrophies(now) {
    if (!skyTrophies) return;
    const t = (now - skyTrophies.t0) / 1000, m = skyTrophies.mode, n = TROPHIES.length;
    if (m === "menu" || (m === "end" && won7())) {
      ctx.save(); ctx.translate(m === "menu" ? 1045 : 640, 120); ctx.rotate(t * 0.05);
      ctx.fillStyle = "#FFE7A3"; ctx.globalAlpha = m === "end" ? 0.12 : 0.06;
      for (let i = 0; i < 18; i++) { ctx.rotate(Math.PI * 2 / 18); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, 900); ctx.lineTo(14, 900); ctx.closePath(); ctx.fill(); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    TROPHIES.forEach((tr, i) => {
      const u = i / (n - 1), x = m === "menu" ? 850 + u * 390 : 170 + u * 940, y = (m === "menu" ? 110 : 128) + Math.pow((u - 0.5) * 2, 2) * 40 + Math.sin(now / 700 + i) * 3;
      let a = 1, state = "dim", dy = 0, rot = 0;
      if (m === "intro") a = clamp((t - i * 0.16) * 4, 0, 1) * clamp((2.4 - t) * 2, 0, 1);
      if (m === "menu") state = "safe";
      if (m === "end") {
        state = trophyState[i] === "safe" ? "safe" : "lost"; a = clamp((t - i * 0.08) * 3, 0, 1);
        if (state === "lost" || !won7()) { const f = Math.max(0, t - 1.2 - i * 0.1); if (!won7() || state === "lost") { dy = 200 * f * f; rot = f * (i % 2 ? 1 : -1) * 0.8; a *= clamp(1 - f / 2.2, 0, 1); } }
      }
      if (a > 0.01) drawCup(x, y + dy, 1.5, state, tr.big, tr.y, a, rot);
    });
  }
  // the sixth... no, the seventh six: the ball rises and becomes the sun
  function drawSun(now) {
    if (!sunFx) return;
    const t = (now - sunFx.t0) / 1000;
    if (t < 1.25) return;
    const g0 = smooth((t - 1.25) / 0.35), grow = smooth((t - 1.25) / 4), x = 640, y = 150;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    // the moment the ball ignites: a hard white point
    const core = 6 + grow * 26;
    let g = ctx.createRadialGradient(x, y, 0, x, y, core * 2.2);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.45, "rgba(255,250,235,0.9)"); g.addColorStop(1, "rgba(255,230,180,0)");
    ctx.fillStyle = g; ctx.globalAlpha = g0; ctx.beginPath(); ctx.arc(x, y, core * 2.2, 0, 7); ctx.fill();
    // bloom
    for (const [r, a, c] of [[180, 0.38, "255,220,170"], [420, 0.2, "240,170,120"], [900, 0.12, "220,140,100"]]) {
      g = ctx.createRadialGradient(x, y, 0, x, y, r * (0.4 + grow * 0.6));
      g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.globalAlpha = g0; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // anamorphic streak across the frame
    g = ctx.createLinearGradient(0, 0, 1280, 0);
    g.addColorStop(0, "rgba(140,190,255,0)"); g.addColorStop(0.5, "rgba(220,235,255,0.9)"); g.addColorStop(1, "rgba(140,190,255,0)");
    ctx.fillStyle = g; ctx.globalAlpha = 0.32 * g0; ctx.fillRect(-200, y - 1.5 - grow * 2, 1680, 3 + grow * 4);
    ctx.globalAlpha = 0.08 * g0; ctx.fillRect(-200, y - 10 - grow * 8, 1680, 20 + grow * 16);
    // god rays through the haze
    ctx.translate(x, y); ctx.rotate(t * 0.03);
    for (let i = 0; i < 28; i++) {
      ctx.rotate(Math.PI * 2 / 28);
      const len = 700 + 300 * Math.sin(i * 1.7 + t * 0.6), w = 8 + 22 * ((i * 37) % 7) / 7;
      const rg = ctx.createLinearGradient(0, 0, 0, len);
      rg.addColorStop(0, "rgba(255,235,200,0.11)"); rg.addColorStop(1, "rgba(255,235,200,0)");
      ctx.fillStyle = rg; ctx.globalAlpha = grow; ctx.beginPath(); ctx.moveTo(-2, core); ctx.lineTo(-w, len); ctx.lineTo(w, len); ctx.lineTo(2, core); ctx.closePath(); ctx.fill();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // lens ghosts along the line through the centre of the frame
    for (const [f, r, c] of [[0.6, 26, "120,200,255"], [1.1, 14, "255,190,120"], [1.5, 46, "160,140,255"], [1.9, 10, "255,255,255"]]) {
      const gx = x + (640 - x) * f * 2, gy = y + (420 - y) * f * 2;
      const lg = ctx.createRadialGradient(gx, gy, 0, gx, gy, r * 1.6);
      lg.addColorStop(0, `rgba(${c},${0.10 * grow})`); lg.addColorStop(1, `rgba(${c},0)`);
      ctx.globalAlpha = 1; ctx.fillStyle = lg; ctx.fillRect(gx - r * 1.6, gy - r * 1.6, r * 3.2, r * 3.2);
    }
    ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  // the camera moves from trophy to trophy: spotlit metal, reflections, dust, shallow focus
  const DUST = Array.from({ length: 140 }, () => ({ x: Math.random() * 1280, y: Math.random() * 720, v: 6 + Math.random() * 18, r: 0.6 + Math.random() * 1.8, ph: Math.random() * 6 }));
  function metalCup(x, y, k, big, lost, a) {
    ctx.save(); ctx.globalAlpha = a;
    const w = (big ? 7 : 8) * k, top = y - (big ? 14 : 12) * k;
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0);
    if (lost) { g.addColorStop(0, "#1A1416"); g.addColorStop(0.35, "#5A4A48"); g.addColorStop(0.5, "#8A7470"); g.addColorStop(0.7, "#3A2E2C"); g.addColorStop(1, "#140E10"); }
    else { g.addColorStop(0, "#4A2E06"); g.addColorStop(0.22, "#B8861C"); g.addColorStop(0.42, "#FFF0B0"); g.addColorStop(0.55, "#F5C542"); g.addColorStop(0.78, "#9A6A12"); g.addColorStop(1, "#3A2204"); }
    // handles
    ctx.strokeStyle = g; ctx.lineWidth = 1.6 * k;
    ctx.beginPath(); ctx.moveTo(x - w, top + 3 * k); ctx.bezierCurveTo(x - w - 6 * k, top + 3 * k, x - w - 5 * k, top + 11 * k, x - w * 0.7, top + 12 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w, top + 3 * k); ctx.bezierCurveTo(x + w + 6 * k, top + 3 * k, x + w + 5 * k, top + 11 * k, x + w * 0.7, top + 12 * k); ctx.stroke();
    cupPath(x, y, k, big); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = lost ? "#000" : "#2A1A02"; ctx.stroke();
    // rim ellipse and a hard specular streak
    ctx.fillStyle = lost ? "#2A2224" : "#FFE7A3"; ctx.beginPath(); ctx.ellipse(x, top, w, 1.3 * k, 0, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a * (lost ? 0.15 : 0.7);
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x - w * 0.45, top + 1.5 * k, 1.2 * k, 9 * k);
    ctx.globalAlpha = a * (lost ? 0.05 : 0.25); ctx.fillRect(x + w * 0.3, top + 2 * k, 0.6 * k, 6 * k);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a;
    if (lost) { ctx.strokeStyle = "#FF2E4D"; ctx.lineWidth = Math.max(1.5, k * 0.35); ctx.beginPath(); ctx.moveTo(x - 3 * k, top); ctx.lineTo(x + 1 * k, y - 6 * k); ctx.lineTo(x - 1 * k, y - 2 * k); ctx.lineTo(x + 3 * k, y + 3 * k); ctx.stroke(); }
    ctx.restore();
  }
  function drawPanScene(now) {
    if (!panScene) return;
    const T = now - panScene.t0, n = TROPHIES.length, slot = panScene.dur / n;
    const i0 = Math.min(n - 1, Math.floor(T / slot)), u = (T - i0 * slot) / slot;
    const travel = 0.35, f = i0 + (u < travel ? 0 : 0) , focus = u < travel && i0 > 0 ? i0 - 1 + EASE.inout(u / travel) : i0;
    const hold = u < travel ? 0 : (u - travel) / (1 - travel);
    // stage
    let g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, "#05040A"); g.addColorStop(0.62, "#140E0A"); g.addColorStop(0.72, "#2A1C10"); g.addColorStop(1, "#070506");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    const floorY = 520, spacing = 380, zoom = 1 + 0.06 * hold;
    // trophies, back to front; the one in focus is sharp, the rest go soft
    const drawT = (i, alphaMul) => {
      const d = i - focus, x = 640 + d * spacing * zoom; if (x < -300 || x > 1580) return;
      const tr = TROPHIES[i], lost = trophyState[i] !== "safe", sharp = Math.max(0, 1 - Math.abs(d)), k = (tr.big ? 13 : 12) * zoom * (0.82 + 0.18 * sharp);
      ctx.save(); ctx.globalAlpha = alphaMul;
      // spotlight cone from above
      ctx.globalCompositeOperation = "lighter";
      const sg = ctx.createLinearGradient(0, 0, 0, floorY);
      const sc = lost ? "255,60,80" : "255,236,190", flick = lost ? (0.5 + 0.5 * Math.random()) : 1;
      sg.addColorStop(0, `rgba(${sc},0)`); sg.addColorStop(1, `rgba(${sc},${0.22 * flick * (0.4 + 0.6 * sharp)})`);
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x - 20, 0); ctx.lineTo(x + 20, 0); ctx.lineTo(x + 150 * zoom, floorY); ctx.lineTo(x - 150 * zoom, floorY); ctx.closePath(); ctx.fill();
      const pool = ctx.createRadialGradient(x, floorY, 0, x, floorY, 170 * zoom);
      pool.addColorStop(0, `rgba(${sc},${0.25 * flick})`); pool.addColorStop(1, `rgba(${sc},0)`);
      ctx.fillStyle = pool; ctx.fillRect(x - 200 * zoom, floorY - 40, 400 * zoom, 80);
      ctx.globalCompositeOperation = "source-over";
      // pedestal
      const pw = 120 * zoom, ph = 70 * zoom, py = floorY - ph;
      const pg = ctx.createLinearGradient(x - pw / 2, 0, x + pw / 2, 0);
      pg.addColorStop(0, "#050505"); pg.addColorStop(0.45, "#1C1A1E"); pg.addColorStop(1, "#060606");
      ctx.fillStyle = pg; ctx.fillRect(x - pw / 2, py, pw, ph);
      ctx.fillStyle = "rgba(255,230,180,0.18)"; ctx.fillRect(x - pw / 2, py, pw, 2);
      // the cup and its reflection on the floor
      const cy = py - 12 * k;
      metalCup(x, cy, k, tr.big, lost, alphaMul);
      ctx.save(); ctx.translate(0, floorY * 2 + 4); ctx.scale(1, -1); metalCup(x, cy, k, tr.big, lost, 0.14 * alphaMul); ctx.restore();
      // nameplate
      ctx.font = `600 ${Math.round(15 * zoom)}px Oswald, Impact, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = lost ? "#FF4D63" : "#F5C542"; ctx.globalAlpha = (0.4 + 0.6 * sharp) * alphaMul;
      ctx.fillText(`${tr.y}  ${tr.n.toUpperCase()}`, x, py + ph * 0.5);
      ctx.restore();
    };
    withBlur(7, () => { for (let i = 0; i < n; i++) drawT(i, 1); });
    for (let i = 0; i < n; i++) { const a = 1 - Math.abs(i - focus) * 2.2; if (a > 0.02) drawT(i, a); }
    // floor sheen + golden dust in the light
    g = ctx.createLinearGradient(0, floorY, 0, 720); g.addColorStop(0, "rgba(7,5,6,0.2)"); g.addColorStop(1, "rgba(7,5,6,0.95)");
    ctx.fillStyle = g; ctx.fillRect(0, floorY + 2, 1280, 720 - floorY);
    ctx.globalCompositeOperation = "lighter";
    ctx.beginPath(); ctx.fillStyle = "#FFE7A3";
    for (const d of DUST) {
      d.y -= d.v * 0.016; d.x += Math.sin(now / 1400 + d.ph) * 0.2; if (d.y < -5) { d.y = 725; d.x = Math.random() * 1280; }
      const near = Math.max(0, 1 - Math.abs(d.x - 640) / 420);
      if (near > 0.2) { ctx.moveTo(d.x + d.r, d.y); ctx.arc(d.x, d.y, d.r, 0, 7); }
    }
    ctx.globalAlpha = 0.5; ctx.fill();
    // a glint running across the cup in focus
    const gx = 520 + 260 * ((now / 1300) % 1);
    ctx.globalAlpha = 0.18 * hold; ctx.fillStyle = "#FFFFFF";
    ctx.beginPath(); ctx.moveTo(gx, 150); ctx.lineTo(gx + 14, 150); ctx.lineTo(gx - 46, 470); ctx.lineTo(gx - 60, 470); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
  // full-screen comic panels: slam in, slow push, tear when a ball is lost
  function drawPanel(now) {
    if (!panel || !ok(IMG[panel.key])) return;
    const t = now - panel.t0, u = clamp(t / panel.dur, 0, 1), im = IMG[panel.key];
    if (panel.kind === "vortex") { drawVortex(now, im, t); return; }
    const slam = panel.kind === "slam" ? 1 + 0.12 * Math.pow(1 - clamp(t / 180, 0, 1), 3) : 1;
    const push = 1.02 + 0.07 * EASE.inout(u);
    const pan = panel.kind === "panL" ? -26 * u : panel.kind === "panR" ? 26 * u : 0;
    const hx = Math.sin(now / 410) * 2.2 + Math.sin(now / 173) * 0.8, hy = Math.cos(now / 530) * 1.8 + Math.sin(now / 211) * 0.7;
    const sc = push * slam, w = 1280 * sc, h = 720 * sc, x = 640 - w / 2 + pan + hx, y = 360 - h / 2 + hy;
    const blurIn = Math.max(0, 1 - t / 320), blurOut = Math.max(0, (u - 0.9) / 0.1), bl = Math.max(blurIn * 14, blurOut * 10);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 1280, 720);
    withBlur(bl, () => drawPanelArt(now, t, u, im, x, y, w, h), () => { ctx.translate(640, 360); ctx.rotate(Math.sin(now / 2400) * 0.006 + (panel.kind === "panL" ? -0.004 : 0.004) * u); ctx.translate(-640, -360); });
    drawPanelFx(now, u);
  }
  // VHS: scanlines and grain, baked once
  let vhsLines = null; const vhsNoise = [];
  function vhsAssets() {
    if (vhsLines) return;
    vhsLines = document.createElement("canvas"); vhsLines.width = 1280; vhsLines.height = 720;
    const g = vhsLines.getContext("2d"); g.fillStyle = "rgba(0,0,0,0.22)";
    for (let y = 0; y < 720; y += 3) g.fillRect(0, y, 1280, 1);
    for (let n = 0; n < 3; n++) {
      const c = document.createElement("canvas"); c.width = 320; c.height = 180; const x = c.getContext("2d"), d = x.createImageData(320, 180);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() < 0.5 ? 26 : 0; }
      x.putImageData(d, 0, 0); vhsNoise.push(c);
    }
  }
  function drawVHS(now, t, im, x, y, w, h) {
    vhsAssets();
    const src = IMG[panel.key + "_bw"] || im;
    // vertical hold slips as the tape catches, then settles
    const roll = t < 260 ? (1 - t / 260) * 90 : 0;
    ctx.drawImage(src, x, y + roll, w, h);
    if (roll) ctx.drawImage(src, x, y + roll - h, w, h);
    // ghosting: a faint copy a few pixels right
    ctx.globalAlpha = 0.16; ctx.drawImage(src, x + 5, y + roll, w, h); ctx.globalAlpha = 1;
    // tracking errors: bands of the picture torn sideways
    const seed = Math.floor(now / 90), rnd = i => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
    const bands = rnd(0) < 0.55 ? 1 + Math.floor(rnd(1) * 3) : 0;
    for (let i = 0; i < bands; i++) {
      const sy = rnd(i + 2) * 700, sh = 6 + rnd(i + 5) * 34, dx = (rnd(i + 9) - 0.5) * 70;
      ctx.drawImage(src, 0, sy * src.height / 720, src.width, sh * src.height / 720, x + dx, y + sy * h / 720, w, sh * h / 720);
      ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(0, y + sy * h / 720, 1280, 1.5);
    }
    // the rolling bright bar and the grain
    const by = ((now / 7) % 900) - 120, bg = ctx.createLinearGradient(0, by, 0, by + 90);
    bg.addColorStop(0, "rgba(255,255,255,0)"); bg.addColorStop(0.5, "rgba(255,255,255,0.07)"); bg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = bg; ctx.fillRect(0, by, 1280, 90);
    ctx.drawImage(vhsNoise[Math.floor(now / 50) % 3], 0, 0, 1280, 720);
    ctx.drawImage(vhsLines, 0, 0);
    // the bottom edge of a worn tape: a band of jitter
    ctx.drawImage(src, 0, src.height * 0.965, src.width, src.height * 0.035, x + (rnd(20) - 0.5) * 24, y + h * 0.965, w, h * 0.035);
    // camcorder overlay
    ctx.font = "600 26px 'Courier New', monospace"; ctx.textBaseline = "top"; ctx.textAlign = "right";
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillText("\u25B6 PLAY", 1243, 37); ctx.fillStyle = "#F2F4F8"; ctx.fillText("\u25B6 PLAY", 1240, 34);
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillText(panel.vhs, 1243, 689); ctx.fillStyle = "#F2F4F8"; ctx.fillText(panel.vhs, 1240, 686);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  }
  function drawPanelArt(now, t, u, im, x, y, w, h) {
    if (panel.kind === "flicker") {   // a dying bulb over the frozen moments
      const f = Math.sin(now / 37) * Math.sin(now / 91) > 0.55 ? 0.55 : 1;
      ctx.globalAlpha = f;
    }
    if (panel.vhs && !(panel.tear && t > 1100)) { drawVHS(now, t, im, x, y, w, h); ctx.globalAlpha = 1; return; }
    if (panel.vhs) im = IMG[panel.key + "_bw"] || im;
    if (panel.tear && t > 1100) {
      const k = smooth((t - 1100) / 700), off = k * 70;
      const jag = [[620, 0], [660, 90], [610, 190], [670, 300], [600, 420], [665, 540], [615, 640], [650, 720]];
      for (const side of [-1, 1]) {
        ctx.save(); ctx.beginPath();
        if (side < 0) { ctx.moveTo(0, 0); jag.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(0, 720); }
        else { ctx.moveTo(1280, 0); jag.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(1280, 720); }
        ctx.closePath(); ctx.translate(side * off, side * off * 0.15); ctx.rotate(side * k * 0.03); ctx.clip();
        ctx.drawImage(im, x, y, w, h);
        ctx.fillStyle = `rgba(90,0,16,${0.45 * k})`; ctx.fillRect(-100, -100, 1480, 920);
        ctx.restore();
      }
      polyline(jag.map(p => [p[0], p[1]]), 4, "#FF2E4D", 1 - k * 0.6);
    } else ctx.drawImage(im, x, y, w, h);
    if (panel.key === "panel_a1") {   // the night outside the window: rain falling, then hanging still
      ctx.save(); ctx.beginPath();
      const kx = w / 480, ky = h / 270;
      for (const [px0, py0, px1, py1] of [[153, 33, 272.5, 122.5], [277.5, 33, 397, 122.5], [153, 127.5, 272.5, 217], [277.5, 127.5, 397, 217]])
        ctx.rect(x + px0 * kx, y + py0 * ky, (px1 - px0) * kx, (py1 - py0) * ky);
      ctx.clip();
      if (mode === "prologue" && proPhase === "freeze") drawFrozenRain(now); else drawRain(lastDt);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function drawPanelFx(now, u) {
    // drifting dust in front of every panel so nothing is ever a still
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    for (let i = 0; i < (lowQ ? 16 : 40); i++) {
      const px = (i * 131 + now / (18 + i % 7)) % 1300 - 10, py = (i * 97 + Math.sin(now / 900 + i) * 30 + now / (60 + i % 5)) % 740 - 10;
      const r = 0.8 + (i % 3) * 0.7; ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, 7);
    }
    ctx.globalAlpha = 0.14; ctx.fill(); ctx.globalAlpha = 1;
    if (u > 0.85) { ctx.fillStyle = `rgba(0,0,0,${(u - 0.85) / 0.15 * 0.6})`; ctx.fillRect(0, 0, 1280, 720); }
  }

  // rain that slows down and hangs in the air
  const FROZEN = Array.from({ length: 220 }, () => ({ x: Math.random() * 1280, y: Math.random() * 760, z: 0.3 + Math.random() * 0.7 }));
  function drawFrozenRain(now) {
    const t = (now - proPhaseT0) / 1000, v = Math.max(0, 1 - t / 1.6);
    ctx.strokeStyle = "#DDEBFF"; ctx.lineCap = "round";
    for (const d of FROZEN) {
      d.y += 1500 * d.z * v * 0.016; d.x -= 330 * d.z * v * 0.016;
      if (d.y > 760) { d.y = -20; d.x = Math.random() * 1300; }
      const len = 4 + (16 + 26 * d.z) * v;              // streaks shrink to beads as they stop
      ctx.globalAlpha = 0.35 + 0.45 * d.z; ctx.lineWidth = (0.8 + 1.6 * d.z) * (1 + (1 - v) * 0.8);
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + len * 0.22, d.y - len); ctx.stroke();
      if (v < 0.2) { ctx.globalAlpha = 0.25 * (1 - v); ctx.beginPath(); ctx.arc(d.x, d.y, 2.4 * d.z, 0, 7); ctx.fillStyle = "#EAF6FF"; ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  // the room is pulled into a spiral and he is gone
  function drawVortex(now, im, t) {
    const u = clamp((t - 3000) / 2400, 0, 1), e = Math.pow(u, 2.2);
    const cx = 507, cy = 470, sc = 1 + e * 5.5;           // the camera rushes into his back
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 1280, 720);
    const m = smooth(u), tx = lerp(cx, 640, m), ty = lerp(cy, 430, m);   // his back slides to centre frame
    const pushAt = (img, k, a) => {
      const S = sc * k; ctx.globalAlpha = a;
      ctx.drawImage(img, tx - cx * S, ty - cy * S, 1280 * S, 720 * S);
    };
    pushAt(im, 1, 1);
    // zoom blur: a few soft copies trailing outward, no rotation
    const echo = soft(panel.key, im, 6), N = lowQ ? 2 : 4;
    if (echo) for (let k = 1; k <= N; k++) pushAt(echo, 1 + 0.05 * k * (0.3 + e * 2), 0.22 * (0.4 + e));
    ctx.globalAlpha = 1;
    // the light takes him: green-white from the centre, to full white
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 160 + e * 1100);
    g.addColorStop(0, `rgba(240,255,248,${0.95 * e})`); g.addColorStop(0.45, `rgba(170,255,226,${0.45 * e})`); g.addColorStop(1, "rgba(159,255,224,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    if (u > 0.82) { ctx.fillStyle = `rgba(255,255,255,${(u - 0.82) / 0.18})`; ctx.fillRect(0, 0, 1280, 720); }
    trauma = Math.max(trauma, 0.15 + 0.35 * e);
  }

  // ---------- title bolt ----------
  const tb = $("titleBolt").getContext("2d");
  setInterval(() => {
    if (mode !== "title") return;
    tb.clearRect(0, 0, 300, 24);
    const pts = [[2, 12]]; for (let i = 1; i < 14; i++) pts.push([2 + 294 * i / 14, 12 + (Math.random() * 2 - 1) * 7]); pts.push([296, 12]);
    for (const [w, c, a] of [[6.6, "#FFD54A", 0.22], [2.6, "#FFD54A", 0.95], [1, "#fff", 1]]) {
      tb.globalAlpha = a; tb.strokeStyle = c; tb.lineWidth = w; tb.beginPath(); pts.forEach((p, i) => i ? tb.lineTo(p[0], p[1]) : tb.moveTo(p[0], p[1])); tb.stroke();
    }
    tb.globalAlpha = 1;
  }, 140);
  let titleFlash = null;
  const titleCrowd = { full: true, next: performance.now() + 4200, glitch: 0 };
  function updateTitleCrowd(now) {
    if (now > titleCrowd.next) { titleCrowd.glitch = now; titleCrowd.next = now + (titleCrowd.full ? 3000 : 4600); titleCrowd.flipAt = now + 220; }
    if (titleCrowd.flipAt && now > titleCrowd.flipAt) { titleCrowd.full = !titleCrowd.full; titleCrowd.flipAt = 0; }
    // during the glitch it stutters between the two
    if (titleCrowd.glitch && now - titleCrowd.glitch < 420 && Math.random() < 0.3) titleCrowd.full = !titleCrowd.full;
  }
  function drawTitleGlitch(now) {
    const gt = now - titleCrowd.glitch; if (!titleCrowd.glitch || gt > 420) return;
    const k = 1 - gt / 420;
    for (let i = 0; i < 7; i++) {          // bands of the picture torn sideways
      const y = Math.random() * 700, h = 6 + Math.random() * 46, dx = (Math.random() - 0.5) * 90 * k;
      ctx.drawImage(cv, 0, y * cv.height / 720, cv.width, h * cv.height / 720, dx, y, 1280, h);
    }
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.18 * k;   // colour split
    ctx.drawImage(cv, -8 * k, 0, 1280, 720); ctx.fillStyle = "rgba(255,0,60,0.08)"; ctx.fillRect(0, 0, 1280, 720);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = `rgba(255,255,255,${0.06 * k})`; for (let y = 0; y < 720; y += 4) ctx.fillRect(0, y, 1280, 1);
  }
  setInterval(() => {
    if (mode !== "title" || Math.random() > 0.55) return;
    const big = Math.random() < 0.45;
    lightning.push({ t0: performance.now(), x0: 80 + Math.random() * 1120, x1: 120 + Math.random() * 1040, y1: 90 + Math.random() * 80, big });
    titleFlash = { t0: performance.now(), big, dbl: Math.random() < 0.5 };
    if (unlocked) thunder(0.3 + Math.random() * 0.8, big ? 0.85 : 0.5);
  }, 2600);

  // ================= main loop =================
  let lastNow = performance.now(), lastDt = 0.016;
  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = now - lastNow, dt = Math.min(0.05, rawDt / 1000); lastNow = now; lastDt = dt;
    if (rawDt < 200 && !document.hidden) {
      fpsMeter.ema += (rawDt - fpsMeter.ema) * 0.05;
      if (QUAL === "auto" && !lowQ) {
        fpsMeter.slow = fpsMeter.ema > 24 ? fpsMeter.slow + 1 : Math.max(0, fpsMeter.slow - 2);
        if (fpsMeter.slow > 120) { lowQ = true; makeBlurBuffers(); for (const k in softCache) delete softCache[k]; }
      }
    }
    if (!$("debug").classList.contains("hidden")) bars();
    $("hud").style.opacity = panel || panScene ? 0 : 1;

    if (mode === "prologue") updatePrologue(now);
    if (mode === "match") {
      syncClock();
      const sT = songNow();
      while (evIdx < events.length && events[evIdx].t <= sT) { const e = events[evIdx++]; try { e.fn(); } catch (err) { console.error(err); } }
      while (pev.length && pev[0].t <= now) { const e = pev.shift(); try { e.fn(); } catch (err) { console.error(err); } }
      if (del && !del.resolved) {
        if (!Detector.swinging && now > del.arrive + DIFF[diff].win * LATE + 80) resolve(0, "No shot", null);
        if (now > del.arrive + 1700) resolve(0, "No shot", null);
      }
    }

    const ease = (v, t, r) => v + (t - v) * Math.min(1, dt * r);
    domain = ease(domain, domainTarget, 1.5); rain = ease(rain, mode === "prologue" ? 0.85 : mode === "title" ? 0.4 : rainTarget, 0.8); dawn = ease(dawn, dawnTarget, 0.6);
    bowlerVis = ease(bowlerVis, bowlerVisTarget, 3); heroVis = ease(heroVis, heroVisTarget, 1.5); awake = ease(awake, awakeTarget, awakeRate);
    toneMix = ease(toneMix, toneMixTarget, 0.8); sixWash = ease(sixWash, 0, 1.2); auraFlicker = ease(auraFlicker, 0, 0.9);
    if (toneTarget) tone = tone.map((c, i) => ease(c, toneTarget[i], 0.7));

    if (tiltAnim) {
      const u = clamp((now - tiltAnim.t0) / tiltAnim.dur, 0, 1); tiltY = lerp(tiltAnim.from, tiltAnim.to, EASE.inout(u));
      if (u >= 1) tiltAnim = null;
    }
    sunUp += (sunUpTarget - sunUp) * Math.min(1, dt * 0.45);
    if (camAnim) {
      const u = clamp((now - camAnim.t0) / camAnim.dur, 0, 1), e = EASE[camAnim.kind](u);
      cam.x = lerp(camAnim.f.x, camAnim.t.x, e); cam.y = lerp(camAnim.f.y, camAnim.t.y, e); cam.z = lerp(camAnim.f.z, camAnim.t.z, e);
      if (u >= 1) camAnim = null;
    }
    trauma = Math.max(0, trauma - dt * 1.4);
    let push = 1;
    if (del && mode === "match") {
      const tau = (now - del.release) / del.flight;
      if (tau > 0.4 && tau < 1.6 && !(res && res.out === 6)) push = 1 + 0.08 * smooth((tau - 0.4) / 0.6) * (tau > 1 ? Math.max(0, 1 - (tau - 1) * 2) : 1);
    }
    const tS = now / 1000;
    mouse.sx = ease(mouse.sx, mode === "title" ? (mouse.x - 640) * 0.04 : 0, 3);
    mouse.sy = ease(mouse.sy, mode === "title" ? (mouse.y - 360) * 0.03 : 0, 3);
    const camX = cam.x + Math.sin(tS * 0.35) * 6 + mouse.sx, camY = cam.y + Math.sin(tS * 0.27) * 3 + mouse.sy, camZ = cam.z * push;
    const t2 = trauma * trauma;
    dof += (dofTarget - dof) * Math.min(1, dt * 3);
    const layer = (depth, fn, blurMe) => {
      const sc = 1.04 * (1 + (camZ - 1) * depth), mx = 640 * (1 - 1 / sc), my = 360 * (1 - 1 / sc);
      const dx = clamp(camX * depth, -mx, mx), dy = clamp(camY * depth, -my, my);
      const cam_ = () => { ctx.translate(640, 360); ctx.scale(sc, sc); ctx.translate(-640 - dx, -360 - dy); };
      if (blurMe && dof > 0.05) { withBlur(dof * 7, fn, cam_); return; }
      ctx.save(); cam_(); fn(); ctx.restore();
    };

    ctx.save();
    ctx.fillStyle = "#07060F"; ctx.fillRect(0, 0, 1280, 720);
    if (t2 > 0.001) { ctx.translate(640, 360); ctx.rotate((Math.random() - 0.5) * 0.05 * t2); ctx.translate(-640 + (Math.random() - 0.5) * 36 * t2, -360 + (Math.random() - 0.5) * 36 * t2); }
    const inStadium = mode !== "prologue" && !panScene;
    if (inStadium) {
      const blurBg = dof > 0.05, blurGround = blurBg && dofMode === "hero";
      // layers that share the same focus are blurred together, in one pass
      const L_sky = () => {
        if (sunUp < 0.99) { ctx.globalAlpha = 1 - sunUp * 0.92; draw(IMG.sky); ctx.globalAlpha = 1; }
        drawLightning(now);
        if (sunUp > 0.01) {
          // dawn sky over the roofline, and the sun coming up behind the far stands
          const dg = ctx.createLinearGradient(0, -900, 0, 240);
          dg.addColorStop(0, "rgba(14,20,48,0)"); dg.addColorStop(0.55, "rgba(70,46,96,0.85)"); dg.addColorStop(0.82, "rgba(196,92,84,0.9)"); dg.addColorStop(1, "rgba(250,170,96,0.95)");
          ctx.globalAlpha = sunUp; ctx.fillStyle = dg; ctx.fillRect(-200, -900, 1680, 1150); ctx.globalAlpha = 1;
          const sx = 640, sy = -95 + (1 - sunUp) * 90;
          ctx.globalCompositeOperation = "lighter";
          for (const [r, al, c] of [[700, 0.25, "255,150,90"], [300, 0.4, "255,196,130"], [110, 0.7, "255,232,190"]]) {
            const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(${c},${al * sunUp})`); g.addColorStop(1, `rgba(${c},0)`);
            ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
          }
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = sunUp; ctx.fillStyle = "#FFF2D8"; ctx.beginPath(); ctx.arc(sx, sy, 46, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
          // slow god rays fanning out from behind the roof, and a thin anamorphic flare through the sun
          ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(sx, sy); ctx.rotate(now / 40000);
          for (let i = 0; i < 14; i++) {
            const ang = (i / 14) * Math.PI * 2, w = 0.05 + ((i * 37) % 5) * 0.018, len = 900;
            const rg = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
            rg.addColorStop(0, `rgba(255,220,170,${0.07 * sunUp})`); rg.addColorStop(1, "rgba(255,220,170,0)");
            ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, len, ang - w, ang + w); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
          const fl = ctx.createLinearGradient(sx - 700, 0, sx + 700, 0);
          fl.addColorStop(0, "rgba(255,200,150,0)"); fl.addColorStop(0.5, `rgba(255,236,210,${0.4 * sunUp})`); fl.addColorStop(1, "rgba(255,200,150,0)");
          ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = fl; ctx.fillRect(sx - 700, sy - 1.5, 1400, 3); ctx.globalAlpha = 0.3; ctx.fillRect(sx - 700, sy - 9, 1400, 18);
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
        }
      };
      const L_stands = () => {
        const rim = x => { const t = (x - 640) / 640; return 50 - 46 * t * t; };
        if (sunUp > 0.01) {
          // BEHIND the stadium: the sunrise glowing round the roofline, and the floodlight towers
          ctx.save(); ctx.globalCompositeOperation = "lighter";
          const hg = ctx.createRadialGradient(640, 10, 0, 640, 10, 760);
          hg.addColorStop(0, `rgba(255,214,160,${0.5 * sunUp})`); hg.addColorStop(0.4, `rgba(255,170,110,${0.18 * sunUp})`); hg.addColorStop(1, "rgba(255,150,100,0)");
          ctx.fillStyle = hg; ctx.fillRect(-200, -400, 1680, 520);
          ctx.restore();
          ctx.globalAlpha = sunUp; ctx.fillStyle = "#1A0F14";
          for (const tx of [150, 1130]) {
            const ty = rim(tx) - 30;
            ctx.fillRect(tx - 4, ty - 150, 8, 154); ctx.fillRect(tx - 34, ty - 176, 68, 30);
          }
          ctx.globalAlpha = 1;
        }
        draw(IMG.stands); if (mode !== "title" || titleCrowd.full) { drawFans(now); drawPosters(now); }
        if (sunUp > 0.01) {
          // IN FRONT of the sky (never over the stands): the roof skyline sitting on top of the stands,
          // uneven like a real stadium: canopy sections of different heights, light rigs on masts
          const top = x => {
            const seg = Math.floor((x + 400) / 120), hs = [26, 58, 18, 44, 70, 30, 52, 16, 62, 36, 48];
            return rim(x) - hs[(seg % hs.length + hs.length) % hs.length];
          };
          ctx.globalAlpha = sunUp; ctx.fillStyle = "#1A0F14";
          ctx.beginPath(); ctx.moveTo(-200, rim(-200) + 3);
          for (let x = -200; x <= 1480; x += 10) ctx.lineTo(x, top(x));
          for (let x = 1480; x >= -200; x -= 20) ctx.lineTo(x, rim(x) + 3);
          ctx.closePath(); ctx.fill();
          for (let x = -120; x <= 1400; x += 120) {      // masts with light rigs between the sections
            const mx = x + 60, my = top(mx);
            ctx.fillRect(mx - 1.5, my - 26, 3, 27); ctx.fillRect(mx - 9, my - 32, 18, 7);
          }
          // a thin line of sun along the skyline's top edge
          ctx.strokeStyle = "rgba(255,214,160,0.85)"; ctx.lineWidth = 1.4; ctx.beginPath();
          for (let x = -200; x <= 1480; x += 10) x === -200 ? ctx.moveTo(x, top(x)) : ctx.lineTo(x, top(x));
          ctx.stroke(); ctx.globalAlpha = 1;
          // the sun's bloom spilling over the roof edge, as a lens sees it facing into a sunrise
          ctx.save(); ctx.globalCompositeOperation = "lighter";
          const sp = ctx.createLinearGradient(0, -60, 0, 50);
          sp.addColorStop(0, "rgba(255,200,140,0)"); sp.addColorStop(0.55, `rgba(255,206,150,${0.3 * sunUp})`); sp.addColorStop(1, "rgba(255,200,140,0)");
          ctx.fillStyle = sp; ctx.fillRect(-200, -60, 1680, 110); ctx.restore();
        }
      };
      const L_tro = () => { if (mode !== "title") drawSkyTrophies(now); };
      const L_ground = () => {
        draw(IMG.ground);
        umpA += ((umpAtPost ? 1 : 0) - umpA) * Math.min(1, dt * 1.3);
        if (umpA > 0.01) { const fl = umpAtPost || umpA > 0.95 ? 1 : (Math.random() < 0.25 ? 0.2 : 1); ctx.globalAlpha = umpA * fl; draw(IMG.ump); ctx.globalAlpha = 1; }
        drawEyes(now); drawFog(now);
      };
      const L_play = () => { if (mode === "match") { drawBowler(now, dt); if (del) drawDelivery(now); if (res) drawResult(now); } };
      const back = () => { layer(0.12, L_sky); layer(0.4, L_stands); layer(0.25, L_tro); };
      const front = () => { layer(1, L_ground); layer(1, L_play); };
      const dawnSky = () => {
        const full = ctx.createLinearGradient(0, -200, 0, 720);
        full.addColorStop(0, lerpHex("#04060E", "#1A1E46", sunUp)); full.addColorStop(0.35, lerpHex("#07060F", "#4A3466", sunUp));
        full.addColorStop(0.6, lerpHex("#0B1226", "#B45A58", sunUp)); full.addColorStop(1, lerpHex("#0B1226", "#F0A060", sunUp));
        ctx.fillStyle = full; ctx.fillRect(0, 0, 1280, 720);
        // the sun's bloom high behind him, so even the close-ups have it
        const sb = ctx.createRadialGradient(640, 40, 0, 640, 40, 520);
        sb.addColorStop(0, `rgba(255,236,200,${0.55 * sunUp})`); sb.addColorStop(0.3, `rgba(255,190,130,${0.25 * sunUp})`); sb.addColorStop(1, "rgba(255,170,110,0)");
        ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = sb; ctx.fillRect(120, -480, 1040, 1040); ctx.globalCompositeOperation = "source-over";
        // long dawn clouds, undersides catching the sun, drifting slowly
        for (const c of DAWN_CLOUDS) {
          const x = ((c.x + now * c.v / 1000) % 1700) - 210, y = c.y;
          const g = ctx.createLinearGradient(0, y - c.h, 0, y + c.h);
          g.addColorStop(0, `rgba(120,80,130,${0.0})`); g.addColorStop(0.45, `rgba(150,96,140,${0.55 * sunUp * c.a})`);
          g.addColorStop(0.8, `rgba(255,170,120,${0.75 * sunUp * c.a})`); g.addColorStop(1, `rgba(255,214,160,0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, c.w, c.h, 0, 0, 7); ctx.fill();
          ctx.fillStyle = `rgba(255,226,180,${0.35 * sunUp * c.a})`; ctx.fillRect(x - c.w * 0.7, y + c.h * 0.55, c.w * 1.4, 1.2);
        }
        // a few birds crossing the morning
        ctx.strokeStyle = `rgba(30,18,24,${0.8 * sunUp})`; ctx.lineWidth = 1.6; ctx.lineCap = "round";
        for (const b of DAWN_BIRDS) {
          const t = (now / 1000 + b.ph) % 26, x = -60 + t * b.v, y = b.y + Math.sin(t * 0.7 + b.ph) * 10, f = Math.sin(now / 140 + b.ph * 5) * 3;
          if (x > 1340) continue;
          ctx.beginPath(); ctx.moveTo(x - b.s, y - f); ctx.quadraticCurveTo(x - b.s * 0.4, y - 2, x, y + 1); ctx.quadraticCurveTo(x + b.s * 0.4, y - 2, x + b.s, y - f); ctx.stroke();
        }
            };
      if (sunUp > 0.01) { if (dof > 0.05) withBlur(dof * 7, dawnSky); else dawnSky(); }
      if (tiltY > 1 && sunUp < 0.99) {
        // the sky above the stadium image, continuing up
        const top = ctx.createLinearGradient(0, 0, 0, tiltY);
        top.addColorStop(0, "#04060E"); top.addColorStop(1, "#07060F");
        ctx.globalAlpha = 1 - sunUp; ctx.fillStyle = top; ctx.fillRect(0, 0, 1280, tiltY + 2); ctx.globalAlpha = 1;
        ctx.fillStyle = "#E8F0FF";
        for (const [x, y, r] of DAWN_STARS) { const yy = ((y * 0.5 + tiltY * 0.3) % 760); if (yy < tiltY) { ctx.globalAlpha = 0.5 * (1 - sunUp); ctx.fillRect(x, yy, r, r); } }
        ctx.globalAlpha = 1;
      }
      ctx.save(); ctx.translate(0, tiltY);
      if (blurGround) withBlur(dof * 7, () => { back(); front(); });
      else if (blurBg) { withBlur(dof * 7, back); front(); }
      else { back(); front(); }
      ctx.restore();
      layer(0.25, () => drawSun(now));
      if (mode === "title") {
        ctx.fillStyle = "rgba(4,8,14,0.30)"; ctx.fillRect(-40, -40, 1360, 800);
        layer(0.3, () => { const bk = bokeh(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.9 + 0.1 * Math.sin(now / 1700); ctx.drawImage(bk, -60, -40); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; });
        layer(0.5, () => {
          const bx = TITLE.heroX, by = 200;
          ctx.globalCompositeOperation = "lighter";
          let bg = ctx.createRadialGradient(bx, by, 0, bx, by, 520);   // warm gold behind his head, teal around it
          bg.addColorStop(0, "rgba(255,214,120,0.42)"); bg.addColorStop(0.28, "rgba(255,170,60,0.16)"); bg.addColorStop(0.55, "rgba(60,200,180,0.10)"); bg.addColorStop(1, "rgba(60,200,180,0)");
          ctx.fillStyle = bg; ctx.fillRect(bx - 520, by - 520, 1040, 1040);
          // a floodlight flare: one thin anamorphic line across the frame behind the words
          const fl = ctx.createLinearGradient(0, 0, 1280, 0);
          fl.addColorStop(0, "rgba(120,220,255,0)"); fl.addColorStop(0.6, "rgba(220,245,255,0.55)"); fl.addColorStop(1, "rgba(120,220,255,0)");
          ctx.fillStyle = fl; ctx.globalAlpha = 0.8 + 0.2 * Math.sin(now / 900); ctx.fillRect(-100, 120, 1480, 2); ctx.globalAlpha = 0.25; ctx.fillRect(-100, 112, 1480, 18); ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
          drawTitleWords(now);
        });
      }
      ctx.save(); ctx.translate(0, tiltY);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
      if ((mode === "match" && heroVis > 0.02) || mode === "title") layer(1.5, () => drawHero(now));
      ctx.restore();
      // the last ball: his eyes, huge and faint over the stadium, burning red, breathing with the beat
      if (mode === "match" && ballIdx === 6 && del && !del.resolved) {
        const sT = songNow(), bp = ((sT - BEAT0) / BEAT) % 1, pulse = 0.55 + 0.45 * Math.exp(-bp * 3.5);
        const run = clamp((now - del.runStart) / 1500, 0, 1), a = (0.3 + 0.35 * run) * pulse;
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        for (const ex of [540, 740]) {
          const g = ctx.createRadialGradient(ex, 215, 0, ex, 215, 70); g.addColorStop(0, `rgba(210,228,224,${0.22 * a})`); g.addColorStop(1, "rgba(210,228,224,0)");
          ctx.fillStyle = g; ctx.fillRect(ex - 60, 155, 120, 120);
          ctx.globalAlpha = a * 0.7; ctx.fillStyle = "#8FA29D";
          ctx.beginPath(); ctx.moveTo(ex - 58, 215); ctx.quadraticCurveTo(ex, 199, ex + 58, 215); ctx.quadraticCurveTo(ex, 221, ex - 58, 215); ctx.fill();
          ctx.globalAlpha = a; ctx.fillStyle = "#FFF4EE";
          ctx.beginPath(); ctx.moveTo(ex - 38, 214.5); ctx.quadraticCurveTo(ex, 206, ex + 38, 214.5); ctx.quadraticCurveTo(ex, 217, ex - 38, 214.5); ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      }
      // the seventh: from the bat it goes up and away, faster and faster, never coming down.
      // World coordinates (the stadium's); the camera tilt follows once it nears the top of the frame.
      if (ballUp) {
        const T = (now - ballUp.t0) / 1000;
        if (T < 4.6) {
          const wy = ballUp.y0 - (560 * T + 260 * T * T), wx = lerp(ballUp.x0, 640, smooth(T / 1.1)), r = Math.max(6, 22 * Math.exp(-T * 0.6));
          ballUp.hist.push([wx, wy, r]); if (ballUp.hist.length > 16) ballUp.hist.shift();
          const fl = clamp((T - 3.1) / 0.5, 0, 1), fade = 1 - clamp((T - 3.8) / 0.7, 0, 1);
          ctx.save(); ctx.translate(0, tiltY);
          layer(1, () => {      // same camera space as the pitch, so it leaves the bat exactly where the bat met it
            if (fade > 0) { goldTrail(ballUp.hist.map(h => [h[0], h[1], h[2]]), now); ctx.globalAlpha = fade; ball(wx, wy, r + fl * 3, now / 30); ctx.globalAlpha = 1; }
            if (fl > 0) {
              const g = ctx.createRadialGradient(wx, wy, 0, wx, wy, 40 + fl * 700); g.addColorStop(0, `rgba(255,252,240,${0.95 * fade})`); g.addColorStop(1, "rgba(255,240,210,0)");
              ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(wx - 800, wy - 800, 1600, 1600); ctx.globalCompositeOperation = "source-over";
            }
          });
          ctx.restore();
          // the camera: hold until the ball reaches the upper third, then keep it there
          if (!tiltAnim) {
            const sc1 = 1.04 * (1 + (camZ - 1)), my1 = 360 * (1 - 1 / sc1), dy1 = clamp(camY, -my1, my1);
            const screenY = (wy - 360 - dy1) * sc1 + 360;            // where the ball is on screen before the tilt
            const want = Math.max(0, 300 - screenY);                 // keep it in the upper part of the frame
            tiltY += (want - tiltY) * Math.min(1, dt * 12);
          }
          ballUp.topTilt = tiltY;
        } else ballUp = null;
      }
      if ((mode === "match" || mode === "practice") && fpvOn && heroVis < 0.05 && !panel && !$("stage").classList.contains("cine")) drawFpvBat(now, dt);
    }
    if (panScene) drawPanScene(now);
    drawPanel(now);
    if (!panel) drawConfetti(dt);
    if (!panel && !dawnScene && !(mode === "prologue" && proPhase === "log")) drawRain(dt);
    syncCaps();
    ctx.restore();

    // colour grade
    if (toneMix > 0.01 && !panel && !dawnScene) {
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = 0.55 * toneMix * (1 - dawn); ctx.fillStyle = `rgb(${tone.map(Math.round).join(",")})`; ctx.fillRect(0, 0, 1280, 720);
      ctx.globalCompositeOperation = "color"; ctx.globalAlpha = 0.12 * toneMix * (1 - dawn); ctx.fillRect(0, 0, 1280, 720);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    }
    if (sunUp > 0.01 && !panel && mode === "match") {
      ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = 0.22 * sunUp; ctx.fillStyle = "#FFB070"; ctx.fillRect(0, 0, 1280, 720);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    }
    if (dawn > 0.01 && !panel) {
      ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = 0.34 * dawn; ctx.fillStyle = "#E8A060"; ctx.fillRect(0, 0, 1280, 720);
      ctx.globalCompositeOperation = "saturation"; ctx.globalAlpha = 0.32 * dawn; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, 1280, 720);
      ctx.globalCompositeOperation = "multiply"; ctx.globalAlpha = 0.18 * dawn; ctx.fillStyle = "#5A4A3E"; ctx.fillRect(0, 0, 1280, 720);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 0.06 * dawn; ctx.fillStyle = "#FFE2B0"; ctx.fillRect(0, 0, 1280, 260); ctx.globalAlpha = 1;
    }
    if (sixWash > 0.01) { ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = 0.6 * sixWash; ctx.fillStyle = "#FFD54A"; ctx.fillRect(0, 0, 1280, 720); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
    const vg = ctx.createRadialGradient(640, 345, 380, 640, 345, 820);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, `rgba(0,0,0,${0.28 + 0.2 * domain * (1 - dawn) + 0.3 * dawn})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
    if (mode === "title") {
      const lg = ctx.createLinearGradient(0, 430, 0, 720); lg.addColorStop(0, "rgba(2,4,8,0)"); lg.addColorStop(1, "rgba(2,4,8,0.85)");
      ctx.fillStyle = lg; ctx.fillRect(0, 430, 1280, 290);
      ctx.save(); ctx.globalCompositeOperation = "lighter";   // a slow shaft of light from above
      const sx = TITLE.heroX + Math.sin(now / 4000) * 40, sg = ctx.createLinearGradient(0, 0, 0, 720);
      sg.addColorStop(0, "rgba(255,236,190,0.14)"); sg.addColorStop(1, "rgba(255,236,190,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(sx - 60, 0); ctx.lineTo(sx + 60, 0); ctx.lineTo(sx + 260, 720); ctx.lineTo(sx - 260, 720); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#E6FFF4";
      ctx.beginPath();
      for (let i = 0; i < (lowQ ? 30 : 60); i++) { const px = (i * 173 + now / (30 + i % 9)) % 1300, py0 = (i * 97 - now / (50 + i % 7)) % 760, py = py0 < 0 ? py0 + 760 : py0, r = 0.8 + (i % 3) * 0.6; ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, 7); }
      ctx.globalAlpha = 0.11; ctx.fill();
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if (lightsOut) {
      const lt = (now - lightsOut.t0) / 1000, banks = Math.min(4, Math.floor(lt / 0.6 + 0.0001) + (lt > 0.6 ? 0 : 0));
      let lvl = Math.min(1, [0, 0.3, 0.55, 0.78, 0.97][Math.min(4, Math.floor(lt / 0.6))] + (lt > 2.4 ? 0.03 : 0));
      if (lightsOut.flashT) { const ft = now - lightsOut.flashT; if (ft < 420) lvl *= ft < 60 ? 0.15 : ft < 110 ? 0.7 : ft < 170 ? 0.3 : 0.3 + 0.7 * (ft - 170) / 250; }
      ctx.fillStyle = `rgba(0,0,0,${lvl})`; ctx.fillRect(0, 0, 1280, 720);
    }
    if (mode === "title") { updateTitleCrowd(now); drawTitleGlitch(now); }
    if (mode === "title" && titleFlash) {
      // a lightning flash washes the whole stadium cold-white, sometimes a second flicker after
      const ft = now - titleFlash.t0, pk = titleFlash.big ? 0.42 : 0.24;
      let f = ft < 70 ? pk : ft < 140 ? pk * 0.25 : ft < 230 && titleFlash.dbl ? pk * 0.8 : Math.max(0, pk * 0.5 * (1 - (ft - 230) / 500));
      if (ft > 760) titleFlash = null;
      if (f > 0.01) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(200,220,255,${f})`; ctx.fillRect(0, 0, 1280, 720); ctx.globalCompositeOperation = "source-over"; }
    }
    if (mode === "summary") { ctx.fillStyle = "rgba(5,10,24,0.42)"; ctx.fillRect(0, 0, 1280, 720); }
    if (res && res.out === "W") { const t = now - res.t0; if (t < 900) { ctx.fillStyle = `rgba(200,20,40,${0.45 * (1 - t / 900)})`; ctx.fillRect(0, 0, 1280, 720); } }
  }

  window.__tloSkip = sec => { songStartPerf -= sec * 1000; };
  window.__tloSong = () => mode === "match" ? songNow() : -1;
  dofMode = "hero"; dof = 0.35; dofTarget = 0.35;
  showScreen(); updateHud();
  requestAnimationFrame(frame);
})();
