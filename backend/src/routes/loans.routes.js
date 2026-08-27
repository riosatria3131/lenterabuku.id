const express = require("express");
const { readDB, writeDB, nextId } = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");
const { withFreshLoanStatuses } = require("../utils/fines");

const router = express.Router();

function enrich(db, loan) {
  const book = db.books.find((b) => b.id === loan.book_id);
  const user = db.users.find((u) => u.id === loan.user_id);
  return {
    ...loan,
    buku: book ? { id: book.id, judul: book.judul, penulis: book.penulis, cover_color: book.cover_color } : null,
    anggota: user ? { id: user.id, nama: user.nama, kelas: user.kelas } : null,
  };
}

/** GET /api/loans/me - riwayat & peminjaman aktif siswa yang login */
router.get("/me", authRequired, (req, res) => {
  const db = withFreshLoanStatuses();
  const mine = db.loans.filter((l) => l.user_id === req.user.id).map((l) => enrich(db, l));
  res.json(mine);
});

/** GET /api/loans - semua peminjaman (admin), filter opsional ?status=Terlambat */
router.get("/", authRequired, adminOnly, (req, res) => {
  const db = withFreshLoanStatuses();
  let result = db.loans;
  if (req.query.status) {
    result = result.filter((l) => l.status === req.query.status);
  }
  result = result
    .slice()
    .sort((a, b) => new Date(b.tanggal_pinjam) - new Date(a.tanggal_pinjam))
    .map((l) => enrich(db, l));
  res.json(result);
});

/**
 * POST /api/loans  { book_id }
 * Algoritma D: cek stok -> kurangi stok -> buat record peminjaman.
 */
router.post("/", authRequired, (req, res) => {
  const { book_id } = req.body;
  if (!book_id) return res.status(400).json({ message: "book_id wajib diisi." });

  const db = withFreshLoanStatuses();
  const book = db.books.find((b) => b.id === Number(book_id));
  if (!book) return res.status(404).json({ message: "Buku tidak ditemukan." });

  if (book.stok <= 0) {
    return res.status(400).json({ message: "Buku tidak tersedia (stok habis)." });
  }

  const sudahPinjam = db.loans.some(
    (l) => l.user_id === req.user.id && l.book_id === book.id && l.status !== "Dikembalikan"
  );
  if (sudahPinjam) {
    return res.status(400).json({ message: "Anda masih meminjam buku ini." });
  }

  const today = new Date();
  const batas = new Date(today);
  batas.setDate(batas.getDate() + db.settings.max_loan_days);

  const loan = {
    id: nextId(db, "loans"),
    user_id: req.user.id,
    book_id: book.id,
    tanggal_pinjam: today.toISOString().slice(0, 10),
    batas_kembali: batas.toISOString().slice(0, 10),
    tanggal_kembali: null,
    status: "Dipinjam",
    denda: 0,
  };

  book.stok -= 1;
  db.loans.push(loan);

  db.notifications.push({
    id: nextId(db, "notifications"),
    user_id: req.user.id,
    tipe: "success",
    teks: `Selamat! Peminjaman buku "${book.judul}" berhasil.`,
    dibaca: false,
    created_at: new Date().toISOString(),
  });

  writeDB(db);
  res.status(201).json(enrich(db, loan));
});

/**
 * PUT /api/loans/:id/return
 * Algoritma: kembalikan buku -> tambah stok -> hitung denda final jika telat.
 */
router.put("/:id/return", authRequired, (req, res) => {
  const db = withFreshLoanStatuses();
  const loan = db.loans.find((l) => l.id === Number(req.params.id));
  if (!loan) return res.status(404).json({ message: "Data peminjaman tidak ditemukan." });

  if (req.user.role !== "admin" && loan.user_id !== req.user.id) {
    return res.status(403).json({ message: "Anda tidak berhak mengakses data ini." });
  }
  if (loan.status === "Dikembalikan") {
    return res.status(400).json({ message: "Buku ini sudah dikembalikan sebelumnya." });
  }

  const today = new Date();
  const batas = new Date(loan.batas_kembali);
  today.setHours(0, 0, 0, 0);

  let dendaFinal = 0;
  if (today > batas) {
    const telat = Math.floor((today - batas) / (1000 * 60 * 60 * 24));
    dendaFinal = telat * db.settings.denda_per_hari;
  }

  loan.tanggal_kembali = today.toISOString().slice(0, 10);
  loan.status = "Dikembalikan";
  loan.denda = dendaFinal;

  const book = db.books.find((b) => b.id === loan.book_id);
  if (book) book.stok += 1;

  writeDB(db);
  res.json({ message: "Pengembalian berhasil dicatat.", loan: enrich(db, loan) });
});

module.exports = router;
