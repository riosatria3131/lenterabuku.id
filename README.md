# LenteraBuku.id — Perpustakaan Sekolah

Struktur project ini terdiri dari dua bagian:

```
lenterabuku.id/
├── frontend/     React (Vite) — dashboard siswa & admin
└── backend/      Node.js + Express — REST API
```

## Menjalankan (development)

Buka **dua terminal**.

**Terminal 1 — backend:**
```bash
cd backend
npm install
cp .env.example .env
npm start
# API di http://localhost:4000
```

**Terminal 2 — frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
# App di http://localhost:5173
```

Frontend sudah dikonfigurasi memanggil `http://localhost:4000/api` (lihat
`frontend/.env` → `VITE_API_BASE`). Ubah nilai ini jika backend dijalankan
di alamat lain (misalnya saat production).

## Login Contoh

| Role  | Email                  | Password    |
|-------|-------------------------|-------------|
| Admin | admin@sekolah.sch.id    | password123 |
| Siswa | rio@siswa.sch.id        | password123 |

## Yang Sudah Terhubung Live ke Backend

- Login (JWT) — token disimpan di `localStorage`
- Dashboard Siswa & Admin — statistik langsung dari API
- Katalog Buku (siswa) — pinjam buku langsung memotong stok di database
- Peminjaman Saya (siswa) — lihat status & kembalikan buku (denda dihitung otomatis)
- Manajemen Buku (admin) — tambah/edit/hapus buku, tersimpan permanen
- Semua Peminjaman (admin) — lihat seluruh transaksi peminjaman

## Build untuk Production

```bash
cd frontend
npm run build
# hasil build ada di frontend/dist — bisa di-deploy ke static hosting apa pun
```

Backend bisa dijalankan di VPS/server Node biasa (`npm start`), atau
di-deploy ke layanan seperti Railway/Render. Untuk produksi sungguhan,
migrasikan `backend/data/db.json` ke database SQL — lihat
`backend/README.md` bagian "Migrasi ke Database Sungguhan" untuk skema SQL-nya.

## Detail Lengkap

- Dokumentasi API lengkap: `backend/README.md`
- Frontend dibangun dengan Vite + React 19, memakai `recharts` untuk chart
  dan `lucide-react` untuk ikon (sudah termasuk di `package.json`)
