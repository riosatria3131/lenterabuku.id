const express = require("express");
const { readDB, writeDB } = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", (req, res) => {
  const db = readDB();
  res.json(db.categories);
});

router.post("/", authRequired, adminOnly, (req, res) => {
  const { nama } = req.body;
  if (!nama) return res.status(400).json({ message: "nama kategori wajib diisi." });

  const db = readDB();
  const maxId = db.categories.reduce((m, k) => Math.max(m, k.id), 0);
  const kategori = { id: maxId + 1, nama };
  db.categories.push(kategori);
  writeDB(db);
  res.status(201).json(kategori);
});

module.exports = router;
