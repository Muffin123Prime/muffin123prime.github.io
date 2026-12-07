/* iSign · Version 5. Animierte Szenen für den Teil „Was es schon gibt“.
   Alles ist von Hand gebaut: Hände, Figuren, Geräte. Keine externen Bibliotheken, keine Bilder aus dem Netz.
   Jede Szene ist eine Funktion der Zeit. So lässt sie sich an jeder Stelle anhalten und prüfen. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const D = Math.PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const back = (t) => { t = clamp(t); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const sm = (t, a, b) => { const x = ramp(t, a, b); return x * x * (3 - 2 * x); };
  const svg = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const html = (tag, cls, parent, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  const f1 = (n) => Math.round(n * 10) / 10;

  /* =====================================================================
     Die Hand. 21 Gelenke wie bei echter Gebärden-Erkennung:
     Handgelenk, Daumen (4), dann vier Finger mit je vier Punkten.
     Einheiten: Die Handfläche ist rund 80 breit, die offene Hand rund 200 hoch. y zeigt nach oben.
     ===================================================================== */
  const FINGERS = [
    { b: [-27.500, 100], L: [40, 25, 21], w: 23, a0: -3, a1: -9 },   // Zeigefinger
    { b: [-5, 106], L: [45, 28, 22], w: 24, a0: -1, a1: -2 },        // Mittelfinger
    { b: [17, 102], L: [41, 26, 21], w: 23, a0: 2, a1: 6 },          // Ringfinger
    { b: [36.500, 91], L: [32, 20, 18], w: 20, a0: 5, a1: 15 }       // kleiner Finger
  ];
  const PALM = [[-21, 0], [-30, 20], [-34, 48], [-34, 80], [-31, 95], [-26, 101], [-5, 106], [17, 102], [33, 93], [40, 82], [41, 56], [36, 22], [24, 0]];
  const THUMB_W = 25;

  // c: Beugung für Daumen, Zeige-, Mittel-, Ringfinger, kleinen Finger (0 gestreckt, 1 gebeugt). s: Spreizung.
  const POSE = {
    offen:  { c: [0.05, 0.03, 0.02, 0.03, 0.05], s: 1 },
    locker: { c: [0.2, 0.16, 0.2, 0.24, 0.26], s: 0.55 },
    flach:  { c: [0.1, 0, 0, 0, 0.02], s: 0 },
    faust:  { c: [1, 1, 1, 1, 1], s: 0.2 },
    zeig:   { c: [1, 0, 1, 1, 1], s: 0.3 },
    zwei:   { c: [1, 0, 0, 1, 1], s: 0.9 },
    ily:    { c: [0, 0, 1, 1, 0], s: 1 },
    l:      { c: [0, 0, 1, 1, 1], s: 0.6 },
    kralle: { c: [0.3, 0.42, 0.44, 0.44, 0.42], s: 1 },
    y:      { c: [0, 1, 1, 1, 0], s: 1 }
  };
  const mixPose = (a, b, t) => ({ c: a.c.map((v, i) => lerp(v, b.c[i], t)), s: lerp(a.s, b.s, t) });

  function joints(pose) {
    const s = pose.s, pts = [[0, 0]];
    // Daumen
    const tc = pose.c[0];
    const cmc = [-27, 27];
    const a1 = lerp(-40, -6, tc) * D;
    const a2 = lerp(-60 + (1 - s) * 26, 74, tc) * D;
    const a3 = lerp(-52 + (1 - s) * 30, 90, tc) * D;
    const mcp = [cmc[0] + 37 * Math.sin(a1), cmc[1] + 37 * Math.cos(a1)];
    const ip = [mcp[0] + 30 * Math.sin(a2), mcp[1] + 30 * Math.cos(a2)];
    const tip = [ip[0] + 26 * Math.sin(a3), ip[1] + 26 * Math.cos(a3)];
    pts.push(cmc, mcp, ip, tip);
    // Finger: Beugung nach vorn, gesehen von vorn. Ein gebeugtes Glied wird kürzer und klappt zurück.
    FINGERS.forEach((f, i) => {
      const c = pose.c[i + 1];
      const a = lerp(f.a0, f.a1, s) * (1 - 0.6 * c) * D;
      const ux = Math.sin(a), uy = Math.cos(a);
      let th = 0, d = 0;
      pts.push([f.b[0], f.b[1]]);
      [86, 100, 70].forEach((bend, j) => {
        th += c * bend;
        d += f.L[j] * Math.cos(th * D);
        pts.push([f.b[0] + ux * d, f.b[1] + uy * d]);
      });
    });
    return pts;                                       // 21 Punkte
  }

  let uid = 0;
  class Hand {
    // opt: { fill, line, arm (Länge des Unterarms, 0 = ohne), bones (Gelenke einblenden) }
    constructor(parent, opt = {}) {
      this.opt = opt;
      this.g = svg('g', { class: 'hand' }, parent);
      this.inner = svg('g', null, this.g);
      const fill = opt.fill || '#eef2f8', line = opt.line || '#070a12';
      const o = { fill: 'none', stroke: line, 'stroke-linejoin': 'round', 'stroke-linecap': 'butt' };
      const fl = { fill: 'none', stroke: fill, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
      this.palmO = svg('path', { fill: line, stroke: line, 'stroke-width': 17, 'stroke-linejoin': 'round' }, this.inner);
      if (opt.arm) {
        const id = 'hg' + (uid++);
        const lg = svg('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: opt.arm }, this.inner);
        svg('stop', { offset: 0, 'stop-color': fill }, lg);
        svg('stop', { offset: 0.35, 'stop-color': fill, 'stop-opacity': 0.9 }, lg);
        svg('stop', { offset: 1, 'stop-color': fill, 'stop-opacity': 0 }, lg);
        svg('path', { d: `M-26 -8 L-24 ${opt.arm} L26 ${opt.arm} L29 -8 Z`, fill: `url(#${id})` }, this.inner);
      }
      this.palmF = svg('path', { fill, stroke: fill, 'stroke-width': 10, 'stroke-linejoin': 'round' }, this.inner);
      this.parts = [];
      // Reihenfolge: kleiner Finger zuerst, Daumen zuletzt (er liegt bei der Faust obenauf)
      [3, 2, 1, 0, -1].forEach((fi) => {
        const w = fi < 0 ? THUMB_W : FINGERS[fi].w;
        const ol = svg('polyline', Object.assign({ 'stroke-width': w + 7 }, o), this.inner);
        const cap = svg('circle', { r: (w + 7) / 2, fill: line }, this.inner);
        const fi2 = svg('polyline', Object.assign({ 'stroke-width': w }, fl), this.inner);
        this.parts.push({ fi, ol, cap, fill: fi2 });
      });
      if (opt.bones) {
        this.bones = svg('g', { class: 'bones' }, this.inner);
        this.bl = []; this.bd = [];
        const pairs = [];
        for (let f = 0; f < 5; f++) { const s0 = 1 + f * 4; pairs.push([0, s0], [s0, s0 + 1], [s0 + 1, s0 + 2], [s0 + 2, s0 + 3]); }
        pairs.push([5, 9], [9, 13], [13, 17]);
        this.pairs = pairs;
        pairs.forEach(() => this.bl.push(svg('line', { class: 'bone' }, this.bones)));
        for (let i = 0; i < 21; i++) this.bd.push(svg('circle', { class: 'joint', r: i === 0 ? 6.500 : 5 }, this.bones));
      }
      this.set(POSE.offen);
      this.place(0, 0, 1, 0, 1);
    }
    // Lage: x, y, Größe, Drehung in Grad, flip = -1 spiegelt (linke Hand)
    place(x, y, sc, rot, flip) {
      this.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1(rot || 0)}) scale(${(flip || 1) * sc} ${sc})`);
    }
    set(pose) {
      const p = joints(pose);
      this.pts = p;
      const Y = (v) => f1(-v);
      this.palmO.setAttribute('d', 'M' + PALM.map((q) => `${q[0]} ${Y(q[1])}`).join('L') + 'Z');
      this.palmF.setAttribute('d', 'M' + PALM.map((q) => `${q[0]} ${Y(q[1])}`).join('L') + 'Z');
      this.parts.forEach((pt) => {
        const s0 = pt.fi < 0 ? 1 : 5 + pt.fi * 4;
        const q = [p[s0], p[s0 + 1], p[s0 + 2], p[s0 + 3]];
        const str = q.map((v) => `${f1(v[0])},${Y(v[1])}`).join(' ');
        const o0 = pt.fi < 0 ? [lerp(q[0][0], q[1][0], 0.5), lerp(q[0][1], q[1][1], 0.5)] : q[0];
        pt.ol.setAttribute('points', `${f1(o0[0])},${Y(o0[1])} ` + q.slice(1).map((v) => `${f1(v[0])},${Y(v[1])}`).join(' '));
        pt.cap.setAttribute('cx', f1(q[3][0])); pt.cap.setAttribute('cy', Y(q[3][1]));
        // Die Füllung beginnt ein Stück in der Handfläche, damit Finger und Hand ohne Naht verschmelzen
        const sx = pt.fi < 0 ? q[0][0] + 8 : q[0][0] * 0.94, sy = q[0][1] - (pt.fi < 0 ? 8 : 16);
        pt.fill.setAttribute('points', `${f1(sx)},${Y(sy)} ` + str);
      });
      if (this.bones) {
        this.pairs.forEach((pr, i) => {
          const a = p[pr[0]], b = p[pr[1]], l = this.bl[i];
          l.setAttribute('x1', f1(a[0])); l.setAttribute('y1', Y(a[1])); l.setAttribute('x2', f1(b[0])); l.setAttribute('y2', Y(b[1]));
        });
        p.forEach((v, i) => { this.bd[i].setAttribute('cx', f1(v[0])); this.bd[i].setAttribute('cy', Y(v[1])); });
      }
    }
  }


  /* =====================================================================
     Gebärden-Abfolge. Schlüsselbilder für beide Hände:
     x, y = Ort, p = Handform, r = Drehung in Grad.
     m = Sekunden für den Weg dorthin, h = Sekunden Halten.
     Beim Halten: w = Winken (Grad), tap = Tippen (nach unten), sh = Schütteln (seitlich), f = Tempo.
     R ist die Hand rechts im Bild, L die Hand links im Bild.
     ===================================================================== */
  function trackLen(keys) { return keys.reduce((s, k) => s + (k.m == null ? 0.42 : k.m) + (k.h == null ? 0.5 : k.h), 0); }
  function track(keys, t, loop = true) {
    const total = trackLen(keys);
    t = loop ? ((t % total) + total) % total : clamp(t, 0, total - 0.001);
    let i = 0, acc = 0;
    for (; i < keys.length - 1; i++) {
      const d = (keys[i].m == null ? 0.42 : keys[i].m) + (keys[i].h == null ? 0.5 : keys[i].h);
      if (t < acc + d) break;
      acc += d;
    }
    const k = keys[i], p = keys[(i - 1 + keys.length) % keys.length];
    const m = k.m == null ? 0.42 : k.m, h = k.h == null ? 0.5 : k.h, local = t - acc;
    const u = local < m ? io(local / m) : 1;
    const hold = Math.max(0, local - m);
    const env = Math.min(1, hold / 0.14) * Math.min(1, Math.max(0, h - hold) / 0.14);
    const res = { i, u, hold, key: k };
    ['R', 'L'].forEach((side) => {
      const a = p[side], b = k[side];
      const arc = Math.sin(Math.PI * u) * (b.arc == null ? 12 : b.arc);
      let x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u) - arc, rot = lerp(a.r || 0, b.r || 0, u);
      const ph = hold * (b.f || 3) * Math.PI * 2;
      if (b.w) rot += Math.sin(ph) * b.w * env;
      if (b.tap) y += (0.5 - 0.5 * Math.cos(ph)) * b.tap * env;
      if (b.sh) x += Math.sin(ph) * b.sh * env;
      if (b.circ) { x += Math.cos(ph) * b.circ * env; y += Math.sin(ph) * b.circ * env; }
      res[side] = { x, y, rot, pose: mixPose(POSE[a.p], POSE[b.p], io(clamp(u * 1.3))) };
    });
    return res;
  }

  // Der Arm von vorn gesehen: Der Ellbogen hängt unter der Schulter und geht mit der Hand ein Stück mit.
  // Die Längen dürfen sich ändern, weil Arme nach vorn und hinten zeigen können.
  function ik(sx, sy, wx, wy, side) {
    const hx = wx - sx, hy = wy - sy;
    let ex = sx + side * 15 + hx * 0.22;
    let ey = sy + 84 - clamp((30 - hy) / 110) * 42;
    const d = Math.hypot(wx - ex, wy - ey);
    if (d > 104) { const k = (d - 104) / d; ex += (wx - ex) * k; ey += (wy - ey) * k; }
    return { ex, ey, wx, wy };
  }

  /* =====================================================================
     Die Figur: Kopf, Oberkörper, zwei Arme mit Händen.
     Ursprung: Halsansatz zwischen den Schultern. y zeigt nach unten.
     ===================================================================== */
  class Figure {
    constructor(parent, opt = {}) {
      const o = this.o = Object.assign({
        skin: '#f1c8a6', skinLine: '#8f5f43', hair: '#3a2a23', top: '#2d7f77', topDark: '#1f5c56', hairStyle: 'kurz',
        eye: '#2a1c16', mouth: '#9c4a41'
      }, opt);
      this.g = svg('g', { class: 'figure' }, parent);
      const id = 'fg' + (uid++);
      const defs = svg('defs', null, this.g);
      const lg = svg('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      svg('stop', { offset: 0, 'stop-color': o.top }, lg);
      svg('stop', { offset: 1, 'stop-color': o.topDark }, lg);
      this.body = svg('g', null, this.g);
      if (o.hairStyle === 'lang') svg('path', { d: 'M-55 -86C-60 -150 60 -150 55 -86C58 -50 66 -18 60 12C40 26 -40 26 -60 12C-66 -18 -58 -50 -55 -86Z', fill: o.hair }, this.body);
      svg('path', { d: 'M-88 30C-88 0 -60 -8 -32 -11L32 -11C60 -8 88 0 88 30L98 320L-98 320Z', fill: `url(#${id})` }, this.body);
      svg('path', { d: 'M-15 -40L-15 -6Q0 8 15 -6L15 -40Z', fill: o.skin }, this.body);
      svg('path', { d: 'M-15 -30Q0 -14 15 -30L15 -40L-15 -40Z', fill: o.skinLine, opacity: 0.35 }, this.body);
      this.head = svg('g', null, this.body);
      svg('ellipse', { cx: -44, cy: -76, rx: 7, ry: 10, fill: o.skin }, this.head);
      svg('ellipse', { cx: 44, cy: -76, rx: 7, ry: 10, fill: o.skin }, this.head);
      svg('ellipse', { cx: 0, cy: -78, rx: 43, ry: 51, fill: o.skin }, this.head);
      if (o.hairStyle === 'lang') svg('path', { d: 'M-45 -76C-52 -134 -16 -138 4 -137C34 -136 52 -122 45 -76C40 -98 30 -110 6 -113C-8 -100 -30 -98 -45 -76Z', fill: o.hair }, this.head);
      else svg('path', { d: 'M-45 -84C-50 -128 -22 -136 0 -136C24 -136 50 -128 45 -84C38 -104 22 -111 0 -111C-22 -111 -38 -104 -45 -84Z', fill: o.hair }, this.head);
      this.eyes = [svg('ellipse', { cx: -16, cy: -80, rx: 4.200, ry: 5.600, fill: o.eye }, this.head), svg('ellipse', { cx: 16, cy: -80, rx: 4.200, ry: 5.600, fill: o.eye }, this.head)];
      svg('path', { d: 'M-24 -93Q-16 -97 -8 -93M8 -93Q16 -97 24 -93', fill: 'none', stroke: o.hair, 'stroke-width': 2.600, 'stroke-linecap': 'round', opacity: 0.8 }, this.head);
      this.mouth = svg('path', { fill: o.mouth }, this.head);
      this.arms = {};
      ['L', 'R'].forEach((side) => {
        const g = svg('g', null, this.g);
        const mk = (w, col) => svg('line', { stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
        const a = { uo: mk(39, o.topDark), fo: mk(31, o.topDark), u: mk(33, o.top), f: mk(25, o.top) };
        a.hand = new Hand(g, { fill: o.skin, line: o.skinLine });
        this.arms[side] = a;
      });
      this.S = { L: [-70, 20], R: [70, 20] };
      this.hs = 0.41;
      this.face(0, 0, 0);
    }
    place(x, y, sc) { this.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) scale(${sc})`); }
    // tilt: Kopfneigung in Grad, m: Mund offen 0 bis 1, blink: 0 offen bis 1 zu
    face(tilt, m, blink) {
      this.head.setAttribute('transform', `rotate(${f1(tilt)} 0 -30)`);
      const y0 = -57;
      this.mouth.setAttribute('d', `M-9 ${y0}Q0 ${f1(y0 - 1.500 * m)} 9 ${y0}Q0 ${f1(y0 + 5 + 9 * m)} -9 ${y0}Z`);
      const ry = f1(5.600 * (1 - 0.92 * blink));
      this.eyes.forEach((e) => e.setAttribute('ry', ry));
    }
    // st: { R: {x, y, rot, pose}, L: {...} } im Koordinatensystem der Figur
    pose(st) {
      ['L', 'R'].forEach((side) => {
        const a = this.arms[side], s = this.S[side], t = st[side];
        const r = ik(s[0], s[1], t.x, t.y, side === 'R' ? 1 : -1);
        const set = (ln, x1, y1, x2, y2) => { ln.setAttribute('x1', f1(x1)); ln.setAttribute('y1', f1(y1)); ln.setAttribute('x2', f1(x2)); ln.setAttribute('y2', f1(y2)); };
        set(a.uo, s[0], s[1], r.ex, r.ey); set(a.u, s[0], s[1], r.ex, r.ey);
        set(a.fo, r.ex, r.ey, r.wx, r.wy); set(a.f, r.ex, r.ey, r.wx, r.wy);
        const phi = Math.atan2(r.wy - r.ey, r.wx - r.ex) / D + 90;
        a.hand.set(t.pose);
        a.hand.place(r.wx, r.wy, this.hs, phi + (t.rot || 0), side === 'R' ? 1 : -1);
      });
    }
  }

  // Eine ruhige Gebärden-Schleife für Figuren (Koordinaten der Figur)
  const SIGN_A = [
    { R: { x: 46, y: 150, p: 'locker', r: 0 }, L: { x: -46, y: 150, p: 'locker', r: 0 }, m: 0.5, h: 0.35 },
    { R: { x: 100, y: -22, p: 'offen', r: 6, w: 15, f: 2.600 }, L: { x: -46, y: 150, p: 'locker', r: 0 }, m: 0.45, h: 0.9 },
    { R: { x: 40, y: 58, p: 'flach', r: -18 }, L: { x: -40, y: 58, p: 'flach', r: 18 }, m: 0.45, h: 0.3 },
    { R: { x: 86, y: 70, p: 'flach', r: 22 }, L: { x: -86, y: 70, p: 'flach', r: -22 }, m: 0.4, h: 0.45 },
    { R: { x: 30, y: 30, p: 'zeig', r: -10, tap: 12, f: 2.400 }, L: { x: -44, y: 86, p: 'flach', r: 60 }, m: 0.45, h: 0.8 },
    { R: { x: 44, y: 62, p: 'faust', r: 26, tap: 14, f: 2.800 }, L: { x: -44, y: 62, p: 'faust', r: -26, tap: 14, f: 2.800 }, m: 0.4, h: 0.75 },
    { R: { x: 22, y: -8, p: 'flach', r: -24 }, L: { x: -46, y: 150, p: 'locker', r: 0 }, m: 0.45, h: 0.25 },
    { R: { x: 64, y: 54, p: 'flach', r: 12 }, L: { x: -46, y: 150, p: 'locker', r: 0 }, m: 0.5, h: 0.5, arc: -10 },
    { R: { x: 66, y: 44, p: 'kralle', r: 6, circ: 6, f: 1.900 }, L: { x: -66, y: 44, p: 'kralle', r: -6, circ: -6, f: 1.900 }, m: 0.45, h: 0.8 }
  ];
  const REST = { R: { x: 46, y: 150, rot: 0, pose: POSE.locker }, L: { x: -46, y: 150, rot: 0, pose: POSE.locker } };

  /* =====================================================================
     Bausteine: Tonlinie, freie Hände, Brille, Handy
     ===================================================================== */
  function waveBars(parent, x, y, w, h, n) {
    const g = svg('g', null, parent), bars = [];
    const gap = w / n, bw = gap * 0.44;
    for (let i = 0; i < n; i++) {
      bars.push(svg('rect', { x: f1(x + i * gap + (gap - bw) / 2), width: f1(bw), rx: f1(bw / 2), fill: `hsl(${Math.round(208 + (i / n) * 48)},95%,64%)` }, g));
    }
    return {
      g,
      set(t, amp) {
        for (let i = 0; i < n; i++) {
          const env = Math.pow(Math.sin(Math.PI * (i + 0.5) / n), 0.8);
          const v = (Math.sin(t * 4.6 + i * 0.55) + Math.sin(t * 7.8 + i * 0.21 + i * i * 0.37) + Math.sin(t * 2.8 - i * 0.33)) / 3;
          const hh = Math.max(bw, (0.14 + 0.86 * Math.abs(v)) * env * h * amp);
          bars[i].setAttribute('y', f1(y - hh / 2));
          bars[i].setAttribute('height', f1(hh));
        }
      }
    };
  }

  // Zwei freie Hände. Die Unterarme kommen von unten ins Bild.
  class Hands {
    constructor(parent, opt = {}) {
      this.g = svg('g', { class: 'hands' }, parent);
      this.sc = opt.scale || 1.1;
      this.L = new Hand(this.g, Object.assign({ arm: 190 }, opt));
      this.R = new Hand(this.g, Object.assign({ arm: 190 }, opt));
    }
    pose(st) {
      this.R.set(st.R.pose); this.R.place(st.R.x, st.R.y, this.sc, st.R.rot, 1);
      this.L.set(st.L.pose); this.L.place(st.L.x, st.L.y, this.sc, st.L.rot, -1);
    }
  }
  // Mias Gebärden. Ursprung: zwischen den Handgelenken.
  const MIA = [
    { R: { x: 104, y: 24, p: 'locker', r: 7 }, L: { x: -104, y: 24, p: 'locker', r: -7 }, m: 0.5, h: 0.25 },
    { R: { x: 122, y: -34, p: 'offen', r: 8, w: 13, f: 2.500 }, L: { x: -104, y: 34, p: 'locker', r: -7 }, m: 0.45, h: 0.95 },
    { R: { x: 98, y: -8, p: 'flach', r: -8 }, L: { x: -98, y: -8, p: 'flach', r: 8 }, m: 0.42, h: 0.22 },
    { R: { x: 138, y: 2, p: 'flach', r: 15 }, L: { x: -138, y: 2, p: 'flach', r: -15 }, m: 0.4, h: 0.45 },
    { R: { x: 92, y: -34, p: 'zeig', r: -4, tap: 17, f: 2.400 }, L: { x: -100, y: 18, p: 'flach', r: 22 }, m: 0.45, h: 0.85 },
    { R: { x: 78, y: -4, p: 'faust', r: 5, tap: 16, f: 2.800 }, L: { x: -78, y: -4, p: 'faust', r: -5, tap: 16, f: 2.800 }, m: 0.4, h: 0.75 },
    { R: { x: 112, y: -24, p: 'kralle', r: 9, circ: 9, f: 1.900 }, L: { x: -112, y: -24, p: 'kralle', r: -9, circ: -9, f: 1.900 }, m: 0.45, h: 0.9 }
  ];
  const MIA_REST = { R: { x: 104, y: 24, rot: 7, pose: POSE.locker }, L: { x: -104, y: 24, rot: -7, pose: POSE.locker } };
  const MIA_START = 0.5;     // ab hier steht die Abfolge in der Ruhehaltung, von dort geht es nahtlos los

  // Brille von vorn. Linkes Glas bei x 0 bis 420, rechtes bei 520 bis 940, Höhe 308.
  const lensPath = (x, y) => `M${x + 82} ${y}H${x + 338}Q${x + 420} ${y} ${x + 420} ${y + 82}V${y + 188}Q${x + 420} ${y + 308} ${x + 296} ${y + 308}H${x + 124}Q${x} ${y + 308} ${x} ${y + 188}V${y + 82}Q${x} ${y} ${x + 82} ${y}Z`;
  function specs(parent, defs, pf) {
    const g = svg('g', { class: 'specs' }, parent);
    const fr = svg('linearGradient', { id: pf + 'fr', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svg('stop', { offset: 0, 'stop-color': '#6a6f7c' }, fr); svg('stop', { offset: 0.5, 'stop-color': '#30333b' }, fr); svg('stop', { offset: 1, 'stop-color': '#17181c' }, fr);
    const ln = svg('linearGradient', { id: pf + 'ln', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    svg('stop', { offset: 0, 'stop-color': '#a9c8ff', 'stop-opacity': 0.17 }, ln); svg('stop', { offset: 0.55, 'stop-color': '#a9c8ff', 'stop-opacity': 0.05 }, ln); svg('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0.02 }, ln);
    const tl = svg('linearGradient', { id: pf + 'tl', x1: 1, y1: 0, x2: 0, y2: 0 }, defs);
    svg('stop', { offset: 0, 'stop-color': '#3a3d46' }, tl); svg('stop', { offset: 1, 'stop-color': '#3a3d46', 'stop-opacity': 0 }, tl);
    const tr = svg('linearGradient', { id: pf + 'tr', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    svg('stop', { offset: 0, 'stop-color': '#3a3d46' }, tr); svg('stop', { offset: 1, 'stop-color': '#3a3d46', 'stop-opacity': 0 }, tr);
    [0, 520].forEach((x, i) => { const cp = svg('clipPath', { id: pf + 'c' + i }, defs); svg('path', { d: lensPath(x, 0) }, cp); });
    // Bügel, nach hinten laufend
    svg('path', { d: 'M-26 60L-104 86L-104 100L-26 104Z', fill: `url(#${pf}tl)` }, g);
    svg('path', { d: 'M966 60L1044 86L1044 100L966 104Z', fill: `url(#${pf}tr)` }, g);
    const glass = [];
    [0, 520].forEach((x, i) => {
      svg('path', { d: lensPath(x, 0), fill: `url(#${pf}ln)` }, g);
      const c = svg('g', { 'clip-path': `url(#${pf}c${i})` }, g);
      svg('path', { d: `M${x + 40} -10L${x + 150} -10L${x + 30} 320L${x - 80} 320Z`, fill: '#fff', opacity: 0.05 }, c);
      svg('path', { d: `M${x + 190} -10L${x + 222} -10L${x + 102} 320L${x + 70} 320Z`, fill: '#fff', opacity: 0.035 }, c);
      glass.push(c);
    });
    svg('rect', { x: -36, y: 54, width: 42, height: 54, rx: 12, fill: `url(#${pf}fr)` }, g);
    svg('rect', { x: 934, y: 54, width: 42, height: 54, rx: 12, fill: `url(#${pf}fr)` }, g);
    svg('path', { d: 'M426 106C452 66 488 66 514 106', fill: 'none', stroke: `url(#${pf}fr)`, 'stroke-width': 17, 'stroke-linecap': 'round' }, g);
    [0, 520].forEach((x) => {
      svg('path', { d: lensPath(x, 0), fill: 'none', stroke: `url(#${pf}fr)`, 'stroke-width': 18, 'stroke-linejoin': 'round' }, g);
      svg('path', { d: `M${x + 30} 26Q${x + 44} -4 ${x + 96} -6H${x + 330}`, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.28, 'stroke-width': 2.500, 'stroke-linecap': 'round' }, g);
    });
    return { g, glass };
  }

  // Handy. Liefert die Fläche des Bildschirms zum Bemalen.
  function phone(parent, defs, x, y, w, h, id) {
    const g = svg('g', { class: 'phone' }, parent);
    const r = w * 0.155, pad = 9;
    const bz = svg('linearGradient', { id: id + 'b', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
    svg('stop', { offset: 0, 'stop-color': '#5b606c' }, bz); svg('stop', { offset: 0.3, 'stop-color': '#23252b' }, bz); svg('stop', { offset: 1, 'stop-color': '#3c4049' }, bz);
    svg('rect', { x, y, width: w, height: h, rx: r, fill: `url(#${id}b)` }, g);
    svg('rect', { x: x + 3, y: y + 3, width: w - 6, height: h - 6, rx: r - 3, fill: '#050608' }, g);
    const sx = x + pad, sy = y + pad, sw = w - 2 * pad, sh = h - 2 * pad;
    const cp = svg('clipPath', { id }, defs);
    svg('rect', { x: sx, y: sy, width: sw, height: sh, rx: r - pad + 1 }, cp);
    const scr = svg('g', { 'clip-path': `url(#${id})` }, g);
    svg('rect', { x: sx, y: sy, width: sw, height: sh, fill: '#0b0d12' }, scr);
    const top = svg('g', null, g);
    svg('rect', { x: x + w / 2 - 33, y: sy + 11, width: 66, height: 20, rx: 10, fill: '#000' }, top);
    svg('circle', { cx: x + w / 2 + 19, cy: sy + 21, r: 4, fill: '#1a2230' }, top);
    svg('rect', { x: x + w * 0.22, y: y + 2, width: w * 0.56, height: 1.500, rx: 1, fill: '#fff', opacity: 0.28 }, top);
    return { g, scr, sx, sy, sw, sh, cx: x + w / 2 };
  }
  const txt = (parent, x, y, str, attrs) => { const t = svg('text', Object.assign({ x, y }, attrs || {}), parent); t.textContent = str; return t; };

  /* =====================================================================
     Grundgerüst einer Szene
     T  = Sekunden seit dem Wechsel auf die Folie (für Schleifen)
     ts = Sekunden seit dem letzten Klick (für Übergänge), 99 heißt: fertig eingeschwungen
     k  = Schritt
     ===================================================================== */
  class Scene {
    constructor(id) {
      this.id = id;
      this.slide = document.getElementById(id);
      this.box = this.slide.querySelector('.scn');
      this.k = 0; this.T0 = 0; this.S0 = 0; this.raf = 0; this.hold = null;
      if (this.box) {
        this.W = +this.box.dataset.w || 1680; this.H = +this.box.dataset.h || 520;
        this.svg = svg('svg', { viewBox: `0 0 ${this.W} ${this.H}`, width: this.W, height: this.H }, this.box);
        this.defs = svg('defs', null, this.svg);
      }
      this.build();
      this.draw(3, 99, 0);
    }
    now() { return performance.now() / 1000; }
    enter(k, instant) { const n = this.now(); this.k = k; this.T0 = n; this.S0 = instant ? n - 99 : n; this.measured = false; this.tick(); this.run(); }
    step(k, dir) { const n = this.now(); this.k = k; this.S0 = dir < 0 ? n - 99 : n; this.tick(); }
    leave() { cancelAnimationFrame(this.raf); this.raf = 0; }
    run() {
      if (this.raf) return;
      const loop = () => { this.raf = requestAnimationFrame(loop); this.tick(); };
      this.raf = requestAnimationFrame(loop);
    }
    tick() {
      const n = this.now(), h = this.hold;
      if (h) this.draw(h.T, h.ts, h.k == null ? this.k : h.k); else this.draw(n - this.T0, n - this.S0, this.k);
    }
    build() {}
    draw() {}
  }
  const op = (e, v) => e.setAttribute('opacity', f1(v * 100) / 100);
  // Auftritt beim Wechsel auf die Folie: 0 bis 1 zwischen a und b Sekunden, nur im ersten Schritt
  const intro = (ts, k, a, b) => (k === 0 ? out(ramp(ts, a, b)) : 1);
  // um einen festen Punkt vergrößern und verschieben
  const about = (cx, cy, s, dx = 0, dy = 0) => `translate(${f1(dx + cx * (1 - s))} ${f1(dy + cy * (1 - s))}) scale(${f1(s * 1000) / 1000})`;
  const AMBER = '#ffb340', BLUE = '#5aa5ff', GREEN = '#7dffb0';

  /* =====================================================================
     1 · Untertitel-Brille: Sprache wird zu Text im Glas. Gebärden nicht.
     ===================================================================== */
  class Captions extends Scene {
    build() {
      const s = this.svg, GX = 644, GY = 78, GS = 1.08;
      this.G = [GX, GY, GS];
      // links: die Stimme
      this.voice = svg('g', null, s);
      this.wave = waveBars(this.voice, 70, 244, 430, 270, 24);
      this.lab1 = txt(s, 285, 486, 'Jemand spricht', { class: 'slab' });
      this.lab2 = txt(s, 285, 486, 'Jemand gebärdet', { class: 'slab amber' });
      // links: die Hände (zweiter Schritt)
      fadeMask(this.defs, 'm1mask', 0, 600, 318, 440);
      const sw = svg('g', { mask: 'url(#m1mask)' }, s);
      this.signer = svg('g', null, sw);
      this.hands = new Hands(this.signer, { scale: 1.08 });
      // rechts: die Brille
      const gg = this.gg = svg('g', { transform: `translate(${GX} ${GY}) scale(${GS})` }, s);
      const sp = specs(gg, this.defs, 'm1');
      const hud = this.hud = svg('g', null, sp.glass[1]);
      const hg = svg('radialGradient', { id: 'm1hud', cx: 0.5, cy: 0.5, r: 0.7 }, this.defs);
      svg('stop', { offset: 0, 'stop-color': '#4dff9a', 'stop-opacity': 0.13 }, hg); svg('stop', { offset: 1, 'stop-color': '#4dff9a', 'stop-opacity': 0.02 }, hg);
      this.panel = svg('rect', { x: 560, y: 52, width: 340, height: 204, rx: 26, fill: 'url(#m1hud)', stroke: '#4dff9a', 'stroke-opacity': 0.26, 'stroke-width': 1.500 }, hud);
      this.dot = svg('circle', { cx: 590, cy: 84, r: 5.500, fill: GREEN }, hud);
      txt(hud, 606, 91, 'LIVE-UNTERTITEL', { class: 'hudcap' });
      this.lv = [];
      for (let i = 0; i < 4; i++) this.lv.push(svg('rect', { x: 842 + i * 9, width: 5, rx: 2.500, fill: GREEN, opacity: 0.8 }, hud));
      // Sätze: jedes Wort einzeln, damit es einzeln ankommen kann
      const SENT = [['Was darf', 'es sein?'], ['Gern! Mit', 'Hafermilch?'], ['Das macht', '3,20 Euro.']];
      this.sent = SENT.map((lines, si) => {
        const g = svg('g', null, hud), words = [];
        lines.forEach((line, li) => {
          const t = svg('text', { x: 590, y: 158 + li * 58, class: 'hudtxt' }, g);
          line.split(' ').forEach((w, wi) => {
            const sp2 = svg('tspan', null, t); sp2.textContent = (wi ? ' ' : '') + w;
            words.push({ span: sp2, word: w, text: t });
          });
        });
        return { g, words, t0: 1.3 + si * 3.4 };
      });
      this.wait = svg('g', null, hud);
      this.wd = [0, 1, 2].map((i) => svg('circle', { cx: 600 + i * 30, cy: 150, r: 8, fill: GREEN }, this.wait));
      // fliegende Wörter
      this.fly = svg('g', null, s);
      this.pool = [0, 1, 2, 3].map(() => txt(this.fly, 0, 0, '', { class: 'flyw' }));
      this.from = [512, 244]; this.to = [GX + 730 * GS, GY + 158 * GS];
      this.measured = false;
    }
    // Wo jedes Wort im Glas landet. Geht erst, wenn die Folie sichtbar und die Schrift geladen ist.
    measure() {
      if (!this.slide.classList.contains('active')) return;
      const [GX, GY, GS] = this.G;
      try {
        this.sent.forEach((s) => {
          const idx = new Map();
          s.words.forEach((w) => {
            const t = w.text, i0 = idx.get(t) || 0, len = w.span.textContent.length, lead = w.span.textContent[0] === ' ' ? 1 : 0;
            const a = t.getStartPositionOfChar(i0 + lead), b = t.getEndPositionOfChar(i0 + len - 1);
            w.at = [GX + ((a.x + b.x) / 2) * GS, GY + a.y * GS];
            idx.set(t, i0 + len);
          });
        });
        this.measured = !document.fonts || document.fonts.status === 'loaded';
      } catch (e) { /* Folie noch nicht sichtbar */ }
    }
    draw(T, ts, k) {
      if (!this.measured) this.measure();
      const sign = k >= 1 ? sm(ts, 0, 0.5) : 0;               // 0 = Sprache, 1 = Gebärden
      const LOOP = 11.6, tt = T % LOOP;
      let amp = 0.07, used = 0;
      this.pool.forEach((p) => op(p, 0));
      this.sent.forEach((s) => {
        const n = s.words.length, t0 = s.t0;
        const speak = sm(tt, t0 - 0.2, t0 + 0.1) * (1 - sm(tt, t0 + n * 0.34 - 0.05, t0 + n * 0.34 + 0.35));
        amp = Math.max(amp, speak);
        const vis = sm(tt, t0, t0 + 0.2) * (1 - sm(tt, t0 + 3.05, t0 + 3.3));
        op(s.g, vis * (1 - sign));
        s.words.forEach((w, wi) => {
          const ta = t0 + wi * 0.34, arr = ta + 0.55;
          w.span.setAttribute('fill-opacity', f1(sm(tt, arr - 0.1, arr + 0.04) * 100) / 100);
          const u = ramp(tt, ta, arr);
          if (u > 0 && u < 1 && sign < 0.3 && used < this.pool.length) {
            const p = this.pool[used++], e = io(u);
            const to0 = w.at || this.to, to = [to0[0], to0[1] + Math.sin(T * 1.1) * 3.500];
            const cx = lerp(this.from[0], to[0], 0.45), cy = 30;
            const x = (1 - e) * (1 - e) * this.from[0] + 2 * (1 - e) * e * cx + e * e * to[0];
            const y = (1 - e) * (1 - e) * this.from[1] + 2 * (1 - e) * e * cy + e * e * to[1];
            if (p.textContent !== w.word) p.textContent = w.word;
            p.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) scale(${f1(lerp(0.7, 1, e) * 100) / 100})`);
            p.setAttribute('fill', u > 0.72 ? GREEN : '#dbe8ff');
            op(p, sm(u, 0, 0.18) * (1 - sm(u, 0.86, 1)) * (1 - sign));
          }
        });
      });
      const a = amp * (1 - sign);
      // die Brille schwebt ganz leicht, das Glas schaltet sich beim Start ein
      const bob = Math.sin(T * 1.1) * 3.500;
      const eg = intro(ts, k, 0.2, 1.05), gs = this.G[2] * (0.93 + 0.07 * eg);
      this.gg.setAttribute('transform', `translate(${f1(this.G[0] + 470 * (this.G[2] - gs))} ${f1(this.G[1] + bob + 154 * (this.G[2] - gs) + (1 - eg) * 40)}) scale(${f1(gs * 1000) / 1000})`);
      op(this.gg, k === 0 ? sm(ts, 0.2, 0.7) : 1);
      const ev = k === 0 ? sm(ts, 0.7, 1.2) : 1;
      const boot = k === 0 ? sm(ts, 0.95, 1.12) * (ts > 1.2 && ts < 1.27 ? 0.35 : 1) * (ts > 1.36 && ts < 1.41 ? 0.6 : 1) : 1;
      op(this.hud, boot);
      this.wave.set(T, a);
      op(this.voice, (1 - sign) * ev);
      op(this.lab1, (1 - sign) * 0.9 * ev);
      this.lv.forEach((r, i) => { const h = 4 + 16 * a * (0.45 + 0.55 * Math.abs(Math.sin(T * 9 + i * 1.7))); r.setAttribute('y', f1(92 - h)); r.setAttribute('height', f1(h)); });
      op(this.dot, 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(T * 4)));
      // Gebärden
      const rise = k >= 1 ? out(ramp(ts, 0.25, 1.05)) : 0;
      op(this.signer, k >= 1 ? sm(ts, 0.25, 0.55) : 0);
      this.signer.setAttribute('transform', `translate(285 ${f1(292 + (1 - rise) * 300)})`);
      this.hands.pose(k >= 1 && ts > 0.95 ? track(MIA, ts - 0.95 + MIA_START) : MIA_REST);
      op(this.lab2, k >= 1 ? sm(ts, 0.7, 1.1) : 0);
      const w = k >= 1 ? sm(ts, 1.1, 1.5) : 0;
      op(this.wait, w);
      this.wd.forEach((d, i) => op(d, 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(T * 4.5 - i * 0.9), 2)));
    }
  }

  // Maske, die eine Gruppe nach unten weich ausblendet
  function fadeMask(defs, id, x, w, y1, y2) {
    const fm = svg('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: 0, y1, x2: 0, y2 }, defs);
    svg('stop', { offset: 0, 'stop-color': '#fff' }, fm); svg('stop', { offset: 1, 'stop-color': '#000' }, fm);
    const mk = svg('mask', { id, maskUnits: 'userSpaceOnUse', x: x - 240, y: -160, width: w + 240, height: 760 }, defs);
    svg('rect', { x: x - 240, y: -160, width: w + 240, height: 760, fill: `url(#${id}g)` }, mk);
    return `url(#${id})`;
  }

  /* =====================================================================
     2 · Gebärden-Avatar: Eine Figur übersetzt eine Webseite. Zurück geht nichts.
     ===================================================================== */
  class AvatarSite extends Scene {
    build() {
      const s = this.svg, X = 300, Y = 0, W = 1080, H = 494;
      // Mias Hände (zweiter Schritt)
      const hw = svg('g', { mask: fadeMask(this.defs, 'm2mask', 0, 520, 318, 440) }, s);
      this.signer = svg('g', null, hw);
      this.hands = new Hands(this.signer, { scale: 0.96 });
      this.lab = txt(s, 196, 486, 'Antwort in Gebärden', { class: 'slab amber' });
      this.stop = svg('g', null, s);
      this.chev = [0, 1, 2].map((i) => svg('path', { d: `M${412 + i * 22} 236l12 14-12 14`, fill: 'none', stroke: AMBER, 'stroke-width': 4.500, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, this.stop));
      // Browserfenster
      const win = this.win = svg('g', null, s);
      const cp = svg('clipPath', { id: 'm2win' }, this.defs); svg('rect', { x: X, y: Y, width: W, height: H, rx: 24 }, cp);
      const inner = svg('g', { 'clip-path': 'url(#m2win)' }, win);
      svg('rect', { x: X, y: Y, width: W, height: H, fill: '#eceef3' }, inner);
      svg('rect', { x: X, y: Y, width: W, height: 54, fill: '#1c1e24' }, inner);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => svg('circle', { cx: X + 30 + i * 24, cy: Y + 27, r: 7, fill: c, opacity: 0.85 }, inner));
      svg('rect', { x: X + 250, y: Y + 11, width: 580, height: 32, rx: 16, fill: '#0d0e12' }, inner);
      svg('path', { d: `M${X + 272} ${Y + 26}v-3a5 5 0 0 1 10 0v3m-13 0h16v10h-16z`, fill: 'none', stroke: '#7c818c', 'stroke-width': 2, 'stroke-linejoin': 'round' }, inner);
      txt(inner, X + 300, Y + 34, 'rathaus-musterstadt.de/buergerservice', { class: 'm2url' });
      // Seite
      svg('circle', { cx: X + 66, cy: Y + 94, r: 18, fill: '#2f6fd6' }, inner);
      svg('path', { d: `M${X + 57} ${Y + 100}v-9l9-6 9 6v9z`, fill: '#fff' }, inner);
      txt(inner, X + 96, Y + 102, 'Stadt Musterstadt', { class: 'm2brand' });
      ['Rathaus', 'Bürgerservice', 'Kontakt'].forEach((t, i) => txt(inner, X + [372, 462, 596][i], Y + 101, t, { class: 'm2nav' + (i === 1 ? ' on' : '') }));
      svg('rect', { x: X, y: Y + 128, width: W, height: 1.500, fill: '#d5d8df' }, inner);
      txt(inner, X + 48, Y + 168, 'Bürgerservice  ›  Ausweise und Pässe', { class: 'm2crumb' });
      txt(inner, X + 48, Y + 222, 'Personalausweis beantragen', { class: 'm2h1' });
      this.hl = svg('rect', { x: X + 38, height: 40, rx: 9, fill: '#2f6fd6', 'fill-opacity': 0.17 }, inner);
      const LINES = ['Sie brauchen ein aktuelles Passfoto', 'und Ihren alten Ausweis.', 'Kommen Sie persönlich ins Bürgerbüro.', 'Einen Termin buchen Sie online.'];
      this.lines = LINES.map((t, i) => ({ y: Y + 274 + i * 42, el: txt(inner, X + 48, Y + 274 + i * 42, t, { class: 'm2p' }), w: 330 + (i % 2) * 60 }));
      svg('rect', { x: X + 48, y: Y + 418, width: 214, height: 50, rx: 25, fill: '#2f6fd6' }, inner);
      txt(inner, X + 155, Y + 451, 'Termin buchen', { class: 'm2btn' });
      // Verbindung vom Text zur Figur
      this.link = svg('path', { fill: 'none', stroke: '#2f6fd6', 'stroke-width': 3.500, 'stroke-linecap': 'round', 'stroke-dasharray': '1 11' }, inner);
      // Fenster mit der Figur
      const AX = X + 704, AY = Y + 76, AW = 340, AH = 396;
      this.AX = AX; this.AY = AY;
      const ag = svg('linearGradient', { id: 'm2av', x1: 0, y1: 0, x2: 0, y2: 1 }, this.defs);
      svg('stop', { offset: 0, 'stop-color': '#1b2330' }, ag); svg('stop', { offset: 1, 'stop-color': '#0b0f16' }, ag);
      const sp = svg('radialGradient', { id: 'm2spot', cx: 0.5, cy: 0.42, r: 0.6 }, this.defs);
      svg('stop', { offset: 0, 'stop-color': '#6fb7ff', 'stop-opacity': 0.26 }, sp); svg('stop', { offset: 1, 'stop-color': '#6fb7ff', 'stop-opacity': 0 }, sp);
      svg('rect', { x: AX, y: AY + 8, width: AW, height: AH, rx: 26, fill: '#1d2a44', opacity: 0.18 }, inner);
      const acp = svg('clipPath', { id: 'm2avc' }, this.defs); svg('rect', { x: AX, y: AY, width: AW, height: AH, rx: 26 }, acp);
      const av = svg('g', { 'clip-path': 'url(#m2avc)' }, inner);
      svg('rect', { x: AX, y: AY, width: AW, height: AH, fill: 'url(#m2av)' }, av);
      svg('rect', { x: AX, y: AY, width: AW, height: AH, fill: 'url(#m2spot)' }, av);
      this.fig = new Figure(av, {});
      this.fig.place(AX + AW / 2, AY + 204, 1.02);
      svg('rect', { x: AX, y: AY + AH - 62, width: AW, height: 62, fill: '#0a0d13', opacity: 0.86 }, av);
      svg('path', { d: `M${AX + 26} ${AY + AH - 43}v24l20-12z`, fill: '#fff' }, av);
      svg('rect', { x: AX + 62, y: AY + AH - 34, width: 200, height: 6, rx: 3, fill: '#fff', opacity: 0.22 }, av);
      this.prog = svg('rect', { x: AX + 62, y: AY + AH - 34, height: 6, rx: 3, fill: '#6fb7ff' }, av);
      this.knob = svg('circle', { cy: AY + AH - 31, r: 8, fill: '#fff' }, av);
      txt(av, AX + 284, AY + AH - 24, 'DGS', { class: 'm2dgs' });
      svg('rect', { x: AX + 16, y: AY + 16, width: 178, height: 34, rx: 17, fill: '#000', opacity: 0.4 }, av);
      svg('circle', { cx: AX + 34, cy: AY + 33, r: 5, fill: '#6fb7ff' }, av);
      txt(av, AX + 48, AY + 39, 'Gebärdensprache', { class: 'm2chip' });
      svg('rect', { x: AX, y: AY, width: AW, height: AH, rx: 26, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.14, 'stroke-width': 2 }, inner);
      svg('rect', { x: X, y: Y, width: W, height: H, rx: 24, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.16, 'stroke-width': 2 }, win);
      // Sperre am Fensterrand
      this.bar = svg('g', null, s);
      svg('circle', { r: 27, fill: '#171006', stroke: AMBER, 'stroke-width': 4 }, this.bar);
      svg('path', { d: 'M-13 -13L13 13', stroke: AMBER, 'stroke-width': 4.500, 'stroke-linecap': 'round' }, this.bar);
      this.X = X; this.measured = false;
    }
    measure() {
      if (!this.slide.classList.contains('active')) return;
      try {
        let ok = true;
        this.lines.forEach((l) => { const w = l.el.getComputedTextLength(); if (w > 10) l.w = w; else ok = false; });
        this.measured = ok && (!document.fonts || document.fonts.status === 'loaded');
      } catch (e) { /* noch nicht sichtbar */ }
    }
    draw(T, ts, k) {
      if (!this.measured) this.measure();
      const LEN = trackLen(SIGN_A), n = this.lines.length, seg = LEN / n;
      const tt = T % LEN, i = Math.floor(tt / seg), u = io(ramp(tt - i * seg, 0, 0.5));
      const a = this.lines[(i - 1 + n) % n], b = this.lines[i];
      // der markierte Satz
      const y = lerp(i === 0 ? b.y : a.y, b.y, u), w = lerp(i === 0 ? 0 : a.w, b.w, u);
      this.hl.setAttribute('y', f1(y - 29)); this.hl.setAttribute('width', f1(w + 22));
      op(this.hl, i === 0 ? u : 1);
      const lx = this.X + 48 + w + 30;
      this.link.setAttribute('d', `M${f1(lx)} ${f1(y - 9)}C${f1(lx + 120)} ${f1(y - 9)} ${this.AX - 120} ${this.AY + 190} ${this.AX - 10} ${this.AY + 190}`);
      this.link.setAttribute('stroke-dashoffset', f1(-T * 46));
      // die Figur
      this.fig.pose(track(SIGN_A, T));
      const bl = (T % 3.7) > 3.56 ? 1 : 0;
      this.fig.face(Math.sin(T * 1.3) * 2.200, 0.12 + 0.3 * Math.abs(Math.sin(T * 5.2)), bl);
      const p = tt / LEN;
      this.prog.setAttribute('width', f1(200 * p)); this.knob.setAttribute('cx', f1(this.AX + 62 + 200 * p));
      // zweiter Schritt: Mia antwortet, aber nichts kommt an
      const sh = k >= 1 ? io(ramp(ts, 0, 0.9)) * 196 : 0;
      const ew = intro(ts, k, 0.2, 1.05);
      this.win.setAttribute('transform', about(840, 247, 0.94 + 0.06 * ew, sh, (1 - ew) * 44));
      op(this.win, k === 0 ? sm(ts, 0.2, 0.7) : 1);
      const rise = k >= 1 ? out(ramp(ts, 0.35, 1.15)) : 0;
      op(this.signer, k >= 1 ? sm(ts, 0.35, 0.65) : 0);
      this.signer.setAttribute('transform', `translate(196 ${f1(292 + (1 - rise) * 300)})`);
      this.hands.pose(k >= 1 && ts > 1.05 ? track(MIA, ts - 1.05 + MIA_START) : MIA_REST);
      op(this.lab, k >= 1 ? sm(ts, 0.8, 1.2) : 0);
      const st = k >= 1 ? sm(ts, 1.3, 1.7) : 0;
      op(this.stop, st);
      this.chev.forEach((c, j) => op(c, 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(T * 5 - j * 1.1), 2)));
      op(this.bar, st);
      this.bar.setAttribute('transform', `translate(${f1(this.X + sh)} 250) scale(${f1((0.6 + 0.4 * back(ramp(ts, 1.3, 1.75))) * 100) / 100})`);
    }
  }

  const mixState = (a, b, t) => {
    const r = {};
    ['R', 'L'].forEach((s) => { r[s] = { x: lerp(a[s].x, b[s].x, t), y: lerp(a[s].y, b[s].y, t), rot: lerp(a[s].rot || 0, b[s].rot || 0, t), pose: mixPose(a[s].pose, b[s].pose, t) }; });
    return r;
  };
  // Punktreihe, über die ein Lichtpunkt wandert. dir: 1 nach rechts, -1 nach links, 0 aus
  function dotRow(parent, x1, x2, y, n, color) {
    const g = svg('g', null, parent), d = [];
    for (let i = 0; i < n; i++) d.push(svg('circle', { cx: f1(lerp(x1, x2, i / (n - 1))), cy: y, r: 5, fill: color }, g));
    return { g, set(T, dir, on) {
      d.forEach((c, i) => {
        const ph = (dir >= 0 ? i : n - 1 - i) / n;
        const v = Math.pow(0.5 + 0.5 * Math.sin((T * 1.25 - ph) * Math.PI * 2), 3);
        op(c, 0.16 + 0.84 * v * on);
      });
    } };
  }
  const TEL = 'M6.5 3.5h3l1.5 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z';
  const INTERP = { hairStyle: 'lang', top: '#262d3e', topDark: '#151a27', hair: '#2a1b15', skin: '#eab892', skinLine: '#8a5a3e' };

  /* =====================================================================
     3 · Dolmetscherin per Video: Gebärden werden zur Stimme am Telefon und zurück.
     ===================================================================== */
  class Relay extends Scene {
    build() {
      const s = this.svg;
      this.left = svg('g', null, s);
      const hw = svg('g', { mask: fadeMask(this.defs, 'm3mask', 0, 520, 318, 440) }, this.left);
      this.signer = svg('g', { transform: 'translate(232 292)' }, hw);
      this.hands = new Hands(this.signer, { scale: 1.02 });
      txt(this.left, 232, 506, 'Mia', { class: 'slab' });
      txt(this.left, 548, 204, 'Gebärden', { class: 'slab sm' });
      this.rowL = dotRow(this.left, 432, 664, 240, 9, '#eef2f8');
      // Handy mit der Dolmetscherin
      this.mid = svg('g', null, s);
      const ph = phone(this.mid, this.defs, 700, 2, 280, 472, 'm3ph');
      const rg = svg('linearGradient', { id: 'm3room', x1: 0, y1: 0, x2: 0, y2: 1 }, this.defs);
      svg('stop', { offset: 0, 'stop-color': '#4a5568' }, rg); svg('stop', { offset: 1, 'stop-color': '#2b3140' }, rg);
      svg('rect', { x: ph.sx, y: ph.sy, width: ph.sw, height: ph.sh, fill: 'url(#m3room)' }, ph.scr);
      svg('rect', { x: ph.sx + 18, y: ph.sy + 64, width: 74, height: 96, rx: 6, fill: '#cfe0f5', opacity: 0.16 }, ph.scr);
      svg('rect', { x: ph.sx + 170, y: ph.sy + 138, width: 110, height: 7, fill: '#11151d', opacity: 0.55 }, ph.scr);
      svg('rect', { x: ph.sx + 184, y: ph.sy + 104, width: 16, height: 34, fill: '#b9785a', opacity: 0.6 }, ph.scr);
      svg('rect', { x: ph.sx + 204, y: ph.sy + 96, width: 14, height: 42, fill: '#6f8fb8', opacity: 0.6 }, ph.scr);
      svg('rect', { x: ph.sx + 222, y: ph.sy + 110, width: 18, height: 28, fill: '#d9c27a', opacity: 0.55 }, ph.scr);
      this.fig = new Figure(ph.scr, INTERP);
      this.fig.place(ph.cx, ph.sy + 262, 0.94);
      const sh = svg('linearGradient', { id: 'm3sh', x1: 0, y1: 0, x2: 0, y2: 1 }, this.defs);
      svg('stop', { offset: 0, 'stop-color': '#000', 'stop-opacity': 0 }, sh); svg('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0.78 }, sh);
      svg('rect', { x: ph.sx, y: ph.sy + ph.sh - 150, width: ph.sw, height: 150, fill: 'url(#m3sh)' }, ph.scr);
      svg('rect', { x: ph.sx + 14, y: ph.sy + 44, width: 82, height: 30, rx: 15, fill: '#000', opacity: 0.45 }, ph.scr);
      this.live = svg('circle', { cx: ph.sx + 30, cy: ph.sy + 59, r: 5.500, fill: '#ff453a' }, ph.scr);
      txt(ph.scr, ph.sx + 42, ph.sy + 65, 'LIVE', { class: 'm3live' });
      this.clock = txt(ph.scr, ph.sx + ph.sw - 18, ph.sy + 66, '02:14', { class: 'm3clock' });
      // Sprechblase mit Tonlinie: zeigt, wann die Dolmetscherin spricht
      this.say = svg('g', null, ph.scr);
      svg('rect', { x: ph.cx - 62, y: ph.sy + ph.sh - 136, width: 124, height: 38, rx: 19, fill: '#fff', opacity: 0.16 }, this.say);
      this.sayw = waveBars(this.say, ph.cx - 46, ph.sy + ph.sh - 117, 92, 26, 11);
      const by = ph.sy + ph.sh - 50;
      [-76, 0, 76].forEach((dx, i) => {
        svg('circle', { cx: ph.cx + dx, cy: by, r: 26, fill: i === 1 ? '#ff453a' : '#fff', 'fill-opacity': i === 1 ? 1 : 0.2 }, ph.scr);
      });
      svg('path', { d: 'M-13 3C-13 -7 13 -7 13 3V6.500H6.500V3.300C2.500 1.800 -2.500 1.800 -6.500 3.300V6.500H-13Z', transform: `translate(${ph.cx} ${by})`, fill: '#fff' }, ph.scr);
      svg('path', { d: `M${ph.cx - 81} ${by - 9}a5 5 0 0 1 10 0v7a5 5 0 0 1-10 0zM${ph.cx - 86} ${by - 1}a10 10 0 0 0 20 0M${ph.cx - 76} ${by + 9}v5`, fill: 'none', stroke: '#fff', 'stroke-width': 2.200, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ph.scr);
      svg('path', { d: `M${ph.cx + 62} ${by - 9}h18a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-18a3 3 0 0 1-3-3v-12a3 3 0 0 1 3-3zM${ph.cx + 83} ${by - 2}l9-5v14l-9-5`, fill: 'none', stroke: '#fff', 'stroke-width': 2.200, 'stroke-linejoin': 'round' }, ph.scr);
      txt(this.mid, 840, 506, 'Dolmetscherin', { class: 'slab' });
      // rechts: das Telefonat
      this.right = svg('g', null, s);
      txt(this.right, 1092, 204, 'Stimme', { class: 'slab sm' });
      this.rowR = dotRow(this.right, 1000, 1184, 240, 7, BLUE);
      this.card = svg('g', { class: 'm3card' }, s);
      this.rings = [0, 1].map(() => svg('circle', { cx: 1272, cy: 216, r: 44, fill: 'none', stroke: AMBER, 'stroke-width': 3 }, this.card));
      svg('rect', { class: 'bg', x: 1206, y: 138, width: 420, height: 224, rx: 38 }, this.card);
      svg('circle', { class: 'ico', cx: 1272, cy: 216, r: 42 }, this.card);
      svg('path', { d: TEL, transform: 'translate(1249 193) scale(1.92)', fill: 'none', stroke: '#fff', 'stroke-width': 1.500, 'stroke-linejoin': 'round' }, this.card);
      txt(this.card, 1334, 212, 'Arztpraxis', { class: 'm3name' });
      this.sub = txt(this.card, 1334, 246, 'Telefonat läuft', { class: 'm3sub' });
      this.cw = waveBars(this.card, 1240, 308, 352, 56, 26);
    }
    draw(T, ts, k) {
      const LOOP = 9.6, tt = T % LOOP;
      // a = 1: Mia gebärdet, die Dolmetscherin spricht. a = 0: die Praxis spricht, die Dolmetscherin gebärdet.
      const a = 1 - sm(tt, 4.4, 4.9) + sm(tt, LOOP - 0.5, LOOP);
      const wrap = tt > LOOP - 0.5 ? tt - LOOP : tt;
      this.hands.pose(mixState(MIA_REST, track(MIA, Math.max(MIA_START, wrap + MIA_START)), a));
      const speak = a * sm(wrap, 0.5, 0.9);
      const sign = (1 - a) * sm(tt, 4.9, 5.3);
      this.fig.pose(mixState(REST, track(SIGN_A, Math.max(0, tt - 4.9) + 0.6), sign));
      const bl = (T % 4.1) > 3.96 ? 1 : 0;
      this.fig.face(Math.sin(T * 1.1) * 2, speak * (0.15 + 0.75 * Math.abs(Math.sin(T * 8.3) * Math.sin(T * 2.9 + 1))) + sign * 0.18, bl);
      op(this.say, speak);
      this.sayw.set(T, 0.25 + 0.75 * speak);
      const mm = Math.floor(134 + T), z = (n) => String(n).padStart(2, '0');
      const cl = `${z(Math.floor(mm / 60))}:${z(mm % 60)}`;
      if (this.clock.textContent !== cl) this.clock.textContent = cl;
      op(this.live, 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(T * 3.4)));
      const dim = k >= 1 ? 1 - 0.62 * sm(ts, 0, 0.6) : 1;
      this.rowL.set(T, a > 0.5 ? 1 : -1, 1);
      this.rowR.set(T, a > 0.5 ? 1 : -1, 1);
      const talk = (1 - a) * sm(tt, 4.6, 5);
      this.cw.set(T, 0.1 + 0.9 * talk);
      const st = talk > 0.5 ? 'Die Praxis spricht' : 'Die Praxis hört zu';
      if (this.sub.textContent !== st) this.sub.textContent = st;
      // Auftritt: erst Mias Hände, dann das Handy, dann das Telefonat
      const eL = intro(ts, k, 0.2, 1.0), eM = intro(ts, k, 0.4, 1.15), eR = intro(ts, k, 0.7, 1.4);
      this.signer.setAttribute('transform', `translate(232 ${f1(292 + (1 - eL) * 260)})`);
      this.mid.setAttribute('transform', about(840, 238, 0.9 + 0.1 * eM, 0, (1 - eM) * 50));
      const aL = k === 0 ? sm(ts, 0.2, 0.6) : 1, aM = k === 0 ? sm(ts, 0.4, 0.8) : 1, aR = k === 0 ? sm(ts, 0.7, 1.1) : 1;
      op(this.left, dim * aL); op(this.mid, dim * aM); op(this.right, dim * aR); op(this.card, aR);
      // zweiter Schritt: Es bleibt ein Telefonat
      this.card.classList.toggle('amber', k >= 1);
      const z1 = k >= 1 ? back(ramp(ts, 0.05, 0.7)) : 0;
      this.card.setAttribute('transform', about(1416, 250, 1 + 0.1 * z1, (1 - eR) * 90, 0));
      this.rings.forEach((r, i) => {
        const u = k >= 1 ? ((T * 0.7 + i * 0.5) % 1) : 0;
        r.setAttribute('r', f1(44 + u * 70));
        op(r, k >= 1 ? (1 - u) * 0.7 * sm(ts, 0.3, 0.7) : 0);
      });
    }
  }

  /* =====================================================================
     4 · Gebärden-Erkennung: Die Kamera findet 21 Punkte in der Hand und schreibt Text. Auf Englisch.
     ===================================================================== */
  const ONE = (x, y, p, r, extra) => Object.assign({ R: Object.assign({ x, y, p, r }, extra || {}), L: { x: 0, y: 0, p: 'locker', r: 0 } });
  const SIGNS4 = [
    Object.assign(ONE(0, -14, 'offen', 4, { w: 15, f: 2.300 }), { m: 0.5, h: 2.1 }),
    Object.assign(ONE(0, -10, 'flach', 0, { circ: 13, f: 1.150 }), { m: 0.6, h: 2.2 }),
    Object.assign(ONE(0, 22, 'locker', -6), { m: 0.6, h: 2.0 })
  ];
  class Recognize extends Scene {
    build() {
      const s = this.svg;
      // links: die echte Hand
      const cone = svg('linearGradient', { id: 'm4cone', x1: 1, y1: 0, x2: 0, y2: 0 }, this.defs);
      svg('stop', { offset: 0, 'stop-color': '#5aa5ff', 'stop-opacity': 0.2 }, cone); svg('stop', { offset: 1, 'stop-color': '#5aa5ff', 'stop-opacity': 0 }, cone);
      this.cone = svg('path', { d: 'M742 250L420 40L420 470Z', fill: 'url(#m4cone)' }, s);
      const hw = svg('g', { mask: fadeMask(this.defs, 'm4mask', 0, 640, 388, 500) }, s);
      this.real = new Hand(hw, { arm: 210 });
      this.base = [318, 322, 1.42];
      // Mitte: das Handy
      const ph = this.ph = phone(s, this.defs, 742, 4, 284, 504, 'm4ph');
      const vg = svg('radialGradient', { id: 'm4view', cx: 0.5, cy: 0.45, r: 0.75 }, this.defs);
      svg('stop', { offset: 0, 'stop-color': '#1d2430' }, vg); svg('stop', { offset: 1, 'stop-color': '#0a0d13' }, vg);
      svg('rect', { x: ph.sx, y: ph.sy, width: ph.sw, height: ph.sh, fill: 'url(#m4view)' }, ph.scr);
      this.cam = new Hand(ph.scr, { arm: 200, fill: '#465366', line: '#0c1017', bones: true });
      this.cbase = [ph.cx, ph.sy + 318, 0.8];
      this.br = svg('path', { fill: 'none', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ph.scr);
      this.chip = svg('g', { class: 'm4chip' }, ph.scr);
      svg('rect', { x: ph.cx - 84, y: ph.sy + 46, width: 168, height: 34, rx: 17 }, this.chip);
      txt(this.chip, ph.cx, ph.sy + 69, 'ASL  →  English', {});
      svg('rect', { x: ph.sx + 14, y: ph.sy + ph.sh - 92, width: ph.sw - 28, height: 72, rx: 22, fill: '#fff', opacity: 0.11 }, ph.scr);
      this.conf = svg('rect', { x: ph.sx + 34, y: ph.sy + ph.sh - 92, height: 3.500, rx: 2, fill: '#38d6ff' }, ph.scr);
      this.cap = txt(ph.scr, ph.cx, ph.sy + ph.sh - 45, '', { class: 'm4cap' });
      // rechts: der Text
      this.row = dotRow(s, 1046, 1118, 250, 4, BLUE);
      this.bub = ['Hello!', 'Please'].map((t, i) => {
        const g = svg('g', { class: 'm4bub' }, s), w = i ? 300 : 286;
        svg('path', { d: `M44 0H${w - 44}Q${w} 0 ${w} 44V64Q${w} 108 ${w - 44} 108H14Q0 108 0 94V44Q0 0 44 0Z` }, g);
        txt(g, w / 2, 75, t, {});
        return { g, w };
      });
      this.tag = txt(s, 1146, 372, 'NUR ENGLISCH', { class: 'm4tag' });
    }
    draw(T, ts, k) {
      const LOOP = trackLen(SIGNS4), t = Math.max(0, T - 0.8) % LOOP;     // 8 Sekunden, mit kurzem Anlauf
      const st = track(SIGNS4, t).R;
      const [bx, by, bs] = this.base, [cx, cy, cs] = this.cbase;
      const eH = intro(ts, k, 0.2, 1.0), eP = intro(ts, k, 0.4, 1.15), aC = k === 0 ? sm(ts, 1.0, 1.5) : 1;
      this.real.set(st.pose); this.real.place(bx + st.x * bs, by + st.y * bs + (1 - eH) * 300, bs, st.rot, 1);
      op(this.real.g, k === 0 ? sm(ts, 0.2, 0.6) : 1);
      this.ph.g.setAttribute('transform', about(884, 256, 0.9 + 0.1 * eP, 0, (1 - eP) * 50));
      op(this.ph.g, k === 0 ? sm(ts, 0.4, 0.8) : 1);
      this.cam.set(st.pose); this.cam.place(cx + st.x * cs, cy + st.y * cs, cs, st.rot, 1);
      // erkannt: 0 bis 1
      const det = sm(t, 0.45, 0.95) * (1 - sm(t, 2.5, 2.75)) + sm(t, 3.15, 3.6) * (1 - sm(t, 5.3, 5.6));
      op(this.cam.bones, 0.12 + 0.88 * det);
      const pad = 14 + (1 - det) * 12, x1 = cx - 92 - pad, x2 = cx + 92 + pad, y1 = cy - 196 - pad, y2 = cy + 8 + pad, L = 30;
      this.br.setAttribute('d', `M${f1(x1)} ${f1(y1 + L)}V${f1(y1)}H${f1(x1 + L)}M${f1(x2 - L)} ${f1(y1)}H${f1(x2)}V${f1(y1 + L)}M${f1(x2)} ${f1(y2 - L)}V${f1(y2)}H${f1(x2 - L)}M${f1(x1 + L)} ${f1(y2)}H${f1(x1)}V${f1(y2 - L)}`);
      this.br.setAttribute('stroke', det > 0.5 ? '#38d6ff' : '#8b93a1');
      op(this.br, 0.45 + 0.55 * det);
      op(this.cone, (0.45 + 0.55 * det) * aC);
      const type = (str, a, b) => str.slice(0, Math.round(ramp(t, a, b) * str.length));
      let cap = '';
      if (t < 2.75) cap = type('Hello!', 1.15, 1.55); else if (t < 5.75) cap = type('Please', 3.85, 4.3);
      if (this.cap.textContent !== cap) this.cap.textContent = cap;
      const cf = t < 2.75 ? ramp(t, 0.6, 1.15) : t < 5.75 ? ramp(t, 3.3, 3.85) : 0;
      this.conf.setAttribute('width', f1((this.ph.sw - 68) * cf)); op(this.conf, cf > 0 ? 1 : 0);
      this.row.set(T, 1, 1); op(this.row.g, aC);
      // Sprechblasen
      const gone = 1 - sm(t, 7.2, 7.6);
      const pop = (i, t0, y) => {
        const b = this.bub[i], u = back(ramp(t, t0, t0 + 0.45)), vis = sm(t, t0, t0 + 0.15) * gone;
        const up = i === 0 ? io(ramp(t, 4.15, 4.6)) : 0;
        const sc = (0.5 + 0.5 * u) * (1 - 0.16 * up);
        b.g.setAttribute('transform', `translate(${f1(1146 - (1 - u) * 70)} ${f1(y - up * 134 + (1 - sc) * 54)}) scale(${f1(sc * 100) / 100})`);
        op(b.g, vis * (1 - 0.55 * up));
      };
      pop(0, 1.7, 196); pop(1, 4.5, 196);
      // zweiter Schritt
      this.bub.forEach((b) => b.g.classList.toggle('amber', k >= 1));
      this.chip.classList.toggle('amber', k >= 1);
      op(this.tag, k >= 1 ? sm(ts, 0.2, 0.6) : 0);
      this.tag.setAttribute('transform', `translate(0 ${f1(k >= 1 ? (1 - out(ramp(ts, 0.2, 0.7))) * 18 : 18)})`);
    }
  }

  /* =====================================================================
     Kleine Bilder für die vier Karten (Suche und Fazit). Gleiche Bausteine wie in den Szenen.
     ===================================================================== */
  function mini(host, kind) {
    const W = 372, H = 190, id = 'mn' + (uid++);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H }, host);
    const defs = svg('defs', null, s);
    const cp = svg('clipPath', { id }, defs); svg('rect', { x: 0, y: 0, width: W, height: H }, cp);
    const g = svg('g', { 'clip-path': `url(#${id})` }, s);
    if (kind === 1) {
      const gg = svg('g', { transform: 'translate(42 52) scale(0.306)' }, g);
      const sp = specs(gg, defs, id);
      svg('rect', { x: 584, y: 96, width: 250, height: 34, rx: 17, fill: GREEN }, sp.glass[1]);
      svg('rect', { x: 584, y: 160, width: 170, height: 34, rx: 17, fill: GREEN, opacity: 0.75 }, sp.glass[1]);
    } else if (kind === 2) {
      const sp = svg('radialGradient', { id: id + 's', cx: 0.5, cy: 0.5, r: 0.55 }, defs);
      svg('stop', { offset: 0, 'stop-color': '#6fb7ff', 'stop-opacity': 0.22 }, sp); svg('stop', { offset: 1, 'stop-color': '#6fb7ff', 'stop-opacity': 0 }, sp);
      svg('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${id}s)` }, g);
      const f = new Figure(g, {});
      f.place(W / 2, 112, 0.66);
      f.pose(track(SIGN_A, 3.05)); f.face(0, 0.1, 0);
    } else if (kind === 3) {
      const ph = phone(g, defs, 133, 10, 106, 190, id + 'p');
      svg('rect', { x: ph.sx, y: ph.sy, width: ph.sw, height: ph.sh, fill: '#3a4253' }, ph.scr);
      const f = new Figure(ph.scr, INTERP);
      f.place(ph.cx, ph.sy + 104, 0.4);
      f.pose(track(SIGN_A, 1.5)); f.face(0, 0.1, 0);
      svg('circle', { cx: ph.sx + 14, cy: ph.sy + 44, r: 4.500, fill: '#ff453a' }, ph.scr);
    } else {
      const h = new Hand(g, { arm: 150, fill: '#465366', line: '#0c1017', bones: true });
      h.set(POSE.offen); h.place(W / 2 + 6, 168, 0.66, 4, 1);
      const x1 = 104, x2 = 268, y1 = 22, y2 = 176, L = 22;
      svg('path', { d: `M${x1} ${y1 + L}V${y1}H${x1 + L}M${x2 - L} ${y1}H${x2}V${y1 + L}M${x2} ${y2 - L}V${y2}H${x2 - L}M${x1 + L} ${y2}H${x1}V${y2 - L}`, fill: 'none', stroke: '#38d6ff', 'stroke-width': 3.500, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    }
  }
  [...document.querySelectorAll('[data-mini]')].forEach((h) => mini(h, +h.dataset.mini));

  /* =====================================================================
     Gibt es das nicht schon? Die Suche tippt sich selbst, dann kommen vier Treffer.
     ===================================================================== */
  class Search extends Scene {
    build() {
      this.f = this.slide.querySelector('.finder');
      this.q = this.f.querySelector('.qry');
      this.cards = [...this.f.querySelectorAll('.mkcard')];
      this.text = 'Gebärdensprache übersetzen';
    }
    draw(T, ts, k) {
      const on = k >= 1;
      const str = on ? this.text.slice(0, Math.round(ramp(ts, 0.55, 1.95) * this.text.length)) : '';
      if (this.q.textContent !== str) this.q.textContent = str;
      this.f.classList.toggle('typed', on && ts > 2.0);
      this.f.classList.toggle('done', on && ts > 2.35);
      this.cards.forEach((c, i) => c.classList.toggle('in', on && ts > 2.45 + i * 0.17));
    }
  }

  /* ---------- Anmelden ---------- */
  const SCENES = { _SIGN_A: SIGN_A, by: {}, ctl: {} };
  const reg = (id, Cls) => {
    if (!document.getElementById(id)) return;
    const sc = new Cls(id);
    SCENES.by[id] = sc;
    SCENES.ctl[id] = { enter: (k, instant) => sc.enter(k, instant), step: (k, dir) => sc.step(k, dir), leave: () => sc.leave() };
  };
  if (typeof Captions !== 'undefined') reg('markt1', Captions);
  if (typeof AvatarSite !== 'undefined') reg('markt2', AvatarSite);
  if (typeof Relay !== 'undefined') reg('markt3', Relay);
  if (typeof Recognize !== 'undefined') reg('markt4', Recognize);
  if (typeof Search !== 'undefined') reg('schon', Search);
  if (typeof Verdict !== 'undefined') reg('fazit', Verdict);
  // Zum Prüfen: eine Szene an einer Stelle anhalten. isignHold('markt1', 2.2, 99, 0), isignHold('markt1') löst wieder.
  window.isignHold = (id, T, ts, k) => { const sc = SCENES.by[id]; if (!sc) return; sc.hold = T == null ? null : { T, ts, k }; sc.tick(); };
  window.ISIGN_PARTS = { Hand, Figure, POSE, mixPose, joints, svg, html, lerp, clamp, io, out, back, ramp, sm, track };
  window.ISIGN_SCENES = SCENES;
})();
