// Menggambar kartu tempat dari daftar TEMPAT (js/tempat.js) dan menampilkan detail saat diketuk.
const rakTempat = document.getElementById("kartrid-rak");
const detailTempat = document.getElementById("detail");
const WARNA_TEMPAT = ["#3f6b45", "#6b4a2f", "#8a8f98", "#8c2f39", "#e8833a", "#f6c453"]; // dari palet

function buatEl(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined) el.textContent = teks;
  return el;
}

function tampilkan(t) {
  detailTempat.replaceChildren(buatEl("h2", "", t.nama));
  if (t.jenis) detailTempat.append(buatEl("p", "penulis", t.jenis));
  if (t.capaian) detailTempat.append(buatEl("span", "status", t.capaian));
  detailTempat.append(buatEl("p", "", t.catatan || "Catatan menyusul."));
}

TEMPAT.forEach((t, i) => {
  const kartu = buatEl("button", "kartrid");
  kartu.type = "button";
  kartu.style.setProperty("--warna", WARNA_TEMPAT[i % WARNA_TEMPAT.length]);
  kartu.append(buatEl("span", "pita"), buatEl("span", "nama", t.nama));
  kartu.addEventListener("click", () => {
    rakTempat.querySelectorAll(".kartrid").forEach((x) => x.classList.remove("aktif"));
    kartu.classList.add("aktif");
    tampilkan(t);
  });
  rakTempat.append(kartu);
});