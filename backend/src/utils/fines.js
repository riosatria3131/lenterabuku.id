const { readDB, writeDB } = require("../db");

function daysBetween(a, b) {
  const MS = 1000 * 60 * 60 * 24;
  return Math.floor((b.getTime() - a.getTime()) / MS);
}

/**
 * Algoritma A: Status Peminjaman (Terlambat/Aktif) + hitung denda berjalan.
 * Dijalankan setiap kali data loans diakses, supaya status & denda
 * selalu up-to-date tanpa perlu menunggu cron job.
 */
function recalcLoanStatuses(db) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tarif = db.settings.denda_per_hari;
  let changed = false;

  db.loans.forEach((loan) => {
    if (loan.status === "Dikembalikan") return; // sudah selesai, tidak diubah

    const batas = new Date(loan.batas_kembali);
    if (today > batas) {
      const telat = daysBetween(batas, today);
      const dendaBaru = telat * tarif;
      if (loan.status !== "Terlambat" || loan.denda !== dendaBaru) {
        loan.status = "Terlambat";
        loan.denda = dendaBaru;
        changed = true;
      }
    } else if (loan.status !== "Dipinjam") {
      loan.status = "Dipinjam";
      loan.denda = 0;
      changed = true;
    }
  });

  if (changed) writeDB(db);
  return db;
}

/** Dipakai oleh route agar selalu bekerja dengan data yang sudah direcalculate. */
function withFreshLoanStatuses() {
  const db = readDB();
  return recalcLoanStatuses(db);
}

module.exports = { recalcLoanStatuses, withFreshLoanStatuses, daysBetween };
