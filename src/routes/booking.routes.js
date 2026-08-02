const express = require("express");
const router = express.Router();
const { bookSeat, getMyBookings, cancelBooking } = require("../controllers/booking.controller");

const { protect } = require("../middleware/auth.middleware");
const { bookingLimiter } = require("../middleware/rateLimiter.middleware");

router.post("/", protect, bookingLimiter, bookSeat);
router.get("/me", protect, getMyBookings);
router.delete("/:id", protect, cancelBooking);

module.exports = router;