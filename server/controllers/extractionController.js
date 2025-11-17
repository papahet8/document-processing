const Document = require("../models/Document");
const Extraction = require("../models/Extraction");
const { extractFromPDF, extractFromImage } = require("../services/extractionService");
const path = require("path");

exports.extractText = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    const filePath = path.join(__dirname, "..", doc.storagePath);


    const start = Date.now();
    let text = "";
    let provider = "";

    if (doc.mimeType === "application/pdf") {
      provider = "pdf-parse";
      text = await extractFromPDF(filePath);
    } else if (doc.mimeType.startsWith("image/")) {
      provider = "tesseract";
      text = await extractFromImage(filePath);
    } else {
      return res.status(415).json({ error: "File type not supported for extraction" });
    }

    const extraction = await Extraction.create({
      documentId: doc._id,
      text,
      provider,
      durationMs: Date.now() - start
    });

    res.json(extraction);

  } catch (error) {
    console.error("Extraction error:", error);

    await Extraction.create({
      documentId: req.params.id,
      provider: "unknown",
      error: error.message
    });

    res.status(500).json({ error: "Extraction failed" });
  }
};

exports.getExtraction = async (req, res) => {
  const extraction = await Extraction.findOne({ documentId: req.params.id }).sort({ createdAt: -1 });
  if (!extraction) return res.status(404).json({ error: "No extraction found" });
  res.json(extraction);
};
