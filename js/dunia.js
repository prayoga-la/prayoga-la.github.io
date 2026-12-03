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
  function hash(n) { n = Math.imul(n ^ 61, 0x45d9f3b); n = Math.imul(n ^ (n >>> 15), 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }

  // ---------- Karakter rakitan: badan 14 x 18 kotak dengan bayangan, wajah, sabuk, sepatu ----------
  // 1 baju, 3 bayangan baju, 2 aksen, h rambut/tudung, s kulit, S bayangan kulit, k/K sepatu
  const BADAN = [
    "....oooooo....", "...ohhhhhho...", "..ohhhhhhhho..", "..ohhsssshho..", "..ohsossosho..",
    "..ohsossosho..", "..ohssSSssho..", "...ohssssho...", "....oSSSSo....", "..oo111111oo..",
    ".o1111111111o.", ".o1112222111o.", ".oo11111111oo.", "..o22222222o..", "..o111oo111o..",
    "..okkk..kkko..", "..oKKK..KKKo..", "..oooo..oooo..",
  ];
  const TOPI = {
    penyihir: ["......oo......", ".....o22o.....", "....o2222o....", "...o222222o..."],
    helm: [".......rr.....", "....rrrrrr...."],
  };
  function rakit(o) {
    let rows = BADAN.slice(), off = 0;
    if (o.topi && TOPI[o.topi]) { rows = TOPI[o.topi].concat(rows); off = TOPI[o.topi].length; }
    if (o.topi === "penyihir") rows[off] = ".oo22222222oo.";
    rows = rows.map((r) => "..." + r + "...");                       // lebar 20 supaya senjata muat
    const put = (r, c, ch) => { if (r >= 0 && r < rows.length) rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1); };
    const s = o.senjata || [];
    if (s.includes("tongkat")) { for (let r = off; r <= off + 17; r++) put(r, 2, "k"); put(off, 2, "y"); put(off + 1, 2, "y"); put(off + 12, 3, "k"); }
    if (s.includes("perisai")) {
      for (let r = off + 10; r <= off + 15; r++) for (let c = 0; c <= 3; c++) put(r, c, c === 0 || r === off + 15 ? "M" : "m");
      put(off + 12, 1, "y"); put(off + 12, 2, "y"); put(off + 13, 1, "y"); put(off + 13, 2, "y");
    }
    if (s.includes("pedang")) {
      for (let r = off + 5; r <= off + 11; r++) put(r, 17, "m"); put(off + 5, 17, "c");
      put(off + 12, 16, "y"); put(off + 12, 17, "y"); put(off + 12, 18, "y"); put(off + 13, 17, "k");
    }
    if (s.includes("kapak")) {
      for (let r = off + 5; r <= off + 15; r++) put(r, 17, "k"); put(off + 12, 16, "k");
      [[4, 18], [4, 19], [5, 18], [5, 19], [6, 18], [6, 19], [7, 18]].forEach(([r, c]) => put(off + r, c, c === 19 ? "M" : "m"));
    }
    if (s.includes("busur")) {
      put(off + 6, 17, "k"); put(off + 15, 17, "k"); put(off + 12, 16, "k");
      for (let r = off + 7; r <= off + 14; r++) { put(r, 18, "k"); put(r, 17, "c"); }
    }
    if (s.includes("belati")) {
      for (let r = off + 9; r <= off + 11; r++) put(r, 17, "m");
      put(off + 12, 16, "y"); put(off + 12, 17, "y"); put(off + 12, 18, "y"); put(off + 13, 17, "k");
    }
    return { grid: rows, peta: { 1: o.baju, 3: BAYANGAN[o.baju] || "o", 2: o.aksen, h: o.rambut } };
  }

  const SLIME = [
    ["....oooo....", "..oogggggoo.", ".ogggggggggo", ".ogoggggoggo", ".ogggggggggo", ".ogcgggggggo", "..oogggggoo.", "...oooooooo."],
    ["............", "...oooooo...", ".oogggggggoo", "oggoggggoggo", "oggggggggggo", "ogcggggggggo", ".oogggggggoo", "..oooooooooo"],
  ];
  const API = [
    ["....a.....", "...aaa..a.", "..aaaaaa..", ".aayyyaaa.", ".aayccyaa.", "..ayccya..", ".kkkkkkkk.", "mmkkokkkmm", "mommmmmomm"],
    ["....a.....", "..a.aa....", "..aaaaaa..", ".aayyyaaa.", ".aayyccaa.", "..ayccya..", ".kkkkkkkk.", "mmkkokkkmm", "mommmmmomm"],
    [".....a....", "...a.aa...", "..aaaaaa..", ".aaayyyaa.", ".aayccyaa.", "..ayccya..", ".kkkkkkkk.", "mmkkokkkmm", "mommmmmomm"],
  ];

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
  function tenda(L, x, gy) {
    for (let i = 0; i < 20; i++) {
      const w = 2 + Math.floor(i * 30 / 19), l = x + 16 - Math.floor(w / 2);
      L.kotak(l, gy - 20 + i, w, 1, i % 6 < 3 ? "c" : "r"); L.px(l, gy - 20 + i, "o"); L.px(l + w - 1, gy - 20 + i, "o");
    }
    for (let i = 8; i < 20; i++) { const w = 2 + Math.floor((i - 8) * 9 / 11); L.kotak(x + 16 - Math.floor(w / 2), gy - 20 + i, w, 1, "o"); }
    L.kotak(x + 15, gy - 24, 2, 4, "k"); L.kotak(x + 17, gy - 24, 4, 2, "r");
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
  const G = 10, H = 42, HF = 130, GF = 28;
  const DUDUK = [   // duduk di balok mengelilingi api unggun
    [-30, { baju: "a", aksen: "k", rambut: "k", senjata: ["kapak"] }],                                  // petarung
    [-16, { baju: "m", aksen: "y", rambut: "m", topi: "helm", senjata: ["perisai", "pedang"] }],         // tanker
    [14, { baju: "r", aksen: "k", rambut: "r", senjata: ["tongkat"] }],                                 // tokoh utama kita
    [28, { baju: "b", aksen: "y", rambut: "c", topi: "penyihir", senjata: ["tongkat"] }],               // penyihir
  ];
  const BELAKANG = [ // berdiri di belakang
    [-37, { baju: "c", aksen: "g", rambut: "y", senjata: ["tongkat"] }],                                // penyembuh
    [-23, { baju: "g", aksen: "k", rambut: "G", senjata: ["busur"] }],                                  // pemanah
    [21, { baju: "p", aksen: "r", rambut: "p", senjata: ["belati"] }],                                  // pencuri
    [35, { baju: "y", aksen: "k", rambut: "k" }],                                                       // penjinak monster
  ];

  function gambarJauh(L) { // latar jauh (separuh ukuran), digambar sekali
    const fx = Math.floor(L.w / 2), fy = HF - GF, lebar = L.w >= 450; // layar lebar: bangunan digeser keluar dari regu
    gunung(L, fy + 6, 92, 3, { gelap: "q", sedang: "w", terang: "w", salju: "C", bayangan: "M" }, true);
    gunung(L, fy + 4, 46, 11, { gelap: "p", sedang: "d", terang: "q", salju: "C", bayangan: "M" }, false);
    for (let x = 3, n = 0; x < L.w; x += 5 + (n * 3) % 4, n++) cemara(L, x, fy + 2, 5 + (n % 3));       // hutan cemara di kaki gunung
    L.kotak(0, fy, L.w, GF, "d"); L.kotak(0, fy, L.w, 2, "g"); L.kotak(0, fy + 2, L.w, 1, "G");
    for (let x = 6, n = 0; x < L.w - 12; x += 16 + (n * 5) % 11, n++) {
      if (x > fx - (lebar ? 190 : 92) && x < fx + (lebar ? 190 : 64)) continue;
      if (n % 2) bulat(L, x, fy, 6 + (n % 3)); else cemara(L, x, fy, 11 + (n % 4) * 2);
    }
    if (lebar) { tenda(L, fx - 176, fy); raksenjata(L, fx - 136, fy); rumah(L, fx + 124, fy); bulat(L, fx - 200, fy, 8); cemara(L, fx + 176, fy, 15); }
    else { tenda(L, fx - 76, fy); raksenjata(L, fx - 38, fy); rumah(L, fx + 10, fy); bulat(L, fx - 84, fy, 7); cemara(L, fx + 66, fy, 14); }
  }

  function gambarDepan(L, t) {
    const cx = Math.floor(L.w / 2), ox = cx - 10, gy = H - G;
    L.kotak(0, gy, L.w, G, "d"); L.kotak(0, gy, L.w, 2, "g"); L.kotak(0, gy + 2, L.w, 1, "G");
    for (let x = 0; x < L.w; x += 5) { L.px(x + (x * 7) % 4, gy - 1, "g"); if (x % 15 === 0) L.px(x + 1, gy - 2, "u"); L.px(x + 2, gy + 4 + (x * 3) % 5, "M"); }
    L.kotak(ox - 46, gy, 112, 3, "K"); for (let x = ox - 44; x < ox + 64; x += 4) L.px(x, gy + (x % 3), "S");   // tanah lapang tempat berkemah

    BELAKANG.forEach(([dx, a], i) => {
      const r = rakit(a), hop = ((t + i) % 4 === 0) ? -1 : 0;
      L.sprite(r.grid, ox + dx - 3, gy - 7 - r.grid.length + hop, r.peta);
    });
    L.sprite(SLIME[t % 2], ox + 44, gy - 8 + (t % 2 ? 0 : -1), {});
    L.sprite(SLIME[(t + 1) % 2], ox + 57, gy - 8 + ((t + 1) % 2 ? 0 : -1), { g: "b" });
    L.sprite(API[t % 3], ox, gy - 9, {});
    DUDUK.forEach(([dx, a], i) => {
      const r = rakit(a), hop = ((t + i) % 4 === 1) ? -1 : 0;
      L.sprite(r.grid, ox + dx - 3, gy - r.grid.length + hop, r.peta);
    });
    balok(L, ox - 33, gy - 5, 30); balok(L, ox + 13, gy - 5, 30);                      // balok tempat duduk
    L.kotak(ox + 1, gy - 2, 8, 2, "k"); L.kotak(ox + 1, gy - 2, 8, 1, "S"); L.kotak(ox + 3, gy - 3, 5, 1, "K");  // kayu bakar di depan api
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
      const vw = scene.clientWidth; skala = vw < 640 ? 3 : 4;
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

  return { Papan, rakit, gambarJauh, gambarDepan, pasang, PAL, H, HF, DUDUK, BELAKANG };
})();

if (typeof document !== "undefined") {
  const adegan = document.querySelector("[data-adegan]");
  if (adegan) DUNIA.pasang(adegan.dataset.adegan);
}
if (typeof module !== "undefined") module.exports = DUNIA;