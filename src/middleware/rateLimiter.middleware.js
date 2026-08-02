const rateLimit = require("../../node_modules/express-rate-limit/dist/index.d.cts");

const bookingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many booking attempts, slow down" }
});

module.exports = { bookingLimiter };

