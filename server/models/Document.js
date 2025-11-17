const mongoose = require("mongoose");

const DocumentSchema = new mongoose.Schema({
  originalName: String,
  filename: String,
  mimeType: String,
  size: Number,
  storagePath: String,
  status: {
    type: String,
    default: "uploaded"
  }
}, { timestamps: true });

module.exports = mongoose.model("Document", DocumentSchema);
