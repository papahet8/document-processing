const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document", required: true },
    entities: {
      dates: [{ raw: String, iso: String }],
      amounts: [{ raw: String, value: Number, currency: String }],
      taxIds: [{ type: String, value: String }],
      companies: [{ name: String }],
      clauses: [{ type: String, text: String }]
    },
    compliance: [
      {
        ruleId: String,
        passed: Boolean,
        message: String
      }
    ],
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Analysis", analysisSchema);
