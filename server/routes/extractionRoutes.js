const express = require("express");
const router = express.Router();
const controller = require("../controllers/extractionController");

router.post("/:id", controller.extractText);
router.get("/:id", controller.getExtraction);

module.exports = router;
