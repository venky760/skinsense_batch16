import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef();
  const nav = useNavigate();

  const pick = (f) => {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return setError("Choose a JPG, PNG or WebP image.");
    if (f.size > 8 * 1024 * 1024) return setError("Image is larger than 8 MB.");
    setError("");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const analyze = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await api.scan(file);
      nav(`/result/${r.id}`);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <section className="narrow">
      <h1>Upload a photo of the skin area</h1>
      <p className="lead">Use daylight, keep the camera steady and fill the frame with the affected area.</p>

      <div
        className={`drop ${drag ? "over" : ""} ${preview ? "has" : ""}`}
        onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
        role="button" tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && input.current.click()}
      >
        {preview ? <img src={preview} alt="Selected skin" /> : <p><strong>Drop an image here</strong><br />or click to choose one</p>}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files[0])} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button className="btn" disabled={!file || busy} onClick={analyze}>{busy ? "Analyzing…" : "Analyze image"}</button>
        {file && !busy && <button className="btn ghost" onClick={() => { setFile(null); setPreview(""); }}>Remove</button>}
      </div>
    </section>
  );
}
