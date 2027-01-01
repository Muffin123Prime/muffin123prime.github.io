/* iSign · Fernbedienung, Seite der Präsentation (Laptop). Neu in Version 6.
   Taste R zeigt einen QR-Code und einen Code. Das Handy scannt ihn und steuert dann die Folien.
   Ohne Taste R passiert nichts: Die Präsentation läuft wie in Version 5. */
(() => {
  'use strict';
  const L = window.ISIGN_LINK, deck = window.isign;
  if (!L || !deck) return;
  const DECK = window.DECK || [];
  const KEY = 'isign-fb-host', MAX_AGE = 12 * 3600 * 1000;      // ein Code gilt zwölf Stunden ab dem letzten Öffnen
  const online = location.protocol === 'http:' || location.protocol === 'https:';

  let room = '', link = null, via = 0, lastRemote = 0, box = null;
  const seen = [], acks = [];

  const load = () => {
    try {
      const o = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (o && L.cleanRoom(o.room) && Date.now() - o.t < MAX_AGE) return o.room;
    } catch (e) { /* kein Speicher: dann eben jedes Mal ein neuer Code */ }
    return '';
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ room, t: Date.now() })); } catch (e) { /* egal */ } };

  /* ---------- Stand der Präsentation ans Handy ---------- */
  const snapshot = () => {
    const s = deck.state, d = DECK[s.cur] || { title: '', steps: [0] };
    return { i: s.cur, k: s.step, n: s.slides - 1, ks: d.steps.length, t: d.title };
  };
  let lastPub = 0, pubT = 0, pubAll = false;
  function publish(all) {
    if (!link) return;
    pubAll = pubAll || !!all;
    clearTimeout(pubT);
    // Höchstens vier Meldungen pro Sekunde: Wer schnell blättert, bekommt eine Meldung für mehrere Schritte
    pubT = setTimeout(() => {
      lastPub = performance.now();
      const msg = { s: snapshot(), ack: acks.slice(-8), via };
      (pubAll ? link.sendAll(msg) : link.send(msg)).catch(() => {});
      pubAll = false;
    }, Math.max(0, 250 - (performance.now() - lastPub)));
  }

  /* ---------- Befehle vom Handy ---------- */
  function onMsg(o, i) {
    if (!o.id || !o.a) return;
    const again = seen.includes(o.id);       // dieselbe Nachricht kam schon an (Handy hat nachgehakt)
    via = i; link.prefer(i);
    lastRemote = Date.now();
    if (!again) {
      seen.push(o.id); if (seen.length > 64) seen.shift();
      acks.push(o.id); if (acks.length > 16) acks.shift();
      if (o.a === 'next') deck.next();
      else if (o.a === 'prev') deck.prev();
      else if (o.a === 'hello') paired();
    }
    publish(again);                           // nachgehakt: die Antwort über beide Server schicken
  }
  // Wird am Laptop geblättert, soll das Handy es auch wissen (nur solange ein Handy dabei ist)
  addEventListener('isign:change', () => { if (link && Date.now() - lastRemote < 2 * 3600 * 1000) publish(); });

  function start(fresh) {
    if (link) link.close();
    if (fresh || !room) { room = L.newRoom(); seen.length = 0; acks.length = 0; lastRemote = 0; }
    save();
    link = L.connect(room, 'h', onMsg, () => { if (box) draw(); });
  }

  /* ---------- Fenster zum Koppeln ---------- */
  const css = `
#fb{position:fixed;inset:0;z-index:100;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);font-family:"InterD",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;color:#f5f5f7;cursor:default}
#fb.on{display:flex}
#fb .card{display:flex;gap:44px;align-items:center;background:#161618;border-radius:34px;padding:40px 46px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 40px 90px -30px #000;max-width:min(940px,94vw)}
#fb .qr{flex:none;width:300px;height:300px;border-radius:20px;overflow:hidden;background:#fff}
#fb .qr svg{display:block;width:100%;height:100%}
#fb .eyebrow{font-size:14px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:#5598fb}
#fb h2{font-size:40px;line-height:1.08;letter-spacing:-.03em;font-weight:600;margin:8px 0 14px}
#fb p{font-size:19px;line-height:1.45;color:#a1a1a6;margin:0 0 10px}
#fb p b{color:#f5f5f7;font-weight:600}
#fb .code{font-size:38px;font-weight:600;letter-spacing:.14em;color:#fff;margin:2px 0 14px;font-variant-numeric:tabular-nums}
#fb .state{display:inline-flex;align-items:center;gap:10px;font-size:17px;font-weight:500;color:#a1a1a6;margin-top:6px}
#fb .state i{width:10px;height:10px;border-radius:50%;background:#ffb340}
#fb .state.ok{color:#30d158}#fb .state.ok i{background:#30d158}
#fb .state.bad{color:#ff6b61}#fb .state.bad i{background:#ff6b61}
#fb .row{display:flex;gap:10px;margin-top:22px}
#fb button{font:inherit;font-size:16px;font-weight:600;color:#f5f5f7;background:#2a2a2d;border:0;border-radius:999px;padding:10px 18px;cursor:pointer}
#fb button:hover{background:#3a3a3e}
#fb .small{font-size:15px;color:#6e6e73;margin-top:16px}`;

  function build() {
    const st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    box = document.createElement('div');
    box.id = 'fb';
    document.body.appendChild(box);
    // Klicks im Fenster sollen nicht weiterblättern
    ['pointerdown', 'pointerup', 'click'].forEach((t) => box.addEventListener(t, (e) => e.stopPropagation()));
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) { if (e.target === box) hide(); return; }
      if (b.dataset.do === 'new') { start(true); draw(); }
      if (b.dataset.do === 'close') hide();
    });
  }
  function draw() {
    if (!box) return;
    if (!online) {
      box.innerHTML = '<div class="card"><div><div class="eyebrow">Fernbedienung</div><h2>Nur in der Online-Version</h2><p>Die Fernbedienung braucht das Internet. In der Offline-Kopie geht es weiter mit der <b>Leertaste</b> oder einem Presenter.</p><div class="row"><button data-do="close">Schließen</button></div></div></div>';
      return;
    }
    const url = new URL('remote/', location.href.split('#')[0]).href + '#' + room;
    const short = url.replace(/^https?:\/\//, '').replace(/#.*$/, '');
    const qr = window.ISIGN_QR && window.ISIGN_QR.svg(url);
    const up = link ? link.up.some(Boolean) : false;
    const joined = lastRemote > 0;
    const state = joined ? ['ok', 'Handy verbunden'] : up ? ['', 'Warte auf das Handy …'] : ['bad', 'Keine Verbindung zum Internet'];
    box.innerHTML = `<div class="card">${qr ? `<div class="qr">${qr}</div>` : ''}<div>
      <div class="eyebrow">Fernbedienung</div>
      <h2>Mit dem Handy scannen</h2>
      <p>Kamera auf den Code halten und den Link öffnen.</p>
      <p>Oder am Handy <b>${short}</b> öffnen und diesen Code eintippen:</p>
      <div class="code">${room.slice(0, 4)} ${room.slice(4)}</div>
      <div class="state ${state[0]}"><i></i>${state[1]}</div>
      <div class="row"><button data-do="close">Schließen</button><button data-do="new">Neuer Code</button></div>
      <div class="small">Taste R öffnet und schließt dieses Fenster. Vor dem Publikum geschlossen lassen.</div>
    </div></div>`;
  }
  let hideT = 0;
  function show() {
    if (!box) build();
    clearTimeout(hideT);
    if (online && !link) start(false);
    draw();
    box.classList.add('on');
  }
  function hide() { clearTimeout(hideT); if (box) box.classList.remove('on'); }
  const isOpen = () => !!box && box.classList.contains('on');

  function paired() {
    save();                                    // Code bleibt nach dem Koppeln zwölf weitere Stunden gültig
    if (!isOpen()) return;
    draw();
    hideT = setTimeout(() => {
      hide();
      const t = document.getElementById('toast');
      if (t) { t.textContent = 'Fernbedienung verbunden'; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 1800); }
    }, 900);
  }

  // Taste R. Solange das Fenster offen ist, blättert die Tastatur nicht.
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const r = e.key === 'r' || e.key === 'R';
    if (isOpen()) {
      e.stopImmediatePropagation();
      if (r || e.key === 'Escape') { e.preventDefault(); hide(); }
    } else if (r) show();
  }, true);

  // Nach dem Neuladen der Seite bleibt ein gekoppeltes Handy verbunden
  room = online ? load() : '';
  if (room) start(false);
  window.isignRemote = { show, hide, get room() { return room; } };
})();
