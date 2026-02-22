const express = require("express");
const {createBug, getBugs, updateBugStatus, deleteBug, addComment, assignBug} = require("../controllers/bugController");
const {protect} = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const router = express.Router();

router.post ("/", protect, createBug);
router.get("/", protect, getBugs);
router.patch("/:id/status", protect, updateBugStatus);
router.delete("/:id", protect, deleteBug);
router.post("/:id/comments", protect, addComment);
router.post("/:id/assign", protect, adminOnly, assignBug);
module.exports = router;  