const dayjs = require("dayjs");

function extractDates(text) {
  const regex = /\b(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s\d{1,2},?\s\d{4})/gi;
  const matches = text.match(regex) || [];
  return matches.map(raw => {
    const iso = dayjs(raw).isValid() ? dayjs(raw).toISOString() : null;
    return { raw, iso };
  });
}

function extractAmounts(text) {
  const regex = /₹?\$?\s?([0-9]{1,3}(,[0-9]{3})*(\.[0-9]{1,2})?|[0-9]+(\.[0-9]{1,2})?)/g;
  const matches = text.match(regex) || [];
  return matches.map(raw => ({
    raw,
    value: parseFloat(raw.replace(/[^0-9.]/g, "")) || 0,
    currency: raw.includes("₹")
      ? "INR"
      : raw.includes("$")
      ? "USD"
      : "UNKNOWN",
  }));
}


function extractTaxIds(text) {
  const panRegex = /[A-Z]{5}\d{4}[A-Z]{1}/g;
  const gstRegex = /\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]/g;
  const result = [];

  (text.match(panRegex) || []).forEach(id => result.push({ type: "PAN", value: id }));
  (text.match(gstRegex) || []).forEach(id => result.push({ type: "GST", value: id }));
  return result;
}

function extractCompanies(text) {
  const regex = /\b[A-Z][A-Za-z0-9&.\s]+(Ltd|Limited|Pvt|LLC|Inc|Corporation)\b/g;
  const matches = text.match(regex) || [];
  return matches.map(name => ({ name }));
}

function extractClauses(text) {
  const regex = /(termination|governing law|payment terms|renewal|confidentiality)/gi;
  const matches = text.match(regex) || [];
  return matches.map(c => ({
    type: c.toLowerCase(),
    text: text.slice(Math.max(text.toLowerCase().indexOf(c.toLowerCase()) - 50, 0), 200)
  }));
}

module.exports = {
  extractDates,
  extractAmounts,
  extractTaxIds,
  extractCompanies,
  extractClauses
};

