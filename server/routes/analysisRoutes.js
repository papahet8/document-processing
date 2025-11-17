const express = require("express");
const router = express.Router();
const controller = require("../controllers/analysisController");

router.post("/:id", controller.analyzeDocument);
router.get("/:id", controller.getAnalysis);

module.exports = router;
