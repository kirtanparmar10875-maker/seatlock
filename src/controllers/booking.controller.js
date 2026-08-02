// const prisma = require("../config/prisma");
// const redisClient = require("../config/redis");
// const { getIO } = require("../socket");

// async function bookSeat(req, res) {
//   const { seatId } = req.body;

//   if (!seatId) {
//     return res.status(400).json({ success: false, message: "seatId is required" });
//   }

//   try {
//     const booking = await prisma.$transaction(async (tx) => {
//       const result = await tx.seat.updateMany({
//         where: { id: Number(seatId), status: "AVAILABLE" },
//         data: { status: "BOOKED" }
//       });

//       if (result.count === 0) {
//         throw new Error("Seat is no longer available");
//       }
//       const seat = await tx.seat.findUnique({ where: { id: Number(seatId) } });

//       return await tx.booking.create({
//         data: {
//           seatId: Number(seatId),
//           userId: req.user.id,
//           status: "CONFIRMED"
//         }
//       });
//     });

//     // Seat status changed — invalidate the cached event list
//     await redisClient.del("events:all");

//     res.status(201).json({ success: true, message: "Booking confirmed", data: booking });
//   } catch (error) {
//     res.status(409).json({ success: false, message: error.message });
//   }
// }

// async function getMyBookings(req, res) {
//   try {
//     const bookings = await prisma.booking.findMany({
//       where: { userId: req.user.id },
//       include: { seat: { include: { event: true } } }
//     });
//     res.status(200).json({ success: true, count: bookings.length, data: bookings });
//   } catch (error) {
//     res.status(500).json({ success: false, message: "Server error", error: error.message });
//   }
// }

// async function cancelBooking(req,res){
//   const { id} = req.params;

//   try{
//      const booking = await prisma.booking.findUnique({
//       where : {id : Number(id)},
//       include : {seat : true}
//      });
//      if(!booking){
//       return res.status(403).json({success : false , message :"Booking Not Found"});
//      }
//      if(booking.userId !== req.user.id){
//             return res.status(403).json({ success: false, message: "You can only cancel your own bookings" });

//      }
//      if(booking.status ==="CANCELLED"){
//             return res.status(400).json({ success: false, message: "Booking is already cancelled" });

//      }

//      const updateBooking = await prisma.$transaction(async(tx)=>{
//       await tx.seat.update({
//         where : {id : booking.seatId},
//         data : {status : "AVAILABLE"}
//       });
//       return await tx.booking.update({
//         where: { id: Number(id) },
//         data: { status: "CANCELLED" }
//       })
//      })

//      await redisClient.del("events:all");

//      const io = getIo();

//      io.to(`event : ${booking.seat.eventId}`).emit("seatReleased",{
//       seatId : booking.seatId,
//       status : "AVAILABLE"
//      })
//          res.status(200).json({ success: true, message: "Booking cancelled", data: updatedBooking });

//   }catch(error){
//     res.status(500).json({ success: false, message: "Server error", error: error.message });

//   }
// }


// module.exports = { bookSeat, getMyBookings, cancelBooking };

// ----------------------------------------------------------------------------------------------------------------------------------------
// const prisma = require("../config/prisma");
// const redisClient = require("../config/redis");
// const { getIO } = require("../socket");
// const asyncHandler = require("../utils/asyncHandler");
// const AppError = require("../utils/AppError");

// const bookSeat = asyncHandler(async (req, res) => {
//   const { seatId } = req.body;

//   const booking = await prisma.$transaction(async (tx) => {
//     const result = await tx.seat.updateMany({
//       where: { id: Number(seatId), status: "AVAILABLE" },
//       data: { status: "BOOKED" }
//     });

//     if (result.count === 0) {
//       // 409 Conflict સ્ટેટસ કોડ સાથે કસ્ટમ એરર
//       throw new AppError("Seat is no longer available", 409);
//     }
    
//     await tx.seat.findUnique({ where: { id: Number(seatId) } });

//     return await tx.booking.create({
//       data: {
//         seatId: Number(seatId),
//         userId: req.user.id,
//         status: "CONFIRMED"
//       }
//     });
//   });

//   await redisClient.del("events:all");

//   res.status(201).json({ success: true, message: "Booking confirmed", data: booking });
// });

// const getMyBookings = asyncHandler(async (req, res) => {
//   const bookings = await prisma.booking.findMany({
//     where: { userId: req.user.id },
//     include: { seat: { include: { event: true } } }
//   });
  
//   res.status(200).json({ success: true, count: bookings.length, data: bookings });
// });

// const cancelBooking = asyncHandler(async (req, res) => {
//   const { id } = req.params;

//   const booking = await prisma.booking.findUnique({
//     where: { id: Number(id) },
//     include: { seat: true }
//   });
  
//   if (!booking) {
//     throw new AppError("Booking Not Found", 404); // ઓરિજિનલ કોડમાં 403 હતું, પણ Not Found માટે 404 વધુ યોગ્ય છે
//   }
  
//   if (booking.userId !== req.user.id) {
//     throw new AppError("You can only cancel your own bookings", 403);
//   }
  
//   if (booking.status === "CANCELLED") {
//     throw new AppError("Booking is already cancelled", 400);
//   }

//   const updatedBooking = await prisma.$transaction(async (tx) => {
//     await tx.seat.update({
//       where: { id: booking.seatId },
//       data: { status: "AVAILABLE" }
//     });
    
//     return await tx.booking.update({
//       where: { id: Number(id) },
//       data: { status: "CANCELLED" }
//     });
//   });

//   await redisClient.del("events:all");

//   const io = getIO(); // ઓરિજિનલ કોડની getIo spelling ભુલ સુધારી
//   io.to(`event : ${booking.seat.eventId}`).emit("seatReleased", {
//     seatId: booking.seatId,
//     status: "AVAILABLE"
//   });

//   res.status(200).json({ success: true, message: "Booking cancelled", data: updatedBooking });
// });

// module.exports = { bookSeat, getMyBookings, cancelBooking };

// ---------------------------------------------------------------------------
const prisma = require("../config/prisma");
const redisClient = require("../config/redis");
const { getIO } = require("../socket");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const bookSeat = asyncHandler(async (req, res) => {
  const { seatId } = req.body;

  const booking = await prisma.$transaction(async (tx) => {

    // ❌ Step 1: Read seat first (unsafe)
    const seat = await tx.seat.findUnique({
      where: {
        id: Number(seatId)
      }
    });

    // ❌ Step 2: Check availability
    if (!seat || seat.status !== "AVAILABLE") {
      throw new AppError("Seat is no longer available", 409);
    }

    // ❌ Step 3: Update seat
    await tx.seat.update({
      where: {
        id: Number(seatId)
      },
      data: {
        status: "BOOKED"
      }
    });

    // ❌ Step 4: Create booking
    return await tx.booking.create({
      data: {
        seatId: Number(seatId),
        userId: req.user.id,
        status: "CONFIRMED"
      }
    });
  });

  await redisClient.del("events:all");

  res.status(201).json({
    success: true,
    message: "Booking confirmed",
    data: booking
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { userId: req.user.id },
    include: {
      seat: {
        include: {
          event: true
        }
      }
    }
  });

  res.status(200).json({
    success: true,
    count: bookings.length,
    data: bookings
  });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const booking = await prisma.booking.findUnique({
    where: { id: Number(id) },
    include: { seat: true }
  });

  if (!booking) {
    throw new AppError("Booking Not Found", 404);
  }

  if (booking.userId !== req.user.id) {
    throw new AppError("You can only cancel your own bookings", 403);
  }

  if (booking.status === "CANCELLED") {
    throw new AppError("Booking is already cancelled", 400);
  }

  const updatedBooking = await prisma.$transaction(async (tx) => {
    await tx.seat.update({
      where: {
        id: booking.seatId
      },
      data: {
        status: "AVAILABLE"
      }
    });

    return await tx.booking.update({
      where: {
        id: Number(id)
      },
      data: {
        status: "CANCELLED"
      }
    });
  });

  await redisClient.del("events:all");

  const io = getIO();

  io.to(`event:${booking.seat.eventId}`).emit("seatReleased", {
    seatId: booking.seatId,
    status: "AVAILABLE"
  });

  res.status(200).json({
    success: true,
    message: "Booking cancelled",
    data: updatedBooking
  });
});

module.exports = {
  bookSeat,
  getMyBookings,
  cancelBooking
};