// import Seat from "../seat/seat.model.js";
// import Booking from "./booking.model.js";

// import { ApiError } from "../../common/ApiError.js";

// export const bookSeatService = async (seatId, userId) => {
//   const seat = await Seat.findById(seatId);

//   if (!seat) {
//     throw new ApiError(404, "Seat not found");
//   }

//   if (seat.isBooked) {
//     throw new ApiError(400, "Seat already booked");
//   }

//   seat.isBooked = true;
//   seat.bookedBy = userId;

//   await seat.save();

//   const booking = await Booking.create({
//     seat: seat._id,
//     userId,
//   });

//   return booking;
// };

// import Seat from "../seat/seat.model.js";
// import Booking from "./booking.model.js";

// import { ApiError } from "../../common/ApiError.js";
// import { lockRedis } from "../../config/redis.js";

// export const bookSeatService = async (seatId, userId) => {
//   const lockKey = `seat-lock:${seatId}`;

//   // Try to acquire Redis lock
//   const acquired = await lockRedis.set(lockKey, userId, {
//     NX: true,
//     EX: 5,
//   });

//   if (!acquired) {
//     throw new ApiError(
//       409,
//       "Seat is currently being booked. Please try again.",
//     );
//   }

//   try {
//     console.log("Seat ID Received:", seatId);

//     const seat = await Seat.findById(seatId);

//     console.log("Seat Found:", seat);

//     if (!seat) {
//       throw new ApiError(404, "Seat not found");
//     }

//     if (seat.isBooked) {
//       throw new ApiError(400, "Seat already booked");
//     }

//     seat.isBooked = true;
//     seat.bookedBy = userId;

//     await seat.save();

//     const booking = await Booking.create({
//       seat: seat._id,
//       userId,
//     });

//     return booking;
//   } finally {
//     await lockRedis.del(lockKey);
//   }
// };

// import mongoose from "mongoose";

// import Seat from "../seat/seat.model.js";
// import Booking from "./booking.model.js";

// import { ApiError } from "../../common/ApiError.js";
// import { lockRedis } from "../../config/redis.js";

// export const bookSeatService = async (seatId, userId) => {
//   const lockKey = `seat-lock:${seatId}`;

//   const acquired = await lockRedis.set(lockKey, userId, {
//     NX: true,
//     EX: 5,
//   });

//   if (!acquired) {
//     throw new ApiError(
//       409,
//       "Seat is currently being booked. Please try again.",
//     );
//   }

//   const session = await mongoose.startSession();

//   try {
//     session.startTransaction();

//     const seat = await Seat.findById(seatId).session(session);

//     if (!seat) {
//       throw new ApiError(404, "Seat not found");
//     }

//     if (seat.isBooked) {
//       throw new ApiError(400, "Seat already booked");
//     }

//     seat.isBooked = true;
//     seat.bookedBy = userId;

//     await seat.save({ session });

//     const booking = await Booking.create(
//       [
//         {
//           seat: seat._id,
//           userId,
//         },
//       ],
//       { session },
//     );

//     await session.commitTransaction();

//     return booking[0];
//   } catch (error) {
//     await session.abortTransaction();

//     throw error;
//   } finally {
//     session.endSession();

//     await lockRedis.del(lockKey);
//   }
// };

import mongoose from "mongoose";

import Seat from "../seat/seat.model.js";
import Booking from "./booking.model.js";

import { ApiError } from "../../common/ApiError.js";

import { redis, lockRedis, publisher } from "../../config/redis.js";

export const bookSeatService = async (seatId, userId, idempotencyKey) => {
  // -----------------------------
  // 1. Idempotency Check
  // -----------------------------
  if (!idempotencyKey) {
    throw new ApiError(400, "Idempotency-Key header is required");
  }

  const cachedResponse = await redis.get(`idempotency:${idempotencyKey}`);

  if (cachedResponse) {
    return JSON.parse(cachedResponse);
  }

  // -----------------------------
  // 2. Acquire Redis Lock
  // -----------------------------
  const lockKey = `seat-lock:${seatId}`;

  const acquired = await lockRedis.set(lockKey, userId, {
    NX: true,
    EX: 5,
  });

  if (!acquired) {
    throw new ApiError(
      409,
      "Seat is currently being booked. Please try again.",
    );
  }

  // -----------------------------
  // 3. Start Mongo Transaction
  // -----------------------------
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // -----------------------------
    // 4. Fetch Seat
    // -----------------------------
    const seat = await Seat.findById(seatId).session(session);

    if (!seat) {
      throw new ApiError(404, "Seat not found");
    }

    if (seat.isBooked) {
      throw new ApiError(400, "Seat already booked");
    }

    // -----------------------------
    // 5. Update Seat
    // -----------------------------
    seat.isBooked = true;
    seat.bookedBy = userId;

    await seat.save({ session });

    // -----------------------------
    // 6. Create Booking
    // -----------------------------
    const booking = await Booking.create(
      [
        {
          seat: seat._id,
          userId,
        },
      ],
      { session },
    );

    // -----------------------------
    // 7. Commit Transaction
    // -----------------------------
    await session.commitTransaction();

    // -----------------------------
    // 8. Cache Idempotent Response
    // -----------------------------
    await redis.set(
      `idempotency:${idempotencyKey}`,
      JSON.stringify(booking[0]),
      {
        EX: 3600,
      },
    );

    // -----------------------------
    // 9. Publish Event
    // -----------------------------
    await publisher.publish(
      "seat-events",
      JSON.stringify({
        event: "seat-booked",
        data: {
          bookingId: booking[0]._id,
          seatId: seat._id,
          coach: seat.coach,
          seatNumber: seat.seatNumber,
          userId,
          bookedAt: booking[0].createdAt,
        },
      }),
    );

    // -----------------------------
    // 10. Return Response
    // -----------------------------
    return booking[0];
  } catch (error) {
    await session.abortTransaction();

    throw error;
  } finally {
    await session.endSession();

    await lockRedis.del(lockKey);
  }
};
