import { shops } from "../api.js";

export default function ProductList({ products }) {
  return (
    <div className="panel">
      <h3>Suggested care products</h3>
      <p className="note">Common over-the-counter items. Check the label and ask a pharmacist before using medicines.</p>
      <ul className="products">
        {products.map((p) => (
          <li key={p.name}>
            <div className="p-head">
              <strong>{p.name}</strong>
              <span className="tag">{p.type}</span>
            </div>
            <p>{p.note}</p>
            <div className="buy">
              {shops(p.query).map((s) => (
                <a key={s.name} className={`shop ${s.cls}`} href={s.url} target="_blank" rel="noreferrer">Buy on {s.name}</a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
