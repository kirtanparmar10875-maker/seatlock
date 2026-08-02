// const prisma = require("../config/prisma");
// const redisClient = require("../config/redis");

// async function createEvent(req, res) {
//   try {
//     const { name, venue, totalSeats } = req.body;

//     if (!name || !venue || !totalSeats) {
//       return res.status(400).json({ success: false, message: "name, venue, totalSeats are required" });
//     }

//     const seatData = Array.from({ length: totalSeats }, (_, i) => ({
//       label: `A${i + 1}`
//     }));

//     const event = await prisma.event.create({
//       data: {
//         name,
//         venue,
//         organizerId: req.user.id,
//         seats: { create: seatData }
//       },
//       include: { seats: true }
//     });

//     // New event exists now — clear the cached list so it shows up immediately
//     await redisClient.del("events:all");

//     res.status(201).json({ success: true, data: event });
//   } catch (error) {
//     res.status(500).json({ success: false, message: "Server error", error: error.message });
//   }
// }

// async function getAllEvents(req, res) {
//   const cacheKey = "events:all";

//   try {
//     const cached = await redisClient.get(cacheKey);
//     if (cached) {
//       return res.status(200).json({ success: true, source: "cache", data: JSON.parse(cached) });
//     }

//     const events = await prisma.event.findMany({ include: { seats: true } });

//     await redisClient.setEx(cacheKey, 30, JSON.stringify(events));

//     res.status(200).json({ success: true, source: "database", data: events });
//   } catch (error) {
//     res.status(500).json({ success: false, message: "Server error", error: error.message });
//   }
// }


// async function getEventById(req, res) {
//   try {
//     const { id } = req.params;

//     const event = await prisma.event.findUnique({
//       where: { id: Number(id) },
//       include: { seats: true }
//     });

//     if (!event) {
//       return res.status(404).json({ success: false, message: "Event not found" });
//     }

//     res.status(200).json({ success: true, data: event });
//   } catch (error) {
//     res.status(500).json({ success: false, message: "Server error", error: error.message });
//   }
// }

// module.exports = { createEvent, getAllEvents, getEventById };

// -----------------------------------------------------------------------------------------------------------------------------------------
const prisma = require("../config/prisma");
const redisClient = require("../config/redis");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const createEvent = asyncHandler(async (req, res) => {
  const { name, venue, totalSeats } = req.body;

  const seatData = Array.from({ length: totalSeats }, (_, i) => ({
    label: `A${i + 1}`
  }));

  const event = await prisma.event.create({
    data: {
      name,
      venue,
      organizerId: req.user.id,
      seats: { create: seatData }
    },
    include: { seats: true }
  });

  await redisClient.del("events:all");

  res.status(201).json({ success: true, data: event });
});

const getAllEvents = asyncHandler(async (req, res) => {
  const cacheKey = "events:all";

  const cached = await redisClient.get(cacheKey);
  if (cached) {
    return res.status(200).json({ success: true, source: "cache", data: JSON.parse(cached) });
  }

  const events = await prisma.event.findMany({ include: { seats: true } });

  await redisClient.setEx(cacheKey, 30, JSON.stringify(events));

  res.status(200).json({ success: true, source: "database", data: events });
});

const getEventById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const event = await prisma.event.findUnique({
    where: { id: Number(id) },
    include: { seats: true }
  });

  if (!event) {
    throw new AppError("Event not found", 404);
  }

  res.status(200).json({ success: true, data: event });
});

module.exports = { createEvent, getAllEvents, getEventById };