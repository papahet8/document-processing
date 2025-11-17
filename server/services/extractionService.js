const fs = require("fs");
const Tesseract = require("tesseract.js-node");
const pdfParse = require("pdf-parse");   // ✅ works now

const extractFromPDF = async (filePath) => {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return data.text;
};

const extractFromImage = async (filePath) => {
  const result = await Tesseract.recognize(filePath, "eng");
  return result.data.text;
};

module.exports = {
  extractFromPDF,
  extractFromImage
};
