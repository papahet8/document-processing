// const express = require("express");
// const router = express.Router();
// const upload = require("../config/multer");
// const controller = require("../controllers/documentsController");

// router.post("/upload", upload.single("file"), controller.uploadDocument);
// router.get("/", controller.getDocuments);

// module.exports = router;

const router = require("express").Router();
const upload = require("../config/multer");
const sniffType = require("../middlewares/sniffType");
const controller = require("../controllers/documentsController");

router.post("/upload", upload.single("file"), sniffType, controller.uploadDocument);
router.get("/", controller.getDocuments);
router.get("/getDocumentsPaginated", controller.getDocumentsPaginated);

module.exports = router;
