const Document = require("../models/Document");
const Extraction = require("../models/Extraction");
const Classification = require("../models/Classification");
const { classifyText } = require("../services/classificationService");

exports.classifyDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    const extraction = await Extraction.findOne({ documentId: doc._id }).sort({ createdAt: -1 });
    if (!extraction || !extraction.text) {
      return res.status(400).json({ error: "No extracted text found. Run extraction first." });
    }

    const result = await classifyText(extraction.text);
    // const result = await classifyText(extraction.text, "openai");

    const record = await Classification.create({
      documentId: doc._id,
      model: "huggingface",
      label: result.label,
      confidence: result.confidence,
      candidates: result.candidates,
    });

    res.json(record);
  } catch (error) {
    console.error("Classification error:", error);
    res.status(500).json({ error: "Classification failed" });
  }
};

exports.getClassification = async (req, res) => {
  const classification = await Classification.findOne({ documentId: req.params.id })
    .sort({ createdAt: -1 });
  if (!classification) return res.status(404).json({ error: "No classification found" });
  res.json(classification);
};
