const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000/api";

function getToken() {
  return localStorage.getItem("lenterabuku_token");
}

export function setToken(token) {
  if (token) localStorage.setItem("lenterabuku_token", token);
  else localStorage.removeItem("lenterabuku_token");
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request gagal (${res.status})`);
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request("/auth/me"),

  books: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/books${qs ? `?${qs}` : ""}`);
  },
  createBook: (payload) => request("/books", { method: "POST", body: JSON.stringify(payload) }),
  updateBook: (id, payload) => request(`/books/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteBook: (id) => request(`/books/${id}`, { method: "DELETE" }),

  categories: () => request("/categories"),

  myLoans: () => request("/loans/me"),
  allLoans: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/loans${qs ? `?${qs}` : ""}`);
  },
  borrowBook: (book_id) => request("/loans", { method: "POST", body: JSON.stringify({ book_id }) }),
  returnLoan: (id) => request(`/loans/${id}/return`, { method: "PUT" }),

  dashboardSiswa: () => request("/dashboard/siswa"),
  dashboardAdmin: () => request("/dashboard/admin"),

  myNotifications: () => request("/notifications/me"),
};
