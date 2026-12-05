import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { api } from "./api.js";
import Login from "./pages/Login.jsx";
import Upload from "./pages/Upload.jsx";
import Result from "./pages/Result.jsx";
import History from "./pages/History.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem("token")) return setReady(true);
    api.me().then((r) => setUser(r.user)).catch(() => localStorage.removeItem("token")).finally(() => setReady(true));
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    nav("/login");
  };

  if (!ready) return <p className="center-note">Loading…</p>;
  const guard = (el) => (user ? el : <Navigate to="/login" replace />);

  return (
    <>
      {user && (
        <header className="top">
          <Link to="/" className="brand">SkinSense</Link>
          <nav>
            <Link to="/">New scan</Link>
            <Link to="/history">History</Link>
            <button className="link" onClick={logout}>Log out ({user.name.split(" ")[0]})</button>
          </nav>
        </header>
      )}
      <main>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login onAuth={setUser} />} />
          <Route path="/" element={guard(<Upload />)} />
          <Route path="/result/:id" element={guard(<Result />)} />
          <Route path="/history" element={guard(<History />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="foot">SkinSense gives general information only. It is not a medical diagnosis. Always confirm with a doctor.</footer>
    </>
  );
}
