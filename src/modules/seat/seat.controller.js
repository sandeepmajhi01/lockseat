import { asyncHandler } from "../../common/asyncHandler.js";
import { ApiResponse } from "../../common/ApiResponse.js";

import { getAllSeatsService, getSeatByIdService } from "./seat.service.js";

export const getAllSeatsController = asyncHandler(async (req, res) => {
  const seats = await getAllSeatsService();

  return res
    .status(200)
    .json(new ApiResponse(200, seats, "Seats fetched successfully"));
});

export const getSeatByIdController = asyncHandler(async (req, res) => {
  const seat = await getSeatByIdService(req.params.id);

  return res
    .status(200)
    .json(new ApiResponse(200, seat, "Seat fetched successfully"));
});
