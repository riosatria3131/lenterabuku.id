const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { readDB, writeDB, nextId } = require("../db");
const { JWT_SECRET, authRequired } = require("../middleware/auth");

const router = express.Router();

/** POST /api/auth/register  (role default: siswa) */
router.post("/register", async (req, res) => {
  const { nama, email, password, kelas } = req.body;
  if (!nama || !email || !password) {
    return res.status(400).json({ message: "nama, email, dan password wajib diisi." });
  }

  const db = readDB();
  const exists = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(409).json({ message: "Email sudah terdaftar." });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = {
    id: nextId(db, "users"),
    nama,
    email,
    password: hashed,
    role: "siswa",
    kelas: kelas || null,
    created_at: new Date().toISOString(),
  };
  db.users.push(user);
  writeDB(db);

  const { password: _pw, ...safeUser } = user;
  res.status(201).json({ message: "Registrasi berhasil.", user: safeUser });
});

/** POST /api/auth/login */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "email dan password wajib diisi." });
  }

  const db = readDB();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ message: "Email atau password salah." });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(401).json({ message: "Email atau password salah." });
  }

  const token = jwt.sign(
    { id: user.id, nama: user.nama, role: user.role },
    JWT_SECRET,
    { expiresIn: "8h" }
  );

  const { password: _pw, ...safeUser } = user;
  res.json({ message: "Login berhasil.", token, user: safeUser });
});

/** GET /api/auth/me - profil user yang sedang login */
router.get("/me", authRequired, (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: "User tidak ditemukan." });
  const { password: _pw, ...safeUser } = user;
  res.json(safeUser);
});

module.exports = router;
