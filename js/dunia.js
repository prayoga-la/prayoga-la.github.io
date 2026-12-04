// ===== Mesin dunia pixel: karakter rakitan, monster, bangunan, gunung, pohon, dan adegan di dasar halaman =====
// Semua gambar dibuat dari kode. Tiap huruf = satu kotak warna. Warna inti sama dengan palet situs;
// huruf KAPITAL (R, G, M, ...) adalah nada lebih gelap dari warna yang sama untuk bayangan.
const DUNIA = (function () {
  const PAL = ["", "#0f1f2e", "#c68a5a", "#6b4a2f", "#8a8f98", "#f6c453", "#f3e9d2", "#8c2f39", "#3f6b45", "#e8833a", "#5a8fc4", "#1d3b3a",
    "#5e222b", "#2d4d33", "#5d626b", "#b0602a", "#3f6a98", "#cbbf9f", "#c89a2e", "#4a3320", "#9c6a42",
    "#5c8f5a", "#2b5233", "#16303a", "#234a52", "#34666c"];
  const IDX = { o: 1, s: 2, k: 3, m: 4, y: 5, c: 6, r: 7, g: 8, a: 9, b: 10, d: 11, R: 12, G: 13, M: 14, A: 15, B: 16, C: 17, Y: 18, K: 19, S: 20, u: 21, v: 22, p: 23, q: 24, w: 25 };
  const BAYANGAN = { r: "R", g: "G", m: "M", a: "A", b: "B", c: "C", y: "Y", k: "K", s: "S", u: "v", p: "o", G: "v", d: "o" };

  class Papan {
    constructor(w, h) { this.w = w; this.h = h; this.p = new Uint8Array(w * h); }
    px(x, y, c) {
      x = Math.floor(x); y = Math.floor(y);
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = typeof c === "number" ? c : (IDX[c] || 0);
    }
    kotak(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
    sprite(grid, x, y, peta) {
      grid.forEach((baris, j) => { for (let i = 0; i < baris.length; i++) {
        let ch = baris[i]; if (ch === ".") continue;
        this.px(x + i, y + j, (peta && peta[ch]) || ch);
      } });
    }
  }
  function warna(hex) { let i = PAL.indexOf(hex); if (i < 0) { PAL.push(hex); i = PAL.length - 1; } return i; }
  function hash(n) { n = Math.imul(n ^ 61, 0x45d9f3b); n = Math.imul(n ^ (n >>> 15), 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }

  // ---------- Karakter detail (36 x 58 kotak): bentuk + bayangan berlapis + garis tepi otomatis ----------
  const h2r = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const r2h = (r) => "#" + r.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const campur = (a, b, t) => { const x = h2r(a), y = h2r(b); return r2h(x.map((v, i) => v + (y[i] - v) * t)); };
  const ramp = (h, gelap) => [warna(campur(h, gelap || "#0f1f2e", gelap ? 0.38 : 0.42)), warna(h), warna(campur(h, "#f3e9d2", 0.28)), warna(campur(h, "#ffffff", 0.55))];
  const rampKulit = (h) => ramp(h, "#5a2e1c");

  function elips(S, cx, cy, rx, ry, rp, bias) {
    bias = bias || 0;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy > 1) continue;
      const t = -dx * 0.55 - dy * 0.75 + bias + (((x + y) & 1) ? 0.05 : -0.05);
      S.px(x, y, t > 0.6 ? rp[3] : t > 0.2 ? rp[2] : t > -0.3 ? rp[1] : rp[0]);
    }
  }
  function balokW(S, x, y, w, h, rp) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) S.px(x + i, y + j, i < w * 0.25 ? rp[2] : i > w * 0.7 ? rp[0] : rp[1]); }
  function segitiga(S, x1, y1, x2, y2, x3, y3, rp) {
    for (let y = Math.min(y1, y2, y3); y <= Math.max(y1, y2, y3); y++) {
      const xs = []; [[x1, y1, x2, y2], [x2, y2, x3, y3], [x3, y3, x1, y1]].forEach(([a, b, c, d]) => { if ((b <= y && d > y) || (d <= y && b > y)) xs.push(a + (y - b) * (c - a) / (d - b)); });
      if (xs.length < 2) continue; const l = Math.min(...xs), r = Math.max(...xs);
      for (let x = Math.ceil(l); x <= Math.floor(r); x++) { const t = (x - l) / Math.max(1, r - l); S.px(x, y, t < 0.3 ? rp[2] : t > 0.7 ? rp[0] : rp[1]); }
    }
  }
  function garisTepi(S) {
    const c = S.p.slice();
    for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) {
      if (c[y * S.w + x]) continue;
      const ada = (dx, dy) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < S.w && ny < S.h && c[ny * S.w + nx]; };
      if (ada(1, 0) || ada(-1, 0) || ada(0, 1) || ada(0, -1)) S.p[y * S.w + x] = 1;
    }
  }
  const OY = 7, TINGGI = 60; // geser ke bawah supaya topi runcing tidak terpotong
  function tokoh(o) {
    const S = new Papan(36, TINGGI), D = { px: (x, y, c) => S.px(x, y + OY, c), kotak: (x, y, w, h, c) => S.kotak(x, y + OY, w, h, c) };
    const cx = 18, kulit = rampKulit(o.kulit), rambut = ramp(o.rambut), baju = ramp(o.baju), aksen = ramp(o.aksen), sepatu = ramp("#6b4a2f"), logam = ramp("#8a8f98"), kayu = ramp("#6b4a2f"), emas = ramp("#f6c453");
    const sj = o.senjata || [];
    if (o.jubah) elips(D, cx, 33, 12, 14, ramp(o.jubah));
    if (sj.includes("tongkat")) { balokW(D, 4, 9, 3, 40, kayu); elips(D, 5, 7, 3.5, 3.5, emas); }
    balokW(D, 13, 38, 4, 7, baju); balokW(D, 19, 38, 4, 7, baju);
    elips(D, 15, 46, 3.5, 2.5, sepatu); elips(D, 21, 46, 3.5, 2.5, sepatu);
    for (let y = 24; y <= 38; y++) { const hw = 6 + (y - 24) * 0.25; balokW(D, Math.round(cx - hw), y, Math.round(hw * 2), 1, baju); }
    balokW(D, 12, 35, 12, 3, aksen); D.px(17, 36, emas[2]); D.px(18, 36, emas[2]);
    elips(D, 10, 29, 3, 6.5, baju); elips(D, 26, 29, 3, 6.5, baju);
    elips(D, 10, 36, 2.5, 2.5, kulit, 0.25); elips(D, 26, 36, 2.5, 2.5, kulit, 0.25);
    elips(D, cx, 15, 8.5, 8, kulit, 0.3);
    if (o.topi === "tudung") { elips(D, cx, 13, 11, 10.5, rambut); elips(D, cx, 17, 6.5, 6, kulit, 0.3); }
    else for (let y = 4; y <= 22; y++) for (let x = 7; x <= 29; x++) {
      const dx = (x - cx) / 11, dy = (y - 11) / 9, dalam = dx * dx + dy * dy <= 1;
      const poni = y < 14 + ((x * 7) % 3) + (Math.abs(x - cx) < 3 ? 1 : 0), sisi = (x < 10 || x > 26) && y < 22 && y > 8;
      if (dalam && (poni || sisi)) { const t = -dx * 0.5 - dy * 0.7; D.px(x, y, t > 0.55 ? rambut[3] : t > 0.15 ? rambut[2] : t > -0.35 ? rambut[1] : rambut[0]); }
    }
    const mata = ramp(o.mata || "#3b6a98"), putih = warna("#f3e9d2");
    [cx - 5, cx + 3].forEach((ex) => { D.kotak(ex, 15, 3, 1, 1); D.kotak(ex, 16, 3, 3, mata[1]); D.kotak(ex, 18, 3, 1, mata[0]); D.px(ex, 16, putih); D.px(ex + 2, 18, mata[2]); });
    D.px(cx - 1, 21, kulit[0]); D.px(cx, 21, kulit[0]); D.px(cx - 6, 19, warna("#d98b83")); D.px(cx + 6, 19, warna("#d98b83"));
    if (o.topi === "helm") { elips(D, cx, 10, 10, 8, logam); D.kotak(cx - 6, 14, 12, 2, 1); D.kotak(cx - 1, 1, 3, 4, ramp("#8c2f39")[1]); }
    if (o.topi === "penyihir") { elips(D, cx, 8, 14, 3.2, ramp(o.aksen)); segitiga(D, cx - 8, 7, cx + 8, 7, cx + 4, -3, ramp(o.aksen)); D.kotak(cx - 8, 6, 16, 2, emas[1]); }
    if (sj.includes("perisai")) { elips(D, 5, 33, 5.5, 7.5, logam); elips(D, 5, 33, 2.2, 3.2, emas); }
    if (sj.includes("pedang")) { balokW(D, 30, 14, 3, 21, logam); D.kotak(28, 35, 7, 2, emas[1]); D.kotak(30, 37, 3, 4, kayu[1]); }
    if (sj.includes("kapak")) { balokW(D, 31, 14, 2, 30, kayu); elips(D, 34, 17, 3, 4.5, logam); }
    if (sj.includes("busur")) { for (let y = 14; y <= 40; y++) { D.px(31 + Math.round(2.2 * Math.sin((y - 14) / 26 * Math.PI)), y, kayu[1]); D.px(30, y, warna("#f3e9d2")); } }
    if (sj.includes("belati")) { balokW(D, 30, 30, 2, 8, logam); D.kotak(28, 38, 6, 1, emas[1]); D.kotak(30, 39, 2, 3, kayu[1]); }
    garisTepi(S); return S;
  }
  const cacheTokoh = {};
  function ambilTokoh(kunci, o) { return cacheTokoh[kunci] || (cacheTokoh[kunci] = tokoh(o)); }
  function tempel(L, S, x, y) { for (let j = 0; j < S.h; j++) for (let i = 0; i < S.w; i++) { const v = S.p[j * S.w + i]; if (v) L.px(x + i, y + j, v); } }

  // ---------- Pohon dan gunung ----------
  function cemara(L, x, gy, t) {
    L.kotak(x - 1, gy - 3, 3, 3, "K");
    for (let i = 0; i < t; i++) {
      const hw = 1 + 2 * Math.floor(i / 3) + (i % 3 ? 1 : 0), y = gy - 3 - (t - i);
      for (let dx = -hw; dx <= hw; dx++) L.px(x + dx, y, dx < -hw / 3 ? "u" : dx > hw / 3 ? "v" : "g");
      L.px(x + hw + 1, y, "v");
    }
  }
  function bulat(L, x, gy, r) {
    L.kotak(x - 1, gy - r - 2, 3, r + 2, "k"); L.px(x + 1, gy - r - 2, "K"); L.kotak(x - 1, gy - 1, 3, 1, "K");
    const cy = gy - r * 2 - 1, rx = Math.round(r * 1.3);
    for (let dy = -r; dy <= r; dy++) for (let dx = -rx; dx <= rx; dx++) {
      const d = (dx * dx) / (rx * rx) + (dy * dy) / (r * r);
      if (d > 1) continue;
      const cahaya = -(dx * 0.5) / rx - (dy * 0.8) / r, n = hash(x * 31 + dx * 7 + dy * 13);
      let c = cahaya > 0.4 ? "u" : cahaya > -0.15 ? "g" : "v";
      if (n < 0.12) c = c === "g" ? "u" : c === "v" ? "g" : "g";
      if (d > 0.82 && dy > 0 && n < 0.6) c = "v";
      L.px(x + dx, cy + dy, c);
    }
  }
  function gunung(L, yDasar, tinggi, seed, p, saljuAda) {
    const puncak = [];
    for (let x = -20 + Math.floor(hash(seed) * 30); x < L.w + 60; x += 40 + Math.floor(hash(x + seed) * 36))
      puncak.push({ x, h: tinggi * (0.55 + hash(x * 3 + seed) * 0.45) });
    for (let x = 0; x < L.w; x++) {
      let tx = 0, dom = puncak[0];
      puncak.forEach((q) => { const t = q.h - Math.abs(x - q.x) * 0.85; if (t > tx) { tx = t; dom = q; } });
      tx += (hash(x * 5 + seed) - 0.5) * 2.4;
      const atas = Math.floor(yDasar - tx), terang = x <= dom.x, garis = dom.h * 0.8;
      const dalamSalju = saljuAda ? Math.max(0, tx - garis) * 0.55 + (tx > garis ? hash(x + seed) * 2.5 : 0) : 0;
      for (let y = atas; y < yDasar; y++) {
        const dalam = y - atas;
        let c = terang ? p.sedang : p.gelap;
        if (hash(x * 13 + y * 31 + seed) < 0.07) c = terang ? p.terang : p.sedang;
        if (((x + (y >> 1)) % 11) === 0 && dalam > 3) c = p.gelap;
        if (dalam < dalamSalju) c = terang ? p.salju : p.bayangan;
        L.px(x, y, c);
      }
    }
  }

  // ---------- Bangunan dan pernak-pernik ----------
  function rumah(L, x, gy) {
    L.kotak(x, gy - 24, 44, 24, "k");
    for (let i = 0; i < 44; i += 8) L.kotak(x + i, gy - 24, 1, 24, "o");
    L.kotak(x, gy - 24, 44, 1, "o"); L.kotak(x, gy - 1, 44, 1, "o");
    for (let i = 0; i < 8; i++) { L.kotak(x - 3 + i * 3, gy - 24 - (i + 1) * 3, 50 - i * 6, 3, "r"); L.px(x - 3 + i * 3, gy - 24 - (i + 1) * 3, "R"); }
    L.kotak(x - 3, gy - 25, 50, 1, "o");
    L.kotak(x + 17, gy - 17, 10, 17, "o"); L.kotak(x + 19, gy - 15, 6, 15, "d"); L.kotak(x + 24, gy - 8, 1, 2, "y");
    [[x + 4, gy - 19], [x + 32, gy - 19]].forEach(([wx, wy]) => {
      L.kotak(wx, wy, 8, 8, "o"); L.kotak(wx + 1, wy + 1, 6, 6, "y"); L.kotak(wx + 3, wy + 1, 1, 6, "o"); L.kotak(wx + 1, wy + 3, 6, 1, "o");
    });
    L.kotak(x + 36, gy - 30, 5, 8, "m"); L.kotak(x + 36, gy - 30, 5, 1, "o");
    L.kotak(x + 44, gy - 20, 1, 6, "k"); L.kotak(x + 45, gy - 20, 6, 5, "k"); L.kotak(x + 47, gy - 18, 3, 1, "c");
  }
  function tenda(L, x, gy, ca, cb, k) { // tenda segitiga bergaris; k = faktor ukuran (1 = 32 x 20)
    ca = ca || "c"; cb = cb || "r"; k = k || 1;
    const W = Math.round(30 * k), Ht = Math.round(20 * k);
    for (let i = 0; i < Ht; i++) {
      const w = 2 + Math.floor(i * W / (Ht - 1)), l = x + Math.floor(W / 2) + 1 - Math.floor(w / 2);
      L.kotak(l, gy - Ht + i, w, 1, i % 6 < 3 ? ca : cb); L.px(l, gy - Ht + i, "o"); L.px(l + w - 1, gy - Ht + i, "o");
    }
    for (let i = Math.round(Ht * 0.4); i < Ht; i++) { const w = 2 + Math.floor((i - Ht * 0.4) * 9 * k / (Ht * 0.6)); L.kotak(x + Math.floor(W / 2) + 1 - Math.floor(w / 2), gy - Ht + i, w, 1, "o"); }
    L.kotak(x + Math.floor(W / 2), gy - Ht - 4, 2, 4, "k"); L.kotak(x + Math.floor(W / 2) + 2, gy - Ht - 4, 4, 2, cb);
  }
  function gunungUtama(L, x0, yDasar, h0) { // satu gunung besar: puncak + bahu, punggungan menyebar, salju berjari
    const P = [{ x: x0, h: h0, s: 0.95 }, { x: x0 + 58, h: h0 * 0.62, s: 1.0 }, { x: x0 - 64, h: h0 * 0.52, s: 1.0 }, { x: x0 + 112, h: h0 * 0.3, s: 1.15 }, { x: x0 - 118, h: h0 * 0.27, s: 1.15 }];
    for (let x = 0; x < L.w; x++) {
      let tx = 0, dom = P[0];
      P.forEach((q) => { const t = q.h - Math.abs(x - q.x) * q.s; if (t > tx) { tx = t; dom = q; } });
      if (tx <= 0) continue;
      tx += (hash(x * 5 + 7) - 0.5) * 2.2;
      const atas = Math.floor(yDasar - tx), lit = x <= dom.x, puncakY = yDasar - dom.h;
      for (let y = atas; y < yDasar; y++) {
        const ang = Math.atan2(x - dom.x, y - puncakY + 2), pita = Math.floor(ang * (dom === P[0] ? 9 : 6)), ganjil = pita & 1;
        let c = lit ? (ganjil ? "w" : "B") : (ganjil ? "q" : "p");
        if (hash(x * 13 + y * 31) < 0.06) c = lit ? "b" : "w";
        const garis = puncakY + dom.h * 0.34 + (ganjil ? 7 : -3) + (hash(x) - 0.5) * 4;
        if (y < garis && dom.h > 30) c = lit ? (ganjil ? "c" : "C") : (ganjil ? "C" : "M");
        L.px(x, y, c);
      }
    }
  }
  function bukit(L, yDasar, amp, per, seed, a, b2, c2) { // bukit hijau bergelombang
    for (let x = 0; x < L.w; x++) {
      const t = amp * (0.55 + 0.3 * Math.sin(x / per + seed) + 0.15 * Math.sin(x / (per * 0.4) + seed * 2)), atas = Math.floor(yDasar - t);
      for (let y = atas; y < yDasar; y++) L.px(x, y, y - atas < 2 ? a : (hash(x * 3 + y * 7 + seed) < 0.1 ? a : (x + y) % 9 === 0 ? c2 : b2));
    }
  }
  function atap(L, x, y, w, t, ca, cb) {
    for (let r = 0; r < t; r++) {
      const ww = 2 + Math.floor(r * (w - 2) / (t - 1)), l = x + Math.floor((w - ww) / 2);
      L.kotak(l, y + r, ww, 1, ca); L.kotak(l + Math.floor(ww / 2), y + r, Math.ceil(ww / 2), 1, cb); L.px(l, y + r, "o"); L.px(l + ww - 1, y + r, "o");
    }
    L.kotak(x, y + t, w, 1, "o");
  }
  function jendela(L, x, y) { L.kotak(x, y, 5, 6, "k"); L.kotak(x + 1, y + 1, 3, 4, "y"); L.px(x + 2, y + 1, "c"); L.kotak(x + 2, y + 1, 1, 4, "A"); }
  function rumahKota(L, x, gy, tipe) {
    if (tipe === 0) { // rumah dua lantai rangka kayu
      L.kotak(x, gy - 22, 28, 22, "c"); L.kotak(x, gy - 22, 28, 1, "o"); L.kotak(x, gy - 1, 28, 1, "o");
      [0, 9, 18, 27].forEach((i) => L.kotak(x + i, gy - 22, 1, 22, "K")); L.kotak(x, gy - 12, 28, 1, "K");
      for (let i = 0; i < 6; i++) { L.px(x + 1 + i, gy - 21 + i, "K"); L.px(x + 10 + i, gy - 11 + i, "K"); }
      jendela(L, x + 3, gy - 19); jendela(L, x + 20, gy - 19); jendela(L, x + 20, gy - 9);
      L.kotak(x + 11, gy - 9, 7, 9, "K"); L.kotak(x + 12, gy - 8, 5, 8, "k"); L.px(x + 15, gy - 4, "y");
      atap(L, x - 3, gy - 38, 34, 16, "r", "R"); L.kotak(x + 21, gy - 41, 4, 7, "m"); L.kotak(x + 21, gy - 41, 4, 1, "o");
    } else if (tipe === 1) { // penginapan lebar beratap batu
      L.kotak(x, gy - 18, 38, 18, "c"); L.kotak(x, gy - 18, 38, 1, "o"); L.kotak(x, gy - 1, 38, 1, "o");
      [0, 12, 25, 37].forEach((i) => L.kotak(x + i, gy - 18, 1, 18, "K")); L.kotak(x, gy - 9, 38, 1, "K");
      jendela(L, x + 3, gy - 15); jendela(L, x + 28, gy - 15); jendela(L, x + 3, gy - 7 - 1 + 0);
      L.kotak(x + 15, gy - 12, 8, 12, "K"); L.kotak(x + 16, gy - 11, 6, 11, "k"); L.px(x + 21, gy - 5, "y");
      atap(L, x - 3, gy - 31, 44, 13, "B", "p");
      L.kotak(x + 40, gy - 16, 1, 8, "k"); L.kotak(x + 41, gy - 16, 7, 6, "k"); L.kotak(x + 43, gy - 14, 3, 1, "y"); L.kotak(x + 43, gy - 12, 3, 1, "c");
    } else { // pondok kecil dengan cerobong dan asap
      L.kotak(x, gy - 14, 22, 14, "c"); L.kotak(x, gy - 14, 22, 1, "o"); L.kotak(x, gy - 1, 22, 1, "o");
      [0, 11, 21].forEach((i) => L.kotak(x + i, gy - 14, 1, 14, "K")); jendela(L, x + 3, gy - 11);
      L.kotak(x + 13, gy - 8, 6, 8, "K"); L.kotak(x + 14, gy - 7, 4, 7, "k");
      atap(L, x - 2, gy - 24, 26, 10, "a", "A"); L.kotak(x + 15, gy - 30, 4, 7, "m");
      [[17, 33], [19, 37], [17, 41]].forEach(([dx, dy]) => L.kotak(x + dx, gy - dy, 3, 2, "C"));
    }
  }
  function lapak(L, x, gy) { // lapak pasar beratap kain bergaris
    L.kotak(x, gy - 16, 1, 16, "k"); L.kotak(x + 19, gy - 16, 1, 16, "k");
    for (let i = 0; i < 20; i++) L.kotak(x + i, gy - 18 + (i % 2 ? 0 : 0), 1, 5, Math.floor(i / 3) % 2 ? "c" : "r");
    L.kotak(x - 1, gy - 13, 22, 1, "o"); L.kotak(x + 1, gy - 7, 18, 3, "k"); L.kotak(x + 1, gy - 7, 18, 1, "S");
    [[3, "a"], [6, "g"], [9, "y"], [12, "a"], [15, "g"]].forEach(([dx, c]) => L.kotak(x + dx, gy - 9, 2, 2, c)); L.kotak(x + 2, gy - 4, 16, 4, "K");
  }
  function sumur(L, x, gy) {
    L.kotak(x, gy - 8, 12, 8, "m"); L.kotak(x, gy - 8, 12, 2, "c"); L.kotak(x + 8, gy - 8, 4, 8, "M"); L.kotak(x + 2, gy - 6, 8, 1, "o");
    L.kotak(x + 1, gy - 16, 1, 8, "k"); L.kotak(x + 10, gy - 16, 1, 8, "k"); atap(L, x - 1, gy - 20, 14, 4, "r", "R"); L.kotak(x + 5, gy - 15, 1, 6, "c");
  }
  function raksenjata(L, x, gy) {
    L.kotak(x, gy - 18, 2, 18, "k"); L.kotak(x + 18, gy - 18, 2, 18, "k");
    L.kotak(x, gy - 17, 20, 2, "k"); L.kotak(x, gy - 8, 20, 2, "k");
    L.kotak(x + 4, gy - 22, 1, 16, "m"); L.kotak(x + 3, gy - 11, 3, 1, "y"); L.kotak(x + 4, gy - 10, 1, 2, "k");
    L.kotak(x + 9, gy - 21, 1, 20, "k"); L.kotak(x + 10, gy - 21, 4, 4, "m"); L.px(x + 10, gy - 21, "c");
    L.kotak(x + 15, gy - 24, 1, 22, "k"); L.kotak(x + 15, gy - 26, 1, 2, "m");
  }
  function balok(L, x, y, w) { // kayu tempat duduk, 6 kotak tinggi
    L.kotak(x, y - 1, w, 1, "o");
    L.kotak(x, y, w, 6, "k"); L.kotak(x, y, w, 1, "S"); L.kotak(x, y + 5, w, 1, "K");
    for (let i = 8; i < w - 6; i += 7) { L.px(x + i, y + 2, "K"); L.px(x + i + 1, y + 3, "K"); L.px(x + i + 3, y + 2, "S"); }
    [x, x + w - 2].forEach((ex) => { L.kotak(ex, y, 2, 6, "S"); L.px(ex + (ex === x ? 0 : 1), y + 3, "K"); });
  }

  // ---------- Adegan Beranda ----------
  const G = 14, H = 94, HF = 130, GF = 28, GAMBAR_KAKI = TINGGI - 4; // GAMBAR_KAKI: baris tempat telapak sepatu
  const DUDUK = [   // duduk di balok mengelilingi api unggun: [geser x, spesifikasi]
    [-100, { kulit: "#b87a4f", rambut: "#5a3a22", baju: "#e8833a", aksen: "#6b4a2f", mata: "#4a3320", senjata: ["kapak"] }],                                  // petarung
    [-62, { kulit: "#d9a37a", rambut: "#8a8f98", baju: "#8a8f98", aksen: "#f6c453", topi: "helm", senjata: ["perisai", "pedang"], jubah: "#8c2f39", mata: "#3b6a98" }], // tanker
    [62, { kulit: "#c68a5a", rambut: "#2b1c12", baju: "#8c2f39", aksen: "#6b4a2f", topi: "tudung", senjata: ["tongkat"], mata: "#4a3320" }],                  // tokoh utama kita
    [100, { kulit: "#e0b08a", rambut: "#f3e9d2", baju: "#5a8fc4", aksen: "#3f6a98", topi: "penyihir", senjata: ["tongkat"], mata: "#8c2f39" }],                // penyihir
  ];
  const BELAKANG = [ // berdiri di belakang
    [-119, { kulit: "#c08a62", rambut: "#2d4d33", baju: "#3f6b45", aksen: "#6b4a2f", topi: "tudung", senjata: ["busur"], mata: "#2d4d33" }],                  // pemanah
    [-81, { kulit: "#e8c19a", rambut: "#f6c453", baju: "#f3e9d2", aksen: "#3f6b45", jubah: "#cbbf9f", mata: "#3f6b45" }],                                    // penyembuh
    [81, { kulit: "#a8774f", rambut: "#16303a", baju: "#234a52", aksen: "#8c2f39", topi: "tudung", senjata: ["belati"], mata: "#e8833a" }],                  // pencuri
    [119, { kulit: "#b5835a", rambut: "#e8833a", baju: "#c89a2e", aksen: "#6b4a2f", mata: "#2d4d33" }],                                                      // penjinak monster
  ];

  function lidah(L, x, dasar, w, h, c, goyang) { // satu lidah api: segitiga melengkung yang meruncing ke atas
    for (let dy = 0; dy < h; dy++) {
      const lebar = Math.max(1, Math.round(w * Math.pow(1 - dy / h, 0.75))), geser = Math.round(Math.sin(goyang + dy * 0.28) * 2.2 * (dy / h));
      L.kotak(x - Math.floor(lebar / 2) + geser, dasar - dy, lebar, 1, c);
    }
  }
  function api(L, x, gy, t) {
    [[-15, "m"], [-9, "M"], [9, "m"], [15, "M"]].forEach(([dx, c]) => L.kotak(x + dx - 4, gy - 4, 8, 4, c));       // batu mengelilingi
    L.kotak(x - 13, gy - 5, 26, 4, "o"); L.kotak(x - 12, gy - 6, 24, 4, "k"); L.kotak(x - 12, gy - 6, 24, 1, "S");     // kayu bakar bersilang
    L.kotak(x - 9, gy - 8, 18, 3, "K"); L.kotak(x - 9, gy - 8, 18, 1, "k");
    const g = t * 1.3; lidah(L, x, gy - 8, 20, 17 + (t % 3), "a", g); lidah(L, x - 4, gy - 8, 10, 12, "A", g + 1); lidah(L, x + 5, gy - 8, 9, 10, "a", g + 2);
    lidah(L, x, gy - 8, 13, 12 + (t % 2), "y", g + 0.5); lidah(L, x, gy - 8, 6, 8, "c", g);
    if (t % 2) L.px(x + 6, gy - 28, "y"); else L.px(x - 7, gy - 26, "y");
  }
  function slime(L, x, gy, t, ramp3) { // slime prosedural: tubuh bulat berkilau, bergerak memantul
    const squish = t % 2, tinggi = 12 - squish * 2, lebar = 20 + squish * 3;
    for (let y = 0; y < tinggi; y++) for (let i = 0; i < lebar; i++) {
      const dx = (i - lebar / 2 + 0.5) / (lebar / 2), dy = (y - tinggi + 1) / tinggi, d = dx * dx + dy * dy * 1.0;
      if (d > 1) continue; const t2 = -dx * 0.5 + dy * 0.8;
      L.px(x + i, gy - tinggi + y, t2 > 0.7 ? ramp3[3] : t2 > 0.1 ? ramp3[2] : t2 > -0.5 ? ramp3[1] : ramp3[0]);
    }
    L.kotak(x + 5, gy - tinggi + 4, 2, 3, 1); L.kotak(x + lebar - 8, gy - tinggi + 4, 2, 3, 1); L.px(x + 5, gy - tinggi + 4, warna("#f3e9d2")); L.px(x + lebar - 8, gy - tinggi + 4, warna("#f3e9d2"));
    L.kotak(x + 8, gy - tinggi + 8, 4, 1, 1);
  }
  function balokDuduk(L, x, y, w) { // kayu gelondongan besar, 13 kotak tinggi
    L.kotak(x, y - 1, w, 1, 1); L.kotak(x, y, w, 13, "k"); L.kotak(x, y, w, 2, "S"); L.kotak(x, y + 11, w, 2, "K"); L.kotak(x, y + 13, w, 1, 1);
    for (let i = 12; i < w - 12; i += 11) { L.kotak(x + i, y + 4, 1, 3, "K"); L.kotak(x + i + 3, y + 7, 1, 3, "K"); L.px(x + i + 6, y + 3, "S"); }
    [x, x + w - 6].forEach((ex, k) => { elips(L, ex + 3, y + 6.5, 3.4, 6.5, ramp("#9c6a42")); elips(L, ex + 3, y + 6.5, 1.5, 3, ramp("#6b4a2f")); });
  }

  function gambarDepan(L, t) {
    const ox = Math.floor(L.w / 2), gy = H - G;
    L.kotak(0, gy, L.w, G, "d"); L.kotak(0, gy, L.w, 3, "g"); L.kotak(0, gy, L.w, 1, "u"); L.kotak(0, gy + 3, L.w, 1, "G");
    for (let x = 0; x < L.w; x += 3) { const n = hash(x * 17); if (n < 0.25) L.px(x, gy - 1 - (x % 2), "g"); if (n > 0.8) L.px(x, gy + 6 + (x % 5), "M"); }
    for (let x = ox - 150; x < ox + 150; x++) { const h = Math.round(5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - ox) / 150, 2)))); for (let y = 0; y < h; y++) L.px(x, gy + 1 + y, hash(x * 3 + y) < 0.15 ? "S" : "K"); }   // tanah lapang berkemah
    tenda(L, ox - 188, gy + 2, "c", "r", 1.8); tenda(L, ox + 140, gy + 2, "y", "a", 1.6);
    BELAKANG.forEach(([dx, a], i) => { const S = ambilTokoh("b" + i, a), hop = ((t + i) % 4 === 0) ? -1 : 0; tempel(L, S, ox + dx - 18, gy - 12 - GAMBAR_KAKI + hop); });
    api(L, ox, gy, t);
    DUDUK.forEach(([dx, a], i) => { const S = ambilTokoh("d" + i, a), hop = ((t + i) % 4 === 1) ? -1 : 0; tempel(L, S, ox + dx - 18, gy - GAMBAR_KAKI + hop + 4); });
    balokDuduk(L, ox - 124, gy - 12, 92); balokDuduk(L, ox + 32, gy - 12, 92);
    slime(L, ox - 52, gy + 1, t, ramp("#3f6b45")); slime(L, ox + 30, gy + 1, t + 1, ramp("#5a8fc4"));
  }

  function gambarJauh(L) { // lembah pegunungan: satu gunung besar, bukit, hutan, padang rumput, perkemahan, dan kota kecil
    const fx = Math.floor(L.w / 2), fy = HF - GF, lebar = L.w >= 450;
    gunung(L, fy - 18, 30, 5, { gelap: "q", sedang: "w", terang: "w", salju: "C", bayangan: "M" }, false);          // barisan jauh yang rendah dan berkabut
    gunungUtama(L, lebar ? fx - 150 : fx - 14, fy - 6, 88);                                                          // gunung utama
    bukit(L, fy + 2, 30, 38, 1.3, "g", "G", "v");                                                                   // bukit hijau di depan gunung
    for (let x = 4, n = 0; x < L.w; x += 6 + (n * 5) % 7, n++) {                                                     // hutan cemara di lereng bawah
      const bawah = fy - 8 + Math.round(8 * Math.sin(n * 0.7)); cemara(L, x, bawah + 4, 6 + (n % 4) * 2);
    }
    bukit(L, fy + 6, 14, 26, 4.1, "u", "g", "v");                                                                    // padang rumput di depan
    L.kotak(0, fy, L.w, GF, "g"); L.kotak(0, fy, L.w, 2, "u");
    for (let x = 0; x < L.w; x += 3) { const n = hash(x * 11); if (n < 0.3) L.px(x, fy + 2 + Math.floor(n * 20), "u"); if (n > 0.93) L.px(x, fy - 1, ["c", "y", "a", "r"][x % 4]); if (n > 0.5 && n < 0.58) L.px(x, fy + 5 + (x % 9), "v"); }
    L.kotak(0, fy + GF - 8, L.w, 8, "d");                                                                            // tepi tanah gelap di bagian bawah
    const pohonSebar = (dari, sampai, ruang) => {
      for (let x = dari, n = 0; x < sampai; x += 15 + (n * 7) % 12, n++) {
        if (ruang && ruang(x)) continue; if (n % 3 === 0) bulat(L, x, fy, 6 + (n % 3)); else cemara(L, x, fy, 10 + (n % 4) * 2);
      }
    };
    if (lebar) {
      pohonSebar(8, L.w - 8, (x) => x > fx - 105 && x < fx + 232);
      raksenjata(L, fx - 112, fy);
      rumahKota(L, fx + 142, fy, 0); rumahKota(L, fx + 176, fy, 2); rumahKota(L, fx + 208, fy, 1); sumur(L, fx + 128, fy); lapak(L, fx + 256, fy);
    } else {
      pohonSebar(4, L.w - 4, (x) => x > fx - 90 && x < fx + 96);
      raksenjata(L, fx - 26, fy);
      rumahKota(L, fx + 4, fy, 0); rumahKota(L, fx + 36, fy, 2); lapak(L, fx + 60, fy);
    }
  }

  // ---------- Pemasangan ke halaman ----------
  function pasang(nama) {
    const scene = document.querySelector(".scene");
    if (!scene || nama !== "beranda") return;
    const wadah = document.createElement("div"); wadah.className = "dunia-bawah"; wadah.setAttribute("aria-hidden", "true");
    const cJauh = document.createElement("canvas"), cDepan = document.createElement("canvas");
    cJauh.className = "dunia-jauh"; wadah.appendChild(cDepan); scene.append(cJauh, wadah);
    let t = 0, depan, skala;

    function tampil(papan, kanvas, sk) {
      kanvas.width = papan.w; kanvas.height = papan.h;
      const g = kanvas.getContext("2d"), img = g.createImageData(papan.w, papan.h);
      for (let i = 0; i < papan.p.length; i++) {
        const k = papan.p[i]; if (!k) continue;
        const hex = PAL[k], o = i * 4;
        img.data[o] = parseInt(hex.slice(1, 3), 16); img.data[o + 1] = parseInt(hex.slice(3, 5), 16);
        img.data[o + 2] = parseInt(hex.slice(5, 7), 16); img.data[o + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      kanvas.style.width = papan.w * sk + "px"; kanvas.style.height = papan.h * sk + "px";
    }
    function ukur() {
      const vw = scene.clientWidth; skala = vw < 640 ? 1 : 2;
      const jauh = new Papan(Math.ceil(vw / 2), HF);
      depan = new Papan(Math.ceil(vw / skala), H);
      gambarJauh(jauh); tampil(jauh, cJauh, 2);
      cJauh.style.bottom = G * skala - 20 + "px";
      wadah.style.height = H * skala + "px"; cDepan.style.bottom = "0px";
      gambar();
    }
    function gambar() { depan.p.fill(0); gambarDepan(depan, t); tampil(depan, cDepan, skala); }
    ukur();
    let timer;
    addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(ukur, 150); });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { t++; gambar(); }, 250);
  }

  return { Papan, warna, gambarJauh, gambarDepan, pasang, PAL, G, H, HF, DUDUK, BELAKANG };
})();

if (typeof document !== "undefined") {
  const adegan = document.querySelector("[data-adegan]");
  if (adegan) DUNIA.pasang(adegan.dataset.adegan);
}
if (typeof module !== "undefined") module.exports = DUNIA;