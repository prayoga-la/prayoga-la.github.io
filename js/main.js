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