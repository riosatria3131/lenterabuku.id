const cron = require("node-cron");
const { readDB, writeDB, nextId } = require("../db");

function daysUntil(dateStr) {
  const MS = 1000 * 60 * 60 * 24;
  const target = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / MS);
}

/** Algoritma C: cek jatuh tempo & keterlambatan, kirim notifikasi in-app. */
function runDueDateCheck() {
  const db = readDB();
  let changed = false;

  db.loans.forEach((loan) => {
    if (loan.status === "Dikembalikan") return;
    const book = db.books.find((b) => b.id === loan.book_id);
    const sisa = daysUntil(loan.batas_kembali);

    let teks = null;
    if (sisa === 2) {
      teks = `Buku "${book?.judul}" akan jatuh tempo dalam 2 hari.`;
    } else if (sisa < 0) {
      teks = `Buku "${book?.judul}" terlambat! Segera kembalikan.`;
    }

    if (teks) {
      db.notifications.push({
        id: nextId(db, "notifications"),
        user_id: loan.user_id,
        tipe: "warning",
        teks,
        dibaca: false,
        created_at: new Date().toISOString(),
      });
      changed = true;
    }
  });

  if (changed) writeDB(db);
}

/** Jadwalkan setiap hari jam 06:00. */
function scheduleDueDateNotifier() {
  cron.schedule("0 6 * * *", runDueDateCheck);
}

module.exports = { scheduleDueDateNotifier, runDueDateCheck };
