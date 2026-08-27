const express = require("express");
const { readDB, writeDB, nextId } = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

function withKategori(db, book) {
  const kategori = db.categories.find((k) => k.id === book.kategori_id);
  return { ...book, kategori: kategori ? kategori.nama : null };
}

/** GET /api/books?kategori=Novel&search=laskar&page=1&limit=10 */
router.get("/", (req, res) => {
  const db = readDB();
  const { kategori, search, page = 1, limit = 20 } = req.query;

  let result = db.books.map((b) => withKategori(db, b));

  if (kategori && kategori !== "Semua") {
    result = result.filter((b) => b.kategori?.toLowerCase() === String(kategori).toLowerCase());
  }
  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(
      (b) => b.judul.toLowerCase().includes(q) || b.penulis.toLowerCase().includes(q)
    );
  }

  const total = result.length;
  const p = Number(page);
  const l = Number(limit);
  const start = (p - 1) * l;
  const paged = result.slice(start, start + l);

  res.json({ data: paged, pagination: { total, page: p, limit: l, totalPages: Math.ceil(total / l) } });
});

/** GET /api/books/:id */
router.get("/:id", (req, res) => {
  const db = readDB();
  const book = db.books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ message: "Buku tidak ditemukan." });
  res.json(withKategori(db, book));
});

/** POST /api/books  (admin) */
router.post("/", authRequired, adminOnly, (req, res) => {
  const { judul, penulis, kategori_id, penerbit, tahun_terbit, isbn, stok, lokasi_rak } = req.body;
  if (!judul || !penulis || !kategori_id) {
    return res.status(400).json({ message: "judul, penulis, dan kategori_id wajib diisi." });
  }

  const db = readDB();
  const book = {
    id: nextId(db, "books"),
    judul,
    penulis,
    kategori_id: Number(kategori_id),
    penerbit: penerbit || "",
    tahun_terbit: tahun_terbit || null,
    isbn: isbn || "",
    stok: Number(stok) || 0,
    total_copy: Number(stok) || 0,
    lokasi_rak: lokasi_rak || "",
    cover_color: "#2563eb",
  };
  db.books.push(book);
  writeDB(db);
  res.status(201).json(withKategori(db, book));
});

/** PUT /api/books/:id  (admin) */
router.put("/:id", authRequired, adminOnly, (req, res) => {
  const db = readDB();
  const book = db.books.find((b) => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ message: "Buku tidak ditemukan." });

  const fields = ["judul", "penulis", "kategori_id", "penerbit", "tahun_terbit", "isbn", "stok", "total_copy", "lokasi_rak"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) book[f] = req.body[f];
  });

  writeDB(db);
  res.json(withKategori(db, book));
});

/** DELETE /api/books/:id  (admin) */
router.delete("/:id", authRequired, adminOnly, (req, res) => {
  const db = readDB();
  const idx = db.books.findIndex((b) => b.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ message: "Buku tidak ditemukan." });

  const sedangDipinjam = db.loans.some(
    (l) => l.book_id === db.books[idx].id && l.status !== "Dikembalikan"
  );
  if (sedangDipinjam) {
    return res.status(400).json({ message: "Buku tidak bisa dihapus karena masih ada peminjaman aktif." });
  }

  db.books.splice(idx, 1);
  writeDB(db);
  res.json({ message: "Buku berhasil dihapus." });
});

module.exports = router;
