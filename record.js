{
'use strict';
const $ = id => document.getElementById(id), TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const still = matchMedia('(prefers-reduced-motion: reduce)');
const Y0 = 1972, MONTHS = 'January February March April May June July August September October November December'.split(' ');

/* ---------- the seven bands: what each one sees, and our musical choices ---------- */
const BANDS = [
  { id: 'temp', name: 'Temperature', um: '10.6–11.2 µm', col: '#7fa8c9', home: 48, inst: 'glass', gain: .38, pan: 0, n: [2, 4, 4], at: 0,
    sees: 'The heat that the surface gives off. It is warm in summer and cool in winter, over water and over land. Thermal pixels are larger than 30 m, so this one also feels the water around the island.' },
  { id: 'swir2', name: 'Shortwave infrared 2', um: '2.11–2.29 µm', col: '#e24d8b', home: 60, inst: 'marimba', gain: .60, pan: .45, n: [2, 4, 6], at: 2,
    sees: 'Light that water absorbs almost completely. Wet leaves and wet mud look dark here, dry plants look brighter.' },
  { id: 'swir1', name: 'Shortwave infrared 1', um: '1.57–1.65 µm', col: '#9887ef', home: 60, inst: 'kalimba', gain: .74, pan: -.4, n: [2, 4, 12], at: 1,
    sees: 'Light that shows how much water is in leaves and soil. Open water is black. Plants are brighter, and they get brighter when they dry out in winter.' },
  { id: 'nir', name: 'Near infrared', um: '0.85–0.88 µm', col: '#d28e05', home: 48, inst: 'piano', gain: 1, pan: .06, n: [6, 12, 12], at: 0,
    sees: 'Light just beyond red. Healthy leaves reflect it strongly, and water absorbs it. So this band jumps when plants arrive, and it swings with every summer. It plays the melody.' },
  { id: 'red', name: 'Red', um: '0.64–0.67 µm', col: '#d93a4c', home: 36, inst: 'cello', gain: 1, pan: 0, n: [1, 2, 4], at: 0,
    sees: 'Light that leaves absorb to grow. Muddy water is bright here. When the land turns green, this band gets darker, so it moves against the melody.' },
  { id: 'green', name: 'Green', um: '0.53–0.59 µm', col: '#00a888', home: 72, inst: 'flute', gain: .68, pan: -.55, n: [1, 2, 4], at: 3,
    sees: 'Leaves reflect a little more green than blue or red. River water full of mud is bright here too.' },
  { id: 'blue', name: 'Blue', um: '0.45–0.51 µm', col: '#338ced', home: 84, inst: 'musicbox', gain: .52, pan: .6, n: [1, 2, 4], at: 5,
    sees: 'Light that goes deepest into water. Muddy water sends some of it back. Dense plants absorb it.' }
];
const COL = { blue: 4, green: 5, red: 6, nir: 7, swir1: 8, swir2: 9, temp: 10 };
const INSTR = { piano: 'Piano', harp: 'Harp', guitar: 'Guitar', guzheng: 'Guzheng', kalimba: 'Kalimba', marimba: 'Marimba', musicbox: 'Music box', glass: 'Glass', flute: 'Flute', cello: 'Cello' };
const HELD = { flute: 1, cello: 1 }, TRIM = { piano: 1, harp: 1.05, guitar: 1, guzheng: 1, kalimba: .95, marimba: 1.05, musicbox: .62, glass: .72, flute: .62, cello: .95 };
const SETS = {
  ours: ['Our version', ['glass', 'marimba', 'kalimba', 'piano', 'cello', 'flute', 'musicbox']],
  piano: ['Piano only', ['piano', 'piano', 'piano', 'piano', 'piano', 'piano', 'piano']],
  strings: ['Harp and cello', ['cello', 'harp', 'harp', 'harp', 'cello', 'harp', 'harp']],
  wood: ['Marimba and kalimba', ['marimba', 'marimba', 'kalimba', 'marimba', 'marimba', 'kalimba', 'kalimba']],
  silk: ['Guzheng and flute', ['glass', 'guzheng', 'guzheng', 'guzheng', 'cello', 'flute', 'musicbox']],
  box: ['Music box', ['glass', 'musicbox', 'musicbox', 'musicbox', 'glass', 'musicbox', 'musicbox']],
  guitar: ['Guitar', ['cello', 'guitar', 'guitar', 'guitar', 'guitar', 'flute', 'musicbox']]
};
const MOODS = { calm: ['Calm', [0, 2, 4, 7, 9]], wistful: ['Wistful', [0, 3, 5, 7, 10]], moon: ['Moonlit', [0, 2, 3, 7, 8]], bright: ['Bright', [0, 2, 4, 7, 9, 11]], blue: ['Blue', [0, 3, 5, 6, 7, 10]] };
const BUSY = { 0: ['Few', 0], 1: ['Ours', 1], 2: ['Many', 2] };
const PARTS = { all: ['All 54 years', 0, 99], water: ['Open water', 0, 23.5], marsh: ['Marsh', 23.5, 31.2], trees: ['Trees', 31.2, 99] };
const SPEEDS = { a: ['16⅔', 100 / 6], b: ['33⅓', 100 / 3], c: ['45', 45], d: ['78', 78] };
const NOTE = m => ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'][m % 12] + (Math.floor(m / 12) - 1);
const FULL = .45, WARM = 45;                                    // reflectance, or °C, that reaches the highest step

const OURS = () => ({ inst: BANDS.map(b => b.inst), on: BANDS.map(() => true), beat: true, cloud: true, mood: 'calm', busy: '1', part: 'all', speed: 'b', reach: 18, echo: 45 });
let S = OURS();
let D = [], T = [], END = 54, MONTH = [], EV = [], BUF = {}, MAP = {}, ready = false;

/* ---------- table of looks -> months -> notes ---------- */
const clear = r => r[2] === 'clear';
const yearOf = d => { const y = +d.slice(0, 4), a = Date.UTC(y, 0, 1), b = Date.UTC(y + 1, 0, 1); return y + (Date.UTC(y, +d.slice(5, 7) - 1, +d.slice(8, 10)) - a) / (b - a); };
function readTable(rows) {
  D = rows.slice(1); T = D.map(r => yearOf(r[0]) - Y0); END = T[T.length - 1] + .06; const n = Math.ceil(END * 12) + 1;
  MONTH = Array.from({ length: n }, () => ({ clear: [], cloud: 0 }));
  D.forEach((r, i) => { const m = MONTH[Math.min(n - 1, Math.floor(T[i] * 12))]; if (clear(r)) m.clear.push(i); else if (r[2] === 'cloud') m.cloud++; });
}
/** average of one band over the clear looks from month a, for len months */
function mean(b, a, len) {
  const c = COL[BANDS[b].id]; let ids = [];
  for (let m = Math.max(0, a); m < Math.min(MONTH.length, a + len); m++) for (const i of MONTH[m].clear) if (D[i][c] !== null) ids.push(i);
  ids = ids.some(i => D[i][3] === 'SR') ? ids.filter(i => D[i][3] === 'SR') : ids.filter(i => T[i] < 19);   // never mix the older scanner with surface reflectance; from 1991, when plants arrive, use surface reflectance only
  return ids.length ? { v: ids.reduce((s, i) => s + D[i][c], 0) / ids.length, ids } : null;
}
const stepOf = (b, v) => Math.round(clamp(v / (BANDS[b].id === 'temp' ? WARM : FULL), 0, 1) * S.reach);
const midiOf = (b, k) => { const sc = MOODS[S.mood][1]; return BANDS[b].home + 12 * Math.floor(k / sc.length) + sc[k % sc.length]; };
function compose() {
  const E = [], years = Math.floor(END) + 1, before = BANDS.map(() => null);
  for (let y = 0; y < years; y++) {
    BANDS.forEach((B, b) => {
      const n = B.n[+S.busy], w = 12 / n, off = n === 12 ? (B.id === 'nir' ? 0 : .5) : B.at % w; let hi = -1, top = null;
      for (let i = 0; i < n; i++) {
        const a = Math.round(y * 12 + i * w), q = mean(b, a, Math.max(1, Math.round(w))), at = y + (i * w + off) / 12;
        if (!q || at > END) continue;
        const k = stepOf(b, q.v), e = { t: at, b, k, midi: midiOf(b, k), v: q.v, ids: q.ids, len: w / 12, loud: (.62 + .38 * Math.min(1, (q.ids.length - 1) / 2)) * (i === 0 ? 1.06 : 1) };
        // a band that stays on the same step keeps quiet; it says its note again once a year, or whenever the value changes
        const p = before[b]; e.hold = S.busy !== '2' && !!p && p.k === k && i > 0 && at - p.t < 1.01; if (!e.hold) before[b] = e;
        E.push(e); if (B.id === 'nir' && q.v > hi) { hi = q.v; top = e; }
      }
      if (top && hi > .12) top.loud *= 1.18;                    // the greenest moment of the year is a little louder
    });
    const v = []; for (let m = 0; m < 12; m++) { const q = mean(3, y * 12 + m, 1); if (q) v.push(q.v); }
    if (y > 0 && y < END) E.push({ t: y, beat: true, loud: .30 + .70 * clamp((v.length > 3 ? Math.max(...v) - Math.min(...v) : 0) / .28, 0, 1) });
  }
  D.forEach((r, i) => { if (r[2] === 'cloud') { const at = Math.round(T[i] * 24) / 24, last = E.length && E[E.length - 1]; if (last && last.cloud && last.t === at) last.loud = Math.min(1.5, last.loud + .25); else E.push({ t: at, cloud: true, loud: .7, i }); } });
  EV = E.sort((a, b) => a.t - b.t);
}

/* ---------- sound ---------- */
let ac = null, G = null, vol = .8;
const noise = (c, sec, f) => { const b = c.createBuffer(2, Math.floor(sec * c.sampleRate), c.sampleRate); let s = 7; for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823.5 - 1) * f(i / c.sampleRate); } } return b; };
/** the room, the echo and the desk; works for the live sound and for a test without loudspeakers */
function desk(c) {
  const g = { c, out: c.createGain(), dry: c.createGain(), room: c.createGain(), echo: c.createGain(), back: c.createGain(), delay: c.createDelay(4), bands: [] };
  const safe = c.createDynamicsCompressor(); safe.threshold.value = -10; safe.ratio.value = 5; safe.attack.value = .004; safe.release.value = .22; safe.knee.value = 10;
  const hall = c.createConvolver(); hall.buffer = noise(c, 2.8, t => Math.exp(-t * 2.5) * (t < .012 ? t / .012 : 1)); const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 5200; const low = c.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 260;
  const air = c.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 2600; air.gain.value = 5; const dull = c.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = 2600;
  g.dry.connect(air); air.connect(safe); g.room.connect(low); low.connect(hall); hall.connect(soft); soft.connect(safe); g.echo.connect(g.delay); g.delay.connect(dull); dull.connect(g.back); g.back.connect(g.delay); dull.connect(g.dry); dull.connect(g.room); safe.connect(g.out); g.out.connect(c.destination);
  g.hiss = noise(c, .6, () => 1);
  g.bands = BANDS.map(B => { const v = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = B.pan; const r = c.createGain(), e = c.createGain(); r.gain.value = B.id === 'temp' ? .30 : .17; e.gain.value = B.id === 'nir' || B.id === 'blue' || B.id === 'swir1' ? 1 : .35; v.connect(p); p.connect(g.dry); p.connect(r); r.connect(g.room); p.connect(e); e.connect(g.echo); return v; });
  tune(g); return g;
}
const rate = () => SPEEDS[S.speed][1] / 60;                     // years in a second
function tune(g) {
  if (!g) return; const n = g.c.currentTime; g.out.gain.setTargetAtTime(vol * vol * 1.5, n, .03); g.back.gain.setTargetAtTime(S.echo / 100 * .62, n, .05); g.echo.gain.setTargetAtTime(S.echo / 100 * .55, n, .05); g.delay.delayTime.setTargetAtTime(clamp(.25 / rate(), .12, 1.4), n, .05);
}
function fit(inst, m) { const n = MAP[inst].notes, lo = n[0][0] - 2, hi = n[n.length - 1][0] + 2; while (m < lo) m += 12; while (m > hi) m -= 12; return m; }
function ring(g, e, when) {
  const c = g.c, inst = S.inst[e.b], buf = BUF[inst]; if (!buf || !S.on[e.b] || e.hold) return;
  const midi = fit(inst, e.midi), N = MAP[inst].notes; let n = N[0]; for (const q of N) if (Math.abs(q[0] - midi) < Math.abs(n[0] - midi)) n = q;
  const s = c.createBufferSource(), a = c.createGain(), sp = Math.pow(2, (midi - n[0]) / 12), sec = e.len / rate(), long = HELD[inst] ? clamp(sec * 1.05, .22, n[2] / sp) : Math.min(n[2] / sp, Math.max(.7, sec * 2.4)), v = BANDS[e.b].gain * TRIM[inst] * e.loud * .62;
  s.buffer = buf; s.playbackRate.value = sp; a.gain.value = 0; a.gain.setValueAtTime(0, when); a.gain.linearRampToValueAtTime(v, when + (HELD[inst] ? .05 : .003)); a.gain.setValueAtTime(v, when + long * .62); a.gain.linearRampToValueAtTime(0, when + long);
  s.connect(a); a.connect(g.bands[e.b]); s.start(when, n[1] + buf.shift, (long + .02) * sp);
}
function thump(g, when, f0, f1, level, len) { const c = g.c, o = c.createOscillator(), a = c.createGain(); o.frequency.value = f0; a.gain.value = 0; o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f1, when + len); a.gain.setValueAtTime(.0001, when); a.gain.exponentialRampToValueAtTime(level, when + .012); a.gain.exponentialRampToValueAtTime(.0001, when + len); o.connect(a); a.connect(g.dry); o.start(when); o.stop(when + len + .03); }
function brush(g, when, loud, k) { const c = g.c, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = g.hiss; f.type = 'bandpass'; f.frequency.value = 5200 + (k * 977 % 2600); f.Q.value = .8; a.gain.value = 0; a.gain.setValueAtTime(0, when); a.gain.linearRampToValueAtTime(.045 * loud, when + .012); a.gain.exponentialRampToValueAtTime(.0002, when + .15); s.connect(f); f.connect(a); a.connect(g.dry); a.connect(g.room); s.start(when, (k * .037) % .4, .17); }
function sound(g, e, when) {
  if (e.beat) { if (S.beat) { thump(g, when, 82, 44, .42 * e.loud, .22); thump(g, when + .19, 70, 40, .28 * e.loud, .19); } }
  else if (e.cloud) { if (S.cloud) brush(g, when, e.loud, e.i); }
  else ring(g, e, when);
}
async function load(names) {
  await Promise.all([...new Set(names)].filter(n => !BUF[n]).map(async n => {
    const raw = await (await fetch('snd/' + n + '.mp3')).arrayBuffer(), b = await (ac || new OfflineAudioContext(1, 1, 44100)).decodeAudioData(raw), d = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .4 && Math.abs(d[i]) < .02) i++;
    b.shift = i < b.sampleRate * .4 ? clamp(i / b.sampleRate - MAP[n].on, 0, .12) : 0; BUF[n] = b;       // some browsers put a little silence in front
  }));
}

/* ---------- playing ---------- */
let pos = 0, playing = false, t0 = 0, p0 = 0, sent = -1, timer = 0, busyLoading = false;
const span = () => { const p = PARTS[S.part]; return [p[1], Math.min(END, p[2])]; };
const heard = () => playing && ac ? p0 + (ac.currentTime - (ac.outputLatency || ac.baseLatency || 0) - t0) * rate() : pos;
function anchor(p) { p0 = p; t0 = ac.currentTime + .06; sent = p - 1e-6; }
function pump() {
  if (!playing) return; const now = ac.currentTime, ahead = p0 + (now + (document.hidden ? 1.6 : .18) - t0) * rate(), [, z] = span();
  if (sent < ahead) { let lo = 0, hi = EV.length; while (lo < hi) { const m = lo + hi >> 1; if (EV[m].t <= sent) lo = m + 1; else hi = m; } for (; lo < EV.length && EV[lo].t <= ahead && EV[lo].t < z; lo++) sound(G, EV[lo], Math.max(now + .004, t0 + (EV[lo].t - p0) / rate())); sent = ahead; }
  if (p0 + (now - t0) * rate() > z + .12) { if (S.part === 'all') { stop(); pos = END; } else anchor(span()[0]); }
}
async function start() {
  if (busyLoading) return; busyLoading = true; const p = $('play');
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); G = desk(ac); } await ac.resume();
    if (S.inst.some(n => !BUF[n])) { p.textContent = 'Loading the instruments…'; await load(S.inst); }
    const [a, z] = span(); if (pos >= z - .01 || pos < a) pos = a; if (intro < INTRO) intro = Math.max(intro, INTRO - 1.2);
    playing = true; anchor(pos); timer = setInterval(pump, 40); pump(); p.textContent = 'Pause';
  } catch (e) { p.textContent = 'Sound could not start. Try again'; } finally { busyLoading = false; }
}
function stop() { if (playing) pos = clamp(heard(), 0, END); playing = false; clearInterval(timer); $('play').textContent = pos >= END - .02 ? 'Play again' : 'Play the record'; }
function jump(p) { const [a, z] = span(); if (p < a || p > z) { S.part = 'all'; sync(); } pos = clamp(p, 0, END - .01); if (playing) anchor(pos); }
/** something about the music changed: new notes from this moment on */
function change() { const p = clamp(heard(), 0, END); compose(); if (playing) anchor(p); tune(G); sheet = null; if (playing && S.inst.some(n => !BUF[n])) load(S.inst); }

/* ---------- picture: tower -> twisted column -> record (WebGL 2) ---------- */
const INTRO = 9.4; let intro = 0, last = 0;
const cv = $('disk'), gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
const R0 = .42, R1 = 1.30, TOWER = 2.1, SIDE = .44, ARM = { x: 1.63, z: -1.02, L: 1.72 };
const radius = t => R0 + (R1 - R0) * t / (END + .4);
const needleAngle = r => { const d = Math.hypot(ARM.x, ARM.z), c = (r * r + d * d - ARM.L * ARM.L) / (2 * r * d); return Math.atan2(-ARM.z, ARM.x) - Math.acos(clamp(c, -1, 1)); };
let X = null, view = null, held = null, showBand = -1, bandMix = 0;
const hex = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function shader(vs, fs) {
  const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
}
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const n = Math.hypot(...a); return a.map(v => v / n); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function camera(eye, at, fov, asp) { const f = unit(sub(at, eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), t = 1 / Math.tan(fov / 2), n = .1, z = 40, V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]), P = new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); return { M: mul(P, V), eye, f, r, u, t, asp }; }

const SLAB_V = `
layout(location=0) in vec4 aP; layout(location=1) in vec4 iA; layout(location=2) in vec3 iC; layout(location=3) in vec3 iD;
uniform mat4 uM; uniform float uTwist,uOpen,uSpin,uNow,uRate,uMix,uDR; out vec3 vC,vN,vW,vT; out float vHit,vFlat;
const float TAU=6.2831853;
void main(){
  float u=aP.x,v=aP.y,w=aP.z,face=aP.w,tc=iA.x+.5*iA.y,rc=${R0}+uDR*tc;
  float e=clamp(uOpen*1.35-.35*iA.z,0.,1.); e=e*e*(3.-2.*e);
  float len=mix(${SIDE},TAU*rc*iA.y*.985,smoothstep(0.,.85,e)),wid=mix(${SIDE},uDR*.84,smoothstep(0.,.6,e)),k=max(e*e/rc,1e-4),rho=rc*e;
  float th=uSpin+uTwist*TAU*tc, s=(u-.5)*len, R=1./k+v*wid, a=s*k;
  float cr=(rho-1./k)+R*cos(a), ct=R*sin(a);
  vec2 er=vec2(cos(th),-sin(th)), et=vec2(-sin(th),-cos(th));
  vec2 xz=er*cr+et*ct; float dt=(uNow-tc)/uRate, hit=dt>0.?exp(-dt*3.2):0.; hit*=smoothstep(.98,1.,uOpen);
  float hT=mix(${TOWER}/iA.w*1.02,.010,e), y=iA.z*${TOWER}*(1.-e)+w*hT+.16*sin(3.14159*e)*iA.z+hit*.030*(.3+w);
  vec2 rr=normalize(er*cos(a)+et*sin(a)), tt=vec2(rr.y,-rr.x)*vec2(1.,1.);
  vN=face<.5?vec3(0.,1.,0.):face<1.5?vec3(rr.x,0.,rr.y):face<2.5?vec3(-rr.x,0.,-rr.y):face<3.5?vec3(-tt.x,0.,-tt.y):vec3(tt.x,0.,tt.y);
  vT=vec3(tt.x,0.,tt.y); vW=vec3(xz.x,y,xz.y); vC=mix(iC,iD,uMix); vHit=hit; vFlat=e; gl_Position=uM*vec4(vW,1.);
}`;
const SLAB_F = `
in vec3 vC,vN,vW,vT; in float vHit,vFlat; uniform vec3 uEye,uTip; uniform float uGlow; out vec4 o;
void main(){
  vec3 L=normalize(vec3(-.45,.85,.35)),V=normalize(uEye-vW),H=normalize(L+V); float d=.60+.46*max(dot(vN,L),0.);
  float a=dot(normalize(vT),H), sh=pow(max(1.-a*a,0.),42.)*vFlat*step(.5,vN.y); vec3 c=vC*d*(mix(1.,.90,vFlat));
  c+=vec3(.75,.85,1.)*sh*.20; vec3 q=vW-uTip; c+=vec3(1.,.72,.34)*exp(-dot(q,q)*26.)*.34*uGlow; c=mix(c,min(vC*1.35+.22,vec3(1.)),vHit*.75); o=vec4(c,1.);
}`;
const FLAT_V = `layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; uniform mat4 uM; uniform vec4 uS; uniform float uA; out vec2 vU; out vec3 vW; void main(){ float c=cos(uA),s=sin(uA); vec3 p=aP*uS.x; vW=vec3(p.x*c+p.z*s,p.y+uS.y,-p.x*s+p.z*c); vU=aU; gl_Position=uM*vec4(vW,1.); }`;
const FLAT_F = `in vec2 vU; in vec3 vW; uniform sampler2D uT; uniform float uO,uKind; uniform vec3 uEye; out vec4 o; void main(){ if(uKind>.5){ float d=length(vU-.5)*2.; float a=(1.-smoothstep(.0,1.,d))*uO; o=vec4((uKind>1.5?vec3(1.,.78,.42):vec3(0.))*a,uKind>1.5?0.:a); return; } vec4 t=texture(uT,vU); vec3 V=normalize(uEye-vW),H=normalize(normalize(vec3(-.45,.85,.35))+V),T=normalize(vec3(vW.z,0.,-vW.x)); float a=dot(T,H); t.rgb+=vec3(.6,.75,1.)*pow(max(1.-a*a,0.),42.)*.10*t.a; o=t*uO; }`;
const ARM_V = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aC; uniform mat4 uM; uniform vec4 uS; uniform float uA,uLift,uShade; out vec3 vN,vW; out float vC; void main(){ float c=cos(uA),s=sin(uA); vec3 p=aP; p.y+=uLift*aP.x; vec3 q=vec3(p.x*c+p.z*s+uS.x,p.y,-p.x*s+p.z*c+uS.z); if(uShade>.5){ q=vec3(q.x+q.y*.42,.014,q.z-q.y*.30);} vN=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c); vW=q; vC=aC; gl_Position=uM*vec4(q,1.); }`;
const ARM_F = `in vec3 vN,vW; in float vC; uniform vec3 uEye; uniform float uShade,uO; out vec4 o; void main(){ if(uShade>.5){ o=vec4(0.,0.,0.,.30*uO); return; } vec3 L=normalize(vec3(-.45,.85,.35)),V=normalize(uEye-vW),H=normalize(L+V),n=normalize(vN); vec3 b=vC<.5?vec3(.80,.86,.91):vC<1.5?vec3(.10,.17,.33):vec3(1.,.36,.24); float d=.42+.62*max(dot(n,L),0.); o=vec4(b*d+pow(max(dot(n,H),0.),40.)*.55,1.)*uO; }`;

function mesh(data, sizes, index) { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); const st = sizes.reduce((a, c) => a + c, 0) * 4; let o = 0; sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); o += n * 4; }); if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW); } return { v, n: index ? index.length : data.length / (st / 4) }; }
function picture(size, draw) { const c = el('canvas', { width: size, height: size }); draw(c.getContext('2d'), size); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
const RIM = 1.45;
/** month names: time runs against the clock on the plate, so that the plate itself turns with the clock */
function plate(g, n) {
  const c = n / 2, px = r => r / RIM * c; g.translate(c, c); g.fillStyle = '#050c1c'; g.beginPath(); g.arc(0, 0, c - 2, 0, TAU); g.fill(); g.strokeStyle = '#22355c'; g.lineWidth = n / 700; g.beginPath(); g.arc(0, 0, c - 3, 0, TAU); g.stroke();
  g.strokeStyle = '#0e1a33'; g.lineWidth = n / 1400; for (let r = R0; r < R1 + .03; r += .0085) { g.beginPath(); g.arc(0, 0, px(r), 0, TAU); g.stroke(); }
  g.fillStyle = '#c9d8e4'; g.strokeStyle = '#7f95b5'; g.lineWidth = n / 900; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let m = 0; m < 12; m++) { g.save(); g.rotate(-m / 12 * TAU); g.beginPath(); g.moveTo(px(1.335), 0); g.lineTo(px(m % 3 ? 1.35 : 1.365), 0); g.stroke(); g.restore(); if (m % 3 === 0) { g.save(); g.rotate(-(m + .5) / 12 * TAU); g.translate(px(1.385), 0); g.rotate(Math.PI / 2); g.font = `500 ${n * .021}px "IBM Plex Sans",sans-serif`; g.fillText(MONTHS[m], 0, 0); g.restore(); } }
}
function label(g, n) {
  const c = n / 2, F = '"Sorts Mill Goudy",Georgia,serif'; g.translate(c, c); g.fillStyle = '#ff5a3d'; g.beginPath(); g.arc(0, 0, c - 2, 0, TAU); g.fill(); g.strokeStyle = '#8f2411'; g.lineWidth = n / 160; g.beginPath(); g.arc(0, 0, c * .93, 0, TAU); g.stroke();
  g.fillStyle = '#1d0500'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${n * .135}px ${F}`; g.fillText('Landsat', 0, -c * .50); g.font = `${n * .062}px ${F}`; g.fillText('One pixel, Wax Lake Delta', 0, -c * .25); g.fillText('1972 to 2026', 0, c * .27); g.fillText('one turn, one year', 0, c * .43);
  const s = c * .105; g.strokeStyle = '#1d0500'; g.lineWidth = n / 120; g.strokeRect(-s, c * .60, s * 2, s * 2); g.fillStyle = '#050c1c'; g.beginPath(); g.arc(0, 0, c * .055, 0, TAU); g.fill();
}
function tube(P, r, col, out, sides = 10) { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = unit(sub(b, a)), s = unit(cross(d, [0, 1, .01])), t = cross(s, d); for (let k = 0; k < sides; k++) { const q = [k, k + 1].map(j => { const w = j / sides * TAU; return s.map((v, c) => v * Math.cos(w) + t[c] * Math.sin(w)); }), v = [[a, q[0]], [b, q[0]], [b, q[1]], [a, q[0]], [b, q[1]], [a, q[1]]]; for (const [p, n] of v) out.push(...p.map((x, c) => x + n[c] * r), ...n, col); } } }
function box(x0, x1, y0, y1, z0, z1, col, out) { const f = [[[0, 1, 0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [[0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[0, 0, -1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [[1, 0, 0], [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[-1, 0, 0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]]; for (const [n, a, b, c, d] of f) for (const p of [a, b, c, a, c, d]) out.push(...p, ...n, col); }
function can(r, y0, y1, col, out, sides = 40) { for (let k = 0; k < sides; k++) { const [a, b] = [k, k + 1].map(j => [Math.cos(j / sides * TAU), Math.sin(j / sides * TAU)]); for (const [p, y] of [[a, y0], [b, y0], [b, y1], [a, y0], [b, y1], [a, y1]]) out.push(p[0] * r, y, p[1] * r, p[0], 0, p[1], col); for (const p of [[0, 0], b, a]) out.push(p[0] * r, y1, p[1] * r, 0, 1, 0, col); } }

function build() {
  const N = D.length, K = 9, V = [], I = [], q = (a, b, c, d) => I.push(a, b, c, c, b, d); let n = 0;
  const strip = (f, p) => { for (let i = 0; i <= K; i++) { V.push(...p(i / K, 0), f, ...p(i / K, 1), f); if (i < K) q(n + 2 * i, n + 2 * i + 1, n + 2 * i + 2, n + 2 * i + 3); } n += 2 * (K + 1); };
  strip(0, (u, s) => [u, s - .5, 1]); strip(1, (u, s) => [u, .5, s]); strip(2, (u, s) => [u, -.5, s]);
  for (const [f, u] of [[3, 0], [4, 1]]) { V.push(u, -.5, 0, f, u, .5, 0, f, u, -.5, 1, f, u, .5, 1, f); q(n, n + 1, n + 2, n + 3); n += 4; }
  const slab = mesh(V, [4], I), A = new Float32Array(N * 4), C = new Float32Array(N * 3); X = { slab, N, col: null };
  D.forEach((r, i) => { const gap = (i + 1 < N ? T[i + 1] : END) - T[i]; A.set([T[i], clamp(gap, .004, .085), i / N, N], i * 4); C.set(hex(r[11]), i * 3); });
  const attr = (loc, size, data, how) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, how); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, 1); return b; };
  attr(1, 4, A, gl.STATIC_DRAW); attr(2, 3, C, gl.STATIC_DRAW); X.col = attr(3, 3, C, gl.DYNAMIC_DRAW); X.base = C;
  X.quad = mesh([[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [a, 0, b, (a + 1) / 2, (b + 1) / 2]), [3, 2]);
  const big = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), innerWidth > 700 ? 2048 : 1024); X.plate = picture(big, plate); X.label = picture(512, label);
  const a = []; tube([[-.30, .115, 0], [0, .115, 0], [1.30, .070, 0], [ARM.L - .10, .042, .0]], .0125, 0, a); tube([[-.42, .115, 0], [-.24, .115, 0]], .052, 1, a, 18); box(ARM.L - .15, ARM.L + .035, .018, .052, -.032, .032, 2, a); const base = []; can(.115, -.03, .075, 1, base); can(.05, .075, .15, 0, base); X.arm = mesh(a, [3, 3, 1]); X.post = mesh(base, [3, 3, 1]);
  X.s = shader(SLAB_V, SLAB_F); X.f = shader(FLAT_V, FLAT_F); X.a = shader(ARM_V, ARM_F);
}
/** colours of the plate when one band is chosen: dark for low values, the band's own colour for high ones */
function paint(b) {
  if (!X) return; const o = new Float32Array(D.length * 3), c = COL[BANDS[b].id], [r, g, bl] = hex(BANDS[b].col.slice(1)), top = BANDS[b].id === 'temp' ? 36 : ({ nir: .42, swir1: .26 }[BANDS[b].id] || .16);
  D.forEach((q, i) => { const v = q[c]; if (q[2] !== 'clear' || v === null) { o.set([.10, .13, .20], i * 3); return; } const x = clamp(v / top, 0, 1), k = Math.pow(x, .8); o.set([mix(.02, r, k) + .35 * k * k * k * (1 - r), mix(.05, g, k) + .35 * k * k * k * (1 - g), mix(.13, bl, k) + .35 * k * k * k * (1 - bl)], i * 3); });
  gl.bindBuffer(gl.ARRAY_BUFFER, X.col); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o);
}
let armSwing = 1, W = 0, H = 0;
function draw(p) {
  const t = intro, twist = smooth(1.5, 4.6, t), open = smooth(4.2, 7.6, t), rise = smooth(4.4, 8.6, t), lab = smooth(7.2, 8.4, t), arm = smooth(8.0, 9.4, t);
  const asp = W / H, fov = .56, tf = Math.tan(fov / 2), elv = mix(.20, 1.10, rise), d0 = 1.34 / tf * Math.max(1, .62 / asp), d1 = Math.max(1.40 / tf, 1.72 / (tf * asp)), dist = mix(d0, d1, rise) + .5 * Math.sin(Math.PI * open) * (1 - rise * .5), at = [mix(0, .17, rise), mix(.98, .0, rise), mix(0, .03, rise)];
  view = camera([at[0], at[1] + dist * Math.sin(elv), at[2] + dist * Math.cos(elv)], at, fov, asp);
  const r = radius(p), na = needleAngle(r), turn = still.matches ? 0 : na - TAU * p, spin0 = -.6 - t * .55, spin = mix(spin0, turn, open >= 1 ? 1 : smooth(.5, 1, open)); const rot = open >= 1 ? turn : spin0 + (((turn - spin0) % TAU + TAU * 1.5) % TAU - Math.PI) * smooth(.3, 1, open);
  const tip = [r * Math.cos(na), .02, -r * Math.sin(na)]; void spin;
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
  const flat = (tex, scale, y, a, o, kind = 0, x = 0, z = 0) => { const s = X.f; gl.useProgram(s.p); gl.uniformMatrix4fv(s.u.uM, false, kind ? mul(view.M, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, 0, z, 1])) : view.M); gl.uniform4f(s.u.uS, scale, y, 0, 0); gl.uniform1f(s.u.uA, a); gl.uniform1f(s.u.uO, o); gl.uniform1f(s.u.uKind, kind); gl.uniform3fv(s.u.uEye, view.eye); if (tex) gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindVertexArray(X.quad.v); gl.drawArrays(gl.TRIANGLES, 0, X.quad.n); };
  const grow = mix(.36, 1, open); gl.depthMask(false); flat(null, 1.85 * grow, -.06, 0, .55, 1); flat(X.plate, RIM * grow, -.012, rot, open < 1 ? smooth(.0, .5, open) : 1); gl.depthMask(true);
  let s = X.s; gl.useProgram(s.p); gl.uniformMatrix4fv(s.u.uM, false, view.M); gl.uniform1f(s.u.uTwist, twist); gl.uniform1f(s.u.uOpen, open); gl.uniform1f(s.u.uSpin, rot); gl.uniform1f(s.u.uNow, playing || held ? p : -99); gl.uniform1f(s.u.uRate, rate()); gl.uniform1f(s.u.uMix, bandMix); gl.uniform1f(s.u.uDR, (R1 - R0) / (END + .4)); gl.uniform3fv(s.u.uEye, view.eye); gl.uniform3fv(s.u.uTip, tip); gl.uniform1f(s.u.uGlow, arm * (1 - armSwing)); gl.bindVertexArray(X.slab.v); gl.drawElementsInstanced(gl.TRIANGLES, X.slab.n, gl.UNSIGNED_SHORT, 0, X.N);
  if (lab > 0) { gl.depthMask(false); flat(X.label, .375 * (.6 + .4 * lab), .006, rot + .4, lab); gl.depthMask(true); }
  if (arm > 0) {
    const pa = Math.atan2(-(tip[2] - ARM.z), tip[0] - ARM.x), rest = -Math.PI / 2 - .02, a = mix(rest, pa < 0 ? pa : pa - TAU, 1 - armSwing), S4 = X.a; gl.useProgram(S4.p); gl.uniformMatrix4fv(S4.u.uM, false, view.M); gl.uniform4f(S4.u.uS, ARM.x, 0, ARM.z, 0); gl.uniform3fv(S4.u.uEye, view.eye); gl.uniform1f(S4.u.uO, arm);
    const part = (m, ang, lift, sh) => { gl.uniform1f(S4.u.uA, ang); gl.uniform1f(S4.u.uLift, lift); gl.uniform1f(S4.u.uShade, sh); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
    const lift = .055 * Math.sin(Math.PI * clamp(armSwing, 0, 1)) + .02 * armSwing; gl.depthMask(false); part(X.arm, a, lift, 1); gl.depthMask(true); part(X.post, 0, 0, 0); part(X.arm, a, lift, 0);
    if (armSwing < .5) { gl.depthMask(false); flat(null, .17, .06, 0, .55 * (1 - 2 * armSwing) * (playing ? 1 : .5), 2, tip[0], tip[2]); gl.depthMask(true); }
  }
}

/* a plain drawing for browsers without WebGL 2 */
let flat2 = null;
function draw2(p) {
  const g = cv.getContext('2d'), n = Math.min(W, H); if (!flat2) { flat2 = el('canvas', { width: 1100, height: 1100 }); const c = flat2.getContext('2d'); c.save(); plate(c, 1100); D.forEach((r, i) => { const t = T[i], a = (i + 1 < D.length ? T[i + 1] : END) - t; c.strokeStyle = '#' + r[11]; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, radius(t) / RIM * 550, -t * TAU, -(t + clamp(a, .004, .085)) * TAU, true); c.stroke(); }); c.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(cv.width / 2, cv.height / 2); const s = cv.width / W * n * .46; g.save(); g.rotate(still.matches ? 0 : p * TAU); g.drawImage(flat2, -s, -s, 2 * s, 2 * s); g.restore(); const a = still.matches ? -p * TAU : 0, r = radius(p) / RIM * s; g.strokeStyle = '#eaf2f7'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.stroke(); g.fillStyle = '#ffb84d'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 7, 0, TAU); g.fill();
}

/* ---------- touch the record: turn it by hand, or tap a ring ---------- */
function under(ev) {
  const b = cv.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 2 - 1, y = 1 - (ev.clientY - b.top) / b.height * 2; if (!view) return null;
  const d = unit([0, 1, 2].map(i => view.f[i] + view.r[i] * x * view.asp / view.t + view.u[i] * y / view.t)), k = -view.eye[1] / d[1]; if (k < 0) return null; const px = view.eye[0] + d[0] * k, pz = view.eye[2] + d[2] * k; return { r: Math.hypot(px, pz), a: Math.atan2(-pz, px) };
}
cv.addEventListener('pointerdown', ev => { if (!ready || !gl) return; const q = under(ev); if (!q || q.r > RIM) return; if (intro < INTRO) { intro = INTRO; say(''); } held = { a: q.a, x: ev.clientX, y: ev.clientY, moved: 0, p: clamp(heard(), 0, END), was: playing, r: q.r, a0: q.a, last: performance.now() }; cv.setPointerCapture(ev.pointerId); });
cv.addEventListener('pointermove', ev => {
  if (!held) return; const q = under(ev); if (!q) return; held.moved = Math.max(held.moved, Math.hypot(ev.clientX - held.x, ev.clientY - held.y)); if (held.moved < 6) return;
  if (held.was && playing) { stop(); held.was = true; } cv.classList.add('held'); let d = q.a - held.a; d = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI; held.a = q.a; const a = held.p; held.p = clamp(held.p - d / TAU, 0, END - .01); pos = held.p; scratch(a, held.p);
});
const letGo = ev => {
  if (!held) return; const h = held, q = under(ev); held = null; cv.classList.remove('held');
  if (h.moved < 6 && q && q.r > R0 * .95 && q.r < R1 + .03) { const na = needleAngle(q.r), p = clamp(heard(), 0, END), spin = still.matches ? 0 : needleAngle(radius(p)) - TAU * p, f = (((q.a - spin) / TAU) % 1 + 1) % 1, y = (q.r - R0) / (R1 - R0) * (END + .4); void na; let k = Math.round(y - f) + f; jump(clamp(k, 0, END - .02)); if (!playing) start(); } else if (h.was) { pos = h.p; start(); }
};
cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', () => { held = null; cv.classList.remove('held'); });
/** turning by hand plays the notes that pass under the needle */
function scratch(a, b) { if (!ac || !G || Math.abs(b - a) > .6) return; const [x, y] = a < b ? [a, b] : [b, a]; let n = 0; for (const e of EV) if (e.t > x && e.t <= y && !e.cloud && n++ < 6) sound(G, e, ac.currentTime + .005); }

/* ---------- words on the page ---------- */
const PHASE = t => t < 23.5 ? 'Open water' : t < 31.2 ? 'Marsh grows' : 'Trees and plants';
let said = null; function say(html) { if (html === said) return; said = html; const s = $('say'); if (!html) { s.style.opacity = 0; return; } s.style.opacity = 1; s.replaceChildren(...html.split('|').map((x, i) => i ? el('b', { textContent: x }) : document.createTextNode(x))); }
const show = (b, v) => BANDS[b].id === 'temp' ? v.toFixed(1) + ' °C' : v.toFixed(3);
let lastNow = [], lastText = 0;
/** the note of each band that sounds at this moment */
function current(p) { const o = BANDS.map(() => null); for (const e of EV) { if (e.t > p + 1e-6) break; if (e.b !== undefined && p - e.t < Math.max(1.1, e.len)) o[e.b] = e; } return o; }
function words(p, now) {
  if (now - lastText < 90) return; lastText = now; const y = Math.min(2026, Y0 + Math.floor(p)), m = clamp(Math.floor(p * 12), 0, MONTH.length - 1), q = MONTH[m]; $('nyear').textContent = y; $('ncover').textContent = PHASE(p) + (playing || held ? ', ' + MONTHS[m % 12] : ''); $('nlooks').textContent = !(playing || held) && p === 0 ? 'Ready to play' : q.clear.length + (q.clear.length === 1 ? ' clear look' : ' clear looks') + ' this month' + (q.cloud ? ', ' + q.cloud + ' cloudy' : ''); if (document.activeElement !== $('seek') || playing) $('seek').value = Math.round(p / END * 1000); $('seek').setAttribute('aria-valuetext', String(y));
  lastNow = current(p); lastNow.forEach((e, b) => { const w = ROW[b]; w.val.textContent = e ? show(b, e.v) + '  ' + NOTE(fit(S.inst[b], e.midi)) : 'rest'; w.bar.style.width = e ? clamp(e.v / (BANDS[b].id === 'temp' ? WARM : FULL), 0, 1) * 100 + '%' : 0; });
  if ($('card').open) card(openCard, p);
}
const ROW = [];
function rows() {
  const box = $('players'); box.replaceChildren(); [3, 2, 1, 4, 5, 6, 0].forEach(b => {
    const B = BANDS[b], bar = el('i'), val = el('span', { className: 'val', textContent: 'rest' }), sel = el('select', { id: 'inst-' + B.id, ariaLabel: 'Instrument for ' + B.name }), mute = el('button', { type: 'button', id: 'on-' + B.id }), info = el('button', { type: 'button', textContent: 'How it becomes sound' });
    bar.style.background = B.col; for (const k in INSTR) sel.append(el('option', { value: k, textContent: INSTR[k] })); info.setAttribute('aria-label', 'How ' + B.name + ' becomes sound');
    sel.onchange = async () => { S.inst[b] = sel.value; if (ac) await load([sel.value]); change(); sync(); }; mute.onclick = () => { S.on[b] = !S.on[b]; sync(); }; info.onclick = () => { openCard = b; card(b, clamp(heard(), 0, END), true); $('card').showModal(); };
    const row = el('div', { className: 'pl' }, el('span', { className: 'dot' }), el('span', { className: 'nm', textContent: B.name }), el('span', { className: 'bar' }, bar), val, el('span', { className: 'ctl' }, sel, mute, info)); row.firstChild.style.background = B.col; if (matchMedia('(max-width:899px)').matches) row.insertBefore(val, row.children[2]); box.append(row); ROW[b] = { row, bar, val, sel, mute };
  });
  for (const [k, name, text, act] of [['beat', 'Heartbeat', 'One at each New Year. It gets louder when near infrared swings more within that year.', 'on-beat'], ['cloud', 'Clouds', 'A cloudy image cannot show the ground. It makes no note, only a soft brush.', 'on-cloud']]) { const m = el('button', { type: 'button', id: act }); m.onclick = () => { S[k] = !S[k]; sync(); }; const row = el('div', { className: 'pl' }, el('span', { className: 'dot' }), el('span', { className: 'nm', textContent: name }), el('span', { className: 'quiet more', textContent: text }), el('span', { className: 'ctl' }, m)); row.firstChild.style.background = k === 'beat' ? '#ff5a3d' : '#eaf2f7'; row.children[2].style.gridColumn = matchMedia('(max-width:899px)').matches ? '2/-1' : '3/5'; box.append(row); ROW[k] = { row, mute: m }; }
}
function chips(id, name, items, pick) { const f = $(id); for (const k in items) { const i = el('input', { type: 'radio', name, id: name + '-' + k, value: k }); i.onchange = () => pick(k); f.append(el('label', {}, i, el('span', { textContent: items[k][0] }))); } }
function sync() {
  BANDS.forEach((B, b) => { const r = ROW[b]; r.sel.value = S.inst[b]; r.mute.textContent = S.on[b] ? 'Playing' : 'Silent'; r.mute.setAttribute('aria-pressed', S.on[b]); r.mute.setAttribute('aria-label', B.name + (S.on[b] ? ' is playing' : ' is silent')); r.row.classList.toggle('off', !S.on[b]); });
  for (const k of ['beat', 'cloud']) { const r = ROW[k]; r.mute.textContent = S[k] ? 'Playing' : 'Silent'; r.mute.setAttribute('aria-pressed', S[k]); r.row.classList.toggle('off', !S[k]); }
  for (const [n, v] of [['mood', S.mood], ['busy', S.busy], ['part', S.part], ['speed', S.speed]]) { const i = $(n + '-' + v); if (i) i.checked = true; }
  let set = ''; for (const k in SETS) if (SETS[k][1].every((x, i) => x === S.inst[i])) set = k; for (const k in SETS) $('set-' + k).checked = k === set;
  $('reach').value = S.reach; $('reachv').textContent = S.reach + ' steps from the darkest to the brightest value'; $('echo').value = S.echo; $('echov').textContent = S.echo + ' %'; sheet = null;
}

/* ---------- card: from value to note ---------- */
let openCard = 3, cardKey = '';
function onRecord(b) { showBand = b; if (b >= 0) paint(b); }
function card(b, p, fresh) {
  const B = BANDS[b], heat = B.id === 'temp', e = lastNow[b] || current(p)[b]; if (fresh) { $('ctitle').textContent = 'How ' + B.name.toLowerCase() + ' becomes sound'; $('csees').textContent = B.sees + ' Wavelength on Landsat 8 and 9: ' + B.um + '.'; cardKey = ''; $('cchart').textContent = (heat ? 'Surface temperature in °C' : 'Reflectance') + ' at this pixel, every clear look from 1972 to 2026'; }
  const unitStep = (heat ? WARM : FULL) / S.reach, us = heat ? unitStep.toFixed(1) + ' °C' : unitStep.toFixed(3), key = (e ? e.t : 'none') + S.reach + S.mood + S.inst[b]; chart(b, p); if (key === cardKey) return; cardKey = key;
  $('crule').textContent = 'The rule for this band: every ' + us + ' is one step up the ' + MOODS[S.mood][0].toLowerCase() + ' scale, starting at ' + NOTE(B.home) + '. It plays ' + B.n[+S.busy] + (B.n[+S.busy] === 1 ? ' note' : ' notes') + ' a year.';
  const li = (a, c, d) => el('li', {}, el('small', { textContent: a }), el('b', { textContent: c }), el('small', { textContent: d }));
  if (!e) { $('cnow').textContent = playing ? 'No value at this moment. This band is resting.' : 'Press play to see it happen.'; $('csteps').replaceChildren(); return; }
  const n = e.ids.length, first = D[e.ids[0]], old = first[3] === 'TOA', m = Math.floor(e.t * 12) % 12, dn = v => heat ? Math.round((v + 273.15 - 149) / .00341802) : Math.round((v + .2) / .0000275);
  $('cnow').textContent = (n === 1 ? 'One clear look, ' : n + ' clear looks around ') + MONTHS[m] + ' ' + (Y0 + Math.floor(e.t + 1e-6)) + ' (Landsat ' + [...new Set(e.ids.map(i => D[i][1]))].join(', ') + ')';
  const raw = e.ids.slice(0, 3).map(i => dn(D[i][COL[B.id]]).toLocaleString('en-US')).join(' · ') + (n > 3 ? ' · …' : '');
  $('csteps').replaceChildren(
    old ? li('1. The scanner measured', show(b, e.v), 'top-of-atmosphere reflectance' + (n > 1 ? ', average of ' + n : '')) : li('1. Stored in the image file', raw, heat ? '× 0.00341802 + 149, minus 273.15 gives °C' : '× 0.0000275 − 0.2 gives reflectance'),
    li('2. The value', show(b, e.v), (heat ? 'surface temperature' : old ? 'share of the light sent back' : 'surface reflectance') + (n > 1 ? ', average of ' + n + ' looks' : '')),
    li('3. Divided by ' + us, 'step ' + e.k, 'of ' + S.reach),
    li('4. ' + e.k + (e.k === 1 ? ' step' : ' steps') + ' up from ' + NOTE(B.home), NOTE(e.midi), (e.hold ? 'the same note as before, so the ' + INSTR[S.inst[b]].toLowerCase() + ' waits' : 'played by the ' + INSTR[S.inst[b]].toLowerCase()) + (fit(S.inst[b], e.midi) !== e.midi ? ', as ' + NOTE(fit(S.inst[b], e.midi)) + ' to fit its range' : '')));
}
function chart(b, p) {
  const c = $('bandchart'), w = c.clientWidth, h = 170, k = Math.min(2, devicePixelRatio || 1), B = BANDS[b], heat = B.id === 'temp', id = COL[B.id]; if (!w) return; if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); c.height = h * k; }
  const g = c.getContext('2d'), top = heat ? 45 : B.id === 'nir' ? .5 : B.id === 'swir1' ? .3 : .2, x = t => 44 + (w - 56) * t / END, y = v => h - 26 - (h - 40) * clamp(v / top, 0, 1); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.font = '13px "IBM Plex Sans",sans-serif'; g.fillStyle = '#b9cad8'; g.strokeStyle = '#23375f'; g.lineWidth = 1; g.textBaseline = 'middle'; g.textAlign = 'right';
  for (let i = 0; i <= 2; i++) { const v = top * i / 2; g.beginPath(); g.moveTo(44, Math.round(y(v)) + .5); g.lineTo(w - 12, Math.round(y(v)) + .5); g.stroke(); g.fillText(heat ? v.toFixed(0) + '°' : v.toFixed(2).replace(/0$/, ''), 38, y(v)); }
  g.textAlign = 'center'; for (const yr of w < 460 ? [1980, 2000, 2020] : [1975, 1985, 1995, 2005, 2015, 2025]) g.fillText(yr, x(yr - Y0), h - 9);
  g.strokeStyle = B.col; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); let prev = -9; D.forEach((r, i) => { if (r[2] !== 'clear' || r[id] === null) return; if (T[i] - prev > 1.2) g.moveTo(x(T[i]), y(r[id])); else g.lineTo(x(T[i]), y(r[id])); prev = T[i]; }); g.stroke();
  const e = lastNow[b]; g.strokeStyle = '#eaf2f7'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x(p), 8); g.lineTo(x(p), h - 26); g.stroke(); if (e) { g.fillStyle = '#eaf2f7'; g.beginPath(); g.arc(x(e.t), y(e.v), 6, 0, TAU); g.fill(); }
}
$('cclose').onclick = () => $('card').close(); $('cshow').onclick = () => { $('paint').value = openCard; onRecord(openCard); $('card').close(); $('stage').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); }; $('card').addEventListener('click', ev => { if (ev.target === $('card')) $('card').close(); });

/* ---------- the score ---------- */
let sheet = null; const ORDER = [6, 5, 4, 3, 2, 1, 0];
function geometry() { const c = $('sheet'), w = c.parentNode.clientWidth, slim = w < 640, lane = slim ? 46 : 54, left = slim ? 8 : 172, top = 26; return { c, w, slim, lane, left, top, h: top + lane * 7 + 26, x: t => left + (w - left - 8) * t / END }; }
function drawSheet(p) {
  const q = geometry(), k = Math.min(2, devicePixelRatio || 1), { c, w, h, x } = q; if (!w) return;
  if (!sheet || sheet.w !== w) {
    c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.height = h + 'px'; const o = el('canvas', { width: c.width, height: c.height }), g = o.getContext('2d'); g.scale(k, k); g.font = '14px "IBM Plex Sans",sans-serif'; g.textBaseline = 'middle';
    for (const key of ['water', 'marsh', 'trees']) { const [n, a, z] = PARTS[key], e = Math.min(END, z); g.fillStyle = key === 'marsh' ? '#0d2148' : '#0a1c42'; g.fillRect(x(a), q.top - 4, x(e) - x(a) - 2, q.lane * 7 + 6); g.fillStyle = '#b9cad8'; const t = q.slim && key === 'marsh' ? 'Marsh' : n; g.textAlign = 'left'; if (g.measureText(t).width < x(e) - x(a)) g.fillText(t, x(a) + 4, 11); }
    ORDER.forEach((b, i) => { const y = q.top + q.lane * i, B = BANDS[b]; g.strokeStyle = '#23375f'; g.lineWidth = 1; g.beginPath(); g.moveTo(q.left, Math.round(y + q.lane - 5) + .5); g.lineTo(w - 8, Math.round(y + q.lane - 5) + .5); g.stroke(); g.fillStyle = B.col; g.beginPath(); g.arc(q.slim ? q.left + 8 : 8, q.slim ? y + 7 : y + q.lane / 2, 5, 0, TAU); g.fill(); g.fillStyle = '#eaf2f7'; g.textAlign = 'left'; g.font = (q.slim ? '13px' : '15px') + ' "IBM Plex Sans",sans-serif'; g.fillText(B.name, q.slim ? q.left + 18 : 22, q.slim ? y + 8 : y + q.lane / 2); });
    const big = q.slim ? 1.5 : 1.9; for (const e of EV) if (e.b !== undefined) { const i = ORDER.indexOf(e.b), y = q.top + q.lane * (i + 1) - 8 - (q.lane - (q.slim ? 22 : 14)) * e.k / S.reach; g.globalAlpha = !S.on[e.b] ? .25 : e.hold ? .38 : 1; g.fillStyle = BANDS[e.b].col; g.beginPath(); g.arc(x(e.t), y, e.hold ? big * .7 : big + (e.len > .2 ? .7 : 0), 0, TAU); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = '#b9cad8'; g.font = '13px "IBM Plex Sans",sans-serif'; g.textAlign = 'center'; for (const y of q.slim ? [1980, 2000, 2020] : [1975, 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025]) g.fillText(y, x(y - Y0), h - 10);
    sheet = { w, o };
  }
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(sheet.o, 0, 0); g.scale(k, k); g.strokeStyle = '#eaf2f7'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x(p), q.top - 6); g.lineTo(x(p), h - 22); g.stroke();
  lastNow.forEach((e, b) => { if (e && playing && S.on[b] && p - e.t < Math.max(.12, e.len)) { const i = ORDER.indexOf(b), y = q.top + q.lane * (i + 1) - 8 - (q.lane - (q.slim ? 22 : 14)) * e.k / S.reach; g.fillStyle = '#eaf2f7'; g.beginPath(); g.arc(x(e.t), y, 5, 0, TAU); g.fill(); } });
}
const where = ev => { const q = geometry(), b = q.c.getBoundingClientRect(); return clamp((ev.clientX - b.left - q.left) / (q.w - q.left - 8) * END, 0, END - .02); };
$('sheet').addEventListener('click', ev => { if (ready) { jump(where(ev)); if (!playing) start(); } });
$('sheet').addEventListener('pointermove', ev => { if (!ready || ev.pointerType === 'touch') return; const p = where(ev), t = $('tip'), y = Math.floor(p), m = Math.floor(p * 12), lines = [MONTHS[m % 12] + ' ' + (Y0 + y)], q = BANDS.map((B, b) => mean(b, m, 1)); if (q.every(v => !v)) lines.push('no clear look'); else ORDER.forEach(b => { if (q[b]) lines.push(BANDS[b].name + '  ' + show(b, q[b].v)); }); t.replaceChildren(...lines.map((s, i) => el('div', { textContent: s, style: i ? '' : 'font-weight:600' }))); t.style.display = 'block'; const w = $('sheet').parentNode.clientWidth, x = geometry().x(p); t.style.left = clamp(x + 14, 0, w - t.offsetWidth - 4) + 'px'; t.style.top = '34px'; });
$('sheet').addEventListener('pointerleave', () => { $('tip').style.display = 'none'; });
function table() { const t = $('years'), head = ['Year', 'Clear', 'Cloudy', 'Blue', 'Green', 'Red', 'Near infrared', 'Shortwave 1', 'Shortwave 2', 'Temperature']; const tr = (c, a) => el('tr', {}, ...a.map(x => el(c, { textContent: x }))); const body = el('tbody'); for (let y = 0; y <= Math.floor(END); y++) { let n = 0, c = 0; for (let m = y * 12; m < Math.min(MONTH.length, y * 12 + 12); m++) { n += MONTH[m].clear.length; c += MONTH[m].cloud; } body.append(tr('td', [Y0 + y, n, c, ...[6, 5, 4, 3, 2, 1, 0].map(b => { const q = mean(b, y * 12, 12); return q ? show(b, q.v) : '–'; })])); } t.replaceChildren(el('thead', {}, tr('th', head)), body); }

/* ---------- buttons ---------- */
$('play').onclick = () => { if (!ready) return; playing ? stop() : start(); };
$('again').onclick = () => { if (playing) stop(); pos = 0; intro = 0; $('stage').scrollIntoView({ block: 'nearest' }); };
$('seek').oninput = () => jump($('seek').value / 1000 * END);
$('reach').oninput = () => { S.reach = +$('reach').value; change(); sync(); }; $('echo').oninput = () => { S.echo = +$('echo').value; tune(G); sync(); }; $('vol').oninput = () => { vol = $('vol').value / 100; tune(G); };
const pickOne = o => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
$('dice').onclick = async () => { const pool = { temp: ['glass', 'cello', 'piano'], red: ['cello', 'piano', 'guitar', 'marimba'], green: ['flute', 'glass', 'harp', 'kalimba'] }; S.inst = BANDS.map(B => { const p = pool[B.id] || ['piano', 'harp', 'guitar', 'guzheng', 'kalimba', 'marimba', 'musicbox']; return p[Math.floor(Math.random() * p.length)]; }); S.mood = pickOne(MOODS); S.busy = pickOne(BUSY); S.speed = ['a', 'b', 'b', 'c'][Math.floor(Math.random() * 4)]; S.reach = 13 + Math.floor(Math.random() * 11); S.echo = 20 + Math.floor(Math.random() * 60); if (ac) await load(S.inst); change(); sync(); if (!playing) start(); };
$('reset').onclick = async () => { const p = S.part; S = OURS(); S.part = p; if (ac) await load(S.inst); change(); sync(); };
addEventListener('keydown', ev => { if (ev.key === ' ' && ready && /^(BODY|CANVAS|MAIN)$/.test(document.activeElement.tagName)) { ev.preventDefault(); $('play').click(); } });

/* ---------- every picture ---------- */
let seen = true, sheetSeen = true; new IntersectionObserver(v => { seen = v[0].isIntersecting; }).observe($('stage')); new IntersectionObserver(v => { sheetSeen = v[0].isIntersecting; }).observe($('sheet'));
function size() { const k = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; const w = Math.round(W * k), h = Math.round(H * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
let was = '';
function tick(now) {
  requestAnimationFrame(tick); if (!ready) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const p = clamp(heard(), 0, END);
  if (intro < INTRO) { intro = Math.min(INTRO, intro + dt); say(intro < 1.6 ? 'One pixel, ' + D.length.toLocaleString('en-US') + ' looks from space' : intro < 4.4 ? 'Turn it once for every year' : intro < 7.4 ? 'and open it into a record|' + Math.min(2026, Math.round(mix(1972, 2026, smooth(4.4, 7.2, intro)))) : ''); } else if (said) say('');
  const want = playing || pos > 0 ? 0 : 1; armSwing += clamp(want - armSwing, -dt * 1.6, dt * 1.6); bandMix = clamp(bandMix + (showBand >= 0 ? dt : -dt) * 2.4, 0, 1);
  size(); const key = [p.toFixed(4), intro, armSwing, bandMix, W, H, playing].join(); if (seen && key !== was) { gl ? draw(p) : draw2(p); was = key; } words(p, now); if (sheetSeen || !sheet) drawSheet(p);
}
async function go() {
  const [rows_, map] = await Promise.all(['pixel.json', 'sounds.json'].map(async u => (await fetch(u)).json())); MAP = map; readTable(rows_);
  compose(); rows();
  chips('sets', 'set', SETS, async k => { S.inst = SETS[k][1].slice(); if (ac) await load(S.inst); change(); sync(); }); chips('moods', 'mood', MOODS, k => { S.mood = k; change(); sync(); }); chips('busy', 'busy', BUSY, k => { S.busy = k; change(); sync(); }); chips('parts', 'part', PARTS, k => { S.part = k; const [a, z] = span(), p = heard(); if (p < a || p > z) jump(a); sync(); }); chips('speed', 'speed', SPEEDS, k => { const p = clamp(heard(), 0, END); S.speed = k; if (playing) anchor(p); tune(G); sync(); });
  $('paint').append(...[3, 2, 1, 4, 5, 6, 0].map(b => el('option', { value: b, textContent: BANDS[b].name.toLowerCase() }))); $('paint').onchange = () => onRecord(+$('paint').value);
  sync(); table(); $('nlook').textContent = D.length.toLocaleString('en-US'); try { await Promise.race([Promise.all([document.fonts.load('40px "Sorts Mill Goudy"'), document.fonts.load('500 20px "IBM Plex Sans"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { /* the page's own fallback letters */ }
  if (gl) build(); if (still.matches || !gl) intro = INTRO; ready = true;
}
const fail = e => { say('The record could not be loaded. Please reload the page.'); console.error(e); };
go().catch(fail);
requestAnimationFrame(tick);
/** for tests: the finished sound of a stretch, without loudspeakers */
window.recordTest = { async render(a, sec) { await load(S.inst); const c = new OfflineAudioContext(2, Math.ceil(sec * 44100), 44100), g = desk(c); tune(g); g.out.gain.value = vol * vol * 1.5; for (const e of EV) { const w = (e.t - a) / rate(); if (w >= 0 && w < sec) sound(g, e, w + .02); } return c.startRendering(); }, set(o) { Object.assign(S, o); change(); sync(); }, intro(t) { intro = t; }, pos(p) { pos = p; }, get events() { return EV; }, get state() { return S; } };
}
