// ✅ CORRECT
const { rateLimit } = require('express-rate-limit');
const bookingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many booking attempts, slow down" }
});

module.exports = { bookingLimiter };

