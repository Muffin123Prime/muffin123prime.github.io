/* iSign · Text-Wächter (seit Version 7).
   Die Folien sind mit der Schrift Inter gebaut. Läuft Text auf einem Gerät breiter (Inter noch nicht geladen, eine andere
   Schrift erzwungen, Text im Browser vergrößert), dann brechen Zeilen anders um und Teile rutschen untereinander.
   Der Wächter verhindert das in zwei Stufen:
   1. Probe: Ein fester Satz wird unsichtbar gemessen und mit der Breite verglichen, die er mit Inter hat (data/layout.js).
      Ist er breiter, werden alle Schriftgrößen der Bühne passend verkleinert (--fs).
   2. Jeder Textblock der aktuellen Folie wird mit seiner geplanten Höhe verglichen. Hat er mehr Zeilen als geplant,
      wird nur dieser Block schrittweise verkleinert, bis die Zeilen wieder stimmen.
   Mit Inter passiert nichts: Probe und Höhen stimmen dann. Taste D zeigt, was der Wächter gerade tut. */
(() => {
  'use strict';
  const stage = document.getElementById('stage');
  const deck = window.isign;
  if (!stage || !deck) return;
  const REF = window.LAYOUT || null;
  const slides = [...document.querySelectorAll('.slide')];
  const WEIGHTS = [300, 400, 500, 600, 700];
  const PROBE_TEXT = 'Gehörlose Menschen gebärden, hörende Menschen sprechen. 80.000 Gründe für iSign Glass & Watch';
  const PROBES = [[300, 40], [400, 28], [400, 44], [500, 30], [600, 28], [600, 60], [600, 96], [700, 40]];

  /* ---------- Stufe 1: Probe ---------- */
  function probe() {
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;white-space:nowrap;letter-spacing:0';
    const spans = PROBES.map(([w, s]) => {
      const e = document.createElement('div');
      e.style.cssText = `display:table;font-weight:${w};font-size:${s}px;line-height:1.2`;
      e.textContent = PROBE_TEXT;
      box.appendChild(e);
      return e;
    });
    stage.appendChild(box);
    const out = spans.map((e) => e.getBoundingClientRect().width);
    const k = stage.getBoundingClientRect().width / 1920 || 1;      // die Bühne ist skaliert: zurückrechnen
    box.remove();
    return out.map((w) => Math.round((w / k) * 100) / 100);
  }

  /* ---------- Stufe 2: Textblöcke ---------- */
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const textOf = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  const pathOf = (sl, el) => { const p = []; for (let e = el; e !== sl; e = e.parentElement) p.unshift([...e.parentElement.children].indexOf(e)); return p.join('.'); };
  const byPath = (sl, path) => { let e = sl; for (const i of path.split('.')) { e = e.children[+i]; if (!e) return null; } return e; };
  const inline = (d) => d === 'inline' || d === 'contents';
  // Alle Blöcke einer Folie, die Text tragen: das kleinste Element um jeden Text, das kein reines Zeilen-Element ist
  function blocks(sl) {
    const set = new Set();
    const tw = document.createTreeWalker(sl, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      let e = n.parentElement;
      if (!(e instanceof HTMLElement)) continue;                    // Text in Zeichnungen (SVG) bricht nicht um
      let d = getComputedStyle(e).display;
      while (e !== sl && inline(d)) { e = e.parentElement; d = getComputedStyle(e).display; }
      if (e === sl) continue;
      set.add(e);
      // Wörter und Kästchen in einer Zeile: zusätzlich der Block, in dem sie nebeneinander stehen
      while (e !== sl && (d.startsWith('inline') || d === 'contents')) { e = e.parentElement; d = getComputedStyle(e).display; }
      if (e !== sl) set.add(e);
    }
    return [...set];
  }
  const shown = (el) => el.offsetParent !== null && el.offsetHeight > 0;

  // Für die Referenz (build_layout.py): die sichtbaren Textblöcke der aktuellen Folie mit ihrer Höhe
  function snapshot() {
    const sl = slides[deck.state.cur];
    return { id: sl.id, probe: probe(), els: blocks(sl).filter(shown).map((el) => [pathOf(sl, el), el.offsetHeight, hash(textOf(el))]) };
  }

  let fs = 1, ratio = 1, box = null, last = 0, later = 0;
  const fixed = new Map();
  let stuck = new WeakSet();          // Blöcke, denen Verkleinern nicht hilft (der Browser erzwingt eine Mindestgröße)
  function unfix(el) {
    const o = fixed.get(el);
    if (!o) return;
    el.style.fontSize = o.size; if (o.fs) el.style.setProperty('--fs', o.fs); else el.style.removeProperty('--fs');
    fixed.delete(el);
  }
  function check(sl) {
    const ref = REF && REF.slides[sl.id];
    if (!ref) return 0;
    let n = 0;
    ref.forEach(([path, h, hs]) => {
      const el = byPath(sl, path);
      if (!el || !shown(el) || fixed.has(el) || stuck.has(el) || hash(textOf(el)) !== hs) return;
      const cs = getComputedStyle(el), size = parseFloat(cs.fontSize);
      const lh = parseFloat(cs.lineHeight) || size * 1.2;
      if (el.offsetHeight <= h + lh * 0.45) return;                  // nicht mehr Zeilen als geplant
      fixed.set(el, { size: el.style.fontSize, fs: el.style.getPropertyValue('--fs'), by: 1 });
      const base = size / fs;                                        // Größe ohne jeden Ausgleich
      let f = 1;
      do {
        f -= 0.02;
        el.style.fontSize = `${(base * fs * f).toFixed(2)}px`;       // der Block selbst und alles, was von ihm erbt
        el.style.setProperty('--fs', (fs * f).toFixed(4));           // Teile im Block mit eigener Schriftgröße
      } while (el.offsetHeight > h + 1 && f > 0.801);
      if (el.offsetHeight > h + lh * 0.45) { unfix(el); stuck.add(el); return; }    // hat nichts gebracht: lieber unverändert lassen
      fixed.get(el).by = f;
      n++;
    });
    return n;
  }

  // Zum Prüfen: Textblöcke der aktuellen Folie, die höher sind als geplant. audit(true) misst ohne jeden Ausgleich.
  function audit(raw) {
    if (raw) { [...fixed.keys()].forEach(unfix); stage.style.removeProperty('--fs'); }
    const sl = slides[deck.state.cur], ref = (REF && REF.slides[sl.id]) || [], bad = [];
    ref.forEach(([path, h, hs]) => {
      const el = byPath(sl, path);
      if (!el || !shown(el) || hash(textOf(el)) !== hs) return;
      const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
      if (el.offsetHeight > h + lh * 0.45) bad.push([path, h, el.offsetHeight, textOf(el).slice(0, 40)]);
    });
    if (raw) { last = 0; run(); }
    return bad;
  }

  function run() {
    // Schrift-Ereignisse kommen manchmal in Schüben: höchstens alle 80 ms neu messen
    const t = performance.now();
    if (t - last < 80) { clearTimeout(later); later = setTimeout(run, 90); return; }
    last = t;
    [...fixed.keys()].forEach(unfix);
    stuck = new WeakSet();
    stage.style.removeProperty('--fs');
    fs = 1; ratio = 1;
    if (REF) {
      // Mittlerer Wert der acht Proben: Läuft nur ein Teil der Texte breiter, regelt Stufe 2 das für die einzelnen Blöcke
      const r = probe().map((w, i) => w / REF.probe[i]).sort((a, b) => a - b);
      ratio = (r[3] + r[4]) / 2;
      if (ratio > 1.004) { fs = Math.max(0.7, 1 / ratio); stage.style.setProperty('--fs', fs.toFixed(4)); }
    }
    check(slides[deck.state.cur]);
    draw();
  }
  addEventListener('isign:change', () => { check(slides[deck.state.cur]); draw(); });

  // Schriften sofort anfordern, nicht erst auf der Folie, die sie zum ersten Mal braucht
  const fontsOk = () => WEIGHTS.filter((w) => { try { return document.fonts.check(`${w} 40px InterD`); } catch (e) { return false; } }).length;
  if (document.fonts && document.fonts.load) {
    Promise.all(WEIGHTS.map((w) => document.fonts.load(`${w} 40px InterD`).catch(() => {}))).then(run);
    document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', run);
  }
  addEventListener('load', run);
  run();

  /* ---------- Taste D: Anzeige zum Prüfen ---------- */
  const browser = () => {
    const u = navigator.userAgent;
    const m = u.match(/(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/g) || [];
    const pick = (k) => { const x = m.find((s) => s.startsWith(k)); return x ? x.split('/')[1] : ''; };
    if (pick('Edg')) return 'Edge ' + pick('Edg');
    if (pick('OPR')) return 'Opera ' + pick('OPR');
    if (pick('Firefox')) return 'Firefox ' + pick('Firefox');
    if (pick('Chrome')) return 'Chrome ' + pick('Chrome');
    if (/Safari/.test(u)) return 'Safari ' + pick('Version');
    return 'unbekannt';
  };
  function draw() {
    if (!box || !box.classList.contains('on')) return;
    const sl = slides[deck.state.cur], ok = fontsOk();
    const here = [...fixed.entries()].filter(([el]) => sl.contains(el));
    const pct = (x) => (x * 100).toFixed(1).replace('.', ',') + ' %';
    box.innerHTML = `<b>Prüfanzeige</b> (Taste D)<br>
      Schrift Inter: ${ok === 5 ? 'geladen' : ok ? `${ok} von 5 Schnitten geladen` : 'nicht geladen, Ersatzschrift'}<br>
      Textbreite gegenüber Plan: ${REF ? pct(ratio) : 'keine Referenz'}<br>
      Ausgleich für alle Texte: ${fs === 1 ? 'aus' : 'verkleinert auf ' + pct(fs)}<br>
      Einzeln angepasste Textblöcke auf dieser Folie: ${here.length}${here.length ? ' (' + here.map(([, o]) => pct(o.by)).join(', ') + ')' : ''}<br>
      Fenster ${innerWidth} × ${innerHeight}, Bildschirm-Faktor ${Math.round(devicePixelRatio * 100) / 100}, ${browser()}`;
  }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || (e.key !== 'd' && e.key !== 'D')) return;
    if (!box) {
      box = document.createElement('div');
      box.id = 'fitdiag';
      box.style.cssText = 'position:fixed;left:14px;top:14px;z-index:90;display:none;max-width:560px;padding:12px 16px;border-radius:14px;background:rgba(20,20,22,.94);color:#f5f5f7;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.12)';
      document.body.appendChild(box);
    }
    const on = !box.classList.contains('on');
    box.classList.toggle('on', on);
    box.style.display = on ? 'block' : 'none';
    draw();
  });

  window.isignFit = { run, probe, snapshot, audit, get state() { return { fs, ratio, fonts: fontsOk(), fixed: [...fixed.values()].map((o) => o.by) }; } };
})();
