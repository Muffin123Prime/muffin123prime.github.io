/* iSign · Präsentation · Version 8. Steuerung, Filme und Animationen. Keine externen Bibliotheken. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage');
  const slides = $$('.slide', stage);
  const DECK = window.DECK || [];
  const STROKES = window.STROKES || {};
  const IMG_W = 1408, IMG_H = 768;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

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
  // Überschriften in Wörter zerlegen. Jedes Wort steigt hinter einer Kante auf, alle Wörter einer Zeile gemeinsam.
  function split(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { f.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'), i = document.createElement('i');
          w.className = 'w'; i.textContent = tok; w.appendChild(i); f.appendChild(w);
        });
        n.replaceWith(f);
      } else if (n.nodeName !== 'BR') split(n);
    });
  }
  $$('.lines').forEach(split);
  function numberLines(sl) {
    $$('.lines', sl).forEach((el) => {
      let top = null, l = -1;
      $$('.w', el).forEach((w) => { if (top === null || w.offsetTop > top + 8) { top = w.offsetTop; l++; } w.style.setProperty('--l', l); });
    });
  }
  slides.forEach((sl) => {
    let max = 0;
    $$('[data-step],[data-hide],[data-dim]', sl).forEach((el) => {
      ['step', 'hide', 'dim'].forEach((k) => { if (el.dataset[k] != null) max = Math.max(max, +el.dataset[k]); });
    });
    sl._steps = Math.max(max, +sl.dataset.steps || 0);
  });
  const dots = $('#zahl80 .dots');
  for (let i = 0; i < 80; i++) dots.appendChild(document.createElement('i'));
  const ten = $('#familie .ten');
  for (let i = 0; i < 10; i++) ten.insertAdjacentHTML('beforeend', `<i class="${i < 9 ? 'h' : ''}" style="--i:${i}"></i>`);
  const langs = ['DGS in Deutschland', 'ASL in den USA', 'BSL in Großbritannien', 'LSF in Frankreich', 'LIS in Italien', 'LSE in Spanien', 'NGT in den Niederlanden', 'ÖGS in Österreich', 'DSGS in der Schweiz', 'JSL in Japan', 'Libras in Brasilien', 'Auslan in Australien'];
  $('#vision .langs').innerHTML = langs.map((t, i) => `<span style="--i:${i}">${t}, </span>`).join('') + `<span style="--i:${langs.length}">und viele mehr.</span>`;
  const PENCIL = '<svg viewBox="0 0 28 156"><rect x="5" y="0" width="18" height="9" rx="3" fill="#d98b8b"/><rect x="5" y="8" width="18" height="11" fill="#c8cacf"/><rect x="5" y="11" width="18" height="2" fill="#a9acb3"/><rect x="5" y="19" width="18" height="103" fill="#2d2f34"/><rect x="5" y="19" width="5" height="103" fill="#44474e"/><rect x="18.500" y="19" width="4.500" height="103" fill="#1e2024"/><path d="M5 122h18l-9 32z" fill="#e7c9a1"/><path d="M5 122h5l4 32z" fill="#f1dcbd"/><path d="M11.300 144.500h5.400L14 154z" fill="#2b2b2b"/></svg>';
  $$('.pencil').forEach((p) => { p.innerHTML = PENCIL; });

  /* ---------- Die Stimme als Linie ---------- */
  class Voice {
    constructor(cv, o = {}) {
      this.cv = cv; this.ctx = cv.getContext('2d'); this.amp = 0; this.target = 0; this.raf = 0; this.len = 1; this.lenT = 1;
      this.o = Object.assign({ strands: 5, freq: 1, width: 2.4, alpha: 1, talk: false, pad: 0, gain: 1 }, o);
    }
    set(t, instant) { this.target = t; if (instant) this.amp = t; }
    start() { if (!this.raf) { const loop = (now) => { this.raf = requestAnimationFrame(loop); this.draw(now / 1000); }; this.raf = requestAnimationFrame(loop); } }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
    draw(t) {
      const { ctx, cv, o } = this, W = cv.width, H = cv.height, mid = H / 2;
      this.amp += (this.target - this.amp) * 0.045; this.len += (this.lenT - this.len) * 0.022;
      // Sprechrhythmus: Silben schwellen an und ab, dazwischen kleine Pausen
      const syl = o.talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 3.1) * Math.sin(t * 1.37 + 1)) : 0.72 + 0.28 * Math.sin(t * 1.9) * Math.sin(t * 0.83);
      const A = this.amp * syl * H * 0.44 * o.gain;
      ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
      const x0 = o.pad, x1 = o.pad + (W - 2 * o.pad) * this.len, step = Math.max(3, W / 480);
      for (let s = o.strands - 1; s >= 0; s--) {
        if (s > 0 && this.amp < 0.01) continue;
        const k = 1 - s / o.strands, ph = s * 0.34;
        ctx.globalAlpha = o.alpha * (s ? 0.5 * k * k * Math.min(1, this.amp * 2) : 1);
        ctx.lineWidth = s ? o.width * 0.6 : o.width; ctx.strokeStyle = '#fff'; ctx.beginPath();
        for (let x = x0; x <= x1; x += step) {
          const u = (x - o.pad) / (W - 2 * o.pad), env = Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 1.6);
          const g = 0.45 + 0.55 * Math.sin(u * 9 * o.freq - t * 1.7 + ph) * Math.sin(u * 4.3 * o.freq + t * 0.9);
          const y = Math.sin(u * 46 * o.freq - t * 5.2 + ph) * 0.55 + Math.sin(u * 71 * o.freq - t * 7.9 - ph * 1.6) * 0.28 + Math.sin(u * 23 * o.freq - t * 3.1 + ph * 2) * 0.34;
          const yy = mid + y * g * env * A * (1 - s * 0.11);
          if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
  const voice = { start: new Voice($('#start canvas'), { alpha: 0.55 }), stille: new Voice($('#stille canvas')), schluss: new Voice($('#schluss canvas')) };
  const mini1 = new Voice($('#markt1 canvas.mini'), { strands: 3, freq: 0.5, width: 3, talk: true, gain: 1.7 });
  const mini3 = new Voice($('#markt3 canvas.mini'), { strands: 3, freq: 0.42, width: 3.4, talk: true, gain: 1.7 });

  /* ---------- Zähler ---------- */
  const expo = (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
  function count(el, from, to, dur, delay, instant) {
    cancelAnimationFrame(el._raf); clearTimeout(el._t);
    if (instant) { el.textContent = to.toLocaleString('de-DE'); return; }
    el.textContent = from.toLocaleString('de-DE');
    el._t = setTimeout(() => {
      const t0 = performance.now();
      const f = (now) => {
        const p = clamp((now - t0) / dur, 0, 1);
        el.textContent = Math.round(from + (to - from) * expo(p)).toLocaleString('de-DE');
        if (p < 1) el._raf = requestAnimationFrame(f); else el.textContent = to.toLocaleString('de-DE');
      };
      el._raf = requestAnimationFrame(f);
    }, delay);
  }

  /* ---------- Filme ----------
     Alle Bewegtbilder sind vorab berechnete Filme (H.264). Sie werden der Reihe nach ganz in den Speicher geladen,
     damit sie auch ohne Internet weiterlaufen. Kann ein Gerät einen Film nicht abspielen, bleibt sein Standbild stehen. */
  const films = {};                                        // Name -> { url, els: [video, ...] }
  $$('video[data-film]').forEach((v) => {
    const n = v.dataset.film;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'auto'; v.poster = `film/${n}.jpg`;
    if (v.dataset.loop != null) v.loop = true;
    (films[n] = films[n] || { els: [] }).els.push(v);
  });
  const attach = (f, src) => { f.url = src; f.els.forEach((v) => { if (!v.getAttribute('src')) { v.src = src; v.load(); } if (v._want) v._want(); }); };
  function load(name) {
    const f = films[name];
    if (f.p) return f.p;
    const url = `film/${name}.mp4`;
    if (!window.fetch || location.protocol === 'file:') { attach(f, url); return (f.p = Promise.resolve()); }
    f.p = fetch(url).then((r) => { if (!r.ok) throw new Error('kein Film'); return r.blob(); }).then((b) => attach(f, URL.createObjectURL(b))).catch(() => attach(f, url));
    return f.p;
  }
  setTimeout(() => Object.keys(films).reduce((p, n) => p.then(() => load(n)), Promise.resolve()), 900);
  const play = (v, from) => {
    load(v.dataset.film);
    v._want = () => {
      v._want = null;
      if (from != null) { try { v.currentTime = from; } catch (e) { /* kommt mit dem Laden */ } }
      const p = v.play(); if (p) p.catch(() => {});
    };
    if (v.getAttribute('src')) v._want();
  };
  const pause = (v) => { v._want = null; try { v.pause(); } catch (e) { /* egal */ } };
  const seek = (v, t) => {
    load(v.dataset.film); pause(v);
    const go2 = () => { try { v.currentTime = t; } catch (e) { /* egal */ } };
    if (v.readyState >= 1) go2(); else v.addEventListener('loadedmetadata', go2, { once: true });
  };
  const vids = (id) => $$(`#${id} video`);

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
  }
  const sketches = {};
  $$('.sketchslide').forEach((sl) => { sketches[sl.id] = new Sketch(sl); });
  // Schritt 0: die Skizze zeichnet sich. Ab Schritt 1 blendet CSS (Klasse s1) vom Papier ins Studio über.
  function sketchCtl(id, extra = {}) {
    const sk = sketches[id];
    return {
      enter(k, instant) { if (k === 0 && !instant) sk.start(); else sk.finish(); if (extra.enter) extra.enter(k, instant); },
      step(k, dir) { if (sk.raf || k === 0) sk.finish(); if (extra.step) extra.step(k, dir); },
      leave() { sk.stop(); if (extra.leave) extra.leave(); }
    };
  }

  /* ---------- Kamerafahrt durch die Brille (Folie „Alles drin“) ----------
     Ein Film mit sieben Haltepunkten. Jeder Klick fährt zum nächsten, dort liegt ein scharfes Standbild. */
  const STOPS = window.ISIGN_STOPS || [0, 1.44, 2.64, 4.24, 5.28, 6.88, 8.72];
  const flight = {
    v: $('#aufbau video'), box: $('#aufbau .stops'), raf: 0, k: 0,
    init() { this.box.innerHTML = STOPS.map((_, i) => `<img src="img/stop${i}.webp" alt="">`).join(''); this.im = $$('img', this.box); },
    still(k) { this.im.forEach((im, i) => im.classList.toggle('on', i === k)); },
    show(k) { cancelAnimationFrame(this.raf); this.k = k; this.still(k); seek(this.v, STOPS[k]); },
    fly(k) {
      cancelAnimationFrame(this.raf);
      const v = this.v, from = STOPS[k - 1], to = STOPS[k]; this.k = k;
      if (v.readyState < 2) { this.still(k); return; }
      if (Math.abs(v.currentTime - from) > 0.12) v.currentTime = from;
      const t0 = performance.now(); let moved = false;
      play(v);
      const tick = (now) => {
        if (!moved && v.currentTime > from + 0.03) { moved = true; this.still(-1); }        // erst wegblenden, wenn der Film wirklich läuft
        if (v.currentTime >= to - 0.045 || now - t0 > (to - from) * 1000 + 1500) { pause(v); this.still(k); return; }
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    },
    stop() { cancelAnimationFrame(this.raf); pause(this.v); }
  };
  flight.init();

  /* ---------- Rundumsicht: Gradzahl läuft mit ---------- */
  const turn = {
    v: $('#rundum video'), out: $('#rundum .deg span'), raf: 0, T: 9, t: 0,
    angle(t) { t = clamp(t / this.T, 0, 1); const a = 0.16, v = 1 / (1 - a); return 360 * (t < a ? 0.5 * v * t * t / a : t > 1 - a ? 1 - 0.5 * v * (1 - t) * (1 - t) / a : 0.5 * v * a + v * (t - a)); },
    start() {
      play(this.v, 0);
      const tick = () => { this.raf = requestAnimationFrame(tick); const d = String(Math.round(this.angle(this.v.currentTime))); if (d !== this.out.textContent) this.out.textContent = d; };
      cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(tick);
    },
    stop() { cancelAnimationFrame(this.raf); clearTimeout(this.t); pause(this.v); }
  };
  turn.v.addEventListener('ended', () => { turn.t = setTimeout(() => { if (slides[cur] && slides[cur].id === 'rundum') play(turn.v, 0); }, 1800); });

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

  /* ---------- Szenen „Was es schon gibt“ ---------- */
  const every = (fn) => { let raf = 0; return { start() { const t0 = performance.now(); const l = (n) => { raf = requestAnimationFrame(l); fn((n - t0) / 1000); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(l); }, stop() { cancelAnimationFrame(raf); } }; };
  // 1: Wer spricht, dessen Worte laufen im Glas mit. Gebärden kommen dort nicht an.
  const TALK = ['Was darf es sein?', 'Gern! Mit Hafermilch?', 'Das macht 3,20 Euro.'];
  const lens = $('#markt1 .lens p'); let lensI = -1;
  const cap1 = every((t) => {
    if (slides[cur].dataset.at !== '0') { if (lensI !== -2) { lensI = -2; lens.innerHTML = ''; } mini1.set(0); return; }
    const P = 3.1, u = t - 0.9; if (u < 0) return;
    const i = Math.floor(u / P) % TALK.length, x = (u % P) / P;
    if (i !== lensI) { lensI = i; lens.innerHTML = TALK[i].split(' ').map((w) => `<span>${w}</span>`).join(' '); }
    const s = $$('span', lens); s.forEach((e, j) => e.classList.toggle('on', x > 0.06 + j * 0.13 && x < 0.95)); mini1.set(x < 0.06 + s.length * 0.13 ? 1 : 0.02);
  });
  // 2: Die Figur gebärdet den Satz, der gerade dunkel ist
  const site = every((t) => { const s = $$('#markt2 .txt span'), i = Math.floor(t / 2.2) % s.length; s.forEach((e, j) => e.classList.toggle('on', j === i)); });
  // 3: Mal gebärdet Mia, mal spricht die Praxis
  const relay = every((t) => {
    const solo = slides[cur].dataset.at !== '0', mia = !solo && Math.floor(t / 3.4) % 2 === 0;
    $('#markt3 .ends.l').classList.toggle('off', !mia); $('#markt3 .ends.r').classList.toggle('off', mia); mini3.set(mia ? 0.02 : 1);
  });
  // 4: Das Handy zeigt das Kamerabild und die erkannten Gelenke
  const tcv = $('#markt4 canvas.track'), tx = tcv.getContext('2d'), hv = $('#markt4 .hand video'), HJ = window.ISIGN_JOINTS;
  const CH = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8, 9], [0, 10, 11, 12, 13, 14], [0, 15, 16, 17, 18, 19], [0, 20, 21, 22, 23, 24]];
  const track = every((t) => {
    const W = tcv.width, H = tcv.height; tx.clearRect(0, 0, W, H);
    if (hv.readyState >= 2) { tx.globalAlpha = 0.62; try { tx.drawImage(hv, 0, 0, W, H); } catch (e) { /* Film lädt noch */ } tx.globalAlpha = 1; }
    if (!HJ) return;
    const f = (hv.currentTime || 0) * HJ.fps, a = HJ.j[Math.floor(f) % HJ.j.length], b = HJ.j[(Math.floor(f) + 1) % HJ.j.length], m = f % 1;
    const P = a.map((p, i) => [(p[0] + (b[i][0] - p[0]) * m) * W, (p[1] + (b[i][1] - p[1]) * m) * H]), on = clamp((t - 0.7) * 1.6, 0, 1);
    tx.strokeStyle = 'rgba(255,255,255,.75)'; tx.lineWidth = 3; tx.globalAlpha = on;
    CH.forEach((c) => { tx.beginPath(); c.forEach((i, n) => { if (n) tx.lineTo(...P[i]); else tx.moveTo(...P[i]); }); tx.stroke(); });
    P.forEach((p, i) => { const r = clamp((t - 0.7) * 30 - i, 0, 7); tx.beginPath(); tx.arc(p[0], p[1], r, 0, 7); tx.fillStyle = '#fff'; tx.fill(); });
    tx.globalAlpha = 1;
    const say2 = $('#markt4 .res b'), x = hv.currentTime || 0; say2.classList.toggle('on', t > 1.9 && x > 0.55 && x < 3.45);
  });
  $('#markt4 .res b').textContent = 'Hello!';
  // 9: Suche tippt sich von selbst
  const QRY = 'Gebärdensprache übersetzen', fnd = $('#schon .finder'), qry = $('#schon .qry'); let typeT = 0;
  function search(instant) {
    clearTimeout(typeT); fnd.classList.remove('found'); qry.textContent = '';
    if (instant) { qry.textContent = QRY; fnd.classList.add('found'); return; }
    let i = 0; const key = () => { qry.textContent = QRY.slice(0, ++i); typeT = setTimeout(i < QRY.length ? key : () => fnd.classList.add('found'), i < QRY.length ? 34 + Math.random() * 52 : 420); };
    typeT = setTimeout(key, 620);
  }
  // 18: Ein Punkt läuft über die Bögen, so wie die Nachricht
  const svg = $('#prinzip .arcs'), NS = 'http://www.w3.org/2000/svg', arcs = ['a1', 'a2', 'b1', 'b2'].map((c) => $(`.${c}`, svg));
  const ball = ['a', 'b'].map(() => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 9); svg.appendChild(c); return c; });
  const ioe = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let arcT = 0;
  const flow = every(() => {
    const at = +slides[cur].dataset.at, now = performance.now() / 1000;
    ball.forEach((c, b) => {
      const P = 4.2, u = ((now - arcT - 2.1 + (b && at > 2 ? P / 2 : 0)) % P), act = at === b + 1 || at > 2; let o = 0;
      if (act && now - arcT > 2.1 && u >= 0) {
        const leg = u < 1.25 ? 0 : u > 1.7 && u < 2.95 ? 1 : -1;
        if (leg >= 0) { const x = (leg ? u - 1.7 : u) / 1.25, path = arcs[b * 2 + leg], p = path.getPointAtLength(path.getTotalLength() * ioe(x)); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); o = Math.min(1, x * 8, (1 - x) * 8); }
      }
      c.style.opacity = o;
    });
  });

  /* ---------- Folien-Logik ---------- */
  const voiceCtl = (v, at) => ({ enter(k, i) { v.set(at(k)); v.amp = i ? at(k) : 0; v.start(); }, step(k) { v.set(at(k)); }, leave() { v.stop(); } });
  const sceneCtl = (id, sc, more = []) => ({ enter() { lensI = -1; vids(id).forEach((v) => play(v)); sc.start(); more.forEach((m) => m.start()); }, leave() { vids(id).forEach(pause); sc.stop(); more.forEach((m) => m.stop()); } });
  const ctl = {
    start: { enter(k, i) { const v = voice.start; v.len = i ? 1 : 0; v.lenT = 1; v.start(); }, leave() { voice.start.stop(); } },
    stille: voiceCtl(voice.stille, (k) => (k >= 1 ? 0 : 1)),
    zahl80: {
      enter(k, instant) {
        count($('#zahl80 .count'), 0, 80000, 2600, 250, instant);
        const d = $$('#zahl80 .dots i');
        d.forEach((el) => { el.classList.remove('lit'); el.style.transitionDelay = '0ms'; }); void dots.offsetWidth;
        d.forEach((el, i) => { el.style.transitionDelay = instant ? '0ms' : `${500 + i * 26}ms`; el.classList.add('lit'); });
      }
    },
    schon: { enter(k, i) { if (k) search(true); else { clearTimeout(typeT); qry.textContent = ''; fnd.classList.remove('found'); } }, step(k, dir) { search(dir < 0); }, leave() { clearTimeout(typeT); } },
    markt1: sceneCtl('markt1', cap1, [mini1]),
    markt2: sceneCtl('markt2', site),
    markt3: sceneCtl('markt3', relay, [mini3]),
    markt4: sceneCtl('markt4', track),
    wende: { enter(k) { const v = $('#wende video'); if (k) seek(v, 3.56); else seek(v, 0); }, step(k, dir) { const v = $('#wende video'); if (k && dir > 0) play(v, 0); else seek(v, k ? 3.56 : 0); }, leave() { pause($('#wende video')); } },
    reveal: sketchCtl('reveal'),
    rundum: { enter() { turn.start(); }, leave() { turn.stop(); } },
    prinzip: { enter() { arcT = performance.now() / 1000; flow.start(); }, step(k) { if (k < 3) arcT = performance.now() / 1000; }, leave() { flow.stop(); } },
    aufbau: { enter(k) { flight.show(k); }, step(k, dir) { if (dir > 0) flight.fly(k); else flight.show(k); }, leave() { flight.stop(); } },
    watch: sketchCtl('watch'),
    akku: sketchCtl('akku', {
      enter(k) { seek($('#akku video'), k >= 2 ? 3.56 : 0); },
      step(k, dir) { const v = $('#akku video'); if (k === 2 && dir > 0) play(v, 0); else if (k < 2) seek(v, 0); },
      leave() { pause($('#akku video')); }
    }),
    demo: {
      enter() { vids('demo').forEach((v) => play(v)); },
      step(k, dir) { if (dir <= 0) return; if (k === 1) say('Einen Cappuccino, bitte.'); if (k === 3) say('Ja, gern. Danke!'); },
      leave() { vids('demo').forEach(pause); }
    },
    kasse: {
      enter(k, i) { count($('#kasse .drop'), 1099, k >= 3 ? 10 : 1099, 1, 0, true); },
      step(k, dir) { if (k === 3 && dir > 0) count($('#kasse .drop'), 1099, 10, 2000, 1500); else if (k < 3) count($('#kasse .drop'), 1099, 1099, 1, 0, true); }
    },
    vision: { enter(k, instant) { count($('#vision .count'), 0, 70, 1800, 250, instant); } },
    schluss: voiceCtl(voice.schluss, (k) => (k >= 1 ? 1 : 0))
  };

  let cur = -1, step = 0, trans = null;

  function applySteps(sl, k, instant) {
    if (instant) {
      sl.classList.add('instant');
      $$('.lines .w>i,.up', sl).forEach((el) => el.classList.add('done'));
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
    const { a, out } = trans;
    trans = null;
    a.cancel();
    out.classList.remove('active');
    out.style.zIndex = '';
    $$('.done', out).forEach((el) => el.classList.remove('done'));
  }
  // Die alte Folie liegt oben und löst sich auf, darunter baut sich die neue schon auf. Gleiche Motive bleiben dabei stehen.
  function transition(out, inn, dir) {
    const d = dir < 0 ? 260 : inn.dataset.trans === 'slow' ? 1500 : 620;
    const a = out.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d, easing: dir < 0 ? 'ease' : 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    trans = { a, out };
    a.onfinish = () => { if (trans && trans.a === a) endTransition(); };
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
      sl.style.zIndex = 1;
      if (prev) prev.style.zIndex = 2;
      cur = i;
      numberLines(sl);
      applySteps(sl, k, quick);
      if (ctl[sl.id] && ctl[sl.id].enter) ctl[sl.id].enter(k, quick);
      if (prev) {
        if (instant) { prev.classList.remove('active'); prev.style.zIndex = ''; $$('.done', prev).forEach((el) => el.classList.remove('done')); }
        else transition(prev, sl, dir);
      }
    } else {
      applySteps(sl, k, false);
      if (ctl[sl.id] && ctl[sl.id].step) ctl[sl.id].step(k, dir);
    }
    step = k;
    view.dataset.tone = sl.classList.contains('dark') ? 'dark' : sl.classList.contains('paper') && k === 0 ? 'paper' : 'light';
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
