const express = require("express");
const router = express.Router();
const { createEvent, getAllEvents, getEventById } = require("../controllers/event.controller");
const { protect, authorize } = require("../middleware/auth.middleware");

router.post("/", protect, authorize("ORGANIZER", "ADMIN"), createEvent);
router.get("/", getAllEvents);
router.get("/:id", getEventById);

module.exports = router;