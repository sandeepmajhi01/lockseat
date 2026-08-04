// import { asyncHandler } from "../../common/asyncHandler.js";
// import { ApiResponse } from "../../common/ApiResponse.js";

// import { bookSeatService } from "./booking.service.js";

// export const bookSeatController = asyncHandler(async (req, res) => {
//   const { seatId, userId } = req.body;

//   const booking = await bookSeatService(seatId, userId);

//   return res
//     .status(201)
//     .json(new ApiResponse(201, booking, "Seat booked successfully"));
// });

import { asyncHandler } from "../../common/asyncHandler.js";
import { ApiResponse } from "../../common/ApiResponse.js";

import { bookSeatService } from "./booking.service.js";

export const bookSeatController = asyncHandler(async (req, res) => {
  const { seatId, userId } = req.body;

  const idempotencyKey = req.headers["idempotency-key"];

  const booking = await bookSeatService(seatId, userId, idempotencyKey);

  return res
    .status(201)
    .json(new ApiResponse(201, booking, "Seat booked successfully"));
});
