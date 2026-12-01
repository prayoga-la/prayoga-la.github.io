// Menggambar rak buku dari daftar BUKU (js/buku.js) dan menampilkan detail saat buku diketuk.
const rak = document.getElementById("rak");
const detail = document.getElementById("detail");
const WARNA_BUKU = ["#8c2f39", "#3f6b45", "#6b4a2f", "#8a8f98", "#e8833a"]; // dari palet

function buatEl(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined) el.textContent = teks;
  return el;
}

function tampilkanDetail(b) {
  detail.replaceChildren();
  detail.append(buatEl("h2", "", b.judul));
  if (b.subjudul) detail.append(buatEl("p", "subjudul", b.subjudul));
  detail.append(buatEl("p", "penulis", b.penulis), buatEl("span", "status", b.status));
  if (b.rating) { // rating hanya tampil kalau diisi
    const rating = buatEl("div", "rating");
    rating.setAttribute("aria-label", `Rating ${b.rating} dari 5`);
    for (let n = 1; n <= 5; n++) rating.append(buatEl("i", n <= b.rating ? "isi" : ""));
    detail.append(rating);
  }
  detail.append(buatEl("p", "", b.catatan || "Catatan menyusul."));
}

BUKU.forEach((b, i) => {
  const tombol = buatEl("button", "buku");
  tombol.type = "button";
  tombol.style.setProperty("--warna", WARNA_BUKU[i % WARNA_BUKU.length]);
  tombol.style.height = 100 + ((i * 37) % 5) * 10 + "px"; // tinggi bervariasi supaya terlihat alami
  tombol.setAttribute("aria-label", `${b.judul}, ${b.penulis}`);
  tombol.addEventListener("click", () => {
    rak.querySelectorAll(".buku").forEach((x) => x.classList.remove("aktif"));
    tombol.classList.add("aktif");
    tampilkanDetail(b);
  });
  rak.append(tombol);
});