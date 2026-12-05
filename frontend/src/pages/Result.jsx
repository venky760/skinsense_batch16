import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import ProductList from "../components/ProductList.jsx";
import HospitalMap from "../components/HospitalMap.jsx";

const LABEL = { low: "Low risk", medium: "Medium risk", high: "High risk" };

export default function Result() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { api.scanById(id).then(setR).catch((e) => setError(e.message)); }, [id]);

  if (error) return <p className="error center-note">{error}</p>;
  if (!r) return <p className="center-note">Loading result…</p>;

  return (
    <section className="result">
      {r.demo && <p className="demo">Demo mode: the ML model is not trained yet, so this result is a placeholder. See the README to train it.</p>}

      <div className={`verdict ${r.risk}`}>
        <div>
          <p className="small">Most likely condition</p>
          <h1>{r.condition}</h1>
          <p>{r.about}</p>
        </div>
        <div className="meter">
          <span className="badge">{LABEL[r.risk]}</span>
          <span className="conf">{Math.round(r.confidence * 100)}% match</span>
        </div>
      </div>

      {r.doctorMessage && (
        <div className={`doctor ${r.risk}`} role="alert">
          <strong>{r.risk === "high" ? "Please see a doctor soon." : "Doctor advice"}</strong>
          <p>{r.doctorMessage}</p>
        </div>
      )}

      {r.top3?.length > 1 && (
        <div className="panel">
          <h3>Other possibilities</h3>
          {r.top3.map((t) => (
            <div className="bar" key={t.condition}>
              <span>{t.condition}</span>
              <div><i style={{ width: `${Math.round(t.confidence * 100)}%` }} /></div>
              <b>{Math.round(t.confidence * 100)}%</b>
            </div>
          ))}
        </div>
      )}

      {r.care?.length > 0 && (
        <div className="panel">
          <h3>What you can do</h3>
          <ul className="care">{r.care.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      )}

      {r.products.length > 0 && <ProductList products={r.products} />}
      {r.risk === "high" && r.products.length === 0 && (
        <div className="panel"><p>Medicines and creams are not suggested for this result. Treatment must be decided by a doctor.</p></div>
      )}

      {r.seeDoctor && <HospitalMap urgent={r.risk === "high"} />}

      <div className="row">
        <Link className="btn" to="/">Scan another image</Link>
        <Link className="btn ghost" to="/history">View history</Link>
      </div>
    </section>
  );
}
