const Document = require("../models/Document");
const Classification = require("../models/Classification");
const Extraction = require("../models/Extraction");

exports.getStats = async (req, res) => {
  try {
    const totalDocs = await Document.countDocuments();
    const extracted = await Extraction.distinct("documentId");
    const classified = await Classification.distinct("documentId");

    const classificationCounts = await Classification.aggregate([
      { $group: { _id: "$label", count: { $sum: 1 } } },
      { $project: { label: "$_id", count: 1, _id: 0 } }
    ]);

    const recentDocs = await Document.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select("originalName mimeType createdAt");

    res.json({
      totals: {
        documents: totalDocs,
        extracted: extracted.length,
        classified: classified.length
      },
      classificationCounts,
      recent: recentDocs
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDocumentsPaginated = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    const filters = {};

    if (req.query.search) {
      filters.originalName = { $regex: req.query.search, $options: "i" };
    }

    if (req.query.mimeType) {
      filters.mimeType = { $regex: req.query.mimeType, $options: "i" };
    }

    const documents = await Document.find(filters)
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit)
      .select("originalName mimeType size createdAt");

    const total = await Document.countDocuments(filters);

    res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      results: documents,
    });
  } catch (err) {
    console.error("Pagination API error:", err);
    res.status(500).json({ error: "Failed to fetch documents" });
  }
};

