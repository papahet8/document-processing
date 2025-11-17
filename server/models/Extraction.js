const mongoose = require("mongoose");

const ExtractionSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document" },
  text: String,
  provider: String, 
  error: String,
  durationMs: Number
}, { timestamps: true });

module.exports = mongoose.model("Extraction", ExtractionSchema);

