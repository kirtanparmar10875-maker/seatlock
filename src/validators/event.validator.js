// src/validators/event.validator.js
const { z } = require("zod");

const createEventSchema = z.object({
  name: z.string().min(1),
  venue: z.string().min(1),
  totalSeats: z.number().int().positive()
});

module.exports = { createEventSchema };