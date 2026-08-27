import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard, BookOpen, ClipboardList, Users, AlertTriangle,
  RotateCcw, LogOut, Search, Bell, Plus, Pencil, Trash2, X, GraduationCap,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid,
} from "recharts";
import { api, setToken } from "./api";
import "./App.css";

/* ------------------------------------------------------------------ */
/*  LOGIN                                                              */
/* ------------------------------------------------------------------ */

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("rio@siswa.sch.id");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(email, password);
      setToken(data.token);
      onLogin(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#f8fafc", fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <form onSubmit={submit} style={{
        background: "#fff", padding: 32, borderRadius: 16, width: 360,
        boxShadow: "0 4px 24px rgba(15,23,42,0.08)", border: "1px solid #f1f5f9",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
            <BookOpen size={19} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>LenteraBuku.id</div>
        </div>

        <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b" }}>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: "1px solid #e2e8f0", margin: "5px 0 14px", fontSize: 13.5, boxSizing: "border-box" }} />

        <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b" }}>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: "1px solid #e2e8f0", margin: "5px 0 6px", fontSize: 13.5, boxSizing: "border-box" }} />

        <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 16 }}>
          Coba: admin@sekolah.sch.id / rio@siswa.sch.id (password: password123)
        </div>

        {error && <div style={{ fontSize: 12.5, color: "#ef4444", marginBottom: 12 }}>{error}</div>}

        <button type="submit" disabled={loading} style={{
          width: "100%", padding: "10px 0", borderRadius: 9, border: "none",
          background: "#2563eb", color: "#fff", fontWeight: 600, fontSize: 13.5,
          cursor: loading ? "default" : "pointer", opacity: loading ? 0.7 : 1,
        }}>
          {loading ? "Masuk..." : "Masuk"}
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SHARED UI                                                          */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, unit, icon: Icon, tone = "blue" }) {
  const tones = {
    blue: { bg: "#eff6ff", fg: "#2563eb" }, green: { bg: "#ecfdf5", fg: "#10b981" },
    amber: { bg: "#fffbeb", fg: "#f59e0b" }, red: { bg: "#fef2f2", fg: "#ef4444" },
    purple: { bg: "#f5f3ff", fg: "#8b5cf6" },
  };
  const t = tones[tone];
  return (
    <div style={{ background: "#fff", borderRadius: 14, padding: "16px 18px", boxShadow: "0 1px 3px rgba(15,23,42,0.06)", border: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between", flex: 1, minWidth: 0 }}>
      <div>
        <div style={{ fontSize: 12.5, color: "#64748b", fontWeight: 500, marginBottom: 6 }}>{label}</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: "#0f172a" }}>{value} {unit && <span style={{ fontSize: 13, fontWeight: 500, color: "#94a3b8" }}>{unit}</span>}</div>
      </div>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: t.bg, color: t.fg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={20} />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    Dipinjam: { bg: "#ecfdf5", fg: "#10b981" }, Terlambat: { bg: "#fef2f2", fg: "#ef4444" },
    Dikembalikan: { bg: "#eff6ff", fg: "#2563eb" },
  };
  const s = map[status] || map.Dipinjam;
  return <span style={{ background: s.bg, color: s.fg, fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 999 }}>{status}</span>;
}

function Header({ title, subtitle, user }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0f172a" }}>{title}</div>
        {subtitle && <div style={{ fontSize: 13.5, color: "#64748b", marginTop: 2 }}>{subtitle}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: user.role === "admin" ? "#6d28d9" : "#2563eb", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>
          {user.nama?.[0]?.toUpperCase() || "?"}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SIDEBAR                                                            */
/* ------------------------------------------------------------------ */

const MENU_SISWA = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "katalog", label: "Katalog Buku", icon: BookOpen },
  { key: "peminjaman", label: "Peminjaman Saya", icon: ClipboardList },
];
const MENU_ADMIN = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "buku", label: "Manajemen Buku", icon: BookOpen },
  { key: "peminjaman", label: "Semua Peminjaman", icon: ClipboardList },
];

function Sidebar({ role, active, setActive, onLogout }) {
  const isAdmin = role === "admin";
  const menu = isAdmin ? MENU_ADMIN : MENU_SISWA;
  return (
    <div style={{ width: 226, flexShrink: 0, height: "100%", background: isAdmin ? "#0f172a" : "#fff", borderRight: isAdmin ? "none" : "1px solid #f1f5f9", display: "flex", flexDirection: "column", padding: "20px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px", marginBottom: 26 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
          <BookOpen size={18} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 14, color: isAdmin ? "#f8fafc" : "#0f172a" }}>LenteraBuku.id</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
        {menu.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button key={item.key} onClick={() => setActive(item.key)} style={{
              display: "flex", alignItems: "center", gap: 11, padding: "9px 12px", borderRadius: 9,
              border: "none", cursor: "pointer", textAlign: "left", fontSize: 13.8, fontWeight: 500,
              background: isActive ? (isAdmin ? "#6d28d9" : "#eff6ff") : "transparent",
              color: isActive ? "#fff" : (isAdmin ? "#cbd5e1" : "#475569"),
            }}>
              <Icon size={17} /> {item.label}
            </button>
          );
        })}
      </div>
      <button onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 12px", borderRadius: 9, border: "none", background: "transparent", cursor: "pointer", fontSize: 13.8, fontWeight: 500, color: isAdmin ? "#f87171" : "#ef4444" }}>
        <LogOut size={17} /> Keluar
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  DASHBOARD SISWA (live data)                                        */
/* ------------------------------------------------------------------ */

function DashboardSiswa({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.dashboardSiswa().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div style={{ color: "#ef4444" }}>{error}</div>;
  if (!data) return <div style={{ color: "#94a3b8" }}>Memuat...</div>;

  return (
    <>
      <Header title={`Halo, ${user.nama}! 👋`} subtitle="Selamat datang di LenteraBuku.id" user={user} />
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <StatCard label="Buku Tersedia" value={data.buku_tersedia} unit="Buku" icon={BookOpen} tone="blue" />
        <StatCard label="Sedang Dipinjam" value={data.sedang_dipinjam_count} unit="Buku" icon={ClipboardList} tone="purple" />
        <StatCard label="Batas Terdekat" value={data.batas_pengembalian_terdekat} icon={ClipboardList} tone="amber" />
        <StatCard label="Total Denda" value={`Rp ${data.total_denda.toLocaleString("id-ID")}`} icon={AlertTriangle} tone={data.total_denda > 0 ? "red" : "green"} />
      </div>
      <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid #f1f5f9" }}>
        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 14, color: "#0f172a" }}>Buku yang Sedang Dipinjam</div>
        {data.daftar_pinjaman.length === 0 && <div style={{ color: "#94a3b8", fontSize: 13 }}>Belum ada peminjaman aktif.</div>}
        {data.daftar_pinjaman.map((b) => (
          <div key={b.loan_id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #f8fafc" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>{b.judul}</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>{b.penulis}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>Batas: {b.batas_kembali}</div>
              <StatusBadge status={b.status} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  KATALOG (live data + pinjam)                                       */
/* ------------------------------------------------------------------ */

function KatalogSiswa({ user }) {
  const [books, setBooks] = useState([]);
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    api.books().then((r) => setBooks(r.data)).catch((e) => setMsg(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);

  const borrow = async (id) => {
    setMsg("");
    try {
      await api.borrowBook(id);
      setMsg("Peminjaman berhasil!");
      load();
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <>
      <Header title="Katalog Buku" subtitle="Data langsung dari server" user={user} />
      {msg && <div style={{ marginBottom: 14, fontSize: 13, color: msg.includes("berhasil") ? "#10b981" : "#ef4444" }}>{msg}</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {books.map((b) => (
          <div key={b.id} style={{ background: "#fff", border: "1px solid #f1f5f9", borderRadius: 12, padding: 14 }}>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{b.judul}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}>{b.penulis}</div>
            <div style={{ fontSize: 11, color: b.stok > 0 ? "#10b981" : "#ef4444", fontWeight: 600, marginBottom: 8 }}>
              {b.stok > 0 ? `Tersedia ${b.stok}` : "Stok habis"}
            </div>
            <button onClick={() => borrow(b.id)} disabled={b.stok <= 0} style={{
              width: "100%", padding: "7px 0", borderRadius: 8, border: "none",
              background: b.stok > 0 ? "#2563eb" : "#e2e8f0", color: b.stok > 0 ? "#fff" : "#94a3b8",
              fontSize: 12.5, fontWeight: 600, cursor: b.stok > 0 ? "pointer" : "default",
            }}>Pinjam</button>
          </div>
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  PEMINJAMAN SAYA (live + kembalikan)                                 */
/* ------------------------------------------------------------------ */

function PeminjamanSiswa({ user }) {
  const [loans, setLoans] = useState([]);

  const load = useCallback(() => { api.myLoans().then(setLoans); }, []);
  useEffect(() => { load(); }, [load]);

  const doReturn = async (id) => {
    await api.returnLoan(id);
    load();
  };

  return (
    <>
      <Header title="Peminjaman Saya" subtitle="Riwayat dan status peminjaman" user={user} />
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #f1f5f9", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ background: "#f8fafc", textAlign: "left" }}>
            {["Buku", "Pinjam", "Batas", "Status", "Denda", ""].map((h) => <th key={h} style={{ padding: 12, fontSize: 11, color: "#64748b" }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {loans.map((l) => (
              <tr key={l.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                <td style={{ padding: 12, fontWeight: 600 }}>{l.buku?.judul}</td>
                <td style={{ padding: 12 }}>{l.tanggal_pinjam}</td>
                <td style={{ padding: 12 }}>{l.batas_kembali}</td>
                <td style={{ padding: 12 }}><StatusBadge status={l.status} /></td>
                <td style={{ padding: 12, color: l.denda > 0 ? "#ef4444" : "#94a3b8" }}>Rp {l.denda.toLocaleString("id-ID")}</td>
                <td style={{ padding: 12 }}>
                  {l.status !== "Dikembalikan" && (
                    <button onClick={() => doReturn(l.id)} style={{ padding: "5px 10px", borderRadius: 7, border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", fontSize: 12 }}>Kembalikan</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  DASHBOARD ADMIN (live data)                                        */
/* ------------------------------------------------------------------ */

function DashboardAdmin({ user }) {
  const [data, setData] = useState(null);

  useEffect(() => { api.dashboardAdmin().then(setData); }, []);
  if (!data) return <div style={{ color: "#94a3b8" }}>Memuat...</div>;

  return (
    <>
      <Header title="Dashboard" subtitle="Ringkasan aktivitas perpustakaan" user={user} />
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <StatCard label="Total Buku" value={data.total_buku} unit="Buku" icon={BookOpen} tone="blue" />
        <StatCard label="Total Anggota" value={data.total_anggota} unit="Anggota" icon={Users} tone="purple" />
        <StatCard label="Buku Dipinjam" value={data.buku_dipinjam} unit="Buku" icon={ClipboardList} tone="amber" />
        <StatCard label="Buku Terlambat" value={data.buku_terlambat} unit="Buku" icon={AlertTriangle} tone="red" />
        <StatCard label="Dikembalikan Hari Ini" value={data.dikembalikan_hari_ini} unit="Buku" icon={RotateCcw} tone="green" />
      </div>
      <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid #f1f5f9" }}>
        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 12 }}>Peminjaman Terbaru</div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.8 }}>
          <thead><tr style={{ textAlign: "left" }}>
            {["Anggota", "Buku", "Pinjam", "Batas", "Status"].map((h) => <th key={h} style={{ padding: "8px 10px", fontSize: 11, color: "#94a3b8" }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {data.peminjaman_terbaru.map((r, i) => (
              <tr key={i} style={{ borderTop: "1px solid #f8fafc" }}>
                <td style={{ padding: "9px 10px", fontWeight: 600 }}>{r.anggota}</td>
                <td style={{ padding: "9px 10px" }}>{r.buku}</td>
                <td style={{ padding: "9px 10px" }}>{r.tanggal_pinjam}</td>
                <td style={{ padding: "9px 10px" }}>{r.batas_kembali}</td>
                <td style={{ padding: "9px 10px" }}><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  MANAJEMEN BUKU ADMIN (live CRUD)                                    */
/* ------------------------------------------------------------------ */

function ManajemenBuku({ user }) {
  const [books, setBooks] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ judul: "", penulis: "", kategori_id: 1, penerbit: "", tahun_terbit: "", isbn: "", stok: "" });
  const [error, setError] = useState("");

  const load = useCallback(() => { api.books().then((r) => setBooks(r.data)); }, []);
  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm({ judul: "", penulis: "", kategori_id: 1, penerbit: "", tahun_terbit: "", isbn: "", stok: "" }); setModalOpen(true); };
  const openEdit = (b) => { setEditing(b.id); setForm({ judul: b.judul, penulis: b.penulis, kategori_id: b.kategori_id, penerbit: b.penerbit, tahun_terbit: b.tahun_terbit, isbn: b.isbn, stok: b.stok }); setModalOpen(true); };

  const save = async () => {
    setError("");
    try {
      if (editing) await api.updateBook(editing, form);
      else await api.createBook(form);
      setModalOpen(false);
      load();
    } catch (e) { setError(e.message); }
  };

  const remove = async (id) => {
    try { await api.deleteBook(id); load(); } catch (e) { alert(e.message); }
  };

  return (
    <>
      <Header title="Manajemen Buku" subtitle="Data langsung ke database" user={user} />
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button onClick={openAdd} style={{ display: "flex", alignItems: "center", gap: 6, background: "#2563eb", color: "#fff", border: "none", borderRadius: 9, padding: "9px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          <Plus size={15} /> Tambah Buku
        </button>
      </div>
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #f1f5f9", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ background: "#f8fafc", textAlign: "left" }}>
            {["Judul", "Penulis", "Stok", "Aksi"].map((h) => <th key={h} style={{ padding: 12, fontSize: 11, color: "#64748b" }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                <td style={{ padding: 12, fontWeight: 600 }}>{b.judul}</td>
                <td style={{ padding: 12 }}>{b.penulis}</td>
                <td style={{ padding: 12, color: b.stok > 0 ? "#10b981" : "#ef4444", fontWeight: 600 }}>{b.stok}</td>
                <td style={{ padding: 12 }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => openEdit(b)} style={{ width: 28, height: 28, borderRadius: 7, border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer" }}><Pencil size={13} /></button>
                    <button onClick={() => remove(b.id)} style={{ width: 28, height: 28, borderRadius: 7, border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", color: "#ef4444" }}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }} onClick={() => setModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, padding: 22, width: 400 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{editing ? "Edit Buku" : "Tambah Buku"}</div>
              <button onClick={() => setModalOpen(false)} style={{ border: "none", background: "none", cursor: "pointer" }}><X size={18} /></button>
            </div>
            {error && <div style={{ color: "#ef4444", fontSize: 12.5, marginBottom: 10 }}>{error}</div>}
            {["judul", "penulis", "penerbit", "isbn", "tahun_terbit", "stok"].map((key) => (
              <div key={key} style={{ marginBottom: 10 }}>
                <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b" }}>{key}</label>
                <input value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} style={{ width: "100%", padding: "8px 11px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 13, boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button onClick={() => setModalOpen(false)} style={{ flex: 1, padding: 10, borderRadius: 9, border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer" }}>Batal</button>
              <button onClick={save} style={{ flex: 1, padding: 10, borderRadius: 9, border: "none", background: "#2563eb", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Simpan</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  SEMUA PEMINJAMAN ADMIN                                             */
/* ------------------------------------------------------------------ */

function SemuaPeminjaman({ user }) {
  const [loans, setLoans] = useState([]);
  useEffect(() => { api.allLoans().then(setLoans); }, []);
  return (
    <>
      <Header title="Semua Peminjaman" subtitle="Data seluruh anggota" user={user} />
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #f1f5f9", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ background: "#f8fafc", textAlign: "left" }}>
            {["Anggota", "Buku", "Pinjam", "Batas", "Status", "Denda"].map((h) => <th key={h} style={{ padding: 12, fontSize: 11, color: "#64748b" }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {loans.map((l) => (
              <tr key={l.id} style={{ borderTop: "1px solid #f1f5f9" }}>
                <td style={{ padding: 12, fontWeight: 600 }}>{l.anggota?.nama}</td>
                <td style={{ padding: 12 }}>{l.buku?.judul}</td>
                <td style={{ padding: 12 }}>{l.tanggal_pinjam}</td>
                <td style={{ padding: 12 }}>{l.batas_kembali}</td>
                <td style={{ padding: 12 }}><StatusBadge status={l.status} /></td>
                <td style={{ padding: 12, color: l.denda > 0 ? "#ef4444" : "#94a3b8" }}>Rp {l.denda.toLocaleString("id-ID")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  APP ROOT                                                            */
/* ------------------------------------------------------------------ */

export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("dashboard");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.me().then((u) => { setUser(u); setChecking(false); }).catch(() => setChecking(false));
  }, []);

  const handleLogin = (u) => { setUser(u); setActive("dashboard"); };
  const handleLogout = () => { setToken(null); setUser(null); };

  if (checking) return null;
  if (!user) return <LoginPage onLogin={handleLogin} />;

  const content = user.role === "admin"
    ? (active === "dashboard" ? <DashboardAdmin user={user} />
      : active === "buku" ? <ManajemenBuku user={user} />
      : <SemuaPeminjaman user={user} />)
    : (active === "dashboard" ? <DashboardSiswa user={user} />
      : active === "katalog" ? <KatalogSiswa user={user} />
      : <PeminjamanSiswa user={user} />);

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", background: "#f8fafc", minHeight: "100vh", display: "flex" }}>
      <Sidebar role={user.role} active={active} setActive={setActive} onLogout={handleLogout} />
      <div style={{ flex: 1, padding: "22px 28px" }}>{content}</div>
    </div>
  );
}
