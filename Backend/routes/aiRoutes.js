const express = require("express");
const { summarizeNote } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/summarize/:id", protect, summarizeNote);

module.exports = router;
