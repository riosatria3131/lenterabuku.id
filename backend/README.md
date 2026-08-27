# Backend API — Perpustakaan Sekolah

Backend REST API untuk sistem Perpustakaan Sekolah (pasangan dari `PerpustakaanApp.jsx`).
Dibangun dengan **Node.js + Express**. Penyimpanan data memakai file `data/db.json`
(JSON) supaya bisa langsung dijalankan tanpa instalasi database — tapi strukturnya
didesain 1:1 seperti tabel SQL, jadi mudah dipindah ke MySQL/PostgreSQL nanti
(lihat bagian "Migrasi ke Database Sungguhan" di bawah).

## Menjalankan

```bash
cd perpus-backend
npm install
cp .env.example .env      # lalu ganti JWT_SECRET
npm start                 # server jalan di http://localhost:4000
```

Mode auto-reload saat development:
```bash
npm run dev
```

## Akun Contoh (Seed Data)

| Role  | Email                  | Password    |
|-------|-------------------------|-------------|
| Admin | admin@sekolah.sch.id    | password123 |
| Siswa | rio@siswa.sch.id        | password123 |
| Siswa | siti@siswa.sch.id       | password123 |

## Struktur Proyek

```
perpus-backend/
├── server.js                     # entry point
├── data/db.json                  # "database" (bisa diganti SQL nanti)
├── src/
│   ├── app.js                    # setup express + routes
│   ├── db.js                     # helper baca/tulis data
│   ├── middleware/auth.js        # JWT auth & role guard
│   ├── jobs/dueDateNotifier.js   # cron job notifikasi jatuh tempo
│   ├── utils/fines.js            # algoritma status & denda otomatis
│   └── routes/
│       ├── auth.routes.js
│       ├── books.routes.js
│       ├── categories.routes.js
│       ├── loans.routes.js
│       ├── dashboard.routes.js
│       └── notifications.routes.js
```

## Endpoint API

### Auth
| Method | Endpoint             | Akses  | Keterangan                  |
|--------|-----------------------|--------|------------------------------|
| POST   | /api/auth/register    | publik | Daftar akun baru (role: siswa) |
| POST   | /api/auth/login       | publik | Login, mengembalikan JWT    |
| GET    | /api/auth/me          | login  | Profil user yang sedang login |

### Buku
| Method | Endpoint          | Akses  | Keterangan                        |
|--------|--------------------|--------|-------------------------------------|
| GET    | /api/books         | publik | List buku (`?kategori=&search=&page=&limit=`) |
| GET    | /api/books/:id     | publik | Detail satu buku                   |
| POST   | /api/books         | admin  | Tambah buku                        |
| PUT    | /api/books/:id     | admin  | Edit buku                          |
| DELETE | /api/books/:id     | admin  | Hapus buku (ditolak jika masih dipinjam) |

### Kategori
| Method | Endpoint         | Akses  |
|--------|-------------------|--------|
| GET    | /api/categories   | publik |
| POST   | /api/categories   | admin  |

### Peminjaman
| Method | Endpoint                 | Akses  | Keterangan                                  |
|--------|---------------------------|--------|-----------------------------------------------|
| GET    | /api/loans/me             | login  | Peminjaman milik user yang login              |
| GET    | /api/loans                | admin  | Semua peminjaman (`?status=Terlambat`)        |
| POST   | /api/loans                | login  | Pinjam buku — `{ "book_id": 1 }`              |
| PUT    | /api/loans/:id/return     | login  | Kembalikan buku, hitung denda otomatis        |

### Dashboard
| Method | Endpoint             | Akses | Keterangan                              |
|--------|-----------------------|-------|--------------------------------------------|
| GET    | /api/dashboard/siswa  | login | Stat cards siswa (persis UI React)         |
| GET    | /api/dashboard/admin  | admin | Stat cards, chart, tabel admin (persis UI) |

### Notifikasi
| Method | Endpoint                     | Akses |
|--------|--------------------------------|-------|
| GET    | /api/notifications/me          | login |
| PUT    | /api/notifications/:id/read    | login |

Semua endpoint yang butuh login memakai header:
```
Authorization: Bearer <token>
```

## Algoritma yang Diimplementasikan

1. **Status Peminjaman & Denda Otomatis** (`src/utils/fines.js`) — setiap kali data
   peminjaman dibaca, status `Dipinjam` → `Terlambat` dihitung ulang berdasarkan
   tanggal hari ini, dan denda berjalan dihitung otomatis.
2. **Stok Buku** (`loans.routes.js`) — meminjam buku mengurangi stok, mengembalikan
   menambah stok. Menolak peminjaman jika stok habis.
3. **Notifikasi Jatuh Tempo** (`src/jobs/dueDateNotifier.js`) — cron job jam 06:00
   setiap hari, mengirim notifikasi H-2 dan saat terlambat.
4. **Kategori Terpopuler** (`dashboard.routes.js`) — dihitung dari frekuensi
   kategori pada seluruh data peminjaman.

## Migrasi ke Database Sungguhan (MySQL/PostgreSQL)

Skema `data/db.json` sengaja dibuat menyerupai tabel SQL, jadi migrasinya tinggal:

```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100), email VARCHAR(100) UNIQUE, password VARCHAR(255),
  role ENUM('admin','siswa'), kelas VARCHAR(20), created_at DATETIME
);

CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT, nama VARCHAR(50)
);

CREATE TABLE books (
  id INT PRIMARY KEY AUTO_INCREMENT, judul VARCHAR(200), penulis VARCHAR(100),
  kategori_id INT REFERENCES categories(id), penerbit VARCHAR(100),
  tahun_terbit INT, isbn VARCHAR(30), stok INT, total_copy INT,
  lokasi_rak VARCHAR(20), cover_color VARCHAR(10)
);

CREATE TABLE loans (
  id INT PRIMARY KEY AUTO_INCREMENT, user_id INT REFERENCES users(id),
  book_id INT REFERENCES books(id), tanggal_pinjam DATE, batas_kembali DATE,
  tanggal_kembali DATE NULL, status ENUM('Dipinjam','Terlambat','Dikembalikan'),
  denda INT DEFAULT 0
);

CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT, user_id INT REFERENCES users(id),
  tipe VARCHAR(20), teks TEXT, dibaca BOOLEAN DEFAULT FALSE, created_at DATETIME
);
```

Setelah itu ganti isi `src/db.js` agar `readDB()`/`writeDB()` melakukan query SQL
(lewat `mysql2` atau `pg`) alih-alih baca/tulis file JSON — semua route lain
(`routes/*.js`) tidak perlu diubah karena hanya bergantung pada bentuk objek yang
dikembalikan.

## Menghubungkan ke Frontend React

Di `PerpustakaanApp.jsx`, ganti data dummy (`BUKU`, `PEMINJAMAN_SISWA`, dll)
dengan `fetch`/`axios` ke `http://localhost:4000/api/...`, contoh:

```js
const res = await fetch("http://localhost:4000/api/dashboard/siswa", {
  headers: { Authorization: `Bearer ${token}` },
});
const data = await res.json();
```

Simpan `token` hasil login di memori/React state (bukan localStorage jika berjalan
sebagai artifact Claude — untuk aplikasi produksi sungguhan, localStorage aman dipakai).
