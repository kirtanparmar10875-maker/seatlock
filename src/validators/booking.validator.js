// src/validators/booking.validator.js
const { z } = require("zod");

const bookSeatSchema = z.object({
  seatId: z.number().int().positive()
});

module.exports = { bookSeatSchema };``