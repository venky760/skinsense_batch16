const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const token = () => localStorage.getItem("token");

async function req(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  const res = await fetch(`${API_BASE}/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token()) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}

export const api = {
  register: (b) => req("/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }),
  login: (b) => req("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }),
  me: () => req("/auth/me"),
  scan: (file) => {
    const fd = new FormData();
    fd.append("image", file);
    return req("/scans", { method: "POST", body: fd });
  },
  scans: () => req("/scans"),
  scanById: (id) => req(`/scans/${id}`),
};

// Shopping search links. On phones these open the Amazon / Flipkart / Meesho apps if installed.
export const shops = (q) => {
  const e = encodeURIComponent(q);
  return [
    { name: "Amazon", url: `https://www.amazon.in/s?k=${e}`, cls: "amz" },
    { name: "Flipkart", url: `https://www.flipkart.com/search?q=${e}`, cls: "flp" },
    { name: "Meesho", url: `https://www.meesho.com/search?q=${e}`, cls: "mee" },
  ];
};
