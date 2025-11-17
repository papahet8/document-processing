const mongoose = require("mongoose");

const classificationSchema = new mongoose.Schema(
  {
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document", required: true },
    model: { type: String, default: "rules" },
    label: { type: String, required: true },
    confidence: { type: Number, default: 0.8 },
    // candidates: [{ label: String, score: Number }],
    candidates: { type: Array, default: [] },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Classification", classificationSchema);
