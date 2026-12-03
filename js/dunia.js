// ===== Mesin dunia pixel: karakter rakitan, monster, bangunan, dan adegan di dasar halaman =====
// Semua gambar dibuat dari kode. Tiap huruf = satu kotak warna (palet yang sama dengan situs).
const DUNIA = (function () {
  // o garis tepi, s kulit, k kayu, m batu/logam, y cahaya, c krem, r marun, g lumut, a api, b biru langit, d hijau malam
  const PAL = ["", "#0f1f2e", "#c68a5a", "#6b4a2f", "#8a8f98", "#f6c453", "#f3e9d2", "#8c2f39", "#3f6b45", "#e8833a", "#5a8fc4", "#1d3b3a"];
  const IDX = { o: 1, s: 2, k: 3, m: 4, y: 5, c: 6, r: 7, g: 8, a: 9, b: 10, d: 11 };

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

  // ---------- Karakter rakitan (badan 12 kotak, ditambah ruang untuk senjata) ----------
  // 1 = baju, 2 = aksen (sabuk/topi), h = rambut/tudung, s = kulit
  const BADAN = [
    "...oooooo...", "..ohhhhhho..", "..ohssssho..", "..osossoso..", "...osssso...",
    "..oo1111oo..", ".o11111111o.", ".o11222211o.", ".oo111111oo.", "..o111111o..",
    "..o11oo11o..", "..okk..kko..", "..ooo..ooo..",
  ];
  const TOPI_PENYIHIR = ["......oo....", ".....o22o...", "....o2222o..", "...o222222o."];

  function rakit(o) {
    let rows = BADAN.map((r) => "..." + r + "...");
    let off = 0;
    if (o.topi === "penyihir") {
      rows = TOPI_PENYIHIR.map((r) => "..." + r + "...").concat(rows);
      off = 4; rows[off] = "...o22222222o...";
    }
    const put = (r, c, ch) => { if (r >= 0 && r < rows.length) rows[r] = rows[r].slice(0, c) + ch + rows[r].slice(c + 1); };
    const s = o.senjata || [];
    if (s.includes("tongkat")) {
      for (let r = off + 1; r <= off + 11; r++) put(r, 2, "k");
      put(off, 2, "y"); put(off + 7, 3, "k");
    }
    if (s.includes("perisai")) {
      for (let r = off + 6; r <= off + 10; r++) for (let c = 1; c <= 3; c++) put(r, c, "m");
      put(off + 8, 2, "y");
    }
    if (s.includes("pedang")) {
      for (let r = off + 2; r <= off + 8; r++) put(r, 15, "m");
      put(off + 2, 15, "c"); put(off + 9, 14, "y"); put(off + 9, 15, "y"); put(off + 9, 16, "y"); put(off + 10, 15, "k"); put(off + 7, 14, "k");
    }
    if (s.includes("kapak")) {
      for (let r = off + 3; r <= off + 10; r++) put(r, 15, "k");
      [[3, 16], [3, 17], [4, 16], [4, 17], [5, 16]].forEach(([r, c]) => put(off + r, c, "m"));
      put(off + 7, 14, "k");
    }
    return { grid: rows, peta: { 1: o.baju, 2: o.aksen, h: o.rambut, s: o.kulit || "s" } };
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

  // ---------- Bangunan dan pernak-pernik (digambar dengan kotak) ----------
  function rumah(L, x, gy) { // rumah penginapan / guild, 44 lebar
    L.kotak(x, gy - 24, 44, 24, "k");
    for (let i = 0; i < 44; i += 8) L.kotak(x + i, gy - 24, 1, 24, "o");
    L.kotak(x, gy - 24, 44, 1, "o"); L.kotak(x, gy - 1, 44, 1, "o");
    for (let i = 0; i < 8; i++) L.kotak(x - 3 + i * 3, gy - 24 - (i + 1) * 3, 50 - i * 6, 3, "r");
    L.kotak(x - 3, gy - 25, 50, 1, "o");
    L.kotak(x + 17, gy - 17, 10, 17, "o"); L.kotak(x + 19, gy - 15, 6, 15, "d"); L.kotak(x + 24, gy - 8, 1, 2, "y");
    [[x + 4, gy - 19], [x + 32, gy - 19]].forEach(([wx, wy]) => {
      L.kotak(wx, wy, 8, 8, "o"); L.kotak(wx + 1, wy + 1, 6, 6, "y"); L.kotak(wx + 3, wy + 1, 1, 6, "o"); L.kotak(wx + 1, wy + 3, 6, 1, "o");
    });
    L.kotak(x + 36, gy - 30, 5, 8, "m"); L.kotak(x + 36, gy - 30, 5, 1, "o"); // cerobong
    L.kotak(x + 44, gy - 20, 1, 6, "k"); L.kotak(x + 45, gy - 20, 6, 5, "k"); L.kotak(x + 47, gy - 18, 3, 1, "c"); // papan nama
  }
  function tenda(L, x, gy) { // tenda, 32 lebar x 20 tinggi
    for (let i = 0; i < 20; i++) {
      const w = 2 + Math.floor(i * 30 / 19), l = x + 16 - Math.floor(w / 2);
      L.kotak(l, gy - 20 + i, w, 1, i % 6 < 3 ? "c" : "r"); L.px(l, gy - 20 + i, "o"); L.px(l + w - 1, gy - 20 + i, "o");
    }
    for (let i = 8; i < 20; i++) { const w = 2 + Math.floor((i - 8) * 9 / 11); L.kotak(x + 16 - Math.floor(w / 2), gy - 20 + i, w, 1, "o"); }
    L.kotak(x + 15, gy - 24, 2, 4, "k"); L.kotak(x + 17, gy - 24, 4, 2, "r");
  }
  function raksenjata(L, x, gy) { // tempat senjata, 20 lebar x 22 tinggi
    L.kotak(x, gy - 18, 2, 18, "k"); L.kotak(x + 18, gy - 18, 2, 18, "k");
    L.kotak(x, gy - 17, 20, 2, "k"); L.kotak(x, gy - 8, 20, 2, "k");
    L.kotak(x + 4, gy - 22, 1, 16, "m"); L.kotak(x + 3, gy - 11, 3, 1, "y"); L.kotak(x + 4, gy - 10, 1, 2, "k");          // pedang
    L.kotak(x + 9, gy - 21, 1, 20, "k"); L.kotak(x + 10, gy - 21, 4, 4, "m"); L.px(x + 10, gy - 21, "c");                // kapak
    L.kotak(x + 15, gy - 24, 1, 22, "k"); L.kotak(x + 15, gy - 26, 1, 2, "m");                                            // tombak
  }
  function pohon(L, x, gy, h) {
    L.kotak(x + 3, gy - 4, 2, 4, "k");
    for (let i = 0; i < 3; i++) L.kotak(x + i, gy - 4 - (i + 1) * h, 8 - i * 2, h, i % 2 ? "g" : "d");
  }
  function rumput(L, gy, w, h) {
    L.kotak(0, gy, w, h - gy, "d"); L.kotak(0, gy, w, 3, "g");
    for (let x = 0; x < w; x += 6) { L.px(x + (x * 7) % 5, gy - 1, "g"); L.px(x + 2, gy + 4 + (x * 3) % 5, "m"); }
  }

  // ---------- Adegan Beranda ----------
  const G = 10, H = 34, HF = 80, GF = 28;
  const REGU = [
    { baju: "g", aksen: "k", rambut: "k" },                                                   // penjinak monster
    { baju: "m", aksen: "y", rambut: "m", senjata: ["perisai", "pedang"] },                   // tanker
    { baju: "a", aksen: "k", rambut: "k", senjata: ["kapak"] },                               // petarung
    null,                                                                                     // api unggun
    { baju: "r", aksen: "k", rambut: "r", senjata: ["tongkat"] },                             // tokoh utama kita
    { baju: "b", aksen: "y", rambut: "c", topi: "penyihir", senjata: ["tongkat"] },           // penyihir
    { baju: "c", aksen: "g", rambut: "y", senjata: ["tongkat"] },                             // penyembuh
  ];

  function gambarBeranda(depan, jauh, t) {
    const cx = Math.floor(depan.w / 2), gy = H - G;
    rumput(depan, gy, depan.w, H);
    // regu mengelilingi api unggun: slime, lalu 7 slot. Lebar tiap slot 14 kotak
    const mulai = cx - 54;
    depan.sprite(SLIME[t % 2], mulai, gy - 8 + (t % 2 ? 0 : -1), { g: "g" });
    REGU.forEach((a, i) => {
      const x = mulai + 14 + i * 14 - (i > 3 ? 4 : 0);
      if (!a) { depan.sprite(API[t % 3], x - 1, gy - 9, {}); return; }
      const r = rakit(a), hop = ((t + i) % 4 === 0) ? -1 : 0;
      depan.sprite(r.grid, x - 3, gy - r.grid.length + hop, r.peta);
    });

    // latar jauh (separuh ukuran): tenda, rumah penginapan, tempat senjata, pepohonan
    const fx = Math.floor(jauh.w / 2), fy = HF - GF;
    jauh.kotak(0, fy, jauh.w, GF, "d"); jauh.kotak(0, fy, jauh.w, 2, "g");
    for (let x = 4, n = 0; x < jauh.w - 10; x += 15 + (n * 7) % 9, n++) {
      if (x > fx - 82 && x < fx + 62) continue;
      pohon(jauh, x, fy, 3 + (n % 2));
    }
    tenda(jauh, fx - 76, fy); raksenjata(jauh, fx - 38, fy); rumah(jauh, fx + 10, fy);
  }

  // ---------- Pemasangan ke halaman ----------
  function pasang(nama) {
    const scene = document.querySelector(".scene");
    if (!scene || nama !== "beranda") return;
    const wadah = document.createElement("div"); wadah.className = "dunia-bawah"; wadah.setAttribute("aria-hidden", "true");
    const cJauh = document.createElement("canvas"), cDepan = document.createElement("canvas");
    wadah.append(cJauh, cDepan); scene.appendChild(wadah);
    let t = 0, papanDepan, papanJauh, skala;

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
      papanDepan = new Papan(Math.ceil(vw / skala), H); papanJauh = new Papan(Math.ceil(vw / 2), HF);
      const naik = G * skala - 20, tinggiJauh = HF * 2;
      wadah.style.height = Math.max(H * skala, tinggiJauh + naik) + "px";
      cJauh.style.bottom = naik + "px"; cDepan.style.bottom = "0px";
      gambar();
    }
    function gambar() {
      papanDepan.p.fill(0); papanJauh.p.fill(0);
      gambarBeranda(papanDepan, papanJauh, t);
      tampil(papanJauh, cJauh, 2); tampil(papanDepan, cDepan, skala);
    }
    ukur();
    let timer;
    addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(ukur, 150); });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { t++; gambar(); }, 250);
  }

  return { Papan, rakit, gambarBeranda, pasang, PAL, H, HF };
})();

if (typeof document !== "undefined") {
  const adegan = document.querySelector("[data-adegan]");
  if (adegan) DUNIA.pasang(adegan.dataset.adegan);
}
if (typeof module !== "undefined") module.exports = DUNIA;