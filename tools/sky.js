/* The GERSL GitHub as a night scene. Every star in the sky is a star on GitHub, and every lit window is one commit.
   Counted in December 2026. Each group of stars takes the shape of what its tool does. */
(function () {
  'use strict';
  // name, stars, forks, language, research focus, what it does, paper number, [[months since May 2018, commits], ...]
  const TOOLS = [["Fmask4",190,60,"MATLAB","D","Masks clouds, cloud shadows and snow in Landsat and Sentinel-2 images.",31,[[0,26],[1,5],[2,1],[4,1],[8,2],[12,20],[13,3],[14,1],[15,1],[18,3],[22,20],[23,2],[24,7],[25,2],[28,1],[29,10],[30,1],[32,2],[33,3],[38,1],[39,2],[43,19],[44,19],[45,3],[52,2],[77,4],[78,1],[80,10],[81,1],[82,2],[83,1],[84,1],[89,1],[90,1]]],["Fmask",34,7,"Python","D","Version 5 of Fmask, in Python. It teaches a computer to see clouds, guided by physics.",109,[[89,14],[93,3],[94,2],[99,6],[101,2]]],["Tmask",5,2,"","D","Masks clouds, cloud shadows and snow from a time series of Landsat images.",9,[[0,2],[10,1],[12,1]]],["Cmask",9,2,"MATLAB","D","Finds cirrus clouds in Landsat 8 images from a time series of the Cirrus Band.",44,[[24,17],[27,17]]],["TRA",21,5,"C++, MATLAB","D","Time-series-based Reflectance Adjustment, to harmonize Landsat 8 and Sentinel-2.",34,[[17,3],[18,11]]],["TIF",12,2,"MATLAB","D","Time-series-based Image Fusion, from 30-meter Landsat to 10-meter Sentinel-2 grids.",93,[[57,1],[73,28],[74,55],[77,7],[81,5],[88,10],[89,3]]],["PyTIF",1,0,"Python","D","TIF in Python, for Harmonized Landsat and Sentinel-2 images. Still in development.",93,[[102,17]]],["Preprocessing-Tools",7,6,"MATLAB, Python","D","Corrects Landsat images for the view angle and for mountains.",27,[[12,8],[28,1],[29,1],[79,6]]],["L7Drift",1,0,"","D","What happened to Landsat 7 data when the satellite drifted from its orbit.",50,[[38,4],[39,2],[40,2],[44,13]]],["CCDC",109,39,"MATLAB","L","Continuous Change Detection and Classification of land cover, using all available Landsat data.",6,[[0,3],[1,30],[2,22],[3,2],[6,4],[9,3],[10,1],[11,2],[12,4],[17,3],[21,1],[22,1],[23,1],[27,2],[28,10],[38,12],[41,2],[77,1]]],["COLD",30,13,"MATLAB","L","COntinuous monitoring of Land Disturbance as new Landsat images are collected.",37,[[10,4],[11,3],[12,2],[27,2],[28,5],[34,6],[36,1],[57,2]]],["pycold",23,9,"C, Python","L","COLD in Python. No longer maintained: its page points to a newer package, pyxccd.",37,[[39,6],[40,26],[43,15],[44,21],[45,2],[46,5],[47,5],[48,5],[49,8],[50,12],[51,10],[52,69],[53,5],[54,14],[55,13],[56,18],[57,12],[58,3],[59,3],[61,7],[63,2],[65,1],[69,5],[74,13],[75,10],[76,1],[77,3],[78,1],[79,2],[81,3],[83,2],[87,1]]],["pycold-uconnhpc",0,1,"Shell","L","Scripts to run pycold on UConn’s computing cluster.",null,[[44,6],[45,2],[48,2],[49,1],[50,4],[51,3],[53,5]]],["NRT-MONITOR",11,4,"Fortran, MATLAB","L","Finds land disturbance in near real time, from Landsats 7-8 and Sentinel-2.",56,[[38,21],[39,2],[46,6],[48,2]]],["usdist",13,1,"MATLAB, Python","L","Code, data and definitions for our US land disturbance agent maps.",91,[[77,22],[80,2],[83,39],[85,1],[88,7],[94,1]]],["ODACA",0,0,"","L","Object-based Disturbance Agent Classification Approach, for the land disturbance agent map of the US.",91,[[63,2]]],["DECODE",12,1,"MATLAB","W","DEtection and Characterization of cOastal tiDal wEtlands change.",55,[[41,3],[48,6],[52,1],[68,39],[70,1],[72,4],[86,3],[87,1],[89,1],[94,1]]],["VZA-COLD",3,0,"MATLAB","C","COLD for night-time lights, in daily NASA Black Marble images.",64,[[85,19],[90,3],[91,17],[92,1],[96,5]]],["ASI",1,0,"MATLAB","C","Artificial Surface Index, for mapping built-up surfaces from Landsat 8.",54,[[45,7]]],["ASI_py",3,0,"Python","C","The Artificial Surface Index in Python.",54,[[45,5]]],["understory_mapping",1,1,"MATLAB","F","Maps the plants under the trees in deciduous forests, from Sentinel-2 time series.",72,[[50,2],[62,9]]],["TAC-HSM",0,0,"MATLAB","F","Compares how forests of the Amazon recover, seen from satellites, with their drought limits measured in the field.",107,[[88,8],[94,61],[95,7]]],["Connecticut-Solar",0,0,"","L","Data on solar installations in Connecticut, 2021.",null,[[89,1]]],["landsat-record",0,0,"HTML","L","The moon is a music record. It is one Landsat pixel, 1,919 images since 1972, and you can play it.",null,[[103,1]]]].map(r => ({ name: r[0], stars: r[1], forks: r[2], lang: r[3], focus: r[4], what: r[5], paper: r[6], log: r[7], commits: r[7].reduce((s, m) => s + m[1], 0) }));
  const MONTHS = 104, FIRST = [2018, 4], TAU = Math.PI * 2;
  const TINT = { L: '#ff9a5c', F: '#63d693', W: '#7eaaff', C: '#ff7088', D: '#a6e1fa' }, LAMP = ['#ffe2a6', '#ffd07a', '#fff0cf', '#ffc25c'];
  const dice = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const seed = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  // n points at equal steps along lines
  function along(lines, n, closed) {
    const seg = []; let all = 0;
    lines.forEach(l => l.forEach((p, i) => { if (i) { const q = l[i - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]); seg.push([q, p, all, d]); all += d; } }));
    return Array.from({ length: n }, (_, i) => { const at = all * (n === 1 ? .5 : i / (closed ? n : n - 1)), s = seg.find(x => at <= x[2] + x[3] + 1e-6) || seg[seg.length - 1], f = s[3] ? (at - s[2]) / s[3] : 0; return [s[0][0] + (s[1][0] - s[0][0]) * f, s[0][1] + (s[1][1] - s[0][1]) * f]; });
  }
  const curve = (f, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
  const dots = (pts, ...ways) => ({ pts, lines: ways.map(w => w.map(i => pts[i])) });

  // ---------- one shape for each tool, in a box from 0 to w and 0 to h ----------
  const cloud = (w, h, n, R) => {
    const c = [[.17, .70, .26], [.40, .46, .44], [.66, .52, .38], [.85, .72, .24]].map(q => [q[0] * w, q[1] * h, q[2] * h]), base = .96 * h;
    const inC = (x, y, skip) => c.some((q, i) => i !== skip && Math.hypot(x - q[0], y - q[1]) < q[2] - .01), rim = [];
    c.forEach((q, i) => { for (let a = i ? 180 : 90; a <= (i === 3 ? 450 : 360); a += 3) { const x = q[0] + q[2] * Math.cos(a / 360 * TAU), y = q[1] + q[2] * Math.sin(a / 360 * TAU); if (!inC(x, y, i) && y <= base + .5) rim.push([x, y]); } });
    rim.push(rim[0]);
    const k = Math.round(n * .4), pts = along([rim], k, true), inside = (x, y) => y < base - 4 && (inC(x, y) || (y > .7 * h && x > c[0][0] && x < c[3][0]));
    while (pts.length < n) { let best = null, far = -1; for (let t = 0; t < 24; t++) { const x = R() * w, y = R() * h; if (!inside(x, y)) continue; const d = Math.min(...pts.map(p => Math.hypot(p[0] - x, p[1] - y))); if (d > far) { far = d; best = [x, y]; } } if (best) pts.push(best); }
    return { pts, lines: [rim] };
  };
  const SHAPES = {
    'Fmask4': cloud, 'Fmask': cloud,
    'Cmask': (w, h) => { const a = curve(t => [t * w * .96, h * (.82 - .62 * Math.pow(t, 1.7) + .16 * Math.sin(t * 5))], 0, 1), b = curve(t => [w * (.12 + t * .84), h * (1 - .42 * Math.pow(t, 1.5) + .12 * Math.sin(t * 5 + .6))], 0, 1); return { pts: [...along([a], 5), ...along([b], 4)], lines: [a, b] }; },
    'Tmask': (w, h) => dots([[0, 0], [w / 2, 0], [w, 0], [w / 2, h * .5], [w / 2, h]], [0, 1, 2], [1, 3, 4]),
    // two series of observations that become one
    'TRA': (w, h) => { const m = t => [w * (.55 + t * .45), h * (.5 - .16 * Math.sin(t * 6))], a = curve(t => [w * .55 * t, h * (.5 - .44 * (1 - t * t))], 0, 1), b = curve(t => [w * .55 * t, h * (.5 + .44 * (1 - t * t))], 0, 1), c = curve(m, 0, 1); return { pts: [...along([a], 8).slice(0, 7), ...along([b], 8).slice(0, 7), ...along([c], 7)], lines: [a, b, c] }; },
    // one 30-meter pixel, cut into nine 10-meter pixels
    'TIF': (w, h) => { const g = [], at = (i, j) => [w * i / 3, h * j / 3]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i % 3 === 0 || j % 3 === 0) g.push(at(i, j)); return { pts: g, lines: [0, 1, 2, 3].flatMap(i => [[at(i, 0), at(i, 3)], [at(0, i), at(3, i)]]) }; },
    // a ladle, the best known tool in the sky
    'Preprocessing-Tools': (w, h) => dots([[0, 0], [.22, .12], [.37, .26], [.53, .42], [.57, .84], [.92, 1], [1, .5]].map(p => [p[0] * w, p[1] * h]), [0, 1, 2, 3, 4, 5, 6, 3]),
    // a time series that follows the seasons until something changes
    'CCDC': (w, h, n, R) => {
      const cut = .6, f = x => h * (x < cut ? .27 - .2 * Math.sin(x * TAU * 6.4 + .5) : .84 - .3 * (x - cut) - .1 * Math.sin(x * TAU * 6.4 + .5)), off = () => (R() + R() + R() - 1.5) * .11 * h;
      return { pts: Array.from({ length: n }, (_, i) => { const x = (i + .15 + .7 * R()) / n; return [x * w, f(x) + off()]; }), lines: [curve(x => [x * w, f(x)], 0, cut - .003, 160), curve(x => [x * w, f(x)], cut + .003, 1, 110)], dash: [[[cut * w, -.04 * h], [cut * w, 1.06 * h]]] };
    },
    'COLD': (w, h) => { const o = [w / 2, h / 2], r = Math.min(w, h) / 2, at = (a, d) => [o[0] + r * d * Math.sin(a), o[1] - r * d * Math.cos(a)], pts = [], lines = []; for (let k = 0; k < 6; k++) { const a = k * TAU / 6, m = at(a, .56), l = at(a - .31, .86), q = at(a + .31, .86); pts.push(at(a, .24), m, at(a, 1), l, q); lines.push([o, at(a, 1)], [l, m, q]); } return { pts, lines }; },
    'pycold': (w, h, n) => { const s = curve(t => [w * (.02 + .84 * t), h * (.56 - .4 * (.55 + .45 * t) * Math.sin(t * TAU * 1.42 + .3))], 0, 1, 120), e = s[s.length - 1]; return { pts: along([s], n), lines: [s, [[e[0] + 5, e[1]], [e[0] + w * .07, e[1] + 2], [e[0] + w * .11, e[1] - 4]], [[e[0] + w * .07, e[1] + 2], [e[0] + w * .11, e[1] + 7]]] }; },
    'NRT-MONITOR': (w, h) => { const p = [[0, .56], [.18, .56], [.29, .42], [.38, .56], [.45, .64], [.53, 0], [.61, 1], [.68, .56], [.78, .44], [.87, .56], [1, .56]].map(q => [q[0] * w, q[1] * h]); return { pts: p, lines: [p] }; },
    // the 48 states in 13 points
    'usdist': (w, h) => { const p = [[0, .07], [.49, 0], [.70, .13], [.735, .33], [.985, .10], [.945, .30], [.85, .56], [.79, 1], [.70, .80], [.62, .84], [.49, 1.02], [.16, .70], [.015, .38]].map(q => [q[0] * w, q[1] * h]); return { pts: p, lines: [[...p, p[0]]] }; },
    // the tide
    'DECODE': (w, h) => { const a = curve(t => [t * w, h * (.34 - .3 * Math.sin(t * TAU * 1.5))], 0, 1), b = curve(t => [w * (.1 + t * .8), h * (.86 - .22 * Math.sin(t * TAU * 1.25 + .5))], 0, 1); return { pts: [...along([a], 7), ...along([b], 5)], lines: [a, b] }; },
    // one place on the ground, seen from two angles
    'VZA-COLD': (w, h) => dots([[0, 0], [w * .5, h], [w, h * .12]], [0, 1, 2]),
    'ASI_py': (w, h) => dots([[0, h], [w / 2, 0], [w, h]], [0, 1, 2, 0]),
    // an orbit that drifts away
    'L7Drift': (w, h) => ({ pts: [[w - 6, h / 2]], lines: [], dash: [[[0, h / 2 + 7], [w - 12, h / 2 + .8]]] })
  };

  // ---------- where things stand: center x, center y, width, height, for a picture 1440 wide ----------
  const WIDE = {
    'Fmask4': [820, 126, 330, 168], 'Fmask': [1082, 78, 122, 62], 'landsat-record': [1296, 114, 140, 140], 'Tmask': [1186, 160, 34, 40], 'Cmask': [1066, 190, 124, 40],
    'CCDC': [836, 336, 384, 112], 'COLD': [1108, 330, 112, 112], 'pycold': [1262, 256, 142, 54], 'pycold-uconnhpc': [1366, 312, 12, 12], 'usdist': [1262, 396, 156, 90], 'ODACA': [1388, 390, 12, 12],
    'Preprocessing-Tools': [560, 48, 112, 46], 'L7Drift': [374, 60, 60, 12], 'TRA': [534, 368, 126, 54], 'TIF': [592, 238, 58, 58], 'PyTIF': [592, 144, 12, 12],
    'NRT-MONITOR': [372, 436, 150, 46], 'DECODE': [576, 460, 132, 38], 'VZA-COLD': [964, 446, 54, 34], 'ASI_py': [1122, 458, 40, 22], 'ASI': [1056, 430, 12, 12],
    'understory_mapping': [196, 420, 12, 12], 'TAC-HSM': [172, 486, 12, 12], 'Connecticut-Solar': [736, 432, 12, 12]
  };
  const ORDER = ['Fmask4', 'landsat-record', 'Fmask', 'Cmask', 'Tmask', 'CCDC', 'COLD', 'pycold', 'usdist', 'TRA', 'TIF', 'NRT-MONITOR', 'DECODE', 'Preprocessing-Tools', 'VZA-COLD', 'ASI_py', 'ASI', 'PyTIF', 'L7Drift', 'ODACA', 'understory_mapping', 'TAC-HSM', 'Connecticut-Solar', 'pycold-uconnhpc'];
  const PHONE = ['Fmask4', 'landsat-record', 'Fmask', 'Tmask', 'CCDC', 'Cmask', 'COLD', 'pycold', 'usdist', 'TRA', 'TIF', 'NRT-MONITOR', 'DECODE', 'VZA-COLD', 'Preprocessing-Tools', 'ASI_py', 'ASI', 'PyTIF', 'L7Drift', 'ODACA', 'TAC-HSM', 'understory_mapping', 'Connecticut-Solar', 'pycold-uconnhpc'];
  const wordy = s => s.length * 8.1 + 6;

  function plan(W, top) {
    const wide = W >= 1180, k = wide ? Math.min(1.3, W / 1440) : 1, city = wide ? 214 * Math.min(1.15, Math.max(.95, k)) : 176, spots = {}; let H;
    if (wide) {                                           // beside the text: what stands right of it spreads over the free width
      const tall = Math.min(1.15, Math.max(.95, k)), z = Math.min(k, 1.15), left = Math.max(24, (W - 1240) / 2 + 24), from = left + 410, f = (W - from) / 906;
      H = Math.round(692 * tall);
      ORDER.forEach(n => { const [x, y, w, h] = WIDE[n], X = x > 534 ? from + (x - 534) * f : x - 124 + left; spots[n] = { x: Math.min(X, W - wordy(n) / 2 - 6), y: y * tall, w: w * z, h: h * z }; });
    } else {                                              // under the text, in rows
      const pad = 24, wide2 = W - pad * 2, small = W < 600 ? .8 : 1; let y = top + 30, row = [], used = 0; const R = dice(7);
      const flush = () => { if (!row.length) return; const h = Math.max(...row.map(q => q.h)), gap = (wide2 - used) / (row.length + 1); let x = pad + gap; row.forEach(q => { spots[q.n] = { x: x + q.box / 2, y: y + h / 2 + (row.length > 1 ? (R() - .5) * Math.min(16, h * .3) : 0), w: q.w, h: q.h }; x += q.box + gap; }); y += h + 50; row = []; used = 0; };
      (small < 1 ? PHONE : ORDER).forEach(n => { let [, , w, h] = WIDE[n]; const f = Math.min(n === 'CCDC' ? 1 : small, wide2 / (w + 8)); w *= f; h *= f; const box = Math.max(w, wordy(n)); if (used + box + row.length * 8 > wide2) flush(); row.push({ n, w, h, box }); used += box; });
      flush(); H = Math.round(y + city - 26);
    }
    return { W, H, wide, k, city, spots, ground: H - 36 };
  }

  // ---------- the picture ----------
  class Sky {
    constructor(canvas, moon) { this.cv = canvas; this.g = canvas.getContext('2d'); this.back = document.createElement('canvas'); this.t0 = null; this.pick = null; this.still = false; this.seen = false; this.clock = 0; this.moon = new Image(); this.moon.onload = () => this.once(); this.moon.src = moon;
      this.eye = new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; this.wake(); }, { rootMargin: '80px' }); this.eye.observe(canvas); }
    end() { this.eye.disconnect(); cancelAnimationFrame(this.raf); this.raf = 0; }
    set(p, pick, still) {
      const fresh = !this.p || p.W !== this.p.W || p.H !== this.p.H;
      if (fresh) { this.p = p; const d = this.d = Math.min(2, window.devicePixelRatio || 1); [this.cv, this.back].forEach(c => { c.width = Math.round(p.W * d); c.height = Math.round(p.H * d); }); this.build(); }
      if (fresh || pick !== this.pick) { this.pick = pick; this.stale = true; }
      this.still = still; this.wake(); this.once();
    }
    build() {
      const p = this.p; this.stars = []; this.lines = [];
      TOOLS.forEach(t => {
        const s = p.spots[t.name], R = dice(seed(t.name)), x0 = s.x - s.w / 2, y0 = s.y - s.h / 2; if (!t.stars) return;
        const make = SHAPES[t.name], q = make ? make(s.w, s.h, t.stars, R) : { pts: Array.from({ length: t.stars }, (_, i) => [s.w * (i + .5) / t.stars, s.h / 2]), lines: [] };
        const pts = q.pts.length === t.stars ? q.pts : along(q.lines, t.stars), many = t.stars > 60;
        pts.forEach(a => this.stars.push({ t, x: x0 + a[0], y: y0 + a[1], r: many ? .75 + R() * R() * 1.5 : t.stars < 4 ? 2.1 : 1.35 + R() * .75, f: R() * TAU, v: .5 + R() * 1.5, on: R() }));
        this.lines.push({ t, solid: q.lines.map(l => l.map(a => [x0 + a[0], y0 + a[1]])), dash: (q.dash || []).map(l => l.map(a => [x0 + a[0], y0 + a[1]])) });
      });
      // the city: a house for each month (for every three months on a narrow window), a window for each commit
      const group = p.wide ? 1 : 3, n = Math.ceil(MONTHS / group), step = p.W / n, cols = p.wide ? 2 : 3, gap = step < 9 ? .8 : 1.5, side = (step - (p.wide ? 3 : 2.4)) / cols; this.house = []; this.lamp = [];
      const lit = Array.from({ length: n }, () => []); TOOLS.forEach(t => t.log.forEach(([m, c]) => { for (let i = 0; i < c; i++) lit[Math.floor(m / group)].push(t); }));
      const most = Math.ceil(Math.max(...lit.map(l => l.length)) / cols), tall = Math.min(side * 1.12, (p.city - 44) / most), R = dice(2018);
      lit.forEach((l, i) => { const x = i * step + (p.wide ? 1.5 : 1.2), fl = Math.ceil(l.length / cols), h = l.length ? fl * tall + 5 : 5 + R() * 9; this.house.push({ x, w: side * cols, h, mast: fl * tall > p.city * .5 });
        l.forEach((t, j) => this.lamp.push({ t, x: x + (j % cols) * side + gap / 2, y: p.ground - (Math.floor(j / cols) + 1) * tall - 1, w: side - gap, h: tall - Math.max(gap, 1.2), c: LAMP[Math.floor(R() * 4)], at: i / n + R() * .08 })); });
    }
    // sky, houses, windows and years: drawn once, and again only when something changes
    paint(show) {
      const g = this.back.getContext('2d'), p = this.p, d = this.d; g.setTransform(d, 0, 0, d, 0, 0);
      const sky = g.createLinearGradient(0, 0, 0, p.ground); sky.addColorStop(0, '#000e2f'); sky.addColorStop(.5, '#04153f'); sky.addColorStop(1, '#17326e'); g.fillStyle = sky; g.fillRect(0, 0, p.W, p.H);
      const hi = p.city * .8, glow = g.createLinearGradient(0, p.ground - hi, 0, p.ground); glow.addColorStop(0, 'rgba(150,80,30,0)'); glow.addColorStop(1, 'rgba(150,80,30,.55)'); g.globalCompositeOperation = 'screen'; g.globalAlpha = .35 + .65 * show; g.fillStyle = glow; g.fillRect(0, p.ground - hi, p.W, hi); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#071940'; this.house.forEach(q => { g.fillRect(q.x - .8, p.ground - q.h, q.w + 1.6, q.h); if (q.mast) g.fillRect(q.x + q.w / 2 - .6, p.ground - q.h - 13, 1.2, 14); });
      this.lamp.forEach(q => { if (q.at > show * 1.1) return; const mine = this.pick === q.t; g.globalAlpha = this.pick ? (mine ? 1 : .2) : .95; g.fillStyle = mine ? TINT[q.t.focus] : q.c; g.fillRect(q.x, q.y, q.w, q.h); }); g.globalAlpha = 1;
      g.fillStyle = '#000e2f'; g.fillRect(0, p.ground, p.W, p.H - p.ground);
      g.fillStyle = '#b4c3dc'; g.font = '500 ' + (p.wide ? 14 : 12.5) + "px 'IBM Plex Sans', Arial, sans-serif"; g.textBaseline = 'middle';
      for (let y = FIRST[0]; y <= 2026; y++) { const m = Math.max(0, (y - FIRST[0]) * 12 - FIRST[1]), x = m / MONTHS * p.W; g.textAlign = 'left'; g.fillText(p.wide || p.W > 620 ? y : '’' + String(y).slice(2), Math.max(x + 3, p.wide ? 8 : 5), p.ground + 18); if (m) { g.globalAlpha = .45; g.fillRect(x, p.ground + 4, 1, 26); g.globalAlpha = 1; } }
    }
    dot(tint) { this.sprite = this.sprite || {}; if (!this.sprite[tint]) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(.12, '#ffffff'); r.addColorStop(.22, tint); r.addColorStop(.45, tint + '44'); r.addColorStop(1, tint + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); this.sprite[tint] = c; } return this.sprite[tint]; }
    draw() {
      const g = this.g, p = this.p, d = this.d, t = this.clock, show = this.still ? 1 : Math.min(1, t / 2.6); if (!p) return;
      if (this.stale || this.shown !== show) { this.paint(show); this.stale = false; this.shown = show; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.back, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = 'round'; g.lineCap = 'round';
      const m = p.spots['landsat-record'], mine = this.pick && this.pick.name === 'landsat-record', dim = this.pick && !mine;
      if (this.moon.width) { const r = m.w / 2, h = g.createRadialGradient(m.x, m.y, r * .9, m.x, m.y, r * 1.75); h.addColorStop(0, 'rgba(190,226,255,' + (mine ? .5 : .3) + ')'); h.addColorStop(1, 'rgba(190,226,255,0)'); g.globalAlpha = dim ? .35 : 1; g.fillStyle = h; g.fillRect(m.x - r * 2, m.y - r * 2, r * 4, r * 4); g.save(); g.translate(m.x, m.y); g.rotate(this.still ? 0 : t * TAU / 40); g.drawImage(this.moon, -r, -r, r * 2, r * 2); g.restore();
        g.fillStyle = '#ffffff'; g.beginPath(); const z = r * .13; g.moveTo(m.x - z * .7, m.y - z); g.lineTo(m.x + z * 1.15, m.y); g.lineTo(m.x - z * .7, m.y + z); g.fill(); g.globalAlpha = 1; }
      this.lines.forEach(l => { const on = this.pick === l.t; g.strokeStyle = TINT[l.t.focus]; g.lineWidth = on ? 1.5 : 1; g.globalAlpha = (on ? .95 : this.pick ? .1 : .36) * show; l.solid.forEach(w => { g.beginPath(); w.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }); g.setLineDash([3, 5]); l.dash.forEach(w => { g.beginPath(); g.moveTo(...w[0]); g.lineTo(...w[1]); g.stroke(); }); g.setLineDash([]); });
      // tools without a star yet: an open ring
      TOOLS.forEach(q => { if (q.stars || q.name === 'landsat-record') return; const s = p.spots[q.name], on = this.pick === q; g.globalAlpha = on ? 1 : this.pick ? .2 : .65; g.strokeStyle = TINT[q.focus]; g.lineWidth = 1.3; g.setLineDash([2.4, 2.6]); g.beginPath(); g.arc(s.x, s.y, 5, 0, TAU); g.stroke(); g.setLineDash([]); });
      this.stars.forEach(s => {
        const on = this.pick === s.t;
        const up = this.still ? 1 : Math.min(1, Math.max(0, (t - s.on * 1.5) / .7)), tw = this.still ? .92 : .8 + .2 * Math.sin(t * s.v + s.f); if (!up) return;
        g.globalAlpha = up * (on ? 1 : this.pick ? .24 : tw); const r = s.r * (on ? 1.3 : 1) * 5.4; g.drawImage(this.dot(TINT[s.t.focus]), s.x - r, s.y - r, r * 2, r * 2);
      });
      g.globalAlpha = 1;
    }
    once() { if (this.p && !this.raf) { if (this.clock < 2.6 && !this.seen) { const c = this.clock; this.clock = 6; this.draw(); this.clock = c; this.stale = true; } else this.draw(); } }
    wake() { const go = this.seen && !this.still && this.p; if (go && !this.raf) { let last = null; const f = now => { if (!(this.seen && !this.still)) { this.raf = 0; return; } if (last != null) this.clock += Math.min(.05, (now - last) / 1000); last = now; this.draw(); this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); } else if (!go && this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; } }
  }
  window.GERS_SKY = { TOOLS, ORDER, TINT, FIRST, plan, Sky };
})();
