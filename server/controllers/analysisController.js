const Document = require("../models/Document");
const Extraction = require("../models/Extraction");
const Analysis = require("../models/Analysis");
const nlp = require("../services/nlpService");
const { runComplianceChecks } = require("../services/complianceService");

exports.analyzeDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Document not found" });

    const extraction = await Extraction.findOne({ documentId: doc._id }).sort({ createdAt: -1 });
    if (!extraction || !extraction.text) {
      return res.status(400).json({ error: "No extracted text found" });
    }

    const text = extraction.text;


    const entities = {
      dates: nlp.extractDates(text),
      amounts: nlp.extractAmounts(text),
      taxIds: nlp.extractTaxIds(text),
      companies: nlp.extractCompanies(text),
      clauses: nlp.extractClauses(text)
    };

    const compliance = runComplianceChecks(entities);

    const record = await Analysis.create({ documentId: doc._id, entities, compliance });

    res.json(record);
  } catch (error) {
    console.error("Analysis error:", error);
    res.status(500).json({ error: "Analysis failed" });
  }
};

exports.getAnalysis = async (req, res) => {
  const record = await Analysis.findOne({ documentId: req.params.id }).sort({ createdAt: -1 });
  if (!record) return res.status(404).json({ error: "No analysis found" });
  res.json(record);
};
