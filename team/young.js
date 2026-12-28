/* GERS Lab, Young Building: a dive from space to the front door, drawn from real satellite pictures, aerial photos and laser-scan heights. It draws on one canvas and rests when it has landed. */
(function () {
  'use strict';
  const UX = .5369851, UY = -.8435917, VX = -.8435917, VY = -.5369851, D2R = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const AXIS = 57.52, DOOR = -10.4;                                      // the way the building's back faces, and where its front door is
  const BOX = { a: [-450e3, -225e3, 330e3, 225e3], b: [-180e3, -74250, 180e3, 74250], h: [-36e3, -14850, 36e3, 14850], d: [-11250, -6162.5, 11250, 12400], e: [-2800, -1650, 2800, 2970], p: [-540, -405.5, 540, 485.5], q: [-150, -150, 90, 74.25] };
  const LAMPS = [[-14.7, 15.2], [-5.6, 15.2], [-30.8, 28.2], [5.6, 28.6], [35.6, 18], [35.8, 34], [-58, 24], [5.4, 52]];

  const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform vec3 eye, RX, RY, FW, SUN; uniform vec2 zz; uniform float dawn, win, rise;
const vec3 NAVY = vec3(0., .055, .184);
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 skyc(vec3 d){
  float e = degrees(asin(clamp(d.z, -1., 1.))), k = dot(normalize(vec3(d.xy, 1e-4)), normalize(vec3(SUN.xy, 0.))), near = smoothstep(.55, 1., k);
  vec3 h0 = mix(vec3(.60, .47, .56), vec3(1., .62, .33), near), h1 = mix(vec3(.56, .48, .62), vec3(1., .70, .47), near), h2 = mix(vec3(.34, .37, .58), vec3(.66, .52, .60), near), h3 = vec3(.13, .20, .42);
  float x = max(e, 0.); vec3 c = mix(h0, h1, smoothstep(0., 2.2, x)); c = mix(c, h2, smoothstep(1.6, 6.2, x)); c = mix(c, h3, smoothstep(4.5, 11.5, x)); c = mix(c, NAVY, smoothstep(9., 17., x)); return c; }
vec3 air(vec3 c, vec3 w, float far){                                    // distance haze and valley mist, in display colours
  vec3 d = w - eye; float r = length(d); vec3 n = d / r; vec3 s = skyc(vec3(n.xy, .012)); float f = 1. - exp(-pow(r / far, 1.15)); float m = smoothstep(-2., -30., w.z) * smoothstep(180., 900., r) * .62; f = 1. - (1. - f) * (1. - m); return mix(c, s * .97, clamp(f, 0., 1.) * dawn); }
vec3 tone(vec3 c){ c = max(c, 0.); vec3 t = c * (1. + c * .16) / (1. + c * .55) * 1.10; return pow(mix(c, t, dawn), vec3(1. / 2.2)); }
`;
  const VCAM = `vec4 put(vec3 p){ vec3 d = p - eye; return vec4(dot(d, RX), dot(d, RY), dot(d, FW) * zz.x + zz.y, dot(d, FW)); }\n`;
  const GV = COMMON + VCAM + `layout(location=0) in vec3 a; uniform float lift, zk; out vec3 w; void main(){ w = a; w.z = lift > 0. ? mix(0., a.z, rise) : a.z * zk; gl_Position = put(w); }`;
  const GF = COMMON + `in vec3 w; out vec4 o; uniform sampler2D tA, tB, tH, tD, tE, tP, tQ; uniform vec4 hole; uniform float grain, isRoof; uniform vec3 lamp[8];
float lvl(vec4 b, float hi, float lo, float cell, float edge, float lf){
  vec2 m = min(w.xy - b.xy, b.zw - w.xy); float c = clamp(min(m.x, m.y) / edge, 0., 1.), t = clamp((log2(hi) - lf) / (log2(hi) - log2(lo)), 0., 1.) * c;
  float h = h21(floor(w.xy / cell) + 7.), g = smoothstep(h - .10, h + .10, t * 1.2 - .1); return mix(smoothstep(0., 1., t), g, grain); }
vec2 at(vec4 b){ return vec2((w.x - b.x) / (b.z - b.x), (b.w - w.y) / (b.w - b.y)); }
void main(){
  if (hole.z > hole.x && w.x > hole.x && w.x < hole.z && w.y > hole.y && w.y < hole.w) discard;
  vec2 dx = dFdx(w.xy), dy = dFdy(w.xy); float lf = log2(max(min(length(dx), length(dy)), 1e-4));
  const vec4 bA = vec4(-450e3, -225e3, 330e3, 225e3), bB = vec4(-180e3, -74250., 180e3, 74250.), bH = vec4(-36e3, -14850., 36e3, 14850.), bD = vec4(-11250., -6162.5, 11250., 12400.), bE = vec4(-2800., -1650., 2800., 2970.), bP = vec4(-540., -405.5, 540., 485.5), bQ = vec4(-150., -150., 90., 74.25);
  vec3 c = texture(tA, at(bA)).rgb;
  c = mix(c, texture(tB, at(bB)).rgb, lvl(vec4(-166e3, -73e3, 96e3, 73e3), 340., 170., 6000., 14e3, lf));
  c = mix(c, texture(tH, at(bH)).rgb, lvl(bH, 175., 80., 3000., 5e3, lf));
  c = mix(c, texture(tD, at(bD)).rgb, lvl(bD, 27., 13., 480., 1500., lf));
  c = mix(c, texture(tE, at(bE)).rgb, lvl(bE, 12.5, 5.5, 210., 420., lf));
  c = mix(c, texture(tP, at(bP)).rgb, lvl(bP, 2.9, 1.35, 48., 70., lf));
  c = mix(c, texture(tQ, at(bQ)).rgb, lvl(bQ, .47, .22, 8., 14., lf));
  { float fine = smoothstep(-2.2, -4.2, lf) * smoothstep(.0, .07, c.g - max(c.r, c.b) * .94); vec2 q = w.xy; float k = h21(floor(q * 9.)) * .5 + h21(floor(q * 21. + 3.)) * .5 - .5, b = h21(floor(q * 2.6)) - .5; c *= 1. + fine * (k * .30 + b * .05); }
  vec3 l = lin(c), day = l;
  if (dawn > .001) {
    vec3 n = normalize(cross(dFdx(w), dFdy(w))); if (n.z < 0.) n = -n;
    float hi = smoothstep(4., 30., w.z), r = distance(w, eye);
    vec3 am = vec3(.45, .53, .72) * 1.12 + vec3(.30, .17, .12) * smoothstep(120., 900., r); if (isRoof > .5) am = vec3(.50, .55, .74) * (.9 + .35 * clamp(dot(n, normalize(vec3(SUN.xy, .9))), 0., 1.)) + vec3(.5, .24, .1) * pow(clamp(dot(n, normalize(vec3(SUN.xy, .25))), 0., 1.), 1.5);
    vec3 su = vec3(1.25, .62, .28) * (hi * .55 + .18 * smoothstep(300., 1500., r)) * (1. - isRoof);
    vec3 k = am + su; float v = w.x * ${VX} + w.y * ${VY}, u = w.x * ${UX} + w.y * ${UY};
    vec3 warm = vec3(1.9, 1.02, .40);
    for (int i = 0; i < 8; i++) { float d2 = dot(w.xy - lamp[i].xy, w.xy - lamp[i].xy); k += warm * win * (1. - isRoof) * (.85 / (1. + d2 / 7.) / (1. + d2 / 60.)); }
    float f = max(v - 8.4, 0.), s = smoothstep(-37.5, -34., u) * smoothstep(16.5, 13., u); k += warm * win * (1. - isRoof) * s * step(8.2, v) * (.34 * exp(-f / 3.2) + .10 * exp(-f / 9.));
    float dr = exp(-pow((u - ${DOOR.toFixed(2)}) / 3.2, 2.)); k += warm * win * (1. - isRoof) * dr * step(8.2, v) * .55 * exp(-f / 4.5);
    l = mix(day, l * k, dawn); }
  vec3 q = tone(l); q = air(q, w, 5200.); o = vec4(q, 1.); }`;
  const WV = COMMON + VCAM + `layout(location=0) in vec3 a; layout(location=1) in vec2 t; layout(location=2) in vec3 n; layout(location=3) in vec4 k; out vec3 w, N; out vec2 T; out vec4 K; out vec3 L;
void main(){ L = a; float z = k.w > .5 ? mix(-1.5, a.z, rise) : a.z; w = vec3(a.x * ${UX} + a.y * ${VX}, a.x * ${UY} + a.y * ${VY}, z); N = vec3(n.x * ${UX} + n.y * ${VX}, n.x * ${UY} + n.y * ${VY}, n.z); T = t; K = k; gl_Position = put(w); }`;
  const WF = COMMON + `in vec3 w, N; in vec2 T; in vec4 K; in vec3 L; out vec4 o; uniform sampler2D tW, tG;
void main(){
  vec3 c = K.rgb, em = vec3(0.); vec3 n = normalize(N); if (dot(n, w - eye) > 0.) discard;
  if (T.x >= 0.) { c = texture(tW, T).rgb; vec4 g = texture(tG, T); float id = clamp(g.g / max(g.r, .02), 0., 1.), on = smoothstep(id, id + .16, win * 1.1); vec3 hue = mix(vec3(1.55, .74, .22), vec3(1.45, .90, .42), fract(id * 7.31)); em = hue * pow(g.r, 1.5) * on * (.75 + .55 * fract(id * 13.7)) * dawn; c *= 1. - g.r * on * .5; }
  else if (T.y > 0.) {                                                    // the other buildings: plain walls with rows of windows
    float s = abs(n.x * ${UX} + n.y * ${UY}) > .7 ? L.y : L.x, z = T.y * 40.; vec2 g = vec2(s / 3.4, z / 3.5); vec2 f = abs(fract(g) - .5), id = floor(g); float aa = fwidth(g.x) + fwidth(g.y); float m = (1. - smoothstep(.20 - aa, .20 + aa, f.x)) * (1. - smoothstep(.23 - aa, .23 + aa, f.y)) * step(1.2, z); float r = h21(id + floor(L.xy / 60.)); c = mix(c, vec3(.10, .13, .17), m * .85); em = vec3(1.7, 1.0, .42) * m * step(r, .34) * win * .75; }
  vec3 l = lin(c); vec3 s3 = normalize(vec3(SUN.xy, .16)); float up = n.z * .5 + .5, sun = clamp(dot(n, s3), 0., 1.);
  vec3 am = mix(vec3(.30, .33, .44), vec3(.56, .63, .88), up) * 1., k = am + vec3(1.5, .72, .30) * sun * .85;
  float f = clamp((L.z - 1.6) / 4., 0., 1.); k *= mix(.72, 1., f) * (1. - K.w) + K.w;
  for (int i = 0; i < 2; i++) { vec2 p = i == 0 ? vec2(-14.7, 15.2) : vec2(-5.6, 15.2); vec3 d = vec3(p, 5.2) - L; k += vec3(1.9, 1.02, .40) * win * .75 * max(dot(normalize(d), vec3(n.x * ${UX} + n.y * ${UY}, n.x * ${VX} + n.y * ${VY}, n.z)), 0.) / (1. + dot(d, d) / 14.); }
  vec3 day = l * (.62 + .5 * clamp(dot(n, normalize(vec3(-.5, -.6, .7))), 0., 1.)); l = mix(day, l * k + em, dawn);
  o = vec4(air(tone(l), w, 5200.), 1.); }`;
  const TV = COMMON + VCAM + `layout(location=0) in vec4 a; layout(location=1) in vec4 n; layout(location=2) in vec2 m; uniform sampler2D tC; uniform vec4 bC; uniform float f, lod, px; out vec3 C; out vec4 R; out vec3 w; out float X;
void main(){
  w = vec3(a.xy, mix(a.z - m.y, a.z, rise)); gl_Position = put(w); float z = gl_Position.w, s = a.w * mix(.35, 1., rise); gl_PointSize = clamp(2. * s * f / z, 1.2, px); if (rise < .02) gl_Position = vec4(2., 2., 2., 1.);
  vec3 c = textureLod(tC, vec2((a.x - bC.x) / (bC.z - bC.x), (bC.w - a.y) / (bC.w - bC.y)), lod).rgb; float g = min(dot(c, vec3(.3, .59, .11)), .42), gr = smoothstep(-.02, .05, c.g - (c.r + c.b) * .5); c = mix(c, vec3(.25, .33, .17) * (.55 + g * 1.4), 1. - .38 * gr); C = lin(c * (.70 + .55 * fract(n.w * 91.7))); R = vec4(n.w * 6.2831, floor(fract(n.w * 57.) * 4.), m.x, 0.);
  vec3 N = normalize(n.xyz * 2. - 1.); vec3 S = normalize(vec3(SUN.xy, .10)); float t = dot(N, S), up = N.z * .5 + .5;
  vec3 vd = normalize(w - eye); float rim = pow(1. - abs(dot(N, vd)), 2.5) * smoothstep(.62, 1., m.x) * smoothstep(-.2, .5, t + .35);
  vec3 am = mix(vec3(.12, .15, .23), vec3(.56, .66, .92), up) * mix(.16, 1.10, m.x * m.x), su = vec3(2.3, 1.12, .42) * (rim * .75 + .8 * smoothstep(.05, .9, t) * smoothstep(.4, .95, m.x)) * (.45 + .55 * smoothstep(-8., 26., w.z));
  vec3 k = am + su; for (int i = 0; i < 2; i++) { vec2 p = i == 0 ? vec2(-14.7, 15.2) : vec2(-5.6, 15.2); vec2 q = p.x * vec2(${UX}, ${UY}) + p.y * vec2(${VX}, ${VY}); vec3 d = vec3(q, 5.2) - w; k += vec3(1.9, 1.02, .40) * win * .6 / (1. + dot(d, d) / 10.); }
  C = mix(C * (.55 + .75 * m.x), C * k, dawn); X = su.r * dawn; }`;
  const TF = COMMON + `in vec3 C; in vec4 R; in vec3 w; in float X; out vec4 o; uniform sampler2D tL; void main(){ vec2 p = gl_PointCoord - .5; float c = cos(R.x), s = sin(R.x); p = mat2(c, -s, s, c) * p; if (max(abs(p.x), abs(p.y)) > .5) discard; vec2 u = p + .5; vec4 t = texture(tL, vec2((u.x + mod(R.y, 2.)) * .5, (u.y + floor(R.y / 2.)) * .5)); float a = (t.a - .5) / max(fwidth(t.a), 1e-4) + .5; if (a < .08) discard; o = vec4(air(tone(C * (.62 + .76 * t.r)), w, 5200.), clamp(a, 0., 1.)); }`;
  const SV = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., .9999, 1.); }`;
  const SF = COMMON + `out vec4 o; uniform vec3 rt, up; uniform vec4 pj; /* cx, cy, f, H */
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
void main(){
  if (dawn < .002) { o = vec4(NAVY, 1.); return; }
  vec2 g = vec2(gl_FragCoord.x - pj.x, gl_FragCoord.y - pj.y) / pj.z; vec3 d = normalize(FW + rt * g.x + up * g.y), c = skyc(d); float e = degrees(asin(d.z)), az = degrees(atan(d.x, d.y)) - degrees(atan(SUN.x, SUN.y)); float ang = degrees(acos(clamp(dot(d, SUN), -1., 1.)));
  vec2 q = vec2(az * .11 + e * .10, e * .95); float n = fbm(q + vec2(fbm(q * vec2(.7, .5) + 3.1) * 1.4, 0.)); float cl = smoothstep(.50, .80, n) * smoothstep(1.2, 4., e) * smoothstep(19., 8., e); vec3 lit = mix(vec3(.62, .44, .58), vec3(1., .72, .48), exp(-ang / 13.)); c = mix(c, lit, cl * .62);
  c = mix(c, vec3(1., .70, .40), .50 * exp(-ang / 9.)); c = mix(c, vec3(1., .88, .58), .95 * exp(-ang * ang / 9.)); c = mix(c, vec3(1., .96, .80), .9 * exp(-ang * ang / 2.2)); float ds = smoothstep(1.08, .94, ang); c = mix(c, mix(vec3(1., .97, .84), vec3(1., .99, .93), smoothstep(-1., .6, e - degrees(asin(SUN.z)))), ds);
  c += (h21(gl_FragCoord.xy) - .5) / 255.; o = vec4(mix(NAVY, c, dawn), 1.); }`;
  const LV = COMMON + VCAM + `layout(location=0) in vec4 a; layout(location=1) in float id; uniform float f; out float I; void main(){ vec3 w = vec3(a.x * ${UX} + a.y * ${VX}, a.x * ${UY} + a.y * ${VY}, a.z); gl_Position = put(w); gl_PointSize = clamp(2. * a.w * f / gl_Position.w, 1., 400.); I = smoothstep(id, id + .16, win * 1.1) * dawn * rise; }`;
  const LF = `#version 300 es
precision highp float; in float I; out vec4 o; uniform float amt; void main(){ float r = length(gl_PointCoord - .5) * 2.; float g = exp(-r * r * 5.) - exp(-5.); float c = smoothstep(.16, .05, r) * step(.5, amt); if (r > 1.) discard; o = vec4((vec3(1., .62, .26) * g * min(amt, .55) + vec3(1., .9, .66) * c) * I, 0.); }`;

  class Young {
    constructor(cv, src, opt) {
      this.cv = cv; this.src = src; this.opt = opt || {}; this.s = 0; this.goal = 0; this.ptr = [0, 0]; this.pt = [0, 0]; this.win = 0; this.alive = true; this.q = 1; this.tick = this.tick.bind(this);
      this.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; const g = this.g = cv.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      if (!g) { this.fail('no webgl'); return; } cv.addEventListener('webglcontextlost', this.lost = e => { e.preventDefault(); this.fail('lost'); });
      try { this.setup(); } catch (e) { this.fail(e); return; } this.load().catch(e => this.fail(e));
    }
    fail(e) { if (this.dead) return; this.dead = true; this.why = String(e && e.message || e); if (this.opt.onfail) this.opt.onfail(this.why); }
    end() { this.alive = false; cancelAnimationFrame(this.raf); this.cv.removeEventListener('webglcontextlost', this.lost); const x = this.g && this.g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    prog(v, f) {
      const g = this.g, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); p['s' + t] = h; }
      g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error('shader: ' + (g.getProgramInfoLog(p) || '') + (g.getShaderInfoLog(p['s' + g.VERTEX_SHADER]) || '') + (g.getShaderInfoLog(p['s' + g.FRAGMENT_SHADER]) || ''));
      const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = g.getUniformLocation(p, a.name); } return { p, u };
    }
    setup() {
      const g = this.g; this.P = { g: this.prog(GV, GF), w: this.prog(WV, WF), t: this.prog(TV, TF), s: this.prog(SV, SF), l: this.prog(LV, LF) }; this.none = g.createVertexArray(); this.T = {}; this.M = {}; this.aniso = g.getExtension('EXT_texture_filter_anisotropic');
      for (const k of 'abhdepq') this.T[k] = this.tex(null, k); const b = BOX.a; this.M.g0 = this.mesh(new Float32Array([b[0], b[1], 0, b[2], b[1], 0, b[2], b[3], 0, b[0], b[3], 0]), new Uint32Array([0, 1, 2, 0, 2, 3]));
    }
    tex(img, k, w) {
      const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (!img) { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 14, 47, 255])); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); return t; }
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      for (const x of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, x, g.CLAMP_TO_EDGE); if (this.aniso) g.texParameterf(g.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, g.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t;
    }
    mesh(pos, idx, more) {
      const g = this.g, v = g.createVertexArray(); g.bindVertexArray(v); const add = (i, d, n, type, norm) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, type || g.FLOAT, !!norm, 0, 0); };
      add(0, pos, more && more.n0 || 3); for (const m of more && more.at || []) add(...m); if (idx) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW); } g.bindVertexArray(null); return { v, n: idx ? idx.length : pos.length / (more && more.n0 || 3) };
    }
    async pic(k) {
      const small = this.opt.small && 'hdepq'.includes(k); let i;
      try { const r = await fetch(this.src[k]); if (!r.ok) throw 0; i = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { i = new Image(); i.crossOrigin = 'anonymous'; i.src = this.src[k]; await i.decode(); }
      if (small) { const c = document.createElement('canvas'); c.width = i.width >> 1; c.height = i.height >> 1; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); if (i.close) i.close(); i = c; }
      if (!this.alive || this.dead) return; this.g.deleteTexture(this.T[k]); this.T[k] = this.tex(i, k); if (i.close) i.close();
    }
    async load() {
      const hs = fetch(this.src.heights).then(r => r.json()); await this.pic('a'); if (!this.alive) return; this.first = true; this.kick(); if (this.opt.onfirst) this.opt.onfirst();
      await Promise.all([...'bhdepq'].map(k => this.pic(k)).concat(hs.then(j => this.build(j)))); if (!this.alive || this.dead) return; this.ready = true; if (this.opt.onready) this.opt.onready(); this.kick();
    }
    async unpack(j) {
      const s = atob(j.z), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const raw = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), o = {};
      for (const k in j.at) { const [at, w, h, z] = j.at[k], n = w * h, a = z === 1 ? new Uint8Array(n) : new Uint16Array(n); for (let y = 0; y < h; y++) { let p = 0; for (let x = 0; x < w; x++) { const i = y * w + x; p = z === 1 ? p + raw[at + i] & 255 : p + (raw[at + i] | raw[at + n + i] << 8) & 65535; a[i] = p; } } o[k] = { w, h, a }; } return o;
    }
    async build(j) {
      const d = await this.unpack(j); if (!this.alive || this.dead) return; const g = this.g, F = (q, m) => Float32Array.from(q.a, v => v / m - 400), g1 = F(d.g1, 4), g2 = F(d.g2, 10), g3 = F(d.g3, 20);
      const soft = (a, w, h, n) => { for (; n--;) { const b = a.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; b[i] = (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 2 + a[i - w - 1] + a[i - w + 1] + a[i + w - 1] + a[i + w + 1]) / 16; } a = b; } return a; };
      const s1 = soft(g1, d.g1.w, d.g1.h, 1), s2 = soft(g2, d.g2.w, d.g2.h, 1), s3 = soft(g3, d.g3.w, d.g3.h, 1), B1 = [-6000, -6000, 18000, 13800], B2 = [-1800, -1770, 5400, 4170], B3 = BOX.p;
      const land = (z, w, h, b) => { const p = new Float32Array(w * h * 3), q = new Uint32Array((w - 1) * (h - 1) * 6); let k = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; p[i * 3] = mix(b[0], b[2], x / (w - 1)); p[i * 3 + 1] = mix(b[3], b[1], y / (h - 1)); p[i * 3 + 2] = z[i]; if (x < w - 1 && y < h - 1) { q[k++] = i; q[k++] = i + w; q[k++] = i + 1; q[k++] = i + 1; q[k++] = i + w; q[k++] = i + w + 1; } } return this.mesh(p, q); };
      this.M.g1 = land(s1, d.g1.w, d.g1.h, B1); this.M.g2 = land(s2, d.g2.w, d.g2.h, B2); this.M.g3 = land(s3, d.g3.w, d.g3.h, B3);
      const bil = (z, w, h, b) => (x, y) => { const fx = clamp((x - b[0]) / (b[2] - b[0]) * (w - 1), 0, w - 1.001), fy = clamp((b[3] - y) / (b[3] - b[1]) * (h - 1), 0, h - 1.001), i = fx | 0, k = fy | 0, a = fx - i, c = fy - k, n = k * w + i; return (z[n] * (1 - a) + z[n + 1] * a) * (1 - c) + (z[n + w] * (1 - a) + z[n + w + 1] * a) * c; };
      this.gz = bil(s3, d.g3.w, d.g3.h, B3); const gz2 = bil(s2, d.g2.w, d.g2.h, B2); this.lamps = LAMPS.map(([u, v]) => [u * UX + v * VX, u * UY + v * VY, 0]);
      this.trees(d, gz2); this.leaf(); this.others(d.b3); this.paint(); this.house();
    }
    trees(d, gz2) {
      const R = rng(7), { w, h, a } = d.t3, T = new Float32Array(w * h); for (let i = 0; i < T.length; i++) T[i] = a[i] / 2.5;
      const ex = DOOR * UX + 100 * VX, ey = DOOR * UY + 100 * VY, dense = this.opt.small ? .45 : 1, G = this.g; let cap = 1 << 17, n = 0, A = new Float32Array(cap * 4), B = new Uint8Array(cap * 4), C = new Float32Array(cap * 2);
      const add = (x, y, z, r, nx, ny, nz, id, sh, up) => { if (n === cap) { cap *= 2; const a2 = new Float32Array(cap * 4), b2 = new Uint8Array(cap * 4), c2 = new Float32Array(cap * 2); a2.set(A); b2.set(B); c2.set(C); A = a2; B = b2; C = c2; } const i = n * 4, l = Math.hypot(nx, ny, nz) || 1; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = r; B[i] = (nx / l * .5 + .5) * 255; B[i + 1] = (ny / l * .5 + .5) * 255; B[i + 2] = (nz / l * .5 + .5) * 255; B[i + 3] = id * 255; C[n * 2] = sh; C[n * 2 + 1] = up; n++; };
      const close = () => { // near ones first, so that the far ones behind them need no drawing
        const K = 256, bin = new Uint8Array(n), at = new Uint32Array(K + 1); for (let i = 0; i < n; i++) { const q = Math.min(K - 1, Math.log2(1 + Math.max(0, Math.hypot(A[i * 4] - ex, A[i * 4 + 1] - ey) / 20)) * 30) | 0; bin[i] = q; at[q + 1]++; } for (let i = 0; i < K; i++) at[i + 1] += at[i];
        const a2 = new Float32Array(n * 4), b2 = new Uint8Array(n * 4), c2 = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const o = at[bin[i]]++; for (let k = 0; k < 4; k++) { a2[o * 4 + k] = A[i * 4 + k]; b2[o * 4 + k] = B[i * 4 + k]; } c2[o * 2] = C[i * 2]; c2[o * 2 + 1] = C[i * 2 + 1]; } n = 0; return this.mesh(a2, null, { n0: 4, at: [[1, b2, 4, G.UNSIGNED_BYTE, true], [2, c2, 2]] }); };
      for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
        const i = y * w + x, t = T[i]; if (t < 1) continue; const px = -540 + (x + .5) * .9, py = 485.5 - (y + .5) * .9, dd = Math.hypot(px - ex, py - ey), side = (px - ex) * -VX + (py - ey) * -VY, far = dd > 330 ? 3 : dd > 170 ? 2 : 1, near = dd < 140; if (side < -12 && (x + y) % 3) continue; if (far > 1 && (x % far || y % far)) continue;
        let m = 99; for (const o of [-3, 3, -3 * w, 3 * w, -2 - 2 * w, 2 - 2 * w, 2 * w - 2, 2 * w + 2]) if (T[i + o] < m) m = T[i + o]; const edge = m < t * .55, base = t > 5 ? t * .24 : 0, nx = (T[i - 2] - T[i + 2]) / 3.6, ny = (T[i + 2 * w] - T[i - 2 * w]) / 3.6, g = this.gz(px, py), size = t < 3.2 ? .42 : near && side > -12 ? .50 : .92;
        const c = Math.floor((far === 1 ? Math.max(1, (t - base) * (near && side > -12 ? (edge ? 3.4 : 1.5) : (edge ? 1.15 : .5)) * dense) : far === 2 ? Math.max(1.4, (t - base) * (edge ? .5 : .22) * dense) : 1.6 * dense) + R());
        for (let k = 0; k < c; k++) { const q = edge ? Math.pow(R(), .75) : 1 - R() * R() * .55, z = base + (t - base) * q; add(px + (R() - .5) * .9 * far, py + (R() - .5) * .9 * far, g + z - size * .35, size * (far === 1 ? .72 + .62 * R() : far === 2 ? 1.25 + .6 * R() : 1.9 + .9 * R()), nx * (edge ? 1.6 : .8) + (R() - .5) * .6, ny * (edge ? 1.6 : .8) + (R() - .5) * .6, edge ? q * 1.1 - .15 : 1, R(), clamp(.10 + .9 * q - (edge ? 0 : .05), 0, 1), z); }
      }
      this.M.t3 = close();
      const c = d.c2, B2 = [-1800, -1770, 5400, 4170]; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const t = c.a[y * c.w + x] * 2; if (t < 5) continue; const px = B2[0] + (x + .5) * 12, py = B2[3] - (y + .5) * 12; if (px > -545 && px < 545 && py > -410 && py < 490) continue; const ax = px - ex, ay = py - ey, dd = Math.hypot(ax, ay), al = (ax * -VX + ay * -VY) / dd; if (al < .55 || dd > 4600 || (dd > 2200 && (x + y) & 1)) continue; const m = dd < 1100 ? 3 : 1; for (let k = 0; k < m; k++) { const jx = (R() - .5) * 13, jy = (R() - .5) * 13, z = t * (.62 + .28 * R()); add(px + jx, py + jy, gz2(px + jx, py + jy) + z, dd < 1100 ? 4.2 + 2.4 * R() : 7 + 3 * R(), (R() - .5) * 1.4, (R() - .5) * 1.4, .8, R(), .55 + .45 * R(), z); } }
      this.M.t2 = close();
    }
    leaf() {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), R = rng(21); for (let v = 0; v < 4; v++) { x.save(); x.beginPath(); x.rect(v % 2 * 128, (v >> 1) * 128, 128, 128); x.clip(); x.translate(v % 2 * 128 + 64, (v >> 1) * 128 + 64); for (let i = 0; i < 46; i++) { const a = R() * 6.283, r = Math.pow(R(), .55) * 50, k = 60 + R() * 195 | 0; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); x.rotate(R() * 6.283); x.fillStyle = `rgb(${k},${k},${k})`; x.beginPath(); x.ellipse(0, 0, 8 + R() * 7, 3.6 + R() * 4, 0, 0, 6.283); x.fill(); x.restore(); } x.restore(); } this.T.l = this.tex(c, 'l');
    }
    others(b) {
      const { w, h, a } = b, P = [], I = [], V = [], VT = [], VN = [], VK = [], VI = []; const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x] / 4, W = (u, v) => [u * UX + v * VX, u * UY + v * VY]; const cols = [[.55, .30, .24], [.62, .56, .48], [.50, .29, .23], [.60, .40, .32]];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = at(x, y); if (!t) continue; const u = x - w / 2, v = y - h / 2, [cx, cy] = W(u + .5, v + .5); if (Math.abs(cx) > 530 || cy < -395 || cy > 475) continue; const gr = this.gz(cx, cy), z = gr + t, n = P.length / 3; for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const [X, Y] = W(u + p, v + q); P.push(X, Y, z); } I.push(n, n + 1, n + 2, n, n + 2, n + 3);
        const K = cols[(Math.floor(x / 70) * 3 + Math.floor(y / 60) * 5) & 3]; for (const [dx, dy, u0, v0, u1, v1] of [[1, 0, 1, 0, 1, 1], [-1, 0, 0, 1, 0, 0], [0, 1, 1, 1, 0, 1], [0, -1, 0, 0, 1, 0]]) { const o = at(x + dx, y + dy); if (o > t - .8) continue; const k = V.length / 3, lo = o ? gr + o : gr - 2; V.push(u + u0, v + v0, lo, u + u1, v + v1, lo, u + u1, v + v1, z, u + u0, v + v0, z); for (const zz of [lo, lo, z, z]) { VT.push(-1, Math.max(.0005, (zz - gr + .8) / 40)); VN.push(dx, dy, 0); VK.push(K[0], K[1], K[2], 1); } VI.push(k, k + 1, k + 2, k, k + 2, k + 3); } }
      const g = this.g; this.M.o = this.mesh(new Float32Array(P), new Uint32Array(I)); this.M.ow = this.mesh(new Float32Array(V), new Uint32Array(VI), { at: [[1, new Float32Array(VT), 2], [2, new Float32Array(VN), 3], [3, new Float32Array(VK), 4]] });
    }
    paint() {                                                              // the walls of the Young Building, drawn from photos of it: 40 dots a metre
      const S = 40, c = document.createElement('canvas'), m = document.createElement('canvas'); c.width = 2400; c.height = 1200; m.width = 1200; m.height = 600; const x = c.getContext('2d'), y = m.getContext('2d'), R = rng(5); y.scale(.5, .5); y.fillStyle = '#000'; y.fillRect(0, 0, 2400, 1200);
      const box = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); }; const speck = (a, b, w, h, n, k) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,245,230'},${R() * k})`; x.fillRect(a + R() * w, b + R() * h, 2 + R() * 14, 1 + R() * 3); } };
      const window_ = (a, b, w, h, cols, rows, id) => { box('#5d5a52', a - 3, b - 3, w + 6, h + 6); box('#1f3a35', a, b, w, h); const X = cols === 3 ? [0, .24, .76, 1] : [0, .5, 1]; for (let r = 0; r < rows; r++) for (let k = 0; k < X.length - 1; k++) { const p = a + X[k] * w + 2.5, q = b + r / rows * h + 2.5, ww = (X[k + 1] - X[k]) * w - 5, hh = h / rows - 5; const gr = x.createLinearGradient(0, b, 0, b + h); gr.addColorStop(0, '#56708c'); gr.addColorStop(1, '#25364a'); x.fillStyle = gr; x.fillRect(p, q, ww, hh); const l = Math.round(mix(255, 150, r / Math.max(1, rows - 1))); if (id < .87) { y.fillStyle = `rgb(${l},${Math.round(l * id)},0)`; y.fillRect(p, q, ww, hh); } } box('#d8cfbf', a - 5, b + h + 3, w + 10, 5); };
      const brick = (a, b, w, h) => { box('#97513f', a, b, w, h); for (let r = 0; r < h; r += 3) for (let k = (r / 3 % 2) * -4; k < w; k += 8) { const t = R(); x.fillStyle = t < .3 ? 'rgba(70,24,16,.30)' : t < .5 ? 'rgba(205,120,90,.28)' : 'rgba(0,0,0,0)'; x.fillRect(a + Math.max(0, k), b + r, Math.min(7, w - k), 2); } x.fillStyle = 'rgba(222,205,186,.16)'; for (let r = 2; r < h; r += 3) x.fillRect(a, b + r, w, 1); };
      const stone = '#cfc4b2', Z = t => z => (t - z) * S; { // front of the main part, 52.8 m wide, door in the middle
        const z = Z(11.5), C = 26.4 * S; box(stone, 0, 0, 2112, 560); for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(${R() < .5 ? '120,100,80' : '255,250,240'},${.05 + R() * .07})`; x.fillRect(k * 53, z(11.24), 53, (11.24 - 9.77) * S); } speck(0, 0, 2112, 560, 2600, .035);
        box('#b9ad9b', 0, z(9.77), 2112, 3); box('#e2d9c9', 0, z(9.65), 2112, 6); box('#a89c8a', 0, z(9.42), 2112, 5); box('rgba(60,50,45,.26)', 0, z(9.31), 2112, 12); x.fillStyle = '#8f8371'; x.font = '600 30px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; [...'COLLEGE OF AGRICVLTVRE'].forEach((t, i) => { if (t !== ' ') x.fillText(t, C + (-17.3 + i * 1.65) * S, z(10.12)); });
        const pil = [2.04, 5.36, 8.66, 12, 15.36, 18.65], bays = [3.71, 7.02, 10.3, 13.6, 16.95]; box('rgba(60,52,48,.14)', C - 18.6 * S, z(9.3), 37.2 * S, (9.3 - 3.28) * S);
        for (const s of [-1, 1]) for (const p of pil) { const a = C + s * p * S - 16; box('rgba(50,42,40,.30)', a + 32, z(9.3), 5, (9.3 - 3.28) * S); box('#ddd3c3', a, z(9.3), 32, (9.3 - 3.28) * S); box('#efe7da', a - 3, z(9.3), 38, 11); box('#efe7da', a, z(9.3), 4, (9.3 - 3.28) * S); }
        for (const s of [-1, 1]) for (const p of bays) { const a = C + s * p * S - 31; window_(a, z(8.92), 62, 66, 3, 4, R()); window_(a, z(6.19), 62, 84, 3, 5, R()); window_(a - 1, z(2.74), 64, 20, 2, 1, .35 + R() * .65); }
        window_(C - 48, z(8.92), 96, 66, 3, 4, .12); box('#e6ddcd', C - 56, z(7.05), 112, 32); box('rgba(120,104,86,.35)', C - 46, z(6.95), 92, 22);
        box('#8b9096', C - 50, z(6.0), 100, 108); for (const k of [-1, 1]) { box('#20303a', C + k * 19 - 17, z(5.55), 34, 84); y.fillStyle = 'rgb(255,2,0)'; y.fillRect(C + k * 19 - 15, z(5.52), 30, 80); box('#9aa0a6', C + k * 19 - 17, z(4.5), 34, 4); } y.fillStyle = 'rgb(235,2,0)'; y.fillRect(C - 46, z(5.95), 92, 12);
        box('#bdb2a1', 0, z(3.28), 2112, 7); box('#c4baaa', 0, z(3.1), 2112, 300); speck(0, z(3.1), 2112, 120, 500, .05); for (const s of [-1, 1]) for (const p of bays) window_(C + s * p * S - 32, z(2.74), 64, 20, 2, 1, .3 + R() * .7);
        for (const s of [-1, 1]) { const a = s < 0 ? C - 24.4 * S : C + 19.9 * S; brick(a, z(9.3), 4.5 * S, (9.3 - 3.28) * S); for (const k of [.27, .73]) { const q = a + 4.5 * S * k - 22; window_(q, z(8.92), 44, 66, 2, 4, R()); window_(q, z(6.19), 44, 84, 2, 5, R()); } box('#ddd3c3', a + 2, z(6.75), 4.5 * S - 4, 14); } }
      const block = (a, b, W, top, zs, n, wide) => { const z = t => b + (top - t) * S, H = (top + 2.5) * S; brick(a, b, W * S, H); box(stone, a, b, W * S, 1.25 * S); box('#b3a795', a, z(top - 1.25), W * S, 5); box('#c4baaa', a, z(3.1), W * S, 6 * S); box('#e2d9c9', a, z(3.28), W * S, 8); for (let k = 0; k < n; k++) { const q = a + (k + .5) * W * S / n - wide / 2; for (const [t, hh, r] of zs) window_(q, z(t), wide, hh, 3, r, R()); window_(q, z(2.5), wide, 20, 2, 1, .4 + R() * .6); } };
      block(2130, 0, 5.5, 10.8, [[8.7, 66, 4], [6.1, 84, 5]], 2, 48); block(0, 600, 13, 10.8, [[8.7, 66, 4], [6.1, 84, 5]], 4, 62); block(540, 600, 22, 10.8, [[8.7, 66, 4], [6.1, 84, 5]], 6, 62); block(1440, 600, 24, 6.1, [[4.5, 66, 4], [.7, 70, 4]], 6, 66);
      this.T.w = this.tex(c, 'w'); this.T.g = this.tex(m, 'g');
    }
    house() {
      const V = [], T = [], N = [], K = [], I = [], TW = 2400, TH = 1200, q4 = (p, t, n, k) => { const i = V.length / 3; for (let a = 0; a < 4; a++) { V.push(...p[a]); T.push(...(t ? t[a] : [-1, 0])); N.push(...n); K.push(...k); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
      const REG = { front: [0, 0, 11.5], link: [2130, 0, 10.8], wing: [0, 600, 10.8], side: [540, 600, 10.8], annex: [1440, 600, 6.1] }; const wall = (u0, v0, u1, v1, z0, z1, r, m0, m1) => { const [rx, ry, top] = REG[r], tx = m => (rx + m * 40) / TW, tz = z => (ry + clamp((top - z) * 40, 1, 559)) / TH, l = Math.hypot(u1 - u0, v1 - v0), n = [-(v1 - v0) / l, (u1 - u0) / l, 0]; q4([[u0, v0, z0], [u1, v1, z0], [u1, v1, z1], [u0, v0, z1]], [[tx(m0), tz(z0)], [tx(m1), tz(z0)], [tx(m1), tz(z1)], [tx(m0), tz(z1)]], n, [1, 1, 1, 0]); };
      const cube = (u0, u1, v0, v1, z0, z1, c) => { const k = [...c, 0]; q4([[u0, v1, z0], [u1, v1, z0], [u1, v1, z1], [u0, v1, z1]], null, [0, 1, 0], k); q4([[u1, v0, z0], [u0, v0, z0], [u0, v0, z1], [u1, v0, z1]], null, [0, -1, 0], k); q4([[u1, v1, z0], [u1, v0, z0], [u1, v0, z1], [u1, v1, z1]], null, [1, 0, 0], k); q4([[u0, v0, z0], [u0, v1, z0], [u0, v1, z1], [u0, v0, z1]], null, [-1, 0, 0], k); q4([[u0, v1, z1], [u1, v1, z1], [u1, v0, z1], [u0, v0, z1]], null, [0, 0, 1], k); };
      const L = -55, Rr = 34.2, a = DOOR - 26.4, b = DOOR + 26.4, st = [.84, .79, .71];
      wall(a, 8.1, b, 8.1, -2.4, 11.5, 'front', 0, 52.8); wall(L, 15, -42, 15, -2.4, 10.8, 'wing', 0, 13); wall(21, 15, Rr, 15, -2.4, 10.8, 'wing', 0, 13); wall(-42, 7.2, a, 7.2, -2.4, 10.8, 'link', 0, 5.2); wall(b, 7.2, 21, 7.2, -2.4, 10.8, 'link', 0, 5);
      wall(-42, 15, -42, 7.2, -2.4, 10.8, 'side', 0, 7.8); wall(21, 7.2, 21, 15, -2.4, 10.8, 'side', 0, 7.8); wall(L, -7, L, 15, -2.4, 10.8, 'side', 0, 22); wall(Rr, 15, Rr, -7, -2.4, 10.8, 'side', 0, 22); for (let k = 0; k < 4; k++) wall(Rr - k * 22.3, -7, Rr - (k + 1) * 22.3, -7, -2.4, 10.8, 'side', 0, 22);
      cube(a, a + .01, -7, 8.1, -2.4, 11.5, st); cube(b - .01, b, -7, 8.1, -2.4, 11.5, st); cube(a, b, -7.01, -7, 10.6, 11.5, st);
      wall(38.2, 8.1, 62.6, 8.1, -4.3, 6.1, 'annex', 0, 24); wall(62.6, 8.1, 62.6, -6.1, -4.3, 6.1, 'annex', 0, 14); wall(62.6, -6.1, 38.2, -6.1, -4.3, 6.1, 'annex', 0, 24); wall(38.2, -6.1, 38.2, 8.1, -4.3, 6.1, 'annex', 0, 14); cube(34.2, 38.2, -2, 3.2, -4, 5.9, [.80, .78, .74]);
      for (const [u0, u1, v, z] of [[a - .3, b + .3, 8.1, 11.5], [L - .3, -42 + .3, 15, 10.8], [21 - .3, Rr + .3, 15, 10.8]]) { cube(u0, u1, v, v + .42, z - .30, z + .06, [.88, .83, .75]); cube(u0 + .1, u1 - .1, v, v + .2, z - .55, z - .30, [.74, .69, .61]); } cube(-42, -41.7, 7.2, 15, 10.4, 10.86, st); cube(20.7, 21, 7.2, 15, 10.4, 10.86, st); cube(38, 62.8, 8.1, 8.4, 5.7, 6.2, [.93, .92, .90]); cube(L - .3, L, -7, 15.3, 10.4, 10.86, st); cube(Rr, Rr + .3, -7, 15.3, 10.4, 10.86, st);
      const D = DOOR; for (let k = 0; k < 13; k++) { const z = 3.25 - k * .16, wide = k < 6 ? 2.7 : 3.55; cube(D - wide, D + wide, 8.1, 10.4 + k * .34, z - .5, z, [.80 - k % 2 * .05, .78 - k % 2 * .05, .75 - k % 2 * .05]); } for (const s of [-1, 1]) { cube(D + s * 3.2 - .28, D + s * 3.2 + .28, 8.1, 12.4, .5, 3.35, st); cube(D + s * 4 - .3, D + s * 4 + .3, 12.4, 15, .5, 2.15, st); }
      const met = [.80, .83, .87]; for (const u of [D + 1.5, D + 2.2]) for (let k = 0; k < 10; k++) { const p = k * .6283, r = .29, e = p + .6283, c = [Math.cos(p), Math.sin(p)], f = [Math.cos(e), Math.sin(e)]; q4([[u + r * f[0], -1.7 + r * f[1], 12.8], [u + r * c[0], -1.7 + r * c[1], 12.8], [u + r * c[0], -1.7 + r * c[1], 15.7], [u + r * f[0], -1.7 + r * f[1], 15.7]], null, [c[0], c[1], .1], [...met, 0]); }
      cube(-20.9, -17.1, -5, .4, 12, 14.3, [.95, .95, .95]); for (const u of [-39.3, -26, -15, 3.2, 17]) cube(u - .8, u + .8, -4.6, -3, 11.6, 13.4, [.45, .46, .48]);
      const glow = [], gid = []; this.lampz = LAMPS.map(([u, v]) => { const z = this.gz(u * UX + v * VX, u * UY + v * VY); cube(u - .07, u + .07, v - .07, v + .07, z - .3, z + 3.7, [.10, .12, .13]); cube(u - .17, u + .17, v - .17, v + .17, z + 3.65, z + 3.75, [.10, .12, .13]); cube(u - .2, u + .2, v - .2, v + .2, z + 4.25, z + 4.4, [.10, .12, .13]); glow.push(u, v, z + 4, 3.1); gid.push(.02); return z; });
      this.M.w = this.mesh(new Float32Array(V), new Uint32Array(I), { at: [[1, new Float32Array(T), 2], [2, new Float32Array(N), 3], [3, new Float32Array(K), 4]] }); const G = this.g; this.M.l = this.mesh(new Float32Array(glow), null, { n0: 4, at: [[1, new Float32Array(gid), 1]] });
      const halo = [], hid = [], R = rng(9); for (const s of [-1, 1]) for (const p of [3.71, 7.02, 10.3, 13.6, 16.95]) for (const z of [8.1, 5.1]) { halo.push(D + s * p, 8.6, z, 3); hid.push(R() * .7); } halo.push(D, 8.8, 4.7, 5.5); hid.push(.02); this.M.h = this.mesh(new Float32Array(halo), null, { n0: 4, at: [[1, new Float32Array(hid), 1]] });
      // roofs: low hips behind a flat stone edge
      const hip = (u, v, r) => u < r[0] - .001 || u > r[1] + .001 || v < r[2] - .001 || v > r[3] + .001 ? -9 : r[4] + Math.max(0, Math.min(u - r[0], r[1] - u, v - r[2], r[3] - v) - r[5]) * r[6]; const parts = [[[a, b, -7, 8.1, 11.5, 2.1, .367], [a, b, -7, 8.1]], [[L, a + 9, -7, 7.2, 10.8, 2, .40], [L, a, -7, 7.2]], [[L, -42, -7, 15, 10.8, 2, .40], [L, -42, -7, 15]], [[b - 9, Rr, -7, 7.2, 10.8, 2, .40], [b, Rr, -7, 7.2]], [[21, Rr, -7, 15, 10.8, 2, .40], [21, Rr, -7, 15]], [[38.2, 62.6, -6.1, 8.1, 6.1, 1.6, .42], [38.2, 62.6, -6.1, 8.1]]], P = [], J = [];
      parts.forEach(([r, c], pi) => { const nu = Math.ceil((c[1] - c[0]) / .7), nv = Math.ceil((c[3] - c[2]) / .7), o = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = mix(c[0], c[1], i / nu), v = mix(c[2], c[3], j / nv); let z = hip(u, v, r); if (pi === 1 || pi === 3) z = Math.max(z, hip(u, v, parts[pi + 1][0])); if (pi === 2 || pi === 4) z = Math.max(z, hip(u, v, parts[pi - 1][0])); P.push(u * UX + v * VX, u * UY + v * VY, z); if (i < nu && j < nv) { const k = o + j * (nu + 1) + i; J.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); } } });
      this.M.r = this.mesh(new Float32Array(P), new Uint32Array(J));
    }
    layout(w, h, cx, cy) { this.w = w; this.h = h; this.cx = cx; this.cy = cy; this.m0 = Math.min(w < 700 ? 900 : 440, 325e3 / Math.max(1, w - cx)); this.kick(); }
    camera(s) {
      const W = this.w, H = this.h, phone = W < 700, scale = phone ? W / 64 : Math.min(H / 68, W / 158), dEnd = 100, f = scale * dEnd, r0 = this.m0 * f, r1 = dEnd, lr = mix(Math.log(r0), Math.log(r1), s), r = Math.exp(lr), a = ss(Math.log(.44 * f), Math.log(r1 * 1.02), lr), e1 = 19.6, el = mix(90, e1, a) + this.pt[1] * 1.6 * a, hd = ss(Math.log(9000), Math.log(150), lr), az = (AXIS * hd + this.pt[0] * 5 * a) * D2R, E = el * D2R;
      const k = ss(Math.log(900), Math.log(120), lr), tu = DOOR * k, tv = 6 * k, tz = 6.2 * k, tx = tu * UX + tv * VX, ty = tu * UY + tv * VY, dx = Math.sin(az), dy = Math.cos(az), ce = Math.cos(E), se = Math.sin(E), eye = [tx - r * ce * dx, ty - r * ce * dy, tz + r * se], F = [ce * dx, ce * dy, -se], U = [se * dx, se * dy, ce], R = [dy, -dx, 0], cx = this.cx, cy = mix(H * .5, this.cy, a);
      const near = Math.max(1.5, r * .12), far = Math.max(60000, r * 3), P = v => v.map((q, i) => 2 * f / W * q + (2 * cx / W - 1) * F[i]), Q = v => v.map((q, i) => 2 * f / H * q + (1 - 2 * cy / H) * F[i]);
      return { f, r, eye, F, U, R, cx, cy, a, RX: P(R), RY: Q(U), zz: [(far + near) / (far - near), -2 * far * near / (far - near)], dawn: ss(Math.log(410), Math.log(135), lr), zk: 1 - ss(Math.log(.8 * f), Math.log(5.5 * f), lr), rise: ss(Math.log(.46 * f), Math.log(r1 * 1.6), lr) };
    }
    stop(i) { const c = this.camera(0), f = c.f, r0 = this.m0 * f, L = r => clamp((Math.log(r0) - Math.log(r)) / (Math.log(r0) - Math.log(100)), 0, 1); return i === 0 ? 0 : i === 1 ? L(30 * f) : i === 2 ? L(.5 * f) : 1; }
    spot(u, v, z) { const c = this.last; if (!c) return null; const p = [u * UX + v * VX, u * UY + v * VY, z], d = p.map((q, i) => q - c.eye[i]), t = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], k = t(d, c.F); return [c.cx + c.f * t(d, c.R) / k, c.cy - c.f * t(d, c.U) / k]; }
    go(s, secs) { this.from = this.s; this.goal = s; this.t0 = 0; this.dur = this.still ? 0 : secs || 1 + 6 * Math.abs(s - this.s); this.flying = true; this.kick(); }
    aim(x, y) { this.ptr = [clamp(x || 0, -1, 1), clamp(y || 0, -1, 1)]; if (!this.still && !this.flying && this.q > .8) this.kick(); }
    kick() { if (this.dead || !this.alive || this.raf) return; this.lastT = 0; this.raf = requestAnimationFrame(this.tick); }
    tick(t) {
      this.raf = 0; if (!this.alive || this.dead) return; const dt = this.lastT ? Math.min(.09, (t - this.lastT) / 1000) : 0; const raw = this.lastT ? t - this.lastT : 16; this.lastT = t; let more = false;
      if (this.flying) { this.t0 += dt; const k = this.dur ? clamp(this.t0 / this.dur, 0, 1) : 1, e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; this.s = mix(this.from, this.goal, mix(e, k * k * (3 - 2 * k), .55)); if (k >= 1) { this.flying = false; this.s = this.goal; } more = true; this.slow = mix(this.slow || 16, raw, .15); if (this.slow > 34 && this.q > .5) { this.q -= .17; this.slow = 20; } }
      const lit = this.s > .985 ? 1 : 0; if (this.win !== lit) { const st = this.still ? 1 : dt / (lit ? 2.6 : .5); this.win = lit ? Math.min(1, this.win + st) : Math.max(0, this.win - st); more = true; }
      for (const i of [0, 1]) { const g = this.flying ? 0 : this.ptr[i], d = g - this.pt[i]; if (Math.abs(d) > .002) { this.pt[i] += d * Math.min(1, dt * 3.2); more = true; } else this.pt[i] = g; }
      this.draw(more ? this.q : 1); if (this.opt.onmove) this.opt.onmove(this); if (more) this.raf = requestAnimationFrame(this.tick); else this.lastT = 0;
    }
    draw(q) {
      const g = this.g, W = this.w, H = this.h; if (!W || !H || !this.first) return; const dpr = Math.min(this.opt.small ? 1.5 : 2, window.devicePixelRatio || 1) * q, pw = Math.round(W * dpr), ph = Math.round(H * dpr); if (this.cv.width !== pw || this.cv.height !== ph) { this.cv.width = pw; this.cv.height = ph; }
      const c = this.last = this.camera(this.s), sa = 59 * D2R, se = 1.6 * D2R, SUN = [Math.sin(sa) * Math.cos(se), Math.cos(sa) * Math.cos(se), Math.sin(se)]; this.frames = (this.frames || 0) + 1; g.viewport(0, 0, pw, ph); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.depthMask(true); g.clearColor(0, .055, .184, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      const use = p => { g.useProgram(p.p); const u = p.u; for (const [k, v] of [['eye', c.eye], ['RX', c.RX], ['RY', c.RY], ['FW', c.F], ['SUN', SUN]]) if (u[k]) g.uniform3fv(u[k], v); if (u.zz) g.uniform2fv(u.zz, c.zz); if (u.dawn) g.uniform1f(u.dawn, c.dawn); if (u.win) g.uniform1f(u.win, this.win); if (u.rise) g.uniform1f(u.rise, c.rise); return u; }, bind = (u, list) => list.forEach(([n, t], i) => { if (!u[n]) return; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, this.T[t]); g.uniform1i(u[n], i); }), show = (m, mode) => { if (!m) return; g.bindVertexArray(m.v); if (mode === undefined) g.drawElements(g.TRIANGLES, m.n, g.UNSIGNED_INT, 0); else g.drawArrays(mode, 0, m.n); };
      g.disable(g.DEPTH_TEST); if (c.dawn > .002) { const u = use(this.P.s); g.uniform3fv(u.rt, c.R); g.uniform3fv(u.up, c.U); g.uniform4f(u.pj, c.cx * dpr, (H - c.cy) * dpr, c.f * dpr, H); g.bindVertexArray(this.none); g.drawArrays(g.TRIANGLES, 0, 3); }
      let u = use(this.P.g); bind(u, [['tA', 'a'], ['tB', 'b'], ['tH', 'h'], ['tD', 'd'], ['tE', 'e'], ['tP', 'p'], ['tQ', 'q']]); g.uniform1f(u.grain, 1 - c.a); g.uniform1f(u.isRoof, 0); g.uniform1f(u.lift, 0); g.uniform1f(u.zk, c.zk); if (this.lamps) g.uniform3fv(u.lamp, this.lamps.flat()); const M = this.M, land = (m, x, y, z, w) => { g.uniform4f(u.hole, x, y, z, w); g.clear(g.DEPTH_BUFFER_BIT); show(m); };
      if (!M.g3 || !this.ready || c.zk < .001) { land(M.g0, 0, 0, 0, 0); return; } g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL);
      if (c.a < .6) land(M.g0, -5900, -5900, 17900, 13700); land(M.g1, -1780, -1750, 5380, 4150); land(M.g2, -536, -401, 536, 481);
      const pts = (m, tx, b, lod) => { const v = use(this.P.t); bind(v, [['tC', tx], ['tL', 'l']]); g.uniform4fv(v.bC, b); g.uniform1f(v.f, c.f * dpr); g.uniform1f(v.lod, lod); g.uniform1f(v.px, 500); g.enable(g.SAMPLE_ALPHA_TO_COVERAGE); show(m, g.POINTS); g.disable(g.SAMPLE_ALPHA_TO_COVERAGE); };
      if (c.rise > .02) pts(M.t2, 'e', BOX.e, 2.5); u = use(this.P.g); bind(u, [['tA', 'a'], ['tB', 'b'], ['tH', 'h'], ['tD', 'd'], ['tE', 'e'], ['tP', 'p'], ['tQ', 'q']]); g.uniform1f(u.zk, c.zk); land(M.g3, 0, 0, 0, 0);
      if (c.rise > .02) { g.uniform1f(u.isRoof, 1); g.uniform1f(u.lift, 1); show(M.o); show(M.r); g.uniform1f(u.isRoof, 0); g.uniform1f(u.lift, 0); const v = use(this.P.w); bind(v, [['tW', 'w'], ['tG', 'g']]); show(M.ow); if (c.rise > .6) show(M.w); pts(M.t3, 'p', BOX.p, 2.2); if (this.win > .01) { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.depthMask(false); const l = use(this.P.l); g.uniform1f(l.f, c.f * dpr); g.uniform1f(l.amt, .16); show(M.h, g.POINTS); g.uniform1f(l.amt, 1); show(M.l, g.POINTS); g.depthMask(true); g.disable(g.BLEND); } }
      g.bindVertexArray(null);
    }
  }
  window.GERS_YOUNG = Young;
})();
