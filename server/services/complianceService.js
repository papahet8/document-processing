function runComplianceChecks(entities) {
  const rules = [];

  if (!entities.dates || entities.dates.length === 0) {
    rules.push({ ruleId: "REQ_DATE", passed: false, message: "Missing date in document" });
  } else {
    rules.push({ ruleId: "REQ_DATE", passed: true, message: "Date found" });
  }

  if (entities.amounts.some(a => a.value <= 0)) {
    rules.push({ ruleId: "AMOUNT_POSITIVE", passed: false, message: "Invalid amount detected" });
  } else {
    rules.push({ ruleId: "AMOUNT_POSITIVE", passed: true, message: "Amounts valid" });
  }

  const hasPAN = entities.taxIds.some(t => t.type === "PAN");
  rules.push({
    ruleId: "PAN_PRESENT",
    passed: hasPAN,
    message: hasPAN ? "PAN found" : "No PAN detected"
  });

  return rules;
}

module.exports = { runComplianceChecks };
