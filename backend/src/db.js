const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "db.json");

/**
 * Simple file-based "database" layer.
 * Cukup untuk development/demo. Untuk produksi, ganti implementasi
 * fungsi-fungsi ini dengan query ke MySQL/PostgreSQL (struktur tabel
 * sudah didesain agar mudah dipetakan 1:1 ke SQL - lihat README).
 */

function readDB() {
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function nextId(db, table) {
  db._seq[table] = (db._seq[table] || 0) + 1;
  return db._seq[table];
}

module.exports = { readDB, writeDB, nextId };
