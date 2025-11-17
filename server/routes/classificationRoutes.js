const express = require("express");
const router = express.Router();
const controller = require("../controllers/classificationController");

router.post("/:id", controller.classifyDocument);
router.get("/:id", controller.getClassification);

module.exports = router;
