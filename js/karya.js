// ===== Daftar karya. Hanya file ini yang perlu kamu ubah untuk menambah atau mengubah karya. =====
// Yang wajib: judul. Yang boleh dikosongkan atau dihapus: jenis, status, teknologi, deskripsi, tautan.
// teknologi: daftar kata, misalnya ["PHP", "MySQL"]. tautan: { teks: "Lihat di GitHub", url: "https://..." }
const KARYA = [
  {
    judul: "Connect Circle",
    jenis: "Aplikasi web (project sosmed)",
    status: "Migrasi ke Laravel belum selesai",
    teknologi: ["PHP", "MySQL/MariaDB", "Bootstrap 5", "JavaScript"],
    deskripsi: "Platform media sosial berbasis minat dan komunitas (disebut Circles). Pengguna bisa membuat profil, bergabung ke Circle, berbagi postingan berupa teks, gambar, video, dan audio, serta berteman.",
    tautan: { teks: "Lihat di GitHub", url: "https://github.com/prayoga-la/ConnectCircle" },
  },
  {
    judul: "Riset Deteksi Parkir Motor",
    jenis: "Riset kampus",
    deskripsi: "Riset untuk mendeteksi ketersediaan parkir motor. Detail dan hasilnya menyusul.",
  },
  {
    judul: "Komunitas Belajar di Desa",
    jenis: "Komunitas",
    deskripsi: "Aktif di komunitas belajar di desa yang punya relasi dengan komunitas lain. Ceritanya menyusul.",
  },
];