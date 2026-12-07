/* iSign · Präsentation. Steuerung, Übergänge und Animationen. Keine externen Bibliotheken. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage');
  const slides = $$('.slide', stage);
  const DECK = window.DECK || [];
  const STROKES = window.STROKES || {};
  const IMG_W = 1408, IMG_H = 768;

  /* ---------- Bühne skalieren ---------- */
  const view = $('#viewport');
  const fit = () => {
    const w = view.clientWidth, h = view.clientHeight;
    const s = Math.min(w / 1920, h / 1080);
    stage.style.setProperty('--s', s);
    stage.style.setProperty('--x', `${(w - 1920 * s) / 2}px`);
    stage.style.setProperty('--y', `${(h - 1080 * s) / 2}px`);
  };
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 250));
  if (window.visualViewport) visualViewport.addEventListener('resize', fit);
  fit();

  /* ---------- DOM vorbereiten ---------- */
  function splitWords(el) {
    let i = 0;
    const out = document.createDocumentFragment();
    const wrap = (node) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.style.setProperty('--i', i++);
      s.appendChild(node);
      out.appendChild(s);
    };
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) out.appendChild(document.createTextNode(' '));
          else wrap(document.createTextNode(tok));
        });
      } else if (n.nodeName === 'BR') out.appendChild(n.cloneNode());
      else wrap(n.cloneNode(true));
    });
    el.textContent = '';
    el.appendChild(out);
  }
  $$('.words').forEach(splitWords);

  slides.forEach((sl) => {
    let max = 0;
    $$('[data-step],[data-hide],[data-dim]', sl).forEach((el) => {
      ['step', 'hide', 'dim'].forEach((k) => { if (el.dataset[k] != null) max = Math.max(max, +el.dataset[k]); });
    });
    sl._steps = max;
  });

  // 80 Punkte, 10 Kinder, Sprachen
  const dots = $('#zahl80 .dots');
  for (let i = 0; i < 80; i++) dots.appendChild(document.createElement('i'));
  const kids = $('#familie .kids');
  for (let i = 0; i < 10; i++) {
    kids.insertAdjacentHTML('beforeend', `<svg class="${i < 9 ? 'h' : ''}" style="--i:${i}"><use href="#i-kid"/></svg>`);
  }
  const chips = $('#vision .chips');
  ['DGS · Deutschland', 'ASL · USA', 'BSL · Großbritannien', 'LSF · Frankreich', 'LIS · Italien', 'LSE · Spanien', 'NGT · Niederlande',
    'ÖGS · Österreich', 'DSGS · Schweiz', 'JSL · Japan', 'Libras · Brasilien', 'Auslan · Australien', 'und viele mehr'].forEach((t, i) => {
    chips.insertAdjacentHTML('beforeend', `<span class="${i ? '' : 'first'}" style="--i:${i}">${t}</span>`);
  });
  const PENCIL = '<svg viewBox="0 0 28 156"><rect x="5" y="0" width="18" height="9" rx="3" fill="#d98b8b"/><rect x="5" y="8" width="18" height="11" fill="#c8cacf"/><rect x="5" y="11" width="18" height="2" fill="#a9acb3"/><rect x="5" y="19" width="18" height="103" fill="#2d2f34"/><rect x="5" y="19" width="5" height="103" fill="#44474e"/><rect x="18.500" y="19" width="4.500" height="103" fill="#1e2024"/><path d="M5 122h18l-9 32z" fill="#e7c9a1"/><path d="M5 122h5l4 32z" fill="#f1dcbd"/><path d="M11.300 144.500h5.400L14 154z" fill="#2b2b2b"/></svg>';
  $$('.pencil').forEach((p) => { p.innerHTML = PENCIL; });

  /* ---------- Tonlinie ---------- */
  class Wave {
    constructor(cv) {
      this.cv = cv; this.ctx = cv.getContext('2d'); this.amp = 0; this.target = 0; this.raf = 0; this.N = 72;
      this.seed = Array.from({ length: this.N }, () => Math.random() * 10);
    }
    set(target, instant) { this.target = target; if (instant) this.amp = target; }
    start() {
      if (this.raf) return;
      const loop = (now) => { this.raf = requestAnimationFrame(loop); this.draw(now / 1000); };
      this.raf = requestAnimationFrame(loop);
    }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
    draw(t) {
      const { ctx, cv, N } = this;
      const W = cv.width, H = cv.height;
      this.amp += (this.target - this.amp) * 0.055;
      const amp = this.amp;
      ctx.clearRect(0, 0, W, H);
      const gap = W / N, bw = gap * 0.4;
      for (let i = 0; i < N; i++) {
        const x = i * gap + gap / 2;
        const env = Math.pow(Math.sin(Math.PI * (i + 0.5) / N), 0.8);
        const v = (Math.sin(t * 2.3 + i * 0.55) + Math.sin(t * 3.9 + i * 0.21 + this.seed[i]) + Math.sin(t * 1.4 - i * 0.33)) / 3;
        const h = Math.max(8, (0.14 + 0.86 * Math.abs(v)) * env * H * 0.94 * amp);
        ctx.fillStyle = `hsla(${208 + (i / N) * 48},95%,64%,${0.28 + 0.72 * Math.min(1, amp * 1.4)})`;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x - bw / 2, H / 2 - h / 2, bw, h, bw / 2); else ctx.rect(x - bw / 2, H / 2 - h / 2, bw, h);
        ctx.fill();
      }
      const flat = Math.max(0, 1 - amp * 2.2);
      if (flat > 0.01) {
        ctx.fillStyle = `rgba(235,240,255,${0.75 * flat})`;
        ctx.fillRect(gap * 0.3, H / 2 - 3, W - gap * 0.6, 6);
      }
    }
  }
  const wave1 = new Wave($('#stille canvas.wave'));
  const wave2 = new Wave($('#schluss canvas.wave'));

  /* ---------- Zähler ---------- */
  function countUp(el, instant) {
    const to = +el.dataset.to, dur = +el.dataset.dur || 1800;
    cancelAnimationFrame(el._raf);
    if (instant) { el.textContent = to.toLocaleString('de-DE'); return; }
    const t0 = performance.now();
    const f = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))).toLocaleString('de-DE');
      if (p < 1) el._raf = requestAnimationFrame(f);
    };
    el.textContent = '0';
    el._raf = requestAnimationFrame(f);
  }

  /* ---------- Skizze, die sich selbst zeichnet ---------- */
  class Sketch {
    constructor(slide) {
      this.slide = slide;
      this.ps = $('.pstage', slide);
      this.cv = $('canvas.sk', slide);
      this.ctx = this.cv.getContext('2d');
      this.pencil = $('.pencil', slide);
      this.key = slide.dataset.sketch;
      this.dur = +slide.dataset.draw || 5000;
      this.img = new Image();
      this.loaded = new Promise((res) => { this.img.onload = res; this.img.onerror = res; });
      this.img.src = `img/sketch_${this.key}.webp`;
      this.mask = document.createElement('canvas');
      this.mask.width = IMG_W; this.mask.height = IMG_H;
      this.mctx = this.mask.getContext('2d');
      this.raf = 0;
      this.token = 0;
      const data = STROKES[this.key] || { s: [] };
      this.segs = [];
      let total = 0;
      data.s.forEach((st) => {
        for (let i = 0; i + 3 < st.length; i += 2) {
          const len = Math.hypot(st[i + 2] - st[i], st[i + 3] - st[i + 1]);
          if (len > 0) { this.segs.push([st[i], st[i + 1], st[i + 2], st[i + 3], len, total, i === 0]); total += len; }
        }
      });
      this.total = total;
    }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.token++; this.pencil.classList.remove('on'); }
    clear() {
      this.stop();
      this.ctx.clearRect(0, 0, IMG_W, IMG_H);
      this.mctx.clearRect(0, 0, IMG_W, IMG_H);
    }
    composite() {
      const c = this.ctx;
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, IMG_W, IMG_H);
      c.drawImage(this.img, 0, 0, IMG_W, IMG_H);
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(this.mask, 0, 0);
      c.globalCompositeOperation = 'source-over';
    }
    async finish() {
      this.stop();
      const tk = this.token;
      await this.loaded;
      if (tk !== this.token) return;
      this.ctx.globalCompositeOperation = 'source-over';
      this.ctx.clearRect(0, 0, IMG_W, IMG_H);
      this.ctx.drawImage(this.img, 0, 0, IMG_W, IMG_H);
    }
    async start() {
      this.clear();
      const tk = this.token;
      await this.loaded;
      if (tk !== this.token) return;
      const m = this.mctx;
      m.lineCap = 'round'; m.lineJoin = 'round'; m.lineWidth = 13; m.strokeStyle = '#000'; m.fillStyle = '#000';
      let idx = 0, t0 = 0, fill = 0;
      this.pencil.classList.add('on');
      const frame = (now) => {
        if (tk !== this.token) return;
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / this.dur);
        const eased = p < 0.12 ? (p * p) / 0.24 + 0 : 0.06 + (p - 0.12) * (0.94 / 0.88); // sanfter Anlauf
        const target = eased * this.total;
        let px = null, py = null;
        m.beginPath();
        while (idx < this.segs.length && this.segs[idx][5] + this.segs[idx][4] <= target) {
          const s = this.segs[idx++];
          m.moveTo(s[0], s[1]); m.lineTo(s[2], s[3]);
          px = s[2]; py = s[3];
        }
        if (idx < this.segs.length) {
          const s = this.segs[idx];
          const f = Math.max(0, Math.min(1, (target - s[5]) / s[4]));
          px = s[0] + (s[2] - s[0]) * f; py = s[1] + (s[3] - s[1]) * f;
          m.moveTo(s[0], s[1]); m.lineTo(px, py);
        }
        m.stroke();
        if (p >= 1) {
          // Schattierung nachziehen: Maske Schritt für Schritt füllen
          fill++;
          m.globalAlpha = 0.07; m.fillRect(0, 0, IMG_W, IMG_H); m.globalAlpha = 1;
          this.pencil.classList.remove('on');
          if (fill > 46) { this.composite(); this.finish(); return; }
        } else if (px != null) {
          this.pencil.style.transform = `translate(${(px / IMG_W) * this.ps.clientWidth}px,${(py / IMG_H) * this.ps.clientHeight}px)`;
        }
        this.composite();
        this.raf = requestAnimationFrame(frame);
      };
      this.raf = requestAnimationFrame(frame);
    }
    cancelReveal() {
      if (this.ps._anims) { this.ps._anims.forEach((a) => a.cancel()); this.ps._anims = null; }
      this.ps.classList.remove('revealing');
    }
    reveal(instant) {
      const ps = this.ps;
      this.cancelReveal();
      if (instant) { ps.classList.add('revealed'); return; }
      const w0 = +ps.dataset.w0, w1 = +ps.dataset.w1, y = ps.dataset.wipe === 'y';
      const real = $('.real', ps), scan = $('.scan', ps);
      ps.classList.remove('revealed');
      ps.classList.add('revealing');
      const o = { duration: 1800, easing: 'cubic-bezier(.65,0,.3,1)', fill: 'both' };
      const kReal = y
        ? [{ clipPath: `inset(0 0 ${100 - w0}% 0)` }, { clipPath: `inset(0 0 ${100 - w1}% 0)` }]
        : [{ clipPath: `inset(0 ${100 - w0}% 0 0)` }, { clipPath: `inset(0 ${100 - w1}% 0 0)` }];
      const kSk = y
        ? [{ clipPath: `inset(${w0}% 0 0 0)` }, { clipPath: `inset(${w1}% 0 0 0)` }]
        : [{ clipPath: `inset(0 0 0 ${w0}%)` }, { clipPath: `inset(0 0 0 ${w1}%)` }];
      const prop = y ? 'top' : 'left';
      const kScan = [{ [prop]: w0 + '%', opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.9 }, { [prop]: w1 + '%', opacity: 0 }];
      const a = [real.animate(kReal, o), this.cv.animate(kSk, o), scan.animate(kScan, o)];
      ps._anims = a;
      a[0].onfinish = () => {
        if (ps._anims !== a) return;
        ps.classList.add('revealed');
        ps.classList.remove('revealing');
        a.forEach((x) => x.cancel());
        ps._anims = null;
      };
    }
    unreveal() { this.cancelReveal(); this.ps.classList.remove('revealed'); }
  }
  const sketches = {};
  $$('.sketchslide').forEach((sl) => { sketches[sl.id] = new Sketch(sl); });

  function sketchCtl(id, extra = {}) {
    const sk = sketches[id];
    return {
      enter(k, instant) {
        if (k === 0) { sk.unreveal(); if (instant) sk.finish(); else sk.start(); }
        else { sk.finish(); sk.reveal(true); }
        if (extra.enter) extra.enter(k, instant);
      },
      step(k, dir) {
        if (k === 0) { sk.unreveal(); sk.finish(); }
        else if (k === 1 && dir > 0) { sk.finish(); sk.reveal(false); }
        else if (!sk.ps.classList.contains('revealed') && !sk.ps._anims) sk.reveal(true);
        if (extra.step) extra.step(k, dir);
      },
      leave() { sk.stop(); }
    };
  }

  /* ---------- 3D-Rundumsicht ----------
     Das 3D-Modell der Brille wurde Bild für Bild vorab berechnet und läuft als Film (60 Bilder pro Sekunde).
     So sieht die Drehung auf jedem Gerät gleich aus. Kann ein Gerät den Film nicht abspielen,
     springt automatisch eine Bildfolge ein (15 Bilder pro Sekunde). */
  class Turntable {
    constructor(slide) {
      this.slide = slide;
      this.video = $('video.turn', slide);
      this.cv = $('canvas.turn', slide);
      this.ctx = this.cv.getContext('2d');
      this.arc = $('.dial .arc', slide);
      this.hold = 0.8; this.T = 14; this.acc = 1.5;      // Sekunden: Standbild, Drehung, Anlauf und Auslauf
      this.mode = 'video';
      this.n = 210; this.fps = 15; this.frames = new Array(this.n); this.begun = false; this.shown = -1;
      this.raf = 0; this.timer = 0; this.on = false; this.loading = false;
      this.video.addEventListener('error', () => this.useFrames());
      this.video.addEventListener('ended', () => {
        if (!this.on) return;
        this.timer = setTimeout(() => {                    // kurze Pause, dann die nächste Runde
          if (!this.on || this.mode !== 'video') return;
          this.video.currentTime = this.hold;
          const p = this.video.play(); if (p) p.catch(() => {});
        }, 2400);
      });
      setTimeout(() => this.load(), 1200);                 // Film erst laden, wenn die Startfolie steht
    }
    load() {
      // Den Film komplett in den Speicher holen: dann läuft er auch, wenn später das Internet ausfällt.
      if (this.mode !== 'video' || this.loading) return;
      this.loading = true;
      const v = this.video, url = v.dataset.src;
      const use = (src) => {
        if (v.getAttribute('src') || this.mode !== 'video') return;
        v.src = src; v.load();
        if (this.on) this.start();
      };
      if (!window.fetch || location.protocol === 'file:') { use(url); return; }
      fetch(url).then((r) => { if (!r.ok) throw new Error('kein Film'); return r.blob(); })
        .then((blob) => use(URL.createObjectURL(blob)))
        .catch(() => use(url));
    }
    // Winkel (0 bis 360 Grad) nach t Sekunden: sanft anlaufen, gleichmäßig drehen, sanft auslaufen
    angleAt(t) {
      const T = this.T, a = this.acc, v = 360 / (T - a);
      t = Math.max(0, Math.min(T, t));
      if (t < a) return 0.5 * v * t * t / a;
      if (t > T - a) return 360 - 0.5 * v * (T - t) * (T - t) / a;
      return 0.5 * v * a + v * (t - a);
    }
    dial(deg) { this.arc.style.strokeDashoffset = 264 * (1 - deg / 360); }
    useFrames() {
      if (this.mode === 'frames') return;
      this.mode = 'frames';
      try { this.video.pause(); } catch (e) {}
      this.preload();
      if (this.on) this.start();
    }
    preload() {
      if (this.begun) return;
      this.begun = true;
      let next = 0;
      const pump = () => {
        if (next >= this.n) return;
        const i = next++;
        const im = new Image();
        im.onload = () => { this.frames[i] = im; pump(); };
        im.onerror = pump;
        im.src = `img/turn/t${String(i).padStart(3, '0')}.webp`;
      };
      for (let k = 0; k < 6; k++) pump();
    }
    drawFrame(t) {
      const i = Math.min(this.n - 1, Math.max(0, Math.floor(t * this.fps)));
      const im = this.frames[i];
      if (!im || i === this.shown) return;
      this.shown = i;
      this.ctx.drawImage(im, 0, 0, this.cv.width, this.cv.height);
      this.slide.classList.add('fb');                      // ab jetzt zeigt die Bildfolge, nicht mehr das Standbild
    }
    start() {
      this.stop();
      this.on = true;
      this.dial(0);
      if (this.mode === 'video') {
        const v = this.video;
        this.load();
        if (!v.getAttribute('src')) return;                // der Film lädt noch: es geht los, sobald er da ist
        try { v.currentTime = 0; } catch (e) {}
        const p = v.play();                                // sofort starten: der Film beginnt mit einem Standbild
        if (p) p.catch((e) => { if (this.on && e && e.name !== 'AbortError') this.useFrames(); });
        const tick = () => {
          this.raf = requestAnimationFrame(tick);
          this.dial(this.angleAt(v.currentTime - this.hold));
        };
        this.raf = requestAnimationFrame(tick);
        return;
      }
      let t0 = 0;
      this.shown = -1;
      const tick = (now) => {
        this.raf = requestAnimationFrame(tick);
        if (!this.frames[0]) return;                       // warten, bis das erste Bild da ist
        if (!t0) t0 = now + this.hold * 1000;
        let t = (now - t0) / 1000;
        if (t > this.T + 2.4) { t0 = now; t = 0; }         // Pause, dann die nächste Runde
        this.drawFrame(t);
        this.dial(this.angleAt(t));
      };
      this.raf = requestAnimationFrame(tick);
    }
    stop() {
      this.on = false;
      cancelAnimationFrame(this.raf); this.raf = 0;
      clearTimeout(this.timer);
      if (this.mode === 'video') { try { this.video.pause(); } catch (e) {} }
    }
  }
  const turn = new Turntable($('#rundum'));

  /* ---------- Sprachausgabe für die Bäcker-Szene (Taste T, anfangs aus) ---------- */
  let tts = false;
  function say(text) {
    if (!tts || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE'; u.rate = 0.98;
      const v = speechSynthesis.getVoices().find((x) => /^de/i.test(x.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* ohne Ton weiter */ }
  }

  /* ---------- Folien-Logik ---------- */
  const ctl = {
    stille: {
      enter(k, instant) { wave1.amp = instant ? (k >= 1 ? 0 : 1) : 0; wave1.set(k >= 1 ? 0 : 1); wave1.start(); },
      step(k) { wave1.set(k >= 1 ? 0 : 1); },
      leave() { wave1.stop(); }
    },
    zahl80: {
      enter(k, instant) {
        countUp($('#zahl80 .count'), instant);
        const d = $$('#zahl80 .dots i');
        d.forEach((el) => { el.classList.remove('lit'); el.style.transitionDelay = '0ms'; });
        void dots.offsetWidth;
        d.forEach((el, i) => { el.style.transitionDelay = instant ? '0ms' : `${350 + i * 24}ms`; el.classList.add('lit'); });
      }
    },
    vision: { enter(k, instant) { countUp($('#vision .count'), instant); } },
    reveal: sketchCtl('reveal'),
    rundum: {
      enter() { turn.start(); },
      leave() { turn.stop(); }
    },
    watch: sketchCtl('watch'),
    akku: sketchCtl('akku', {
      step(k, dir) {
        if (k === 2 && dir > 0) {
          const arm = $('#akku .arm'), snap = $('#akku .snap');
          const dock = 'translate(-4.12%,-1.95%)';
          arm.animate([
            { transform: 'translate(0,0)', opacity: 1, offset: 0 },
            { transform: 'translate(17%,8.05%)', opacity: 0, offset: 0.26 },
            { transform: 'translate(17%,8.05%)', opacity: 0, offset: 0.4 },
            { transform: 'translate(1.2%,.57%)', opacity: 1, offset: 0.74, easing: 'cubic-bezier(.6,0,1,.6)' },
            { transform: 'translate(-4.45%,-2.1%)', opacity: 1, offset: 0.84 },
            { transform: 'translate(-3.95%,-1.87%)', opacity: 1, offset: 0.91 },
            { transform: dock, opacity: 1, offset: 1 }
          ], { duration: 2300, easing: 'ease-in-out' });
          snap.animate([
            { opacity: 0, transform: 'scale(.1)' }, { opacity: 0, transform: 'scale(.1)', offset: 0.68 },
            { opacity: 1, transform: 'scale(.2)', offset: 0.7 }, { opacity: 0, transform: 'scale(1.5)' }
          ], { duration: 2800, easing: 'ease-out' });
        }
      }
    }),
    demo: {
      step(k, dir) {
        if (dir <= 0) return;
        if (k === 1) say('Einen Cappuccino, bitte.');
        if (k === 3) say('Ja, gern. Danke!');
      }
    },
    schluss: {
      enter(k, instant) { wave2.amp = instant ? (k >= 1 ? 1 : 0) : 0; wave2.set(k >= 1 ? 1 : 0); wave2.start(); },
      step(k) { wave2.set(k >= 1 ? 1 : 0); },
      leave() { wave2.stop(); }
    }
  };

  // Version 5: animierte Szenen im Teil „Was es schon gibt“ (scenes.js)
  Object.assign(ctl, (window.ISIGN_SCENES && window.ISIGN_SCENES.ctl) || {});

  let cur = -1, step = 0, trans = null;

  function applySteps(sl, k, instant) {
    if (instant) {
      sl.classList.add('instant');
      $$('.w,.rise,.pop', sl).forEach((el) => el.classList.add('done'));
    }
    sl.dataset.at = k;
    for (let j = 0; j <= 8; j++) { sl.classList.toggle('s' + j, j <= k && j > 0); sl.classList.toggle('at' + j, j === k); }
    $$('[data-step]', sl).forEach((el) => {
      const s = +el.dataset.step;
      el.classList.toggle('on', s <= k);
      el.classList.toggle('now', s === k);
    });
    $$('[data-hide]', sl).forEach((el) => el.classList.toggle('gone', k >= +el.dataset.hide));
    $$('[data-dim]', sl).forEach((el) => el.classList.toggle('dim', k >= +el.dataset.dim));
    if (instant) { void sl.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => sl.classList.remove('instant'))); }
  }

  function endTransition() {
    if (!trans) return;
    const { a, b, out } = trans;
    trans = null;
    a.cancel(); b.cancel();
    out.classList.remove('active');
    out.style.zIndex = '';
    $$('.done', out).forEach((el) => el.classList.remove('done'));
  }

  function transition(out, inn, dir) {
    const type = dir < 0 ? 'back' : (inn.dataset.trans || 'fade');
    const E = 'cubic-bezier(.2,.75,.2,1)';
    let ko = [{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }];
    let ki = [{ opacity: 0, transform: 'scale(.965)' }, { opacity: 1, transform: 'scale(1)' }];
    let d = 950;
    if (type === 'zoom') {
      ko = [{ transform: 'scale(1)', filter: 'blur(0px)' }, { transform: 'scale(1.3)', filter: 'blur(10px)' }];
      ki = [{ opacity: 0, transform: 'scale(.72)' }, { opacity: 1, transform: 'scale(1)' }];
      d = 1050;
    } else if (type === 'rise') {
      ko = [{ transform: 'translateY(0)' }, { transform: 'translateY(-70px)' }];
      ki = [{ opacity: 0, transform: 'translateY(120px)' }, { opacity: 1, transform: 'translateY(0)' }];
    } else if (type === 'iris') {
      ko = [{ opacity: 1 }, { opacity: 1 }];
      ki = [{ clipPath: 'circle(0% at 50% 56%)' }, { clipPath: 'circle(76% at 50% 56%)' }];
      d = 1400;
    } else if (type === 'back') {
      ko = [{ opacity: 1 }, { opacity: 1 }];
      ki = [{ opacity: 0 }, { opacity: 1 }];
      d = 320;
    }
    const a = out.animate(ko, { duration: d, easing: E, fill: 'forwards' });
    const b = inn.animate(ki, { duration: d, easing: E, fill: 'backwards' });
    trans = { a, b, out };
    b.onfinish = () => { if (trans && trans.b === b) endTransition(); };
  }

  function go(i, k, dir, instant) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    const sl = slides[i];
    k = Math.max(0, Math.min(sl._steps, k));
    if (i !== cur) {
      endTransition();
      const prev = slides[cur];
      if (prev && ctl[prev.id] && ctl[prev.id].leave) ctl[prev.id].leave();
      const quick = instant || dir < 0;
      sl.classList.add('active');
      sl.style.zIndex = 2;
      if (prev) prev.style.zIndex = 1;
      applySteps(sl, k, quick);
      if (ctl[sl.id] && ctl[sl.id].enter) ctl[sl.id].enter(k, quick);
      if (prev) {
        if (instant) { prev.classList.remove('active'); prev.style.zIndex = ''; $$('.done', prev).forEach((el) => el.classList.remove('done')); }
        else transition(prev, sl, dir);
      }
      cur = i;
    } else {
      applySteps(sl, k, false);
      if (ctl[sl.id] && ctl[sl.id].step) ctl[sl.id].step(k, dir);
    }
    step = k;
    hud();
  }
  const next = () => {
    const sl = slides[cur];
    if (step < sl._steps) go(cur, step + 1, 1);
    else if (cur < slides.length - 1) go(cur + 1, 0, 1);
  };
  const prev = () => {
    if (step > 0) go(cur, step - 1, -1);
    else if (cur > 0) go(cur - 1, slides[cur - 1]._steps, -1);
  };

  /* ---------- Anzeige: Fortschritt, Notizen ---------- */
  const bar = $('#hud i'), notes = $('#notes'), toastEl = $('#toast');
  let total = 0;
  const offsets = slides.map((s) => { const o = total; total += s._steps + 1; return o; });
  function hud() {
    bar.style.width = `${((offsets[cur] + step) / (total - 1)) * 100}%`;
    const d = DECK[cur];
    if (d) {
      const st = d.steps[step] || {};
      const nx = d.steps[step + 1] || (DECK[cur + 1] && DECK[cur + 1].steps[0]) || null;
      const nxt = nx && (nx.say || nx.do);
      notes.innerHTML = `<div class="meta"><span>Folie ${cur} von ${slides.length - 1} · ${d.title}</span><span>Schritt ${step + 1} von ${d.steps.length}</span></div>`
        + (st.do ? `<div class="do">${st.do}</div>` : '')
        + (st.say ? `<div class="say">${st.say}</div>` : '')
        + (nxt ? `<div class="next">Danach: ${nxt.length > 110 ? nxt.slice(0, 110) + ' …' : nxt}</div>` : '');
    }
    try { history.replaceState(null, '', `#${cur}.${step}`); } catch (e) { /* file:// */ }
    dispatchEvent(new CustomEvent('isign:change'));        // Version 6: die Fernbedienung hört mit (remote-host.js)
  }
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1600);
  }
  function fullscreen() {
    const el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el);
  }

  /* ---------- Eingaben ---------- */
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' || k === 'Spacebar' || k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === 'Enter') {
      e.preventDefault(); if (!e.repeat) next();
    } else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') {
      e.preventDefault(); if (!e.repeat) prev();
    } else if (k === 'Home') go(0, 0, -1, true);
    else if (k === 'End') go(slides.length - 1, 0, 1, true);
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'n' || k === 'N') notes.classList.toggle('open');
    else if (k === 't' || k === 'T') { tts = !tts; toast(tts ? 'Sprachausgabe an' : 'Sprachausgabe aus'); if (tts && 'speechSynthesis' in window) speechSynthesis.getVoices(); }
    else if (k === 'Escape') notes.classList.remove('open');
  });
  let pd = null;
  addEventListener('pointerdown', (e) => { pd = e.target.closest('#notes') ? null : { x: e.clientX, y: e.clientY }; });
  addEventListener('pointerup', (e) => {
    if (!pd) return;
    const dx = e.clientX - pd.x, dy = e.clientY - pd.y;
    pd = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); return; }
    if (Math.abs(dx) > 14 || Math.abs(dy) > 14) return;
    if (e.pointerType === 'mouse') { if (e.button === 0) next(); return; }
    if (e.clientX < view.clientWidth * 0.25) prev(); else next();
  });
  addEventListener('contextmenu', (e) => e.preventDefault());
  let idleT = 0;
  addEventListener('mousemove', () => {
    document.body.classList.remove('idle');
    clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.add('idle'), 2200);
  });

  /* ---------- Start ---------- */
  slides.forEach((sl, i) => {
    const d = DECK[i];
    if (!d || d.id !== sl.id || d.steps.length !== sl._steps + 1) console.warn('Sprechtext passt nicht zur Folie', i, sl.id, d && d.steps.length, sl._steps + 1);
  });
  $$('img', stage).forEach((im) => { if (im.decode) im.decode().catch(() => {}); });
  const fromHash = () => {
    const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
    return m ? [+m[1], m[2] ? +m[2] : 0] : [0, 0];
  };
  addEventListener('hashchange', () => {
    const [i, k] = fromHash();
    if (i !== cur || k !== step) go(i, k, 1, true);
  });
  go(...fromHash(), 1, true);
  window.isign = { go, next, prev, get state() { return { cur, step, slides: slides.length, total }; } };
})();
