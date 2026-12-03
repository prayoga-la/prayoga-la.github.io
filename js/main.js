// ===== 1. Karakter pixel: digambar dari "peta huruf" =====
// Tiap huruf = satu kotak warna. Titik (.) = kosong. Mau ubah karakter? Ganti huruf di sini.
const SPRITE = [
  "....oooooo....",
  "...orrrrrro...",
  ".yorrrrrrrro..",
  ".korrrrrrrro..",
  ".korssssssro..",
  ".korsossosro..",
  ".kooorssssroo.",
  ".kooorrrrrroo.",
  ".korrrrrrrrrro",
  ".korrkrrrrkrro",
  ".korrkrrrrkrro",
  ".korrrrrrrrrro",
  ".korrrrrrrrrro",
  ".ko.oorrrroo..",
  ".k..okkookko..",
  ".k..okkookko..",
  ".k..oooooooo..",
];
const WARNA = {
  o: "#0f1f2e", // garis tepi (biru malam)
  r: "#8c2f39", // jubah (marun)
  s: "#c68a5a", // kulit (warna tambahan khusus karakter)
  k: "#6b4a2f", // tongkat, ransel, sepatu (kayu)
  y: "#f6c453", // ujung tongkat (kuning cahaya)
};
function gambarAvatar(canvas, skala = 8) {
  const ctx = canvas.getContext("2d");
  canvas.width = SPRITE[0].length * skala;
  canvas.height = SPRITE.length * skala;
  SPRITE.forEach((baris, y) => [...baris].forEach((huruf, x) => {
    if (WARNA[huruf]) { ctx.fillStyle = WARNA[huruf]; ctx.fillRect(x * skala, y * skala, skala, skala); }
  }));
}
gambarAvatar(document.getElementById("avatar"));

// ===== 2. Bintang acak di langit =====
const langit = document.getElementById("sky");
if (langit) for (let i = 0; i < 28; i++) {
  const b = document.createElement("div");
  b.className = "star";
  b.style.left = Math.random() * 100 + "%";
  b.style.top = Math.random() * 55 + "%";
  langit.appendChild(b);
}

// ===== 3. Teks dialog yang muncul huruf demi huruf =====
// Kalau kotak dialog punya data-teks="kalimat 1|kalimat 2|...", ketuk kotaknya untuk lanjut.
// Kalau tidak punya (seperti di Beranda), dipakai sapaan bawaan di bawah.
const dialog = document.getElementById("dialog");
const SAPAAN = "Halo, pengelana! Aku Prayoga. Duduklah, api unggunnya masih hangat. Mau ke mana malam ini?";
const halaman = (dialog.dataset.teks || SAPAAN).split("|");
let nomor = 0, timer, teksPenuh = "", sedangMengetik = false;

function ketik(teks) {
  clearInterval(timer);
  teksPenuh = teks;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { dialog.textContent = teks; sedangMengetik = false; return; }
  dialog.textContent = "";
  sedangMengetik = true;
  let i = 0;
  timer = setInterval(() => {
    dialog.textContent += teks[i++];
    if (i >= teks.length) { clearInterval(timer); sedangMengetik = false; }
  }, 35);
}
function tampilkan() {
  ketik(halaman[nomor]);
  dialog.classList.toggle("ada-lanjut", nomor < halaman.length - 1);
}
function lanjut() {
  if (sedangMengetik) { clearInterval(timer); dialog.textContent = teksPenuh; sedangMengetik = false; return; }
  if (nomor < halaman.length - 1) { nomor++; tampilkan(); }
}
dialog.addEventListener("click", lanjut);
dialog.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); lanjut(); } });
tampilkan();

// ===== 4. Ruangan yang belum jadi =====
document.querySelectorAll("a[data-soon]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    nomor = 0; dialog.classList.remove("ada-lanjut");
    ketik(`Ruang "${a.textContent}" masih dibangun. Mampir lagi nanti ya!`);
  });
});


// ===== 5. Api unggun pixel (3 bingkai bergantian) =====
const API_BINGKAI = [["................", ".......a........", "......aa........", "......aaa..a....", "..a..aaya.aa....", "..aa.aayaaaa.a..", "..aaayyyyaaaaa..", "...aayyyyyaaa...", "...ayyycyyyya...", "....ayycccyya...", "....aayyccyaa...", "....kkkkkkkk....", "..bkkkkkkkkkkb..", ".bbbkkokkokkbbb.", ".bobbbbbbbbbobb."], ["................", "........a.......", "........aa......", "....a..aaa......", "....aa.ayaa.....", "..a.aaaayaaa....", "..aaaayyyyaaaa..", "...aayyyyyyaa...", "...ayyyccyyya...", "....ayyccccya...", "....aayyccyaa...", "....kkkkkkkk....", "..bkkkkkkkkkkb..", ".bbbkkokkokkbbb.", ".bobbbbbbbbbobb."], ["................", "......a.........", ".....aa.....a...", "....aaa....aa...", "...aaya...aaa...", "..aaayaaa.aaa...", "..aaayyyyaaaa...", "...aayyyyyaaa...", "...ayyyycyyya...", "....ayyccyya....", "....aayyccyaa...", "....kkkkkkkk....", "..bkkkkkkkkkkb..", ".bbbkkokkokkbbb.", ".bobbbbbbbbbobb."]];
const WARNA_API = { a: "#e8833a", y: "#f6c453", c: "#f3e9d2", k: "#6b4a2f", o: "#0f1f2e", b: "#8a8f98" };
document.querySelectorAll(".fire").forEach((wadah) => {
  const kanvas = document.createElement("canvas");
  const skala = 5;
  kanvas.width = 16 * skala; kanvas.height = API_BINGKAI[0].length * skala;
  const g = kanvas.getContext("2d");
  const gambar = (n) => {
    g.clearRect(0, 0, kanvas.width, kanvas.height);
    API_BINGKAI[n].forEach((baris, y) => [...baris].forEach((h, x) => {
      if (WARNA_API[h]) { g.fillStyle = WARNA_API[h]; g.fillRect(x * skala, y * skala, skala, skala); }
    }));
  };
  gambar(0);
  wadah.replaceChildren(kanvas);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let n = 0;
    setInterval(() => { n = (n + 1) % API_BINGKAI.length; gambar(n); }, 180);
  }
});

// ===== 6. Ketuk karakter untuk menyapa =====
// Kalimat sapaan diambil dari atribut data-sapa di kanvas karakter (dipisah tanda |).
const karakter = document.getElementById("avatar");
if (karakter) {
  const sapaan = (karakter.dataset.sapa || "Halo, teman!").split("|");
  let urutan = 0;
  karakter.setAttribute("role", "button");
  karakter.setAttribute("tabindex", "0");
  karakter.setAttribute("aria-label", "Karakter petualang. Ketuk untuk menyapa.");
  const sapa = () => {
    nomor = halaman.length - 1; dialog.classList.remove("ada-lanjut"); // anggap perkenalan selesai
    ketik(sapaan[urutan % sapaan.length]);
    urutan++;
    karakter.classList.remove("melompat"); void karakter.offsetWidth; karakter.classList.add("melompat");
  };
  karakter.addEventListener("animationend", () => karakter.classList.remove("melompat")); // napas lanjut lagi
  karakter.addEventListener("click", sapa);
  karakter.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sapa(); } });
  const petunjuk = document.createElement("small");
  petunjuk.className = "petunjuk";
  petunjuk.textContent = "Ketuk karakternya untuk menyapa";
  karakter.closest(".camp").insertAdjacentElement("afterend", petunjuk);
}