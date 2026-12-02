// Menggambar kartrid game dari daftar GAME (js/game.js) dan menampilkan detail saat diketuk.
const rakGame = document.getElementById("kartrid-rak");
const detailGame = document.getElementById("detail");
const WARNA_KARTRID = ["#8c2f39", "#3f6b45", "#e8833a", "#f6c453", "#8a8f98", "#6b4a2f"]; // dari palet

function buatEl(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined) el.textContent = teks;
  return el;
}

function tampilkan(g) {
  detailGame.replaceChildren(buatEl("h2", "", g.judul));
  const info = [g.jenis, g.platform].filter(Boolean).join(" · ");
  if (info) detailGame.append(buatEl("p", "penulis", info));
  if (g.favorit) detailGame.append(buatEl("span", "status", "Favorit"));
  detailGame.append(buatEl("p", "", g.catatan || "Catatan menyusul."));
}

GAME.forEach((g, i) => {
  const kartu = buatEl("button", "kartrid");
  kartu.type = "button";
  kartu.style.setProperty("--warna", WARNA_KARTRID[i % WARNA_KARTRID.length]);
  kartu.append(buatEl("span", "pita"), buatEl("span", "nama", g.judul));
  kartu.addEventListener("click", () => {
    rakGame.querySelectorAll(".kartrid").forEach((x) => x.classList.remove("aktif"));
    kartu.classList.add("aktif");
    tampilkan(g);
  });
  rakGame.append(kartu);
});