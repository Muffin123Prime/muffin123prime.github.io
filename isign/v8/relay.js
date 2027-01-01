/* iSign · Verbindung zwischen Präsentation (Laptop) und Fernbedienung (Handy).
   Beide Seiten hören auf demselben Kanal. Der Kanalname enthält den Code, den nur Laptop und Handy kennen.
   Die Nachrichten laufen über zwei öffentliche Server (ntfy). Der erste hat keine enge Tagesgrenze,
   der zweite ist die Reserve: Nimmt der erste eine Nachricht nicht an, geht sie sofort über den zweiten.
   Übertragen werden nur „weiter“, „zurück“ und die Nummer und der Titel der aktuellen Folie. */
(() => {
  'use strict';
  const RELAYS = window.ISIGN_RELAYS || ['https://ntfy.adminforge.de', 'https://ntfy.sh'];
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';      // ohne I, O, 0 und 1: lässt sich gut abtippen
  const rand = (len, chars) => {
    const b = new Uint8Array(len);
    crypto.getRandomValues(b);
    return [...b].map((x) => chars[x % chars.length]).join('');
  };
  const newRoom = () => rand(8, ALPHA);
  const cleanRoom = (s) => {
    const r = String(s || '').toUpperCase().split('').filter((c) => ALPHA.includes(c)).join('');
    return r.length === 8 ? r : '';
  };
  const newId = () => rand(10, 'abcdefghijklmnopqrstuvwxyz0123456789');

  /* me: 'h' für die Präsentation, 'r' für die Fernbedienung. Eigene Nachrichten werden überhört.
     onMsg(nachricht, serverNummer), onUp([true/false je Server]) */
  function connect(room, me, onMsg, onUp) {
    const topic = 'isign-fb-' + room;
    const up = RELAYS.map(() => false);
    const es = [];
    let pref = 0, closed = false;

    const open = (i) => {
      if (closed) return;
      let s;
      try { s = new EventSource(`${RELAYS[i]}/${topic}/sse`); } catch (e) { return; }
      es[i] = s;
      s.onopen = () => { up[i] = true; onUp(up.slice()); };
      s.onerror = () => {
        up[i] = false; onUp(up.slice());
        // Bricht nur das Netz weg, verbindet der Browser selbst neu. Lehnt der Server ab, bleibt die Leitung zu: später neu versuchen.
        if (s.readyState === 2) setTimeout(() => { if (es[i] === s) open(i); }, 4000);
      };
      s.onmessage = (e) => {
        let o;
        try { o = JSON.parse(JSON.parse(e.data).message); } catch (err) { return; }
        if (!o || o.v !== 1 || o.f === me) return;
        onMsg(o, i);
      };
    };
    RELAYS.forEach((_, i) => open(i));

    const post = (i, body) => {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 2500);
      return fetch(`${RELAYS[i]}/${topic}?cache=no`, { method: 'POST', body, signal: c.signal })
        .then((r) => { clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return i; },
          (e) => { clearTimeout(t); throw e; });
    };
    const pack = (obj) => JSON.stringify(Object.assign({ v: 1, f: me }, obj));
    // Über einen Server senden (first, sonst der zuletzt bewährte). Nimmt er nicht an, sofort über den nächsten.
    const send = (obj, first) => {
      const body = pack(obj), n = RELAYS.length, start = first == null ? pref : first;
      const at = (k) => post((start + k) % n, body).catch((e) => { if (k + 1 < n) return at(k + 1); throw e; });
      return at(0);
    };
    const sendAll = (obj) => { const body = pack(obj); return Promise.all(RELAYS.map((_, i) => post(i, body).catch(() => -1))); };

    return {
      send, sendAll, count: RELAYS.length,
      get pref() { return pref; },
      prefer(i) { if (i >= 0 && i < RELAYS.length) pref = i; },
      get up() { return up.slice(); },
      // Nach einer Pause (Handy war gesperrt): geschlossene Leitungen wieder öffnen
      wake() { RELAYS.forEach((_, i) => { if (!es[i] || es[i].readyState === 2) open(i); }); },
      close() { closed = true; es.forEach((s) => s && s.close()); }
    };
  }

  window.ISIGN_LINK = { connect, newRoom, cleanRoom, newId };
})();
