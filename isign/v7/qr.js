/* iSign · QR-Code für die Fernbedienung. Byte-Modus, Fehlerkorrektur M, Version 1 bis 6 (bis 106 Zeichen).
   Keine externe Bibliothek. Aufruf: ISIGN_QR.svg('https://…') liefert ein SVG als Text, oder null, wenn der Text zu lang ist. */
(() => {
  'use strict';
  // Version: [Datenbytes gesamt, Korrekturbytes je Block, Blöcke]
  const V = { 1: [16, 10, 1], 2: [28, 16, 1], 3: [44, 26, 1], 4: [64, 18, 2], 5: [86, 24, 2], 6: [108, 16, 4] };

  // Rechnen im Körper GF(256), wie es der QR-Standard für Reed-Solomon verlangt
  const mul = (x, y) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
    return z;
  };
  const rsDivisor = (deg) => {
    const r = new Array(deg).fill(0);
    r[deg - 1] = 1;
    let root = 1;
    for (let i = 0; i < deg; i++) {
      for (let j = 0; j < deg; j++) { r[j] = mul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; }
      root = mul(root, 2);
    }
    return r;
  };
  const rsRemainder = (data, div) => {
    const r = div.map(() => 0);
    data.forEach((b) => {
      const f = b ^ r.shift();
      r.push(0);
      div.forEach((c, i) => { r[i] ^= mul(c, f); });
    });
    return r;
  };

  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
    (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0,
    (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0
  ];

  function matrix(text) {
    const bytes = [...new TextEncoder().encode(text)];
    let ver = 0;
    for (let v = 1; v <= 6 && !ver; v++) if (bytes.length <= V[v][0] - 2) ver = v;
    if (!ver) return null;
    const [dataLen, ecLen, blocks] = V[ver];

    // 1. Daten: Modus, Länge, Bytes, Abschluss, Füllbytes
    const bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8));
    put(0, Math.min(4, dataLen * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    for (let pad = 0xEC; data.length < dataLen; pad ^= 0xEC ^ 0x11) data.push(pad);

    // 2. In Blöcke teilen, Korrekturbytes anhängen, verschachteln
    const div = rsDivisor(ecLen), per = dataLen / blocks, blk = [];
    for (let b = 0; b < blocks; b++) { const d = data.slice(b * per, (b + 1) * per); blk.push([d, rsRemainder(d, div)]); }
    const cw = [];
    for (let i = 0; i < per; i++) blk.forEach((b) => cw.push(b[0][i]));
    for (let i = 0; i < ecLen; i++) blk.forEach((b) => cw.push(b[1][i]));

    // 3. Feste Muster
    const n = 17 + 4 * ver;
    const m = Array.from({ length: n }, () => new Array(n).fill(false));
    const fn = Array.from({ length: n }, () => new Array(n).fill(false));
    const setF = (x, y, dark) => { m[y][x] = dark; fn[y][x] = true; };
    for (let i = 0; i < n; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        setF(x, y, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    if (ver >= 2) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(n - 7 + dx, n - 7 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const drawFormat = (mask) => {
      const d = mask;                                    // Korrekturstufe M hat die Kennung 0
      let rem = d;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const f = ((d << 10) | rem) ^ 0x5412;
      const bit = (i) => ((f >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) setF(8, i, bit(i));
      setF(8, 7, bit(6)); setF(8, 8, bit(7)); setF(7, 8, bit(8));
      for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) setF(n - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) setF(8, n - 15 + i, bit(i));
      setF(8, n - 8, true);
    };
    drawFormat(0);

    // 4. Daten im Zickzack eintragen
    let k = 0;
    for (let right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < n; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          const y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert;
          if (!fn[y][x] && k < cw.length * 8) { m[y][x] = ((cw[k >>> 3] >>> (7 - (k & 7))) & 1) === 1; k++; }
        }
      }
    }

    // 5. Die Maske mit dem ruhigsten Bild wählen
    const flip = (mask) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x] && MASKS[mask](x, y)) m[y][x] = !m[y][x]; };
    const penalty = () => {
      let p = 0, dark = 0;
      const lines = [];
      for (let y = 0; y < n; y++) lines.push(m[y].map((v) => (v ? '1' : '0')).join(''));
      for (let x = 0; x < n; x++) { let s = ''; for (let y = 0; y < n; y++) s += m[y][x] ? '1' : '0'; lines.push(s); }
      lines.forEach((s) => {
        (s.match(/0{5,}|1{5,}/g) || []).forEach((r) => { p += r.length - 2; });
        for (let i = 0; i + 11 <= n; i++) { const t = s.substr(i, 11); if (t === '10111010000' || t === '00001011101') p += 40; }
      });
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (m[y][x]) dark++;
        if (x + 1 < n && y + 1 < n && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      }
      const total = n * n;
      p += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
      return p;
    };
    let best = 0, bestP = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      flip(mask); drawFormat(mask);
      const p = penalty();
      if (p < bestP) { bestP = p; best = mask; }
      flip(mask);
    }
    flip(best); drawFormat(best);
    return m;
  }

  function svg(text, quiet = 4) {
    const m = matrix(text);
    if (!m) return null;
    const n = m.length, s = n + quiet * 2;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }

  window.ISIGN_QR = { matrix, svg };
})();
