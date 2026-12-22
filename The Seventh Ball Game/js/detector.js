// detector.js - finds swings in the live stream and scores them
// against your recorded helicopter shots (positives) and, if you have
// them, your wrong shots (negatives).
(function () {
  // ---------- swing detection (same rules as the recorder) ----------
  const START_DPS = 250, END_DPS = 120, END_CALM_MS = 150;  // recorder uses 300 ms calm; shorter = faster result
  const PREROLL_MS = 300, MIN_LEN_MS = 150, MIN_PEAK = 300, MAX_SAMPLES = 400;

  const ring = [];          // last ~1 s of samples
  let active = null;        // samples of the swing in progress
  let calmSince = null;

  const Detector = {
    onSwingStart: null,     // function(tAbs)
    onSwing: null,          // function(swing)  swing = {samples, tStart, tPeak, features, ...}
    swinging: false
  };

  const mag = s => Math.hypot(s.gx, s.gy, s.gz);

  Detector.push = function (s) {
    ring.push(s);
    while (ring.length && s.t - ring[0].t > 1000) ring.shift();
    const w = mag(s);
    if (!active) {
      if (w > START_DPS) {
        active = ring.filter(r => s.t - r.t <= PREROLL_MS);
        calmSince = null;
        Detector.swinging = true;
        if (Detector.onSwingStart) Detector.onSwingStart(s.t);
      }
      return;
    }
    active.push(s);
    if (w < END_DPS) { if (calmSince === null) calmSince = s.t; }
    else calmSince = null;
    const done = (calmSince !== null && s.t - calmSince >= END_CALM_MS) || active.length >= MAX_SAMPLES;
    if (done) finish();
  };

  function finish() {
    const raw = active; active = null; calmSince = null; Detector.swinging = false;
    const t0 = raw[0].t;
    const data = raw.map(r => ({ t: r.t - t0, ax: r.ax, ay: r.ay, az: r.az, gx: r.gx, gy: r.gy, gz: r.gz }));
    let peak = 0, pi = 0;
    data.forEach((d, i) => { const w = mag(d); if (w > peak) { peak = w; pi = i; } });
    const above = data.filter(d => mag(d) > END_DPS);
    const len = above.length ? above[above.length - 1].t - above[0].t : 0;
    if (len < MIN_LEN_MS || peak < MIN_PEAK) return;   // a bump, not a swing
    const sw = { data, tStart: t0, tPeak: t0 + data[pi].t };
    sw.features = features(data);
    if (Detector.onSwing) Detector.onSwing(sw);
  }

  // ---------- features ----------
  // spin & radius use exactly the recorder's maths so live and recorded agree
  function features(D) {
    let travel = 0, pk = 0, pkI = 0; const W = [], A = [];
    D.forEach((s, i) => {
      const w = mag(s), a = Math.hypot(s.ax, s.ay, s.az);
      if (i) travel += w * (s.t - D[i - 1].t) / 1000;
      W.push(w); A.push(a);
      if (w > pk) { pk = w; pkI = i; }
    });
    const top = W.map((_, i) => i).sort((a, b) => W[b] - W[a]).slice(0, 8);
    const med = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
    const wp = med(top.map(i => W[i])) * Math.PI / 180, ap = med(top.map(i => A[i]));
    const r = pk > 400 ? Math.max(ap - 1, 0) * 9.81 / (wp * wp) * 100 : null;
    return { spin: travel, radius: r, peak: pk, pattern: pattern(D, D[pkI].t) };
  }

  // gyro X/Y/Z shape, 400 ms either side of the peak, 41 points, scaled to the sensor max
  const PAT_N = 41, PAT_SPAN = 400;
  function pattern(D, tPeak) {
    const out = [];
    for (const k of ["gx", "gy", "gz"]) {
      let j = 0;
      for (let i = 0; i < PAT_N; i++) {
        const t = tPeak - PAT_SPAN + (2 * PAT_SPAN) * i / (PAT_N - 1);
        if (t <= D[0].t || t >= D[D.length - 1].t) { out.push(0); continue; }
        while (j < D.length - 2 && D[j + 1].t < t) j++;
        const a = D[j], b = D[j + 1], f = (t - a.t) / ((b.t - a.t) || 1);
        out.push((a[k] + (b[k] - a[k]) * f) / 2000);
      }
    }
    return out;
  }

  // distance between two shapes, allowing a small time shift (±6 points = ±120 ms).
  // A left-hander's helicopter is the mirror image of a right-hander's: some gyro axes flip sign.
  // So every sign combination of the three axes is tried and the closest one counts.
  const SIGNS = [];
  for (let m = 0; m < 8; m++) SIGNS.push([m & 1 ? -1 : 1, m & 2 ? -1 : 1, m & 4 ? -1 : 1]);
  function patDist(p, q) {
    let best = Infinity;
    for (const sg of SIGNS) {
      for (let sh = -6; sh <= 6; sh++) {
        let sum = 0, n = 0;
        for (let ax = 0; ax < 3; ax++) {
          const s = sg[ax];
          for (let i = 0; i < PAT_N; i++) {
            const j = i + sh; if (j < 0 || j >= PAT_N) continue;
            const d = p[ax * PAT_N + i] - s * q[ax * PAT_N + j]; sum += d * d; n++;
          }
        }
        if (sum / n < best) best = sum / n;
      }
    }
    return best;
  }

  // ---------- library of recorded swings ----------
  const Lib = { pos: [], neg: [], ref: null };
  Detector.lib = Lib;

  Detector.setLibrary = function (pos, neg) {
    Lib.pos = pos.filter(s => s.data && s.data.length > 5).map(s => ({ f: features(s.data) }));
    Lib.neg = neg.filter(s => s.data && s.data.length > 5).map(s => ({ f: features(s.data) }));
    buildRef();
  };

  function buildRef() {
    const P = Lib.pos;
    if (!P.length) {          // no recordings yet: use the numbers from your first 9 helicopters
      Lib.ref = { spinLo: 634, spinHi: 836, rLo: 10, rHi: 14, dRef: 0.02, hasPattern: false };
      return;
    }
    const spins = P.map(p => p.f.spin), rs = P.map(p => p.f.radius).filter(r => r != null);
    let dRef = 0.02;
    if (P.length >= 2) {      // typical gap between one good swing and its closest other good swing
      const nn = P.map((a, i) => Math.min(...P.filter((_, j) => j !== i).map(b => patDist(a.f.pattern, b.f.pattern))));
      nn.sort((x, y) => x - y); dRef = Math.max(0.004, nn[nn.length >> 1]);
    }
    Lib.ref = {
      spinLo: Math.min(...spins), spinHi: Math.max(...spins),
      rLo: rs.length ? Math.min(...rs) : 10, rHi: rs.length ? Math.max(...rs) : 14,
      dRef, hasPattern: true
    };
  }
  buildRef();

  const band = (v, lo, hi, pad) => {          // 100 inside the band, falls away outside
    if (v == null) return 50;
    const d = v < lo ? lo - v : v > hi ? v - hi : 0;
    return 100 * Math.exp(-d / pad);
  };

  // ---------- the match score ----------
  Detector.score = function (f) {
    const R = Lib.ref;
    const sSpin = band(f.spin, R.spinLo, R.spinHi, Math.max(80, (R.spinHi - R.spinLo) * 0.4));
    const sRad = band(f.radius, R.rLo, R.rHi, Math.max(3, (R.rHi - R.rLo) * 0.5));
    let sPat = null, dPos = null, dNeg = null;
    if (R.hasPattern) {
      dPos = Math.min(...Lib.pos.map(p => patDist(f.pattern, p.f.pattern)));
      sPat = 100 * Math.exp(-Math.max(0, dPos - R.dRef) / (2 * R.dRef));
    }
    const total = sPat == null ? 0.5 * sSpin + 0.5 * sRad : 0.5 * sPat + 0.25 * sSpin + 0.25 * sRad;

    // with negatives: is this swing closer to a wrong shot than to a helicopter?
    let wrongShot = false;
    if (Lib.neg.length && Lib.pos.length) {
      const D = (a, b) => patDist(a.pattern, b.pattern) / R.dRef +
        Math.abs(a.spin - b.spin) / 200 + ((a.radius != null && b.radius != null) ? Math.abs(a.radius - b.radius) / 10 : 0);
      dPos = Math.min(...Lib.pos.map(p => D(f, p.f)));
      dNeg = Math.min(...Lib.neg.map(n => D(f, n.f)));
      wrongShot = dNeg < dPos;
    }
    return { total: Math.round(total), spin: Math.round(sSpin), radius: Math.round(sRad),
      pattern: sPat == null ? null : Math.round(sPat), wrongShot, dPos, dNeg };
  };

  Detector.features = features;
  window.Detector = Detector;
})();
