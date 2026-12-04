(() => {
  'use strict';

  // =========================================================================
  // Type Garden Core Engine (faithful drawing, vines, leaves, thorns, roses)
  // =========================================================================
  class GardenEngine {
    constructor() {
      this.FONTS = [
        { id: 'playfair', label: 'Playfair Display (Default)', prefix: '700', primary: '"Playfair Display"', family: '"Playfair Display","Noto Serif Devanagari",Georgia,serif' },
        { id: 'playfair-italic', label: 'Playfair Italic (Romantic)', prefix: 'italic 700', primary: '"Playfair Display"', family: '"Playfair Display","Noto Serif Devanagari",Georgia,serif' },
        { id: 'cormorant', label: 'Cormorant Garamond (Classic)', prefix: '700', primary: '"Cormorant Garamond"', family: '"Cormorant Garamond","Noto Serif Devanagari",Georgia,serif' },
        { id: 'cormorant-italic', label: 'Cormorant Italic (Poetic)', prefix: 'italic 700', primary: '"Cormorant Garamond"', family: '"Cormorant Garamond","Noto Serif Devanagari",Georgia,serif' },
        { id: 'bodoni', label: 'Bodoni Moda (Editorial)', prefix: '700', primary: '"Bodoni Moda"', family: '"Bodoni Moda","Noto Serif Devanagari",Georgia,serif' },
        { id: 'rozha', label: 'Rozha One (Bold Hindi + Latin)', prefix: '400', primary: '"Rozha One"', family: '"Rozha One","Playfair Display","Noto Serif Devanagari",serif' },
        { id: 'syne', label: 'Syne (Modern Display)', prefix: '700', primary: '"Syne"', family: '"Syne","Noto Sans Devanagari",sans-serif' },
        { id: 'great-vibes', label: 'Great Vibes (Romantic Script)', prefix: '400', primary: '"Great Vibes"', family: '"Great Vibes","Noto Serif Devanagari",cursive' },
        { id: 'dancing-script', label: 'Dancing Script (Cute Cursive)', prefix: '700', primary: '"Dancing Script"', family: '"Dancing Script","Noto Serif Devanagari",cursive' },
        { id: 'sacramento', label: 'Sacramento (Delicate Love Letter)', prefix: '400', primary: '"Sacramento"', family: '"Sacramento","Noto Serif Devanagari",cursive' },
        { id: 'alex-brush', label: 'Alex Brush (Flowing Calligraphy)', prefix: '400', primary: '"Alex Brush"', family: '"Alex Brush","Noto Serif Devanagari",cursive' },
        { id: 'pacifico', label: 'Pacifico (Warm Cute Brush)', prefix: '400', primary: '"Pacifico"', family: '"Pacifico","Noto Sans Devanagari",cursive' },
        { id: 'caveat', label: 'Caveat (Cozy Handwritten)', prefix: '700', primary: '"Caveat"', family: '"Caveat","Noto Sans Devanagari",cursive' },
        { id: 'cinzel-decorative', label: 'Cinzel Decorative (Ornate Fancy)', prefix: '700', primary: '"Cinzel Decorative"', family: '"Cinzel Decorative","Noto Serif Devanagari",serif' },
        { id: 'yatra-one', label: 'Yatra One (Ornate Hindi + Latin)', prefix: '400', primary: '"Yatra One"', family: '"Yatra One","Noto Serif Devanagari",serif' }
      ];
      this.fontPrefix = this.FONTS[0].prefix;
      this.F = this.FONTS[0].family;
      this.PAL = [
        ['Rose noir', '#000000', '#FF1400', '#3257FF', '#FFB4A8', '#FFFFFF'],
        ['Paper', '#F3EEE4', '#FF3B1F', '#1C2B8F', '#FFD2C4', '#111111'],
        ['Midnight', '#0D1B4C', '#FF5A4E', '#9FB4FF', '#FFD6CF', '#FFFFFF'],
        ['Citrus', '#0E1A12', '#FF8A00', '#1FA463', '#FFE2B8', '#FFF6E8'],
        ['Orchid', '#140A1F', '#E63CFF', '#2FB8A6', '#F9D1FF', '#FFFFFF'],
        ['Moss', '#133A2A', '#FFB7C5', '#7FD18B', '#FFFFFF', '#F6F1E7'],
        ['Tomato', '#FF1400', '#FFF1E0', '#0B0B0B', '#FF1400', '#000000'],
        ['Butter', '#FFE9A8', '#E4002B', '#0F5132', '#FFC2C2', '#1A1A1A'],
        ['Blush', '#FAD4D8', '#C8102E', '#274690', '#FFE3E6', '#1A1A1A'],
        ['Mono', '#000000', '#F2F2F2', '#6E6E6E', '#000000', '#FFFFFF']
      ];
      this.BETA_PAL = [
        ['Velvet Gold', '#0D0A09', '#E6B86A', '#7A5C38', '#FFF5E4', '#FFF5E4'],
        ['Crimson Ink', '#EDE3D2', '#9E1B24', '#1B1918', '#F7C6C9', '#151312'],
        ['Lavender Dusk', '#161224', '#D8B4FE', '#6D688A', '#F3E8FF', '#FAF5FF'],
        ['Emerald & Gold', '#08241B', '#F5A623', '#2A7B5B', '#FFF2CC', '#F7F3E9'],
        ['Sakura Mist', '#F7EFF1', '#FF7AA2', '#3B282C', '#FFFFFF', '#1E1719'],
        ['Obsidian & Ice', '#0B0F14', '#A5D8FF', '#3B556E', '#FFFFFF', '#EEF6FF']
      ];
      this.cache = {};
      this.measureCtx = document.createElement('canvas').getContext('2d');
    }
  
    setFont(fontId) {
      const f = this.FONTS.find(x => x.id === fontId) || this.FONTS[0];
      this.fontPrefix = f.prefix;
      this.F = f.family;
      this.cache = {};
      return f;
    }
  
    palFromTuple(p) {
      return { bg: p[1], C: { red: p[2], blue: p[3], line: p[4], text: p[5], vein: p[1] } };
    }
  
    pal(index) {
      return this.palFromTuple(this.PAL[index] || this.PAL[0]);
    }
  
    h(n) { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); }
    spr(t, k = 7, w = 16) { if (t <= 0) return 0; return 1 - Math.exp(-t * k) * Math.cos(t * w); }
    eo(t) { if (t <= 0) return 0; if (t >= 1) return 1; return 1 - Math.pow(1 - t, 3); }
    rng(seed) {
      let s = seed | 0;
      return () => {
        s = (s + 0x6D2B79F5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    bez(a, b, c, d, n) {
      const P = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, u = 1 - t;
        P.push([
          u*u*u*a[0] + 3*u*u*t*b[0] + 3*u*t*t*c[0] + t*t*t*d[0],
          u*u*u*a[1] + 3*u*u*t*b[1] + 3*u*t*t*c[1] + t*t*t*d[1]
        ]);
      }
      return P;
    }
    at(P, u) {
      const n = P.length;
      if (n < 2) return [P[0] || [0, 0], 0];
      if (n === 2) return [P[u > 0.5 ? 1 : 0], Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0])];
      const i = Math.min(n - 2, Math.max(1, Math.round(u * (n - 1))));
      return [P[i], Math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0])];
    }
    jit(id, f, amp) {
      if (!amp) return [0, 0, 0];
      return [
        (this.h(id * 1.37 + f * 7.13) * 2 - 1) * amp,
        (this.h(id * 2.71 + f * 3.11) * 2 - 1) * amp,
        (this.h(id * 5.3 + f * 1.7) * 2 - 1) * 0.035
      ];
    }
    path(c, p, closed) {
      const n = p.length; if (n < 2) return;
      const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (closed) {
        const s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]);
        for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); }
        c.closePath();
      } else {
        c.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < n - 1; i++) { const q = m(p[i], p[i + 1]); c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); }
        c.lineTo(p[n - 1][0], p[n - 1][1]);
      }
    }
    backend(g) {
      return {
        fill: (p, col) => { g.beginPath(); this.path(g, p, true); g.fillStyle = col; g.fill(); },
        stroke: (p, col, w) => { g.beginPath(); this.path(g, p, false); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); },
        rect: (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); },
        text: (ch, x, y, S, col) => { g.font = `${this.fontPrefix} ${S}px ${this.F}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(ch, x, y); }
      };
    }
    vine(base, dir, len, amp, waves, ph, bend, n) {
      n = n || 40; const P = [[base[0], base[1]]], step = len / n; let x = base[0], y = base[1];
      for (let i = 1; i <= n; i++) {
        const u = i / n, a = dir + bend * u + amp * Math.sin(u * Math.PI * waves + ph) * Math.min(1, u * 3);
        x += Math.cos(a) * step; y += Math.sin(a) * step; P.push([x, y]);
      }
      return P;
    }
    curl(P, sign, rad) {
      const n = P.length, e = P[n - 1], a = Math.atan2(e[1] - P[n - 2][1], e[0] - P[n - 2][0]);
      const c = [e[0] - Math.sin(a) * sign * rad, e[1] + Math.cos(a) * sign * rad];
      const a0 = Math.atan2(e[1] - c[1], e[0] - c[0]);
      for (let i = 1; i <= 14; i++) { const u = i / 14, t = a0 + sign * u * Math.PI * 1.6, rr = rad * (1 - 0.5 * u); P.push([c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr]); }
      return P;
    }
    weave(r, startLayer) {
      const cuts = []; const nc = 1 + Math.floor(r() * 3);
      for (let i = 0; i < nc; i++) cuts.push(0.15 + r() * 0.7);
      cuts.sort((a, b) => a - b);
      const segs = []; let u0 = 0, layer = startLayer;
      for (const c of cuts) {
        if (c <= u0) continue;
        segs.push({ u0, u1: c, layer });
        if (r() < 0.3) { const g = 0.02 + r() * 0.03; u0 = Math.min(0.98, c + g); } else u0 = c;
        layer = 1 - layer;
      }
      segs.push({ u0, u1: 1, layer });
      return segs;
    }
    layerAt(segs, u) { for (const s of segs) if (u >= s.u0 && u <= s.u1) return s.layer; return segs[segs.length - 1].layer; }
  
    mw(ch) {
      if (this.cache[ch] != null) return this.cache[ch];
      this.measureCtx.font = `${this.fontPrefix} 100px ${this.F}`;
      let w = this.measureCtx.measureText(ch).width / 100;
      if (ch === ' ') w *= 1.4;
      return (this.cache[ch] = w);
    }
  
    // Split a word into Devanagari akshar clusters or Unicode grapheme clusters (prevents dotted-circle matras)
    segmentUnits(word) {
      const devaAkshar = /(?:[\u0915-\u0939\u0958-\u095F\u0979-\u097F]\u093C?\u094D)*(?:[\u0915-\u0939\u0958-\u095F\u0979-\u097F\u0904-\u0914\u0960-\u0961\u0972-\u0977]\u093C?)(?:[\u0900-\u0903\u093A-\u093B\u093E-\u094F\u0951-\u0957\u0962-\u0963\u094D])*/;
      const units = [];
      let i = 0;
      while (i < word.length) {
        const slice = word.slice(i);
        const m = devaAkshar.exec(slice);
        if (m && m.index === 0 && m[0].length > 0) {
          units.push(m[0]);
          i += m[0].length;
          continue;
        }
        if (typeof Intl !== 'undefined' && Intl.Segmenter) {
          if (!this._seg) this._seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
          const next = this._seg.segment(slice)[Symbol.iterator]().next();
          const seg = next && next.value ? next.value.segment : slice[0];
          units.push(seg);
          i += seg.length;
        } else {
          const cp = word.codePointAt(i);
          const ch = String.fromCodePoint(cp);
          units.push(ch);
          i += ch.length;
        }
      }
      return units;
    }
  
    layoutCore(A, W, H) {
      const maxW = W * 0.82, S0 = H * 0.28, LH = 2.05;
      const ws = A.map(l => this.mw(l.ch));
      const words = []; let cur = null;
      A.forEach((l, i) => {
        if (l.ch === ' ') { if (cur) { words.push(cur); cur = null; } words.push({ sp: true, idx: [i] }); }
        else { if (!cur) cur = { idx: [] }; cur.idx.push(i); }
      });
      if (cur) words.push(cur);
      const lineW = (li, S) => { let e = li.length; while (e > 0 && A[li[e - 1]].ch === ' ') e--; let w = 0; for (let k = 0; k < e; k++) w += ws[li[k]]; return w * S; };
      const wrap = S => {
        const lines = [[]]; let lw = 0;
        for (const w of words) {
          const ww = w.idx.reduce((s, i) => s + ws[i], 0) * S;
          if (!w.sp && lw > 0 && lw + ww > maxW) { lines.push([]); lw = 0; }
          lines[lines.length - 1].push(...w.idx); lw += ww;
        }
        return lines;
      };
      let lines = [A.map((_, i) => i)];
      const unit = lineW(lines[0], 1);
      let S = unit > 0 ? Math.min(S0, maxW / unit) : S0;
      const multi = words.filter(w => !w.sp).length > 1;
      let wrapped = multi && S < H * 0.11;
      if (wrapped) {
        let lo = H * 0.03, hi = H * 0.16;
        for (let k = 0; k < 22; k++) {
          const mid = (lo + hi) / 2, ls = wrap(mid);
          const ok = ls.every(li => lineW(li, mid) <= maxW) && ls.length * LH * mid <= H * 0.82;
          if (ok) lo = mid; else hi = mid;
        }
        S = lo; lines = wrap(S);
        if (lines.length < 2) wrapped = false;
      }
      const n = lines.length, lh = LH * S;
      lines.forEach((li, k) => {
        let x = W / 2 - lineW(li, S) / 2;
        const y = H / 2 + (k - (n - 1) / 2) * lh + 0.33 * S;
        li.forEach(i => { const l = A[i], w = ws[i] * S; l.tx = x + w / 2; l.ty = y; l.tw = w; l.line = k; x += w; });
      });
      return { S, wrapped, n };
    }
  
    wordParams(ws) {
      const r = this.rng(ws * 7 + 13), dens = 1;
      return { roseP: 0.32 + r() * 0.28, leafy: 0.65 + r() * 0.75, dens, lean: (r() - 0.5) * 0.6, big: 0.85 + r() * 0.45, curvy: 0.8 + r() * 0.6, bridgeP: Math.min(0.95, 0.45 + r() * 0.35), w: 0.5 };
    }
  
    grow(r, E, nid, p, o) {
      const tip = o.tip || (r() < p.roseP ? 'rose' : r() < 0.45 ? 'fan' : r() < 0.6 ? 'leaf' : 'curl');
      let P = o.pts || this.vine(o.base, o.dir, o.len, (0.35 + r() * 0.45) * p.curvy, 1 + r() * 1.6, r() * 6.28, (r() - 0.5) * 1.2, 40);
      if (tip === 'curl') P = this.curl(P, r() < 0.5 ? -1 : 1, 0.05 + r() * 0.05);
      const segs = this.weave(r, o.layer0 != null ? o.layer0 : (r() < 0.5 ? 0 : 1));
      const dur = Math.max(260, (o.len || 0.8) * 520);
      const thorns = []; const nt = Math.floor(r() * 2.5);
      for (let i = 0; i < nt; i++) thorns.push({ u: 0.15 + r() * 0.65, s: r() < 0.5 ? -1 : 1 });
      E.push({ t: 'stem', id: nid(), pts: P, segs, d0: o.d0, dur, w: o.depth ? 0.82 : 1, thorns });
      const nl = Math.floor(r() * 2.8 * p.leafy);
      let sd = r() < 0.5 ? -1 : 1;
      for (let i = 0; i < nl; i++) {
        const u = 0.25 + r() * 0.6, [q, a] = this.at(P, u); sd = -sd;
        E.push({ t: 'leaf', id: nid(), x: q[0], y: q[1], a: a + sd * (0.55 + r() * 0.5), L: (0.14 + r() * 0.2) * (o.depth ? 0.8 : 1), bend: (r() - 0.5) * 1.2, layer: this.layerAt(segs, u), d0: o.d0 + dur * u });
      }
      const [tp, ta] = this.at(P, 1), td = o.d0 + dur * 0.8, tl = this.layerAt(segs, 1);
      if (tip === 'rose') {
        const R = (0.13 + r() * 0.15) * p.big * (o.depth ? 0.75 : 1);
        const over = tp[1] > -0.78 && tp[1] < 0.05 && Math.abs(tp[0]) < p.w * 0.5;
        const layer = over ? (r() < 0.22 ? 1 : 0) : (r() < 0.6 ? 1 : tl);
        E.push({ t: 'rose', id: nid(), x: tp[0], y: tp[1], R, rot: (r() - 0.5) * 1.0, ph1: r() * 6.28, ph2: r() * 6.28, turns: 1.8 + r() * 1, layer, d0: td });
        if (r() < 0.2) { const oo = ta + (r() < 0.5 ? 1 : -1) * 1.3; E.push({ t: 'rose', id: nid(), x: tp[0] + Math.cos(oo) * R * 1.4, y: tp[1] + Math.sin(oo) * R * 1.4, R: R * (0.6 + r() * 0.3), rot: (r() - 0.5) * 1.2, ph1: r() * 6.28, ph2: r() * 6.28, turns: 1.8 + r(), layer, d0: td + 100 }); }
      } else if (tip === 'fan') {
        const spread = 0.6 + r() * 0.3;
        for (let j = 0; j < 2; j++) E.push({ t: 'leaf', id: nid(), x: tp[0], y: tp[1], a: ta + (j - 0.5) * spread, L: 0.2 + r() * 0.2, bend: (j - 0.5) * 0.8, layer: tl, d0: td + j * 50 });
      } else if (tip === 'leaf') {
        E.push({ t: 'leaf', id: nid(), x: tp[0], y: tp[1], a: ta + (r() - 0.5) * 0.3, L: 0.16 + r() * 0.16, bend: (r() - 0.5), layer: tl, d0: td });
      }
      if (!o.depth && r() < 0.3) {
        const u = 0.35 + r() * 0.35, [q, a] = this.at(P, u);
        this.grow(r, E, nid, p, { base: q, dir: a + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.4), len: (o.len || 0.8) * (0.35 + r() * 0.2), d0: o.d0 + dur * u, depth: 1, layer0: this.layerAt(segs, u) });
      }
      return P;
    }
  
    gen(l, rand) {
      const r = this.rng((l.ws ^ Math.imul(l.wi + 1, 2654435761)) + Math.floor(rand() * 1e6));
      const p = this.wordParams(l.ws), E = []; let k0 = 0; const nid = () => l.id * 100 + (k0++);
      const w = this.mw(l.ch), inX = () => (r() - 0.5) * w * 0.72; p.w = w;
      const nUp = w > 1.15
        ? Math.max(2, Math.min(4, Math.round(w * 0.85)))
        : 1 + (r() < 0.45 * p.dens ? 1 : 0);
      for (let i = 0; i < nUp; i++) {
        const xBase = w > 1.15 ? ((i + 0.5) / nUp - 0.5) * w * 0.72 + (r() - 0.5) * 0.25 : inX();
        this.grow(r, E, nid, p, { base: [xBase, -r() * 0.3], dir: -Math.PI / 2 + p.lean * 0.5 + (r() - 0.5) * 0.7, len: 0.6 + r() * 0.5, d0: 30 + i * 95, tip: (l.wi === 0 && i === 0) || (w > 1.15 && i % 2 === 0) ? 'rose' : null });
      }
      if (r() < 0.4 * p.dens) this.grow(r, E, nid, p, { base: [inX(), -0.1 - r() * 0.35], dir: Math.PI / 2 + (r() - 0.5) * 0.8, len: 0.35 + r() * 0.35, d0: 130 });
      if (l.prev && r() < p.bridgeP) {
        const px = -(this.mw(l.prev.ch) + w) / 2;
        const a = [inX(), -0.05 - r() * 0.55], b = [px + (r() - 0.5) * 0.25, -0.05 - r() * 0.55];
        const bulge = (r() < 0.55 ? -1 : 1) * (0.4 + r() * 0.4), dx = b[0] - a[0];
        let P = this.bez(a, [a[0] + dx * 0.15, a[1] + bulge], [b[0] - dx * 0.15, b[1] + bulge * 0.9], b, 40);
        if (r() < 0.45) P = P.slice(0, Math.floor(P.length * (0.7 + r() * 0.2)));
        this.grow(r, E, nid, p, { pts: P, len: Math.abs(dx) + Math.abs(bulge), d0: 70, tip: r() < 0.5 ? 'curl' : r() < 0.5 ? 'leaf' : 'rose' });
      }
      if (l.wi === 0) this.grow(r, E, nid, p, { base: [-w * 0.3, -0.15 - r() * 0.4], dir: Math.PI + (r() - 0.5) * 1.2, len: 0.45 + r() * 0.3, d0: 100, tip: 'curl' });
      l.els = E;
      l.endEls = null;
      const T = [], tr = this.rng(l.id * 977 + Math.floor(rand() * 1e6));
      this.grow(tr, T, () => l.id * 100 + 90 + T.length, p, { base: [w * 0.25, -0.1 - tr() * 0.45], dir: (tr() - 0.5) * 1.4, len: 0.45 + tr() * 0.25, d0: 0, tip: 'curl', depth: 1 });
      l.tend = T.filter(e => e.t === 'stem').slice(0, 1);
    }
  
    genEnd(l, rel, rand) {
      const r = this.rng(l.ws + l.wi * 31 + Math.floor(rand() * 1e6)), p = this.wordParams(l.ws), E = [];
      let k0 = 50; const nid = () => l.id * 100 + (k0++);
      const w = this.mw(l.ch), n = 1 + Math.floor(r() * 2.5); p.w = w;
      for (let i = 0; i < n; i++) {
        const dir = -Math.PI / 2 + 0.6 + (i - (n - 1) / 2) * 0.9 + (r() - 0.5) * 0.4;
        this.grow(r, E, nid, p, { base: [(r() - 0.2) * w * 0.6, -r() * 0.5], dir, len: 0.4 + r() * 0.45, d0: rel + 30 + i * 75, depth: 1, tip: i === 0 || r() < 0.5 ? 'rose' : 'fan' });
      }
      l.endEls = E;
    }
  
    // Build deterministic garden layout for one lyric cue
    buildCueGarden(text, durMs, seed, revealMode, witherEnabled, wordTimings = null, cueStartMs = 0) {
      const rand = this.rng(seed * 7919 + 1);
      const clean = (text || '').trim().slice(0, 100) || ' ';
      const L = []; let prev = null, uid = 1;
      const rawWords = clean.split(/\s+/).filter(Boolean);
  
      if (revealMode === 'word') {
        rawWords.forEach((word, wi) => {
          if (wi > 0) {
            const sp = { ch: ' ', id: 5000 + uid++, els: [] };
            L.push(sp);
            prev = sp;
          }
          const l = { ch: word, id: 5000 + uid++, ws: Math.floor(rand() * 1e9), wi: 0, wordIdx: wi, prev: null };
          this.gen(l, rand);
          L.push(l);
          prev = l;
        });
      } else {
        rawWords.forEach((word, wi) => {
          if (wi > 0) {
            const sp = { ch: ' ', id: 5000 + uid++, els: [] };
            L.push(sp);
            prev = sp;
          }
          const units = this.segmentUnits(word);
          units.forEach(unit => {
            const same = prev && prev.ch !== ' ';
            const l = { ch: unit, id: 5000 + uid++, ws: same ? prev.ws : Math.floor(rand() * 1e9), wi: same ? prev.wi + 1 : 0, wordIdx: wi, prev: same ? prev : null };
            this.gen(l, rand);
            L.push(l);
            prev = l;
          });
        });
      }
  
      const n = Math.max(1, L.length);
      const hasWordSync = Array.isArray(wordTimings) && wordTimings.length > 0;
  
      if (revealMode === 'word') {
        if (hasWordSync) {
          L.forEach((l, i) => {
            if (l.ch === ' ') {
              const nextTok = L[i + 1];
              const wt = nextTok && wordTimings[nextTok.wordIdx];
              l.b = wt ? Math.max(0, wt.timeMs - cueStartMs) : (L[i - 1] ? L[i - 1].b : 0);
            } else {
              const wt = wordTimings[l.wordIdx];
              l.b = wt ? Math.max(0, wt.timeMs - cueStartMs) : l.wordIdx * 380;
            }
          });
        } else {
          const span = Math.min(durMs * 0.72, Math.max(450, rawWords.length * 520));
          const totalChars = Math.max(1, rawWords.reduce((s, w) => s + Math.max(2, w.length), 0));
          let acc = 0;
          const wordStarts = rawWords.map(w => {
            const t = (acc / totalChars) * span;
            acc += Math.max(2, w.length);
            return t;
          });
          L.forEach((l, i) => {
            if (l.ch === ' ') {
              const nextTok = L[i + 1];
              l.b = nextTok ? wordStarts[nextTok.wordIdx] : (L[i - 1] ? L[i - 1].b : 0);
            } else {
              l.b = wordStarts[l.wordIdx] || 0;
            }
          });
        }
      } else if (revealMode === 'typed' && hasWordSync) {
        const byWord = new Map();
        L.forEach((l, i) => {
          if (l.ch !== ' ') {
            if (!byWord.has(l.wordIdx)) byWord.set(l.wordIdx, []);
            byWord.get(l.wordIdx).push(i);
          }
        });
        for (const [wi, idxs] of byWord.entries()) {
          const wt = wordTimings[wi];
          const nextWt = wordTimings[wi + 1];
          const startRel = wt ? Math.max(0, wt.timeMs - cueStartMs) : wi * 400;
          const wordDur = nextWt ? Math.max(180, (nextWt.timeMs - (wt ? wt.timeMs : cueStartMs + startRel)) * 0.7) : Math.min(450, idxs.length * 80);
          const step = idxs.length > 1 ? wordDur / idxs.length : 0;
          idxs.forEach((idx, j) => { L[idx].b = startRel + j * step; });
        }
        L.forEach((l, i) => {
          if (l.ch === ' ') l.b = L[i + 1] ? L[i + 1].b : (L[i - 1] ? L[i - 1].b : 0);
        });
      } else {
        const revealSpan = revealMode === 'typed'
          ? Math.min(durMs * 0.62, Math.max(450, n * 95))
          : Math.min(durMs * 0.35, n * 28);
        const step = n > 1 ? revealSpan / (n - 1) : 0;
        L.forEach((l, i) => { l.b = i * step; });
      }
  
      const witherDur = witherEnabled ? Math.min(460, durMs * 0.24) : 0;
      const wd = Math.min(40, witherDur * 0.45 / n);
  
      L.forEach((l, i) => {
        l.d = witherEnabled ? Math.max(l.b + 250, durMs - witherDur + (n - 1 - i) * wd * 0.3) : 1e9;
        const nx = L[i + 1];
        l.cutRel = null;
        if (l.ch !== ' ' && nx && nx.ch === ' ') {
          l.cutRel = Math.max(25, nx.b - l.b);
          this.genEnd(l, l.cutRel, rand);
        }
      });
  
      const res = this.layoutCore(L, 1080, 1080);
      let S = res.S, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      const addP = (l, x, y, r) => {
        const X = l.tx + x * S, Y = l.ty + y * S, R = (r || 0) * S;
        x0 = Math.min(x0, X - R); x1 = Math.max(x1, X + R);
        y0 = Math.min(y0, Y - R); y1 = Math.max(y1, Y + R);
      };
      for (const l of L) {
        if (l.ch === ' ') continue;
        addP(l, -l.tw / S / 2, -0.75); addP(l, l.tw / S / 2, 0.1);
        for (const e of [...l.els, ...(l.endEls || [])]) {
          if (e.t === 'stem') e.pts.forEach(q => addP(l, q[0], q[1], 0.02));
          else if (e.t === 'leaf') addP(l, e.x, e.y, e.L);
          else addP(l, e.x, e.y, e.R * 1.15);
        }
      }
      let tx0 = 1e9, tx1 = -1e9, ty0 = 1e9, ty1 = -1e9;
      for (const l of L) if (l.ch !== ' ') {
        tx0 = Math.min(tx0, l.tx - l.tw / 2); tx1 = Math.max(tx1, l.tx + l.tw / 2);
        ty0 = Math.min(ty0, l.ty - 0.72 * S); ty1 = Math.max(ty1, l.ty);
      }
      const Z = 1080, half = Z * 0.44, bcx = (tx0 + tx1) / 2, bcy = (ty0 + ty1) / 2;
      const k = Math.min(1.22, half / Math.max(1, bcx - x0, x1 - bcx), half / Math.max(1, bcy - y0, y1 - bcy));
      const finalS = S * k;
      let fx0 = 1e9, fx1 = -1e9, fy0 = 1e9, fy1 = -1e9;
      L.forEach(l => {
        l.tx = Z / 2 + (l.tx - bcx) * k;
        l.ty = Z / 2 + (l.ty - bcy) * k;
        l.tw *= k;
        l.x = l.tx;
        l.y = l.ty;
        if (l.ch !== ' ') {
          fx0 = Math.min(fx0, l.tx - l.tw / 2);
          fx1 = Math.max(fx1, l.tx + l.tw / 2);
          fy0 = Math.min(fy0, l.ty - 0.72 * finalS);
          fy1 = Math.max(fy1, l.ty);
        }
      });
      const textBox = fx0 < 1e8
        ? { x0: fx0, y0: fy0, x1: fx1, y1: fy1, cx: (fx0 + fx1) / 2, cy: (fy0 + fy1) / 2, w: fx1 - fx0, h: fy1 - fy0 }
        : { x0: 440, y0: 500, x1: 640, y1: 580, cx: 540, cy: 540, w: 200, h: 80 };
  
      return { letters: L, S: finalS, witherDur: Math.max(180, witherDur), durMs, seed, textBox };
    }
  
    strokeRange(B, P, a, b, col, w) {
      const n = P.length - 1, ia = a * n, ib = b * n;
      const lerp = t => { const i = Math.min(n - 1, Math.floor(t)), f = t - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
      const pts = [lerp(ia)];
      for (let i = Math.floor(ia) + 1; i < ib; i++) pts.push(P[i]);
      pts.push(lerp(ib));
      if (pts.length >= 2) B.stroke(pts, col, w);
    }
    thorn(B, P, u, s, S) {
      const [p, a] = this.at(P, u), d = a + s * 2.3, L = S * 0.045;
      B.stroke([p, [p[0] + Math.cos(d) * L, p[1] + Math.sin(d) * L]], this.cc.blue, S * 0.022);
    }
    leaf(B, bx, by, a, L, bend) {
      if (L < 0.5) return;
      const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      const ax = u => { const b = Math.sin(Math.PI * u) * bend * 0.15 * L; return [bx + ca * u * L + px * b, by + sa * u * L + py * b]; };
      const hw = u => L * 0.18 * Math.sin(Math.PI * Math.pow(u, 0.8));
      const N = 12, s1 = [], s2 = [];
      for (let i = 0; i <= N; i++) { const u = i / N, c = ax(u), w = hw(u); s1.push([c[0] + px * w, c[1] + py * w]); s2.push([c[0] - px * w, c[1] - py * w]); }
      const tip = ax(1), base = ax(0);
      B.fill([base, ...s1.slice(1, N), tip, tip, ...s2.slice(1, N).reverse(), base], this.cc.blue);
      if (L > 6) { const v = []; for (let i = 0; i <= 8; i++) v.push(ax(0.08 + 0.72 * i / 8)); B.stroke(v, this.cc.vein, Math.max(0.8, L * 0.03)); }
    }
    rose(B, cx, cy, R, rot, e, a) {
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const P = [
        [0, -0.36, 0.56, 0.54, 0, 0],
        [-0.5, -0.06, 0.6, 0.6, -0.35, 0],
        [0.52, -0.06, 0.6, 0.6, 0.35, 0],
        [-0.42, 0.3, 0.62, 0.48, 0.2, 1],
        [0.47, 0.3, 0.62, 0.48, -0.2, 1],
        [0.05, 0.42, 0.56, 0.38, 0, 0]
      ];
      const ax0 = 0, ay0 = 0.5, lw = Math.max(0.8, R * 0.045), st = 75;
      P.forEach((q, i) => {
        const s = this.spr((a - i * st) / 900, 8, 14); if (s <= 0.001) return;
        const open = (1 - Math.min(1, s)) * (q[0] < 0 ? 0.5 : -0.5), ang = q[4] + open, ca = Math.cos(ang), sa = Math.sin(ang);
        const pt = th => {
          const rr = 1 + 0.08 * Math.sin(3 * th + e.ph1 + i) + 0.04 * Math.sin(5 * th + e.ph2);
          const lx = Math.cos(th) * q[2] * rr, ly = Math.sin(th) * q[3] * rr;
          const px = q[0] + lx * ca - ly * sa, py = q[1] + lx * sa + ly * ca;
          return T((ax0 + (px - ax0) * s) * R, (ay0 + (py - ay0) * s) * R);
        };
        const pts = []; for (let k = 0; k < 26; k++) pts.push(pt(k / 26 * Math.PI * 2));
        B.fill(pts, this.cc.red);
        if (q[5] && R >= 12 && s > 0.4) {
          const arc = []; for (let k = 0; k <= 14; k++) arc.push(pt(Math.PI * (1.18 + 0.64 * k / 14)));
          this.strokeRange(B, arc, 0, Math.min(1, (s - 0.4) / 0.5), this.cc.line, lw * 0.8);
        }
      });
      const fr = this.eo((a - P.length * st - 60) / 480);
      if (fr > 0 && R > 3) {
        const sp = [], scl = [];
        const turns = R < 20 ? Math.min(e.turns, 1.3) : R < 32 ? e.turns * 0.8 : e.turns;
        for (let i = 0; i <= 70; i++) { const u = i / 70, th = e.ph1 + u * turns * Math.PI * 2, rr = R * (0.08 + 0.57 * u); sp.push(T(Math.cos(th) * rr * 1.05, Math.sin(th) * rr * 0.72 - 0.12 * R)); }
        this.strokeRange(B, sp, 0, fr, this.cc.line, lw);
        if (R >= 14) {
          for (let i = 0; i <= 36; i++) { const u = i / 36; scl.push(T((-0.72 + 1.5 * u) * R, 0.36 * R + 0.16 * R * Math.abs(Math.sin(u * Math.PI * 3)))); }
          this.strokeRange(B, scl, 0, fr, this.cc.line, lw);
        }
      }
    }
  
    lotus(B, cx, cy, R, rot, e, a) {
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.8, R * 0.042);
      // 7 pointed lotus petals fanning up from cup base (back to front)
      const specs = [
        [-0.78, 0.92, 0.34, 0, false],
        [0.78, 0.92, 0.34, 0, false],
        [-0.44, 1.05, 0.38, 90, true],
        [0.44, 1.05, 0.38, 90, true],
        [-0.19, 1.12, 0.38, 170, true],
        [0.19, 1.12, 0.38, 170, true],
        [0, 1.18, 0.4, 240, true]
      ];
      const by = 0.42;
      specs.forEach(([ang, len, wid, delay, vein], idx) => {
        const s = this.spr((a - delay) / 860, 8, 14);
        if (s <= 0.001) return;
        const curAng = ang * (0.4 + 0.6 * Math.min(1, s));
        const ca = Math.cos(curAng - Math.PI / 2), sa = Math.sin(curAng - Math.PI / 2);
        const px = -sa, py = ca;
        const L = len * R * Math.min(1.08, s), W = wid * R * Math.min(1.05, s);
        const s1 = [], s2 = [];
        for (let i = 0; i <= 10; i++) {
          const u = i / 10;
          const hw = W * Math.sin(Math.PI * Math.pow(u, 0.72));
          const bx = ca * u * L, bby = by * R + sa * u * L;
          s1.push(T(bx + px * hw, bby + py * hw));
          s2.push(T(bx - px * hw, bby - py * hw));
        }
        const base = T(0, by * R), tip = T(ca * L, by * R + sa * L);
        B.fill([base, ...s1.slice(1, 10), tip, ...s2.slice(1, 10).reverse(), base], this.cc.red);
        if (vein && R >= 10) {
          const v = [];
          for (let i = 1; i <= 6; i++) {
            const u = 0.14 + (i / 6) * 0.72;
            v.push(T(ca * u * L, by * R + sa * u * L));
          }
          this.strokeRange(B, v, 0, Math.min(1, s), this.cc.line, lw * 0.85);
        }
      });
      if (R >= 12) {
        const fr = this.eo((a - 280) / 420);
        if (fr > 0) {
          const cup = [];
          for (let i = 0; i <= 16; i++) {
            const u = i / 16, x = (-0.52 + u * 1.04) * R;
            cup.push(T(x, (by + 0.12 * (1 - Math.abs(u - 0.5) * 2)) * R));
          }
          this.strokeRange(B, cup, 0, fr, this.cc.line, lw);
        }
      }
    }
  
    sakura(B, cx, cy, R, rot, e, a) {
      const cr = Math.cos(rot + e.ph1 * 0.25), sr = Math.sin(rot + e.ph1 * 0.25);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.8, R * 0.04);
      // 5 notched cherry blossom petals
      for (let i = 0; i < 5; i++) {
        const s = this.spr((a - i * 65) / 820, 8, 14);
        if (s <= 0.001) continue;
        const ang = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const pts = [T(0, 0)];
        const len = 0.92 * R * Math.min(1.08, s);
        for (let k = 1; k <= 16; k++) {
          const u = k / 16; // -1..1 across petal lobe
          const th = (u - 0.5) * 1.18;
          // Heart-like notch near tip (th near 0)
          const notch = 1 - 0.24 * Math.exp(-th * th * 28);
          const r = Math.sin(Math.PI * u) * len * notch;
          const lx = Math.cos(th) * r, ly = Math.sin(th) * r * 0.88;
          pts.push(T(lx * ca - ly * sa, lx * sa + ly * ca));
        }
        B.fill(pts, this.cc.red);
        if (R >= 12 && s > 0.35) {
          const vein = [T(ca * 0.14 * R, sa * 0.14 * R), T(ca * 0.56 * len, sa * 0.56 * len)];
          this.strokeRange(B, vein, 0, Math.min(1, (s - 0.35) / 0.5), this.cc.line, lw * 0.75);
        }
      }
      // Center disc + radiating stamens
      const fr = this.eo((a - 240) / 420);
      if (fr > 0 && R > 4) {
        const center = [];
        for (let k = 0; k < 14; k++) {
          const th = (k / 14) * Math.PI * 2;
          center.push(T(Math.cos(th) * 0.16 * R * fr, Math.sin(th) * 0.16 * R * fr));
        }
        B.fill(center, this.cc.line);
        if (R >= 10) {
          for (let k = 0; k < 8; k++) {
            const th = (k / 8) * Math.PI * 2 + e.ph2;
            const d = (0.24 + 0.14 * ((k % 2) ? 1 : 0.65)) * R * fr;
            B.stroke([T(0, 0), T(Math.cos(th) * d, Math.sin(th) * d)], this.cc.line, lw * 0.7);
          }
        }
      }
    }
  
    tulip(B, cx, cy, R, rot, e, a) {
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.8, R * 0.045);
      // 3 cupped petals: back center peak, left cup, right cup
      const petals = [
        { ax: 0, ay: -0.15, rx: 0.44, ry: 0.72, ang: 0, d0: 0, line: false },
        { ax: -0.28, ay: 0.02, rx: 0.42, ry: 0.68, ang: -0.26, d0: 85, line: true },
        { ax: 0.28, ay: 0.02, rx: 0.42, ry: 0.68, ang: 0.26, d0: 145, line: true }
      ];
      petals.forEach(q => {
        const s = this.spr((a - q.d0) / 880, 8, 14);
        if (s <= 0.001) return;
        const ang = q.ang * (0.45 + 0.55 * Math.min(1, s));
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const pt = th => {
          const rr = 1 + 0.06 * Math.sin(2 * th + e.ph1);
          const lx = Math.cos(th) * q.rx * rr, ly = Math.sin(th) * q.ry * rr;
          const px = q.ax + lx * ca - ly * sa, py = q.ay + lx * sa + ly * ca;
          return T(px * R * Math.min(1.06, s), (0.48 + (py - 0.48) * Math.min(1.06, s)) * R);
        };
        const pts = [];
        for (let k = 0; k < 24; k++) pts.push(pt((k / 24) * Math.PI * 2));
        B.fill(pts, this.cc.red);
        if (q.line && R >= 12 && s > 0.35) {
          const arc = [];
          for (let k = 0; k <= 12; k++) arc.push(pt(Math.PI * (-0.55 + (k / 12) * 0.9)));
          this.strokeRange(B, arc, 0, Math.min(1, (s - 0.35) / 0.5), this.cc.line, lw * 0.85);
        }
      });
    }
  
    daisy(B, cx, cy, R, rot, e, a) {
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.8, R * 0.04);
      const count = 11;
      for (let i = 0; i < count; i++) {
        const s = this.spr((a - i * 32) / 760, 9, 15);
        if (s <= 0.001) continue;
        const ang = (i / count) * Math.PI * 2 + e.ph1;
        const ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, py = ca;
        const L = (0.85 + 0.1 * Math.sin(i * 2.1 + e.ph2)) * R * Math.min(1.08, s);
        const W = 0.17 * R * Math.min(1.05, s);
        const s1 = [], s2 = [];
        for (let k = 0; k <= 8; k++) {
          const u = k / 8, hw = W * Math.sin(Math.PI * Math.pow(u, 0.65));
          s1.push(T(ca * u * L + px * hw, sa * u * L + py * hw));
          s2.push(T(ca * u * L - px * hw, sa * u * L - py * hw));
        }
        B.fill([T(0, 0), ...s1.slice(1, 8), T(ca * L, sa * L), ...s2.slice(1, 8).reverse(), T(0, 0)], this.cc.red);
      }
      const fr = this.eo((a - 180) / 420);
      if (fr > 0 && R > 3) {
        const disc = [];
        const dr = 0.28 * R * fr;
        for (let k = 0; k < 18; k++) {
          const th = (k / 18) * Math.PI * 2;
          disc.push(T(Math.cos(th) * dr, Math.sin(th) * dr));
        }
        B.fill(disc, this.cc.line);
        if (R >= 12) {
          const ring = [];
          for (let k = 0; k <= 16; k++) {
            const th = (k / 16) * Math.PI * 2;
            ring.push(T(Math.cos(th) * dr * 0.58, Math.sin(th) * dr * 0.58));
          }
          B.stroke(ring, this.cc.red, lw * 0.8);
        }
      }
    }
  
    celestialMotif(B, cx, cy, R, rot, e, a) {
      const s = this.spr(a / 760, 8, 13);
      if (s <= 0.001 || R < 2) return;
      const r = R * Math.min(1.08, s);
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.8, r * 0.055);
      const variant = e.id % 3;

      if (variant === 0) {
        // Crescent moon with inner highlight + orbit dots
        const pts = [];
        for (let k = 0; k <= 14; k++) {
          const th = -Math.PI * 0.72 + (k / 14) * Math.PI * 1.44;
          pts.push(T(Math.cos(th) * r * 0.88, Math.sin(th) * r * 0.88));
        }
        for (let k = 14; k >= 0; k--) {
          const th = -Math.PI * 0.72 + (k / 14) * Math.PI * 1.44;
          pts.push(T(Math.cos(th) * r * 0.56 + r * 0.34, Math.sin(th) * r * 0.72));
        }
        B.fill(pts, this.cc.red);
        if (r >= 10) B.stroke(pts, this.cc.line, lw * 0.7);
      } else {
        // 4-point concave editorial star + faint orbit halo
        const R1 = r * 0.96, r1 = r * 0.28;
        const pts = [];
        for (let k = 0; k < 8; k++) {
          const th = (k / 8) * Math.PI * 2;
          const rad = (k % 2 === 0) ? R1 : r1;
          pts.push(T(Math.cos(th) * rad, Math.sin(th) * rad));
        }
        B.fill(pts, variant === 1 ? this.cc.red : this.cc.line);
        if (r >= 10) {
          const ring = [];
          for (let k = 0; k <= 18; k++) {
            const th = (k / 18) * Math.PI * 2;
            ring.push(T(Math.cos(th) * r * 0.58, Math.sin(th) * r * 0.58));
          }
          B.stroke(ring, variant === 1 ? this.cc.line : this.cc.red, lw * 0.65);
        }
      }
    }

    sparkMotif(B, cx, cy, R, rot, e, a) {
      const s = this.spr(a / 620, 9, 15);
      if (s <= 0.001 || R < 2) return;
      const r = R * Math.min(1.1, s);
      const cr = Math.cos(rot + e.ph1), sr = Math.sin(rot + e.ph1);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.9, r * 0.06);

      // Sharp electric starburst polygon
      const spikes = 7 + (e.id % 3);
      const pts = [];
      for (let k = 0; k < spikes * 2; k++) {
        const th = (k / (spikes * 2)) * Math.PI * 2;
        const rr = (k % 2 === 0) ? r * (0.85 + 0.25 * Math.sin(k + e.ph2)) : r * 0.26;
        pts.push(T(Math.cos(th) * rr, Math.sin(th) * rr));
      }
      B.fill(pts, this.cc.red);
      if (r >= 10) {
        const core = [T(0, -r * 0.42), T(r * 0.34, 0), T(0, r * 0.42), T(-r * 0.34, 0)];
        B.fill(core, this.cc.line);
        B.stroke([...core, core[0]], this.cc.blue, lw * 0.7);
      }
    }

    musicMotif(B, cx, cy, R, rot, e, a) {
      const s = this.spr(a / 740, 8, 13);
      if (s <= 0.001 || R < 2) return;
      const r = R * Math.min(1.08, s);
      const cr = Math.cos(rot * 0.45), sr = Math.sin(rot * 0.45);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(1.1, r * 0.085);

      // Tilted oval note head
      const head = [];
      for (let k = 0; k < 16; k++) {
        const th = (k / 16) * Math.PI * 2;
        const lx = Math.cos(th) * r * 0.38, ly = Math.sin(th) * r * 0.26;
        head.push(T(-r * 0.16 + lx * 0.9 - ly * 0.4, r * 0.44 + lx * 0.4 + ly * 0.9));
      }
      B.fill(head, this.cc.red);
      // Note stem + curly flag
      const stemTop = T(r * 0.14, -r * 0.68);
      B.stroke([T(r * 0.14, r * 0.36), stemTop], this.cc.line, lw);
      if (e.id % 2 === 0) {
        B.stroke([
          stemTop,
          T(r * 0.56, -r * 0.42),
          T(r * 0.62, -r * 0.06),
          T(r * 0.42, r * 0.14)
        ], this.cc.red, lw * 0.95);
      } else {
        // Beamed double eighth note
        const head2 = [];
        for (let k = 0; k < 14; k++) {
          const th = (k / 14) * Math.PI * 2;
          head2.push(T(r * 0.48 + Math.cos(th) * r * 0.3, r * 0.28 + Math.sin(th) * r * 0.22));
        }
        B.fill(head2, this.cc.red);
        const top2 = T(r * 0.72, -r * 0.78);
        B.stroke([T(r * 0.72, r * 0.22), top2], this.cc.line, lw);
        B.stroke([stemTop, top2], this.cc.red, lw * 1.4);
      }
    }

    heartMotif(B, cx, cy, R, rot, e, a) {
      const s = this.spr(a / 760, 7.5, 13);
      if (s <= 0.001 || R < 2) return;
      const r = R * Math.min(1.08, s) * 0.9;
      const cr = Math.cos(rot * 0.6), sr = Math.sin(rot * 0.6);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.85, r * 0.06);
      const pts = [];
      for (let k = 0; k < 26; k++) {
        const t = (k / 26) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push(T((hx / 16) * r, (hy / 16) * r));
      }
      B.fill(pts, this.cc.red);
      if (r >= 10) {
        B.stroke([
          T(-r * 0.5, -r * 0.18),
          T(-r * 0.34, -r * 0.42),
          T(-r * 0.14, -r * 0.38)
        ], this.cc.line, lw);
      }
    }

    autumnMotif(B, cx, cy, R, rot, e, a) {
      const s = this.spr(a / 820, 8, 13);
      if (s <= 0.001 || R < 2) return;
      const r = R * Math.min(1.08, s);
      const cr = Math.cos(rot + e.ph1 * 0.4), sr = Math.sin(rot + e.ph1 * 0.4);
      const T = (x, y) => [cx + x * cr - y * sr, cy + x * sr + y * cr];
      const lw = Math.max(0.8, r * 0.045);

      // 5-lobed sculpted maple leaf
      const lobes = [
        [0, -0.95], [0.22, -0.45], [0.85, -0.45], [0.42, -0.05],
        [0.72, 0.45], [0.16, 0.35], [0, 0.72], [-0.16, 0.35],
        [-0.72, 0.45], [-0.42, -0.05], [-0.85, -0.45], [-0.22, -0.45]
      ];
      B.fill(lobes.map(([x, y]) => T(x * r, y * r)), this.cc.red);
      if (r >= 10) {
        B.stroke([T(0, 0.85 * r), T(0, -0.78 * r)], this.cc.line, lw);
        B.stroke([T(0, 0.1 * r), T(0.65 * r, -0.35 * r)], this.cc.line, lw * 0.75);
        B.stroke([T(0, 0.1 * r), T(-0.65 * r, -0.35 * r)], this.cc.line, lw * 0.75);
      }
    }

    drawFlower(B, cx, cy, R, rot, e, a, style) {
      let kind = style || 'rose';
      if (kind === 'mixed') {
        const kinds = ['rose', 'lotus', 'sakura', 'tulip', 'daisy'];
        kind = kinds[e.id % kinds.length];
      }
      if (kind === 'none') return;
      if (kind === 'celestial') return this.celestialMotif(B, cx, cy, R, rot, e, a);
      if (kind === 'sparks') return this.sparkMotif(B, cx, cy, R, rot, e, a);
      if (kind === 'music') return this.musicMotif(B, cx, cy, R, rot, e, a);
      if (kind === 'hearts') return this.heartMotif(B, cx, cy, R, rot, e, a);
      if (kind === 'autumn') return this.autumnMotif(B, cx, cy, R, rot, e, a);
      if (kind === 'lotus') return this.lotus(B, cx, cy, R, rot, e, a);
      if (kind === 'sakura') return this.sakura(B, cx, cy, R, rot, e, a);
      if (kind === 'tulip') return this.tulip(B, cx, cy, R, rot, e, a);
      if (kind === 'daisy') return this.daisy(B, cx, cy, R, rot, e, a);
      return this.rose(B, cx, cy, R, rot, e, a);
    }
  
    butterfly(B, x, y, s, ang, o, C) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const T = (px, py) => [x + (px * ca - py * sa) * s, y + (px * sa + py * ca) * s];
      const wing = (cx, cy, rx, ry, a, side) => {
        const pts = [], c = Math.cos(a), sn = Math.sin(a);
        for (let k = 0; k < 22; k++) {
          const th = (k / 22) * Math.PI * 2, r = 1 + 0.08 * Math.sin(th * 3);
          const lx = Math.cos(th) * rx * r, ly = Math.sin(th) * ry * r;
          pts.push(T(side * (cx + lx * c - ly * sn) * (0.12 + 0.88 * o), cy + lx * sn + ly * c));
        }
        return pts;
      };
      for (const sd of [-1, 1]) {
        B.fill(wing(0.46, 0.28, 0.36, 0.3, 0.5, sd), C.text);
        B.fill(wing(0.55, -0.32, 0.55, 0.36, -0.55, sd), C.text);
        if (o > 0.35) B.fill(wing(0.66, -0.4, 0.13, 0.11, 0, sd), C.red);
      }
      const body = [];
      for (let k = 0; k < 18; k++) {
        const th = (k / 18) * Math.PI * 2;
        body.push(T(Math.cos(th) * 0.08, Math.sin(th) * 0.48));
      }
      B.fill(body, C.blue);
      const lw = Math.max(0.8, s * 0.05);
      B.stroke([T(0, -0.42), T(-0.14, -0.72), T(-0.24, -0.86)], C.blue, lw);
      B.stroke([T(0, -0.42), T(0.14, -0.72), T(0.24, -0.86)], C.blue, lw);
    }
  
    drawBetaFlies(g, B, W, H, globalMs, localMs, durMs, kd, allPerches, C) {
      if (!allPerches.length) return;
      const t = globalMs / 1000;
      const sz = Math.max(14, Math.min(W, H) * 0.022);
      const sorted = allPerches.slice().sort((a, b) => a.baseX - b.baseX || a.id - b.id);
      const p1 = sorted[Math.floor(sorted.length * 0.28)];
      const p2 = sorted.length > 1 ? sorted[Math.floor(sorted.length * 0.72)] : null;
  
      const smooth = u => {
        const c = Math.max(0, Math.min(1, u));
        return c * c * (3 - 2 * c);
      };
      const fadeInDur = Math.min(480, Math.max(160, durMs * 0.22));
      const fadeOutDur = Math.min(520, Math.max(180, durMs * 0.25));
      const cueOut = smooth((durMs - localMs) / fadeOutDur);
  
      const drawOne = (p, xOff, yOff, ang, open, scale) => {
        if (!p) return;
        const fadeIn = smooth((localMs - p.appearMs) / fadeInDur);
        const outFactor = Math.max(0, Math.min(1, kd(p.l))) * cueOut;
        const alpha = fadeIn * outFactor;
        if (alpha <= 0.01) return;
        const driftUp = (1 - outFactor) * 18;
        g.save();
        g.globalAlpha *= alpha;
        this.butterfly(B, p.x + xOff, p.y - p.R * 0.7 + yOff - driftUp, sz * scale, ang, open, C);
        g.restore();
      };
  
      // Butterfly 1: gentle figure-8 hovering near fixed left-mid bloom
      drawOne(
        p1,
        Math.sin(t * 0.95) * 95 + Math.cos(t * 1.7) * 28,
        Math.sin(t * 1.9) * 48,
        Math.cos(t * 0.95) * 0.32,
        0.22 + 0.78 * Math.abs(Math.cos(t * 13.5)),
        1
      );
  
      // Butterfly 2: opposite phase hovering near fixed right-mid bloom
      drawOne(
        p2,
        Math.cos(t * 0.8 + 1.4) * 105,
        Math.sin(t * 1.5 + 2.1) * 54,
        -Math.sin(t * 0.8 + 1.4) * 0.32,
        0.22 + 0.78 * Math.abs(Math.cos(t * 15 + 1.1)),
        0.88
      );
    }
  
    getBetaIllusField(seed) {
      if (this._illusField && this._illusField.seed === seed) return this._illusField;
      const r = this.rng((seed | 0) * 42197 + 313);
      const kinds = ['heart', 'star', 'rose', 'sparkle'];
      const items = [];
      for (let i = 0; i < 64; i++) {
        items.push({
          id: i,
          kind: kinds[i % kinds.length],
          nx: 0.04 + r() * 0.92,
          ny: r(),
          size: 11 + Math.pow(r(), 1.3) * 18,
          speed: 0.03 + r() * 0.045,
          phase: r() * 18000,
          period: 11000 + r() * 10000,
          swayAmp: 12 + r() * 22,
          swayFreq: 2.2 + r() * 3.4,
          rotBase: (r() - 0.5) * 0.5,
          rotAmp: 0.14 + r() * 0.24,
          rotFreq: 1.6 + r() * 2.2,
          alpha: 0.34 + r() * 0.34,
          outline: r() < 0.35
        });
      }
      this._illusField = { seed, items };
      return this._illusField;
    }
  
    drawIllusHeart(g, s, C, outlineOnly) {
      const pts = [];
      for (let k = 0; k < 24; k++) {
        const t = (k / 24) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push([(hx / 16) * s * 0.88, (hy / 16) * s * 0.88]);
      }
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]);
      g.closePath();
      if (!outlineOnly) {
        g.fillStyle = C.red;
        g.fill();
        g.beginPath();
        g.arc(-s * 0.28, -s * 0.24, s * 0.16, Math.PI * 1.1, Math.PI * 1.75);
        g.strokeStyle = C.line;
        g.lineWidth = Math.max(1, s * 0.08);
        g.lineCap = 'round';
        g.stroke();
      } else {
        g.strokeStyle = C.red;
        g.lineWidth = Math.max(1.3, s * 0.11);
        g.lineJoin = 'round';
        g.stroke();
      }
    }
  
    drawIllusStar(g, s, C, fourPoint) {
      g.beginPath();
      if (fourPoint) {
        // Editorial 4-point concave botanical sparkle
        const R = s * 1.05, r = s * 0.26;
        const pts = [
          [0, -R], [r, -r], [R, 0], [r, r],
          [0, R], [-r, r], [-R, 0], [-r, -r]
        ];
        g.moveTo(pts[0][0], pts[0][1]);
        for (let k = 0; k < 4; k++) {
          const tip = pts[k * 2], inn = pts[k * 2 + 1], nxt = pts[((k + 1) * 2) % 8];
          g.quadraticCurveTo(inn[0], inn[1], nxt[0], nxt[1]);
        }
      } else {
        // Classic 5-point hand-drawn star
        for (let k = 0; k < 10; k++) {
          const th = -Math.PI / 2 + (k / 10) * Math.PI * 2;
          const rad = (k % 2 === 0) ? s * 0.96 : s * 0.44;
          const px = Math.cos(th) * rad, py = Math.sin(th) * rad;
          if (k === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
      }
      g.closePath();
      g.fillStyle = fourPoint ? C.line : C.red;
      g.fill();
      g.strokeStyle = C.blue;
      g.lineWidth = Math.max(0.9, s * 0.085);
      g.lineJoin = 'round';
      g.stroke();
    }
  
    drawIllusMiniRose(g, s, C) {
      const lw = Math.max(0.9, s * 0.09);
      // Single small leaf sprig
      g.beginPath();
      g.moveTo(0, s * 0.35);
      g.quadraticCurveTo(s * 0.85, s * 0.45, s * 1.05, s * 0.05);
      g.quadraticCurveTo(s * 0.55, s * 0.12, 0, s * 0.35);
      g.fillStyle = C.blue;
      g.fill();
  
      // 3 soft petals
      const petals = [
        [-0.28, -0.08, 0.52, 0.48],
        [0.28, -0.06, 0.52, 0.48],
        [0, -0.28, 0.54, 0.46]
      ];
      for (const [px, py, rx, ry] of petals) {
        g.beginPath();
        g.ellipse(px * s, py * s, rx * s, ry * s, 0, 0, Math.PI * 2);
        g.fillStyle = C.red;
        g.fill();
      }
      // Hand-drawn rose spiral swirl
      g.beginPath();
      for (let i = 0; i <= 26; i++) {
        const u = i / 26, th = u * Math.PI * 3.6, rr = s * (0.06 + 0.52 * u);
        const x = Math.cos(th) * rr, y = Math.sin(th) * rr * 0.82 - s * 0.1;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokeStyle = C.line;
      g.lineWidth = lw;
      g.lineCap = 'round';
      g.stroke();
    }
  
    drawIllusDrop(g, s, C, outlineOnly) {
      // Illustrated graphic raindrop (print style)
      g.beginPath();
      g.moveTo(0, -s * 1.15);
      g.bezierCurveTo(s * 0.72, -s * 0.15, s * 0.78, s * 0.85, 0, s * 0.92);
      g.bezierCurveTo(-s * 0.78, s * 0.85, -s * 0.72, -s * 0.15, 0, -s * 1.15);
      g.closePath();
      if (!outlineOnly) {
        g.fillStyle = C.blue;
        g.fill();
      }
      g.strokeStyle = C.line;
      g.lineWidth = Math.max(1.1, s * 0.1);
      g.lineJoin = 'round';
      g.stroke();
  
      // Inner curved graphic highlight
      g.beginPath();
      g.arc(-s * 0.14, s * 0.25, s * 0.34, Math.PI * 0.78, Math.PI * 1.28);
      g.strokeStyle = C.text;
      g.lineWidth = Math.max(0.9, s * 0.085);
      g.lineCap = 'round';
      g.stroke();
    }
  
    drawBetaIllustrations(g, W, H, globalMs, pc, energy, seed, type = 'mixed', amount = 0.6) {
      const amt = Math.max(0.1, Math.min(1, amount));
      const field = this.getBetaIllusField(seed);
      const sc = Math.min(W, H) / 1080;
      const t = globalMs / 1000;
      const pulse = 1 + (energy || 0) * 0.16;
      const n = Math.round(field.items.length * amt);
      const fallDown = type === 'drops';
  
      for (let i = 0; i < n; i++) {
        const d = field.items[i];
        const u = ((globalMs + d.phase) % d.period) / d.period;
        const prog = fallDown ? u : (1 - u);
        const edge = Math.min(1, u * 7, (1 - u) * 7);
        const alpha = d.alpha * edge;
        if (alpha <= 0.02) continue;
  
        const x = d.nx * W + Math.sin(u * Math.PI * d.swayFreq + d.phase) * d.swayAmp * sc;
        const y = (-0.06 + prog * 1.12) * H;
        const rot = d.rotBase + Math.sin(t * d.rotFreq + d.id) * d.rotAmp;
        const sz = d.size * sc * pulse;
  
        let kind = type;
        if (type === 'mixed') kind = d.kind;
        else if (type === 'stars') kind = (d.id % 2 === 0) ? 'sparkle' : 'star';
        else if (type === 'hearts') kind = 'heart';
        else if (type === 'roses') kind = 'rose';
        else if (type === 'drops') kind = 'drop';
  
        g.save();
        g.globalAlpha = alpha;
        g.translate(x, y);
        g.rotate(rot);
        if (kind === 'heart') this.drawIllusHeart(g, sz, pc.C, d.outline);
        else if (kind === 'star') this.drawIllusStar(g, sz, pc.C, false);
        else if (kind === 'sparkle') this.drawIllusStar(g, sz, pc.C, true);
        else if (kind === 'rose') this.drawIllusMiniRose(g, sz, pc.C);
        else this.drawIllusDrop(g, sz, pc.C, d.outline);
        g.restore();
      }
    }
  
    renderLetters(g, B, activeLetters, S, offsetY, localMs, globalMs, durMs, energy, revealMode, witherEnabled, kd, pc, textAnim, chromaticShift = 0) {
      const clamp01 = u => Math.max(0, Math.min(1, u));
      const eo5 = u => 1 - Math.pow(1 - clamp01(u), 5);
      const ss = u => { const c = clamp01(u); return c * c * (3 - 2 * c); };
      const cueFadeOut = (!witherEnabled && textAnim !== 'snap' && durMs)
        ? ss((durMs - localMs) / 340)
        : 1;

      const drawGlyph = (ch, tx, ty, col) => {
        if (chromaticShift > 0.5) {
          g.save();
          g.globalAlpha *= 0.55;
          B.text(ch, tx - chromaticShift, ty, S, pc.C.red);
          B.text(ch, tx + chromaticShift, ty, S, pc.C.blue);
          g.restore();
        }
        B.text(ch, tx, ty, S, col);
      };

      for (let li = 0; li < activeLetters.length; li++) {
        const l = activeLetters[li];
        if (l.ch === ' ') continue;
        const kk = kd(l);
        const outRaw = kk * cueFadeOut;
        const outK = textAnim === 'snap' ? kk : ss(outRaw);
        if (outK <= 0.01) continue;
        const age = Math.max(0, localMs - l.b);
        const tx = l.x;
        const ty = l.y + offsetY;
        const cy = l.y - 0.32 * S + offsetY;

        g.save();
        if (textAnim === 'fade-rise') {
          const p = eo5(age / (revealMode === 'word' ? 520 : 380));
          const alpha = ss(age / (revealMode === 'word' ? 420 : 300)) * outK;
          const dy = (1 - p) * 0.34 * S - (1 - outK) * 0.2 * S;
          g.globalAlpha *= alpha;
          drawGlyph(l.ch, tx, ty + dy, pc.C.text);
        } else if (textAnim === 'ink-glow') {
          const p = eo5(age / (revealMode === 'word' ? 540 : 400));
          const alpha = ss(age / (revealMode === 'word' ? 440 : 320)) * outK;
          const sc = (0.9 + 0.1 * p) * (0.94 + 0.06 * outK);
          const halo = ((1 - p) * 22 + (0.28 + energy * 0.45) * 14) * (S / 80);
          g.globalAlpha *= alpha;
          g.shadowColor = pc.C.red;
          g.shadowBlur = halo;
          g.translate(tx, cy);
          g.scale(sc, sc);
          g.translate(-tx, -cy);
          drawGlyph(l.ch, tx, ty, pc.C.text);
        } else if (textAnim === 'bloom-pop') {
          const sp = this.spr(age / 780, 6.5, 9.5);
          const sc = Math.max(0.05, (0.42 + 0.58 * Math.max(0, sp)) * (0.84 + 0.16 * outK));
          const alpha = ss(age / 280) * outK;
          g.globalAlpha *= alpha;
          g.translate(tx, cy);
          g.scale(sc, sc);
          g.translate(-tx, -cy);
          drawGlyph(l.ch, tx, ty, pc.C.text);
        } else if (textAnim === 'blur-focus') {
          const p = eo5(age / (revealMode === 'word' ? 520 : 400));
          const sc = 1 + (1 - p) * 0.1;
          const blurPx = Math.min(14, ((1 - p) * 11 + (1 - outK) * 8) * (S / 80));
          g.globalAlpha *= ss(age / 400) * outK;
          if ('filter' in g && blurPx > 0.35) g.filter = `blur(${blurPx.toFixed(1)}px)`;
          g.translate(tx, cy);
          g.scale(sc, sc);
          g.translate(-tx, -cy);
          drawGlyph(l.ch, tx, ty, pc.C.text);
        } else if (textAnim === 'wave-float') {
          const p = eo5(age / 480);
          const wPh = (globalMs / 1000) * 2.5 + li * 0.52;
          const dy = (1 - p) * 0.26 * S + p * Math.sin(wPh) * (0.045 + energy * 0.045) * S;
          const rot = Math.cos(wPh * 0.85) * 0.024 * p;
          g.globalAlpha *= ss(age / 360) * outK;
          g.translate(tx, cy + dy);
          g.rotate(rot);
          g.translate(-tx, -cy);
          drawGlyph(l.ch, tx, ty, pc.C.text);
        } else if (textAnim === 'curtain-drop') {
          const p = eo5(age / (revealMode === 'word' ? 520 : 380));
          const alpha = ss(age / (revealMode === 'word' ? 400 : 300)) * outK;
          const dy = -(1 - p) * 0.34 * S + (1 - outK) * 0.16 * S;
          const rot = ((li % 2 ? 1 : -1) * 0.05) * (1 - p);
          g.globalAlpha *= alpha;
          g.translate(tx, cy + dy);
          g.rotate(rot);
          g.translate(-tx, -cy);
          drawGlyph(l.ch, tx, ty, pc.C.text);
        } else if (textAnim === 'wipe-slide') {
          const p = eo5(age / (revealMode === 'word' ? 500 : 340));
          const pad = 0.65 * S;
          const x0 = tx - l.tw / 2 - pad * 0.5;
          const clipW = (l.tw + pad) * Math.min(1, Math.max(0.02, p));
          const dx = -(1 - p) * 0.22 * S;
          g.globalAlpha *= ss(age / 260) * outK;
          g.beginPath();
          g.rect(x0, cy - 0.92 * S, clipW, 1.84 * S);
          g.clip();
          drawGlyph(l.ch, tx + dx, ty, pc.C.text);
        } else {
          if (kk < 1) g.globalAlpha = kk;
          drawGlyph(l.ch, tx, ty, pc.C.text);
        }
        g.restore();
      }
    }

    // Build orthogonal + 45deg PCB trace between two S-unit points
    orthoRoute(a, b, r) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const adx = Math.abs(dx), ady = Math.abs(dy);
      const pts = [a];
      const diag = Math.min(adx, ady) * (0.4 + r() * 0.4);
      const sx = dx >= 0 ? 1 : -1, sy = dy >= 0 ? 1 : -1;
      if (r() < 0.5) {
        const midX = a[0] + sx * Math.max(0, adx - diag);
        if (Math.abs(midX - a[0]) > 0.01) pts.push([midX, a[1]]);
        if (diag > 0.01) pts.push([midX + sx * diag, a[1] + sy * diag]);
      } else {
        const midY = a[1] + sy * Math.max(0, ady - diag);
        if (Math.abs(midY - a[1]) > 0.01) pts.push([a[0], midY]);
        if (diag > 0.01) pts.push([a[0] + sx * diag, midY + sy * diag]);
      }
      pts.push(b);
      return pts;
    }

    // Build jagged fractal lightning polyline between two points
    fractalBolt(a, b, r, disp = 0.14, depth = 3) {
      let pts = [a, b];
      let d = disp;
      for (let step = 0; step < depth; step++) {
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const p = pts[i], q = pts[i + 1];
          const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
          const vx = q[0] - p[0], vy = q[1] - p[1];
          const len = Math.hypot(vx, vy) || 1;
          const off = (r() - 0.5) * 2 * d;
          next.push([mx - (vy / len) * off, my + (vx / len) * off]);
          next.push(q);
        }
        pts = next;
        d *= 0.55;
      }
      return pts;
    }

    getWovenMotifs(garden, mode) {
      if (!garden._woven) garden._woven = {};
      if (garden._woven[mode]) return garden._woven[mode];
      const map = new Map();
      const L = garden.letters;
      const S = garden.S || 60;

      for (let i = 0; i < L.length; i++) {
        const l = L[i];
        if (l.ch === ' ') continue;
        const r = this.rng((l.ws ^ Math.imul(l.wi + 7, 2654435761)) + mode.charCodeAt(0) * 97);
        const w = (l.tw || S * 0.6) / S;
        const snap = v => Math.round(v * 12) / 12;
        const inX = () => (r() - 0.5) * w * 0.76;
        const els = [];
        let uid = 0;

        if (mode === 'circuit') {
          const nBus = w > 1.1 ? Math.min(4, Math.round(w * 1.1)) : 2;
          for (let k = 0; k < nBus; k++) {
            const x0 = snap(w > 1.1 ? ((k + 0.5) / nBus - 0.5) * w * 0.72 : inX());
            const up = k === 0 || r() < 0.72;
            const y0 = snap(-r() * 0.42);
            const y1 = snap(up ? (-0.78 - r() * 0.58) : (0.18 + r() * 0.42));
            const x1 = snap(x0 + (r() - 0.5) * 0.55);
            const pts = this.orthoRoute([x0, y0], [x1, y1], r);
            const layer = r() < 0.42 ? 1 : 0;
            els.push({ t: 'trace', id: l.id * 100 + (uid++), pts, layer, d0: 25 + k * 75, dur: 240 + r() * 160, pulseSpd: 0.9 + r() * 0.8 });
            const nodeKind = r() < 0.34 ? 'chip' : 'pad';
            els.push({ t: nodeKind, id: l.id * 100 + (uid++), x: x1, y: y1, r: 0.065 + r() * 0.055, ang: (Math.floor(r() * 4) * Math.PI) / 2, layer: r() < 0.55 ? 1 : layer, d0: 190 + k * 75 });
          }
          if (l.prev) {
            const pw = (l.prev.tw || S * 0.6) / S;
            const px = -(pw + w) / 2;
            const yA = snap(-0.15 - r() * 0.45), yB = snap(-0.15 - r() * 0.45);
            const pts = this.orthoRoute([inX(), yA], [px + (r() - 0.5) * 0.2, yB], r);
            els.push({ t: 'trace', id: l.id * 100 + (uid++), pts, layer: r() < 0.45 ? 1 : 0, d0: 60, dur: 220, pulseSpd: 1.2 });
          }
          if (l.wi === 0 || l.cutRel != null) {
            const side = l.cutRel != null ? 1 : -1;
            const pts = this.orthoRoute([side * w * 0.32, snap(-0.2 - r() * 0.3)], [side * (w * 0.45 + 0.35 + r() * 0.3), snap(-0.35 - r() * 0.45)], r);
            const endPt = pts[pts.length - 1];
            els.push({ t: 'trace', id: l.id * 100 + (uid++), pts, layer: 1, d0: 90, dur: 250, pulseSpd: 1.1 });
            els.push({ t: 'chip', id: l.id * 100 + (uid++), x: endPt[0], y: endPt[1], r: 0.085, ang: 0, layer: 1, d0: 250 });
          }
        } else if (mode === 'lightning') {
          const nArc = w > 1.1 ? 3 : 2;
          for (let k = 0; k < nArc; k++) {
            const x0 = inX(), y0 = -0.1 - r() * 0.45;
            const ang = -Math.PI / 2 + (r() - 0.5) * 2.1;
            const len = 0.55 + r() * 0.55;
            const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
            const pts = this.fractalBolt([x0, y0], [x1, y1], r, 0.14, 3);
            const layer = k === 0 ? 1 : (r() < 0.5 ? 1 : 0);
            els.push({ t: 'bolt', id: l.id * 100 + (uid++), pts, layer, d0: k * 60, dur: 170 + r() * 90, w: 1 });
            if (r() < 0.65) {
              const mid = pts[Math.floor(pts.length * 0.5)];
              const bAng = ang + (r() < 0.5 ? 1 : -1) * (0.55 + r() * 0.4);
              const sub = this.fractalBolt(mid, [mid[0] + Math.cos(bAng) * len * 0.48, mid[1] + Math.sin(bAng) * len * 0.48], r, 0.09, 2);
              els.push({ t: 'bolt', id: l.id * 100 + (uid++), pts: sub, layer, d0: k * 60 + 70, dur: 150, w: 0.62 });
            }
            els.push({ t: 'spark', id: l.id * 100 + (uid++), x: x1, y: y1, r: 0.07 + r() * 0.06, rot: r() * 3.14, layer: 1, d0: k * 60 + 90 });
          }
          if (l.prev) {
            const pw = (l.prev.tw || S * 0.6) / S;
            const px = -(pw + w) / 2;
            const pts = this.fractalBolt([inX() * 0.6, -0.25 - r() * 0.35], [px, -0.25 - r() * 0.35], r, 0.11, 3);
            els.push({ t: 'bolt', id: l.id * 100 + (uid++), pts, layer: r() < 0.6 ? 1 : 0, d0: 50, dur: 160, w: 0.85 });
          }
        } else if (mode === 'kintsugi') {
          const nSeam = w > 1.1 ? 3 : 2;
          for (let k = 0; k < nSeam; k++) {
            const x0 = inX(), y0 = -0.1 - r() * 0.48;
            const segs = 3 + Math.floor(r() * 2);
            const pts = [[x0, y0]];
            let cx = x0, cy = y0, ang = -Math.PI / 2 + (r() - 0.5) * 2.4;
            for (let s = 0; s < segs; s++) {
              ang += (r() - 0.5) * 1.15;
              const step = 0.22 + r() * 0.22;
              cx += Math.cos(ang) * step; cy += Math.sin(ang) * step;
              pts.push([cx, cy]);
            }
            const layer = k === 0 ? 1 : (r() < 0.45 ? 1 : 0);
            els.push({ t: 'seam', id: l.id * 100 + (uid++), pts, layer, d0: k * 70, dur: 240 });
            els.push({ t: 'shard', id: l.id * 100 + (uid++), x: cx, y: cy, r: 0.1 + r() * 0.12, rot: ang, ph: r() * 6.28, sides: 3 + (uid % 2), layer: r() < 0.6 ? 1 : 0, d0: k * 70 + 130 });
          }
          if (l.prev && r() < 0.8) {
            const pw = (l.prev.tw || S * 0.6) / S;
            const px = -(pw + w) / 2;
            const y0 = -0.2 - r() * 0.4, y1 = -0.2 - r() * 0.4;
            const mx = px * 0.5, my = (y0 + y1) * 0.5 + (r() - 0.5) * 0.25;
            els.push({ t: 'seam', id: l.id * 100 + (uid++), pts: [[inX() * 0.5, y0], [mx, my], [px, y1]], layer: 1, d0: 60, dur: 200 });
          }
        } else if (mode === 'calligraphy') {
          // Graceful sweeping broad-nib flourishes threading across/under letters
          const dirSign = (l.wi % 2 === 0) ? -1 : 1;
          const arch = this.bez(
            [-w * 0.48, -0.08 - r() * 0.25],
            [-w * 0.15, dirSign < 0 ? -0.95 - r() * 0.35 : 0.22 + r() * 0.25],
            [w * 0.25, dirSign < 0 ? -0.9 - r() * 0.3 : 0.18 + r() * 0.25],
            [w * 0.52 + (l.cutRel != null ? 0.35 : 0.08), -0.35 + dirSign * 0.25],
            28
          );
          els.push({ t: 'ribbon', id: l.id * 100 + (uid++), pts: arch, w: 0.08 + r() * 0.04, layer: r() < 0.4 ? 1 : 0, d0: 20, dur: 360 });
          if (l.wi === 0 || l.cutRel != null || w > 1.1) {
            const side = l.cutRel != null ? 1 : -1;
            const sw = this.bez(
              [side * w * 0.35, -0.15],
              [side * (w * 0.7 + 0.25), -0.65],
              [side * (w * 0.9 + 0.35), 0.15],
              [side * (w * 0.35), 0.32 + r() * 0.18],
              30
            );
            els.push({ t: 'ribbon', id: l.id * 100 + (uid++), pts: sw, w: 0.095, layer: 1, d0: 80, dur: 420 });
            const endPt = sw[sw.length - 1];
            els.push({ t: 'inkdot', id: l.id * 100 + (uid++), x: endPt[0] + side * 0.14, y: endPt[1] - 0.05, r: 0.045, layer: 1, d0: 280 });
          }
          if (l.prev && r() < 0.75) {
            const pw = (l.prev.tw || S * 0.6) / S;
            const px = -(pw + w) / 2;
            const loop = this.bez(
              [0, -0.2 - r() * 0.3],
              [-w * 0.2, -0.75 - r() * 0.25],
              [px + 0.15, 0.15],
              [px, -0.25 - r() * 0.25],
              24
            );
            els.push({ t: 'ribbon', id: l.id * 100 + (uid++), pts: loop, w: 0.065, layer: r() < 0.5 ? 1 : 0, d0: 50, dur: 300 });
          }
        }

        map.set(l.id, els);
      }
      garden._woven[mode] = map;
      return map;
    }

    // Shared renderer for custom per-letter woven engines (circuit, lightning, kintsugi, calligraphy)
    renderWovenEngine(g, B, garden, mode, activeLetters, localMs, globalMs, pc, energy, revealMode, witherEnabled, offsetY, kd, textAnim) {
      const motifMap = this.getWovenMotifs(garden, mode);
      const S = garden.S;
      const t = globalMs / 1000;
      const phase = t * 2.1;

      const xform = (l, p) => {
        const px = l.x + p[0] * S, py = l.y + p[1] * S;
        const h = Math.max(0, (l.y - py) / S);
        const sway = (mode === 'calligraphy') ? Math.sin(phase + l.x * 0.005 + h) * S * (0.015 + energy * 0.03) * h : 0;
        const jit = (mode === 'lightning') ? Math.sin(Math.floor(globalMs / 95) * 7.3 + l.id) * S * (0.012 + energy * 0.035) * h : 0;
        return [px + sway + jit, py + offsetY + (mode === 'lightning' ? jit * 0.5 : 0)];
      };

      const drawRibbon = (P, fr, maxW, col) => {
        const nMax = Math.max(2, Math.floor((P.length - 1) * fr));
        if (nMax < 2) return;
        const up = [], dn = [];
        for (let i = 0; i <= nMax; i++) {
          const u = i / Math.max(1, nMax);
          const p = P[i];
          const nx = P[Math.min(P.length - 1, i + 1)], pr = P[Math.max(0, i - 1)];
          const vx = nx[0] - pr[0], vy = nx[1] - pr[1];
          const len = Math.hypot(vx, vy) || 1;
          const px = -vy / len, py = vx / len;
          const hw = Math.max(0.8, maxW * 0.5 * Math.sin(u * Math.PI) * (0.45 + 0.55 * Math.cos(u * Math.PI * 2.5) * Math.cos(u * Math.PI * 2.5)));
          up.push([p[0] + px * hw, p[1] + py * hw]);
          dn.push([p[0] - px * hw, p[1] - py * hw]);
        }
        B.fill([...up, ...dn.reverse()], col);
      };

      const drawLayer = layer => {
        for (const l of activeLetters) {
          if (l.ch === ' ') continue;
          const kk = kd(l);
          if (kk <= 0.01) continue;
          const els = motifMap.get(l.id);
          if (!els) continue;
          const age = Math.max(0, localMs - l.b);

          for (const e of els) {
            if (e.layer !== layer) continue;

            if (e.t === 'trace' || e.t === 'bolt' || e.t === 'seam') {
              const fr = this.eo((age - e.d0) / e.dur) * kk;
              if (fr <= 0.02) continue;
              const P = e.pts.map(pt => xform(l, pt));
              if (e.t === 'trace') {
                this.strokeRange(B, P, 0, fr, pc.C.blue, S * 0.022);
                if (fr > 0.25 && P.length >= 2) {
                  const uPulse = ((t * e.pulseSpd + e.id * 0.37) % 1) * fr;
                  const fIdx = uPulse * (P.length - 1);
                  const si = Math.min(P.length - 2, Math.floor(fIdx));
                  const sf = fIdx - si;
                  const px = P[si][0] + (P[si + 1][0] - P[si][0]) * sf;
                  const py = P[si][1] + (P[si + 1][1] - P[si][1]) * sf;
                  g.save();
                  g.globalAlpha *= kk * (0.75 + energy * 0.25);
                  g.beginPath();
                  g.arc(px, py, S * (0.036 + energy * 0.025), 0, Math.PI * 2);
                  g.fillStyle = pc.C.line;
                  g.fill();
                  g.restore();
                }
              } else if (e.t === 'bolt') {
                const lw = S * 0.024 * (e.w || 1) * (1 + energy * 0.45);
                this.strokeRange(B, P, 0, fr, pc.C.red, lw);
                this.strokeRange(B, P, 0, fr, pc.C.line, lw * 0.42);
              } else {
                // Kintsugi glowing gold/crimson seam
                this.strokeRange(B, P, 0, fr, pc.C.red, S * 0.028);
                this.strokeRange(B, P, 0, fr, pc.C.line, S * 0.013);
              }
            } else if (e.t === 'ribbon') {
              const fr = this.eo((age - e.d0) / e.dur) * kk;
              if (fr <= 0.04) continue;
              const P = e.pts.map(pt => xform(l, pt));
              drawRibbon(P, fr, e.w * S * (1 + energy * 0.14), pc.C.red);
              this.strokeRange(B, P, 0, fr * 0.85, pc.C.line, Math.max(0.8, S * 0.012));
            } else if (e.t === 'pad' || e.t === 'chip') {
              const sc = this.spr((age - e.d0) / 520, 8, 14) * kk;
              if (sc <= 0.05) continue;
              const p = xform(l, [e.x, e.y]);
              const r = e.r * S * sc * (1 + energy * 0.18);
              g.save();
              if (e.t === 'pad') {
                g.beginPath();
                g.arc(p[0], p[1], r, 0, Math.PI * 2);
                g.fillStyle = pc.C.red;
                g.fill();
                g.beginPath();
                g.arc(p[0], p[1], r * 0.45, 0, Math.PI * 2);
                g.fillStyle = pc.bg;
                g.fill();
              } else {
                g.translate(p[0], p[1]);
                g.rotate(e.ang);
                B.rect(-r, -r, r * 2, r * 2, pc.C.red);
                B.rect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9, pc.C.line);
              }
              g.restore();
            } else if (e.t === 'spark') {
              const sc = this.spr((age - e.d0) / 480, 9, 14) * kk;
              if (sc <= 0.05) continue;
              const p = xform(l, [e.x, e.y]);
              const r = e.r * S * sc * (1 + energy * 0.35);
              const pts = [];
              for (let k = 0; k < 8; k++) {
                const th = e.rot + (k / 8) * Math.PI * 2;
                const rd = (k % 2 === 0) ? r * 1.45 : r * 0.3;
                pts.push([p[0] + Math.cos(th) * rd, p[1] + Math.sin(th) * rd]);
              }
              B.fill(pts, pc.C.line);
            } else if (e.t === 'shard') {
              const sc = this.spr((age - e.d0) / 620, 7.5, 13) * kk;
              if (sc <= 0.05) continue;
              const p = xform(l, [e.x, e.y]);
              const r = e.r * S * sc * (1 + energy * 0.14);
              const pts = [];
              for (let k = 0; k < e.sides; k++) {
                const th = e.rot + (k / e.sides) * Math.PI * 2 + (1 - Math.min(1, sc)) * 0.8;
                pts.push([p[0] + Math.cos(th) * r, p[1] + Math.sin(th) * r]);
              }
              B.fill(pts, pc.C.red);
              B.stroke([...pts, pts[0]], pc.C.line, Math.max(0.9, r * 0.14));
            } else if (e.t === 'inkdot') {
              const sc = this.spr((age - e.d0) / 480, 8, 13) * kk;
              if (sc <= 0.05) continue;
              const p = xform(l, [e.x, e.y]);
              g.save();
              g.beginPath();
              g.arc(p[0], p[1], e.r * S * sc, 0, Math.PI * 2);
              g.fillStyle = pc.C.red;
              g.fill();
              g.restore();
            }
          }
        }
      };

      drawLayer(0);
      const chromaShift = (mode === 'lightning' && energy > 0.62) ? Math.sin(t * 36) * 5 * (energy - 0.62) * 2.5 : 0;
      this.renderLetters(g, B, activeLetters, S, offsetY, localMs, globalMs, garden.durMs, energy, revealMode, witherEnabled, kd, pc, textAnim, Math.abs(chromaShift));
      drawLayer(1);
    }

    renderCue(g, garden, localMs, globalMs, palObj, energy, revealMode, witherEnabled, offsetY, flowerStyle = 'rose', betaFlies = false, W = 1080, H = 1080, textAnim = 'snap', sceneEngine = 'garden') {
      const pc = typeof palObj === 'number' ? this.pal(palObj) : palObj;
      const B = this.backend(g);
      const L = garden.letters;
      const S = garden.S;
      this.cc = pc.C;

      const activeLetters = (revealMode === 'typed' || revealMode === 'word') ? L.filter(l => localMs >= l.b) : L;
      const kd = l => {
        if (!witherEnabled || localMs < l.d) return 1;
        return Math.max(0, 1 - this.eo((localMs - l.d) / garden.witherDur));
      };

      if (sceneEngine && sceneEngine !== 'garden') {
        this.renderWovenEngine(g, B, garden, sceneEngine, activeLetters, localMs, globalMs, pc, energy, revealMode, witherEnabled, offsetY, kd, textAnim);
        return;
      }

      const f = Math.floor(globalMs / 120);
      const amp = Math.max(0.8, S * 0.01);
      const phase = (globalMs / 1000) * 2.1;
      const swayAmt = 0.018 + energy * 0.055;
      const rosePulse = 1 + energy * 0.14;

      const warp = (x, y, l) => {
        const h = Math.max(0, (l.y - y) / S);
        return [
          x + Math.sin(phase + l.x * 0.005 + h * 1.1) * S * swayAmt * h,
          y + Math.cos(phase * 0.8 + x * 0.004) * S * (0.008 + energy * 0.018) * h + offsetY
        ];
      };

      const vineWhip = textAnim === 'snap' ? 1 : 0.45;
      const wpt = (l, x, y) => {
        const t = (localMs - l.b) / 1000;
        if (t > 0 && t < 2.2) {
          const hh = Math.max(0, (l.y - y) / S), dmp = Math.exp(-t * 3.2), dir = (l.id % 2 ? 1 : -1);
          x += S * 0.06 * vineWhip * hh * dmp * Math.sin(t * 11) * dir;
          y += S * 0.03 * vineWhip * hh * dmp * Math.sin(t * 11 + 1.2);
        }
        return warp(x, y, l);
      };

      const isBotanical = !['none', 'celestial', 'sparks', 'music', 'hearts', 'autumn'].includes(flowerStyle);
      const showThorns = isBotanical;
      const stemScale = flowerStyle === 'celestial' ? 0.65 : flowerStyle === 'sparks' ? 0.85 : 1;

      const drawStem = (e, l, age, kk, layer, frO) => {
        const fr = frO != null ? frO : this.eo((age - e.d0) / e.dur) * kk;
        if (fr <= 0) return;
        const j = this.jit(e.id, f, amp);
        let P = e.pts.map(p => wpt(l, l.x + p[0] * S + j[0], l.y + p[1] * S + j[1]));
        if (flowerStyle === 'sparks' && P.length > 3) {
          P = P.map((pt, idx) => {
            if (idx === 0 || idx === P.length - 1 || idx % 3 !== 1) return pt;
            const jag = Math.sin(idx * 4.7 + e.id * 1.9 + Math.floor(globalMs / 180)) * S * (0.045 + energy * 0.05);
            return [pt[0] + jag, pt[1] - jag * 0.6];
          });
        }
        for (const sg of e.segs) {
          if (sg.layer !== layer) continue;
          const b = Math.min(sg.u1, fr);
          if (b <= sg.u0) continue;
          this.strokeRange(B, P, sg.u0, b, pc.C.blue, S * 0.022 * stemScale * (e.w || 1));
        }
        if (showThorns) {
          for (const th of e.thorns) {
            if (fr > th.u && this.layerAt(e.segs, th.u) === layer) this.thorn(B, P, th.u, th.s, S);
          }
        }
      };

      const drawLeafMotif = (p, ang, len, bend, id) => {
        if (len < 0.8) return;
        if (flowerStyle === 'celestial') {
          const r = len * 0.34;
          const pts = [];
          for (let k = 0; k < 8; k++) {
            const th = (k / 8) * Math.PI * 2 + ang;
            const rr = (k % 2 === 0) ? r : r * 0.28;
            pts.push([p[0] + Math.cos(th) * rr, p[1] + Math.sin(th) * rr]);
          }
          B.fill(pts, pc.C.line);
          return;
        }
        if (flowerStyle === 'sparks') {
          const ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, py = ca;
          const tip = [p[0] + ca * len * 0.85, p[1] + sa * len * 0.85];
          const w = len * 0.16;
          B.fill([p, [p[0] + ca * len * 0.3 + px * w, p[1] + sa * len * 0.3 + py * w], tip, [p[0] + ca * len * 0.3 - px * w, p[1] + sa * len * 0.3 - py * w]], pc.C.line);
          return;
        }
        if (flowerStyle === 'music' && id % 2 === 0) {
          const r = len * 0.24;
          const dot = [];
          for (let k = 0; k < 10; k++) {
            const th = (k / 10) * Math.PI * 2;
            dot.push([p[0] + Math.cos(th) * r, p[1] + Math.sin(th) * r * 0.72]);
          }
          B.fill(dot, pc.C.blue);
          B.stroke([[p[0] + r * 0.7, p[1]], [p[0] + r * 0.7, p[1] - r * 2.4]], pc.C.line, Math.max(0.8, r * 0.25));
          return;
        }
        this.leaf(B, p[0], p[1], ang, len, bend);
      };

      const drawEl = (e, l, age, kk) => {
        const j = this.jit(e.id, f, amp);
        const rw = Math.sin(phase + e.id * 0.7) * (0.08 + energy * 0.18);
        if (e.t === 'leaf') {
          const sc = this.spr((age - e.d0) / 1000, 7, 15) * kk;
          if (sc <= 0) return;
          const p = wpt(l, l.x + e.x * S + j[0], l.y + e.y * S + j[1]);
          drawLeafMotif(p, e.a + j[2] + rw, e.L * S * sc, e.bend, e.id);
        } else if (e.t === 'rose') {
          const a = age - e.d0;
          if (a < 0 || kk <= 0.001) return;
          const p = wpt(l, l.x + e.x * S + j[0], l.y + e.y * S + j[1]);
          const R = e.R * S * kk * rosePulse;
          this.drawFlower(B, p[0], p[1], R, e.rot + j[2] + rw, e, a, flowerStyle);
        }
      };

      const drawLayer = layer => {
        if (flowerStyle === 'none') return;
        for (const l of activeLetters) {
          if (l.ch === ' ' || !l.els) continue;
          const age = localMs - l.b, kk = kd(l);
          if (kk <= 0) continue;
          const each = e => {
            if (e.t === 'stem') drawStem(e, l, age, kk, layer);
            else if (e.layer === layer) drawEl(e, l, age, kk);
          };
          l.els.forEach(each);
          if (l.endEls) l.endEls.forEach(each);
          const idx = activeLetters.indexOf(l), nx = idx >= 0 ? activeLetters[idx + 1] : null;
          if (l.tend && (!nx || nx.ch === ' ')) {
            let fr = this.eo((age - 120) / 400);
            if (l.cutRel != null && age >= l.cutRel) {
              fr *= 1 - this.eo((age - l.cutRel) / 150) * Math.min(0.85, 20 / (0.6 * S));
            }
            for (const e of l.tend) drawStem(e, l, age, kk, layer, fr * kk);
          }
        }
      };

      drawLayer(0);
      this.renderLetters(g, B, activeLetters, S, offsetY, localMs, globalMs, garden.durMs, energy, revealMode, witherEnabled, kd, pc, textAnim);
      drawLayer(1);

      if (betaFlies && flowerStyle !== 'none') {
        const allPerches = [];
        for (const l of L) {
          if (l.ch === ' ' || !l.els) continue;
          const list = l.endEls ? [...l.els, ...l.endEls] : l.els;
          for (const e of list) {
            if (e.t !== 'rose') continue;
            const baseX = l.x + e.x * S;
            const p = warp(baseX, l.y + e.y * S, l);
            allPerches.push({
              id: e.id,
              baseX,
              x: p[0],
              y: p[1],
              R: e.R * S,
              l,
              appearMs: l.b + (e.d0 || 0) + 180
            });
          }
        }
        this.drawBetaFlies(g, B, W, H, globalMs, localMs, garden.durMs || 3000, kd, allPerches, pc.C);
      }

      // Live caret during typed / word reveal (crisp type mode only)
      if (textAnim === 'snap' && (revealMode === 'typed' || revealMode === 'word') && activeLetters.length) {
        const last = activeLetters[activeLetters.length - 1];
        const kk = kd(last);
        if (kk > 0.25 && (Math.floor(globalMs / 380) % 2 === 0 || localMs - last.b < 260)) {
          const cx = last.tx + last.tw / 2 + 0.065 * S;
          const cy = last.ty - 0.33 * S + offsetY;
          const w = Math.max(2, S * 0.028), h = 0.78 * S;
          g.save();
          g.globalAlpha = 0.85 * kk;
          B.rect(cx - w / 2, cy - h / 2, w, h, pc.C.text);
          g.restore();
        }
      }
    }
  }

  window.GardenEngine = GardenEngine;
})();
