const router = require("express").Router();
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const auth = require("../middleware/auth");
const Scan = require("../models/Scan");
const { INFO, riskFor } = require("../data/conditions");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_r, f, cb) => cb(/^image\/(jpeg|png|webp)$/.test(f.mimetype) ? null : new Error("Only JPG, PNG or WebP images"), true),
});

// Attach advice, products and doctor message to a saved scan
const present = (s) => {
  const info = INFO[s.condition] || {};
  const high = s.risk === "high";
  return {
    id: s._id,
    condition: s.condition,
    confidence: s.confidence,
    risk: s.risk,
    top3: s.top3,
    demo: s.demo,
    createdAt: s.createdAt,
    about: info.about,
    care: info.care || [],
    // never suggest self-treatment products for high-risk results
    products: high ? [] : info.products || [],
    seeDoctor: high || s.risk === "medium" || s.confidence < 0.5,
    doctorMessage: high
      ? "This result is HIGH risk. Please consult a dermatologist as soon as possible. Do not try to treat it yourself."
      : s.confidence < 0.5
      ? "The result is uncertain. A doctor should look at this to be sure."
      : s.risk === "medium"
      ? "Book a dermatologist visit if this does not improve in 1-2 weeks."
      : null,
  };
};

router.post("/", auth, (req, res) => {
  upload.single("image")(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: "Please choose an image" });
    try {
      const fd = new FormData();
      fd.append("image", req.file.buffer, { filename: "scan.jpg", contentType: req.file.mimetype });
      const mlUrl = (process.env.ML_URL || "http://localhost:8000").replace(/\/$/, "");
      const { data } = await axios.post(`${mlUrl}/predict`, fd, {
        headers: fd.getHeaders(),
        timeout: 120000,
      });
      const scan = await Scan.create({
        user: req.userId,
        condition: data.condition,
        confidence: data.confidence,
        top3: data.top3,
        demo: data.demo,
        risk: riskFor(data.condition, data.confidence),
      });
      res.status(201).json(present(scan));
    } catch (e) {
      const msg = e.response?.data?.error || (e.code === "ECONNREFUSED" ? "ML service is not running (start ml-service/app.py)" : "Analysis failed");
      res.status(502).json({ error: msg });
    }
  });
});

router.get("/", auth, async (req, res) => {
  const scans = await Scan.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
  res.json(scans.map(present));
});

router.get("/:id", auth, async (req, res) => {
  try {
    const s = await Scan.findOne({ _id: req.params.id, user: req.userId });
    if (!s) return res.status(404).json({ error: "Scan not found" });
    res.json(present(s));
  } catch {
    res.status(404).json({ error: "Scan not found" });
  }
});

module.exports = router;
