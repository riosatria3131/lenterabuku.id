const express = require("express");
const { readDB, writeDB } = require("../db");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

/** GET /api/notifications/me */
router.get("/me", authRequired, (req, res) => {
  const db = readDB();
  const mine = db.notifications
    .filter((n) => n.user_id === req.user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(mine);
});

/** PUT /api/notifications/:id/read */
router.put("/:id/read", authRequired, (req, res) => {
  const db = readDB();
  const notif = db.notifications.find((n) => n.id === Number(req.params.id) && n.user_id === req.user.id);
  if (!notif) return res.status(404).json({ message: "Notifikasi tidak ditemukan." });
  notif.dibaca = true;
  writeDB(db);
  res.json(notif);
});

module.exports = router;
