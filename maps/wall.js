/* GERS maps page: the chosen map, drawn as squares that sharpen into the map itself. It only draws on one canvas, and rests when nothing changes. */
(function () {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), LV = 4, NEED = [.2, .42, .6, .8];
  const hash = (i, j) => { let h = Math.imul(i + 11, 374761393) + Math.imul(j + 5, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  class Wall {
    constructor(el, maps, first) {
      this.el = el; this.g = el.getContext('2d'); this.maps = maps.map(m => Object.assign({}, m)); this.goal = first || 0; this.now = 0; this.last = 0; this.ptr = null;
      this.tick = this.tick.bind(this); this.mq = window.matchMedia('(prefers-reduced-motion: reduce)'); this.load(this.goal);
    }
    load(k) {
      const m = this.maps[k]; if (!m || m.asked) return; m.asked = true; const p = new Image();
      p.onload = () => { m.img = p; this.kick(); if (k === this.goal && !this.fed) { this.fed = true; this.wait = setTimeout(() => this.feed(0), 1200); } }; p.src = m.src;
    }
    feed(k) { while (k < this.maps.length && this.maps[k].asked) k++; if (this.dead || k >= this.maps.length) return; this.load(k); this.wait = setTimeout(() => this.feed(k + 1), 350); }
    layout(w, h, left, tall) {
      const r = Math.min(2, window.devicePixelRatio || 1), key = [w, h, Math.round(left), tall, r].join(); if (!w || !h || key === this.key) return; this.key = key;
      const C = this.C = tall ? (w < 520 ? 64 : 80) : 96; this.w = w; this.h = h; this.r = r; this.tall = tall; this.cols = Math.max(1, Math.ceil((w - left) / C)); this.rows = Math.ceil(h / C); this.ox = w - this.cols * C; this.in = Math.max(0, left - this.ox);
      this.el.width = Math.round(w * r); this.el.height = Math.round(h * r); const n = this.cols * this.rows, had = this.at && this.at[0] >= 0;
      this.at = new Int8Array(n).fill(had ? this.goal : -1); this.next = new Int8Array(n).fill(this.goal); this.when = new Float32Array(n); this.s = Array.from({ length: LV }, (_, L) => new Float32Array(n << 2 * L));
      this.maps.forEach(m => { m.mip = m.full = null; }); this.jump = had; if (!had) for (let b = 0; b < n; b++) this.when[b] = (tall ? b / this.cols | 0 : this.cols - 1 - b % this.cols) * .05 + hash(b, 3) * .16; this.now = 0; this.kick();
    }
    fit(m) { // places the picture so that its best part sits where the map is sharp, then averages it into squares
      const W = this.cols * this.C, H = this.rows * this.C, r = this.r, iw = m.img.width, ih = m.img.height, s = Math.max(W / iw, H / ih), X = clamp((this.tall ? .5 : .6) * W - m.fx * iw * s, W - iw * s, 0), Y = clamp((this.tall ? .55 : .5) * this.h - m.fy * ih * s, H - ih * s, 0);
      const f = m.full = sheet(W * r, H * r), g = f.getContext('2d'); g.imageSmoothingEnabled = !!m.photo || s * r < 1.3; g.imageSmoothingQuality = 'high'; g.drawImage(m.img, X * r, Y * r, iw * s * r, ih * s * r);
      let a = sheet(this.cols * 64, this.rows * 64), q = a.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(f, 0, 0, a.width, a.height); m.mip = [];
      for (let k = 32; k >= 1; k /= 2) { const d = sheet(this.cols * k, this.rows * k); d.getContext('2d').drawImage(a, 0, 0, d.width, d.height); a = d; if (k <= 8) m.mip[Math.log2(k)] = d; }
    }
    show(k, x, y) { this.goal = k; this.load(k); if (!this.next) return; for (let b = 0; b < this.next.length; b++) { this.next[b] = k; this.when[b] = this.now + Math.hypot(this.ox + (b % this.cols + .5) * this.C - x, ((b / this.cols | 0) + .5) * this.C - y) / 1900 + hash(b, k) * .14; } this.kick(); }
    aim(x, y) { const p = x === undefined ? null : [x, y]; if (!p && !this.ptr) return; this.ptr = p; this.kick(); }
    want(L, i, j) {
      const c = this.C >> L, x = (i + .5) * c, y = (j + .5) * c, u = (this.tall ? y / (this.C * 2) : (x - this.in) / Math.min(300, (this.w - this.ox - this.in) * .4)) + (hash(i + 7 * L, j) - .5) * .3;
      return u + (this.ptr ? Math.max(0, 1 - Math.hypot(this.ox + x - this.ptr[0], y - this.ptr[1]) / 240) * .6 : 0) > NEED[L];
    }
    seen(L, i, j) { const c = this.C >> L, u = this.tall ? (j + .5) * c / (this.C * 1.1) : ((i + .5) * c - this.in) / Math.min(205, (this.w - this.ox - this.in) * .28); return u > 1.35 ? 1 : clamp((u * 1.2 + .12 - hash(3 * i + L, 5 * j + 1) * .85) * 2.4, 0, 1); }
    kick() { if (!this.raf && !this.dead) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } }
    tick(t) {
      this.raf = 0; if (!this.at) return; const still = this.mq.matches, dt = this.last ? Math.min(.05, (t - this.last) / 1000) : .016; this.last = t; this.now += dt; let busy = false; const { cols, rows } = this;
      for (let b = 0; b < this.at.length; b++) if (this.next[b] !== this.at[b] || !this.maps[this.at[b]].mip) {
        const m = this.maps[this.next[b]]; if (!m.img) continue; if (!still && !this.jump && this.now < this.when[b]) { busy = true; continue; } if (!m.mip) this.fit(m);
        this.at[b] = this.next[b]; const bi = b % cols, bj = b / cols | 0; for (let L = 0; L < LV; L++) for (let j = bj << L; j < bj + 1 << L; j++) this.s[L].fill(0, j * (cols << L) + (bi << L), j * (cols << L) + (bi + 1 << L));
      }
      const k = still || this.jump ? 1 : 1 - Math.exp(-dt * 11);
      for (let L = 0; L < LV; L++) { const n = cols << L, S = this.s[L], up = L && this.s[L - 1]; for (let j = 0; j < rows << L; j++) for (let i = 0; i < n; i++) {
        if (this.at[(j >> L) * cols + (i >> L)] < 0) continue; const q = j * n + i, to = (!up || up[(j >> 1) * (n >> 1) + (i >> 1)] > .55) && this.want(L, i, j) ? 1 : 0, v = S[q] + (to - S[q]) * k; if (Math.abs(to - v) < .01) S[q] = to; else { S[q] = v; busy = true; }
      } }
      this.jump = false;
      const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.el.width, this.el.height); g.imageSmoothingEnabled = false;
      for (let b = 0; b < this.at.length; b++) if (this.at[b] >= 0) this.cell(this.maps[this.at[b]], 0, b % cols, b / cols | 0, 1); g.globalAlpha = 1;
      if (busy) this.raf = requestAnimationFrame(this.tick);
    }
    solid(L, i, j) { for (let l = L; l < LV; l++) { const n = this.cols << l, S = this.s[l], d = l - L; for (let y = j << d; y < j + 1 << d; y++) for (let x = i << d; x < i + 1 << d; x++) if (S[y * n + x] < 1) return false; } return true; }
    cell(m, L, i, j, a) {
      const g = this.g, r = this.r, c = this.C >> L, R = v => Math.round(v * r), ox = R(this.ox), x = R(i * c), y = R(j * c), w = R((i + 1) * c) - x, h = R((j + 1) * c) - y, v = this.s[L][j * (this.cols << L) + i], see = this.seen(L, i, j); if (y > this.el.height) return;
      if (v === 1 && see === 1 && (this.tall ? j * c > this.C * 1.5 : i * c - this.in > Math.min(278, (this.w - this.ox - this.in) * .38)) && this.solid(L, i, j)) { g.globalAlpha = a; g.drawImage(m.full, x, y, w, h, ox + x, y, w, h); return; }
      if (v < 1 && see > 0) { const e = Math.max(1, Math.round((L < 2 ? 2 : 1) * r)); g.globalAlpha = a * see * (1 - v); g.drawImage(m.mip[L], i, j, 1, 1, ox + x, y, w - e, h - e); }
      if (v > 0) { if (L < LV - 1) for (let q = 0; q < 4; q++) this.cell(m, L + 1, 2 * i + (q & 1), 2 * j + (q >> 1), a * v); else if (see > 0) { g.globalAlpha = a * v * see; g.drawImage(m.full, x, y, w, h, ox + x, y, w, h); } }
    }
    end() { this.dead = true; cancelAnimationFrame(this.raf); clearTimeout(this.wait); }
  }
  window.GERS_WALL = Wall;
})();
