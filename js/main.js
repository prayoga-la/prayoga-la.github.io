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
for (let i = 0; i < 28; i++) {
  const b = document.createElement("div");
  b.className = "star";
  b.style.left = Math.random() * 100 + "%";
  b.style.top = Math.random() * 55 + "%";
  langit.appendChild(b);
}

// ===== 3. Teks dialog yang muncul huruf demi huruf =====
const dialog = document.getElementById("dialog");
let timer;
function ketik(teks) {
  clearInterval(timer);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { dialog.textContent = teks; return; }
  dialog.textContent = "";
  let i = 0;
  timer = setInterval(() => {
    dialog.textContent += teks[i++];
    if (i >= teks.length) clearInterval(timer);
  }, 35);
}
ketik("Halo, pengelana! Aku Prayoga. Duduklah, api unggunnya masih hangat. Mau ke mana malam ini?");

// ===== 4. Ruangan yang belum jadi =====
document.querySelectorAll("a[data-soon]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    ketik(`Ruang "${a.textContent}" masih dibangun. Mampir lagi nanti ya!`);
  });
});