const express = require("express");
const { authRequired, adminOnly } = require("../middleware/auth");
const { withFreshLoanStatuses } = require("../utils/fines");

const router = express.Router();

/** GET /api/dashboard/siswa - ringkasan untuk siswa yang login */
router.get("/siswa", authRequired, (req, res) => {
  const db = withFreshLoanStatuses();
  const totalBukuTersedia = db.books.reduce((sum, b) => sum + b.stok, 0);

  const myLoans = db.loans.filter((l) => l.user_id === req.user.id && l.status !== "Dikembalikan");
  const totalDenda = db.loans
    .filter((l) => l.user_id === req.user.id)
    .reduce((sum, l) => sum + (l.denda || 0), 0);

  const sedangDipinjam = myLoans.map((l) => {
    const book = db.books.find((b) => b.id === l.book_id);
    const sisaHari = Math.ceil((new Date(l.batas_kembali) - new Date()) / (1000 * 60 * 60 * 24));
    return {
      loan_id: l.id,
      judul: book?.judul,
      penulis: book?.penulis,
      cover_color: book?.cover_color,
      tanggal_pinjam: l.tanggal_pinjam,
      batas_kembali: l.batas_kembali,
      sisa_hari: sisaHari,
      status: l.status,
    };
  });

  const batasTerdekat = sedangDipinjam.sort((a, b) => a.sisa_hari - b.sisa_hari)[0];

  res.json({
    buku_tersedia: totalBukuTersedia,
    sedang_dipinjam_count: myLoans.length,
    batas_pengembalian_terdekat: batasTerdekat ? `${batasTerdekat.sisa_hari} Hari Lagi` : "-",
    total_denda: totalDenda,
    daftar_pinjaman: sedangDipinjam,
  });
});

/** GET /api/dashboard/admin - ringkasan untuk admin */
router.get("/admin", authRequired, adminOnly, (req, res) => {
  const db = withFreshLoanStatuses();
  const today = new Date().toISOString().slice(0, 10);

  const totalBuku = db.books.reduce((sum, b) => sum + b.total_copy, 0);
  const totalAnggota = db.users.filter((u) => u.role === "siswa").length;
  const bukuDipinjam = db.loans.filter((l) => l.status !== "Dikembalikan").length;
  const bukuTerlambat = db.loans.filter((l) => l.status === "Terlambat").length;
  const dikembalikanHariIni = db.loans.filter((l) => l.tanggal_kembali === today).length;

  // Kategori terpopuler berdasarkan jumlah peminjaman
  const kategoriCount = {};
  db.loans.forEach((l) => {
    const book = db.books.find((b) => b.id === l.book_id);
    const kategori = db.categories.find((k) => k.id === book?.kategori_id);
    const nama = kategori?.nama || "Lainnya";
    kategoriCount[nama] = (kategoriCount[nama] || 0) + 1;
  });
  const totalLoanForPct = Object.values(kategoriCount).reduce((a, b) => a + b, 0) || 1;
  const kategoriTerpopuler = Object.entries(kategoriCount)
    .map(([nama, jumlah]) => ({ nama, persentase: Math.round((jumlah / totalLoanForPct) * 100) }))
    .sort((a, b) => b.persentase - a.persentase);

  const peminjamanTerbaru = db.loans
    .slice()
    .sort((a, b) => new Date(b.tanggal_pinjam) - new Date(a.tanggal_pinjam))
    .slice(0, 10)
    .map((l) => {
      const book = db.books.find((b) => b.id === l.book_id);
      const user = db.users.find((u) => u.id === l.user_id);
      return {
        anggota: user?.nama,
        buku: book?.judul,
        tanggal_pinjam: l.tanggal_pinjam,
        batas_kembali: l.batas_kembali,
        status: l.status,
      };
    });

  const totalDenda = db.loans.reduce((sum, l) => sum + (l.denda || 0), 0);
  const pengembalianBulanIni = db.loans.filter((l) => l.tanggal_kembali).length;

  res.json({
    total_buku: totalBuku,
    total_anggota: totalAnggota,
    buku_dipinjam: bukuDipinjam,
    buku_terlambat: bukuTerlambat,
    dikembalikan_hari_ini: dikembalikanHariIni,
    kategori_terpopuler: kategoriTerpopuler,
    peminjaman_terbaru: peminjamanTerbaru,
    ringkasan: {
      peminjaman_bulan_ini: db.loans.length,
      pengembalian_bulan_ini: pengembalianBulanIni,
      keterlambatan: bukuTerlambat,
      total_denda: totalDenda,
    },
  });
});

module.exports = router;
