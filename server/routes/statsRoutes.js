const express = require("express");
const router = express.Router();
const controller = require("../controllers/statsController");

router.get("/", controller.getStats);
router.get("/documents", controller.getDocumentsPaginated);

module.exports = router;
