import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function History() {
  const [scans, setScans] = useState(null);
  useEffect(() => { api.scans().then(setScans).catch(() => setScans([])); }, []);

  if (!scans) return <p className="center-note">Loading…</p>;
  return (
    <section className="narrow">
      <h1>Your scans</h1>
      {scans.length === 0 ? (
        <p className="lead">No scans yet. <Link to="/">Upload your first image.</Link></p>
      ) : (
        <ul className="history">
          {scans.map((s) => (
            <li key={s.id}>
              <Link to={`/result/${s.id}`}>
                <div><strong>{s.condition}</strong><span>{new Date(s.createdAt).toLocaleString()}</span></div>
                <span className={`badge ${s.risk}`}>{s.risk} risk</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
