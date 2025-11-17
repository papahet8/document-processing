const Document = require("../models/Document");

exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const doc = await Document.create({
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      storagePath: `uploads/${req.file.filename}`
    });

    res.status(201).json(doc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
};

exports.getDocuments = async (req, res) => {
  try {
    const docs = await Document.find().sort({ createdAt: -1 }).limit(20);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: "Error fetching documents" });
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