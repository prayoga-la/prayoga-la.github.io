// Menggambar kartu karya dari daftar KARYA (js/karya.js) dan menampilkan detail saat diketuk.
const rakKarya = document.getElementById("kartrid-rak");
const detailKarya = document.getElementById("detail");
const WARNA_KARYA = ["#e8833a", "#3f6b45", "#f6c453", "#8c2f39", "#8a8f98", "#6b4a2f"]; // dari palet

function buatEl(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined) el.textContent = teks;
  return el;
}

function tampilkan(k) {
  detailKarya.replaceChildren(buatEl("h2", "", k.judul));
  if (k.jenis) detailKarya.append(buatEl("p", "penulis", k.jenis));
  if (k.status) detailKarya.append(buatEl("span", "status", k.status));
  if (k.teknologi && k.teknologi.length) {
    const baris = buatEl("div", "teknologi");
    k.teknologi.forEach((t) => baris.append(buatEl("span", "", t)));
    detailKarya.append(baris);
  }
  detailKarya.append(buatEl("p", "", k.deskripsi || "Deskripsi menyusul."));
  if (k.tautan && k.tautan.url) {
    const a = buatEl("a", "tombol-tautan", k.tautan.teks || "Buka tautan");
    a.href = k.tautan.url;
    a.target = "_blank";
    a.rel = "noopener";
    detailKarya.append(a);
  }
}

KARYA.forEach((k, i) => {
  const kartu = buatEl("button", "kartrid");
  kartu.type = "button";
  kartu.style.setProperty("--warna", WARNA_KARYA[i % WARNA_KARYA.length]);
  kartu.append(buatEl("span", "pita"), buatEl("span", "nama", k.judul));
  kartu.addEventListener("click", () => {
    rakKarya.querySelectorAll(".kartrid").forEach((x) => x.classList.remove("aktif"));
    kartu.classList.add("aktif");
    tampilkan(k);
  });
  rakKarya.append(kartu);
});