const mongoose = require("mongoose");
module.exports = mongoose.model(
  "Scan",
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
      condition: String,
      confidence: Number,
      risk: { type: String, enum: ["low", "medium", "high"] },
      top3: [{ condition: String, confidence: Number }],
      demo: Boolean,
    },
    { timestamps: true }
  )
);
