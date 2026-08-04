import Seat from "./seat.model.js";
import { ApiError } from "../../common/ApiError.js";

// Get all seats
export const getAllSeatsService = async () => {
  const seats = await Seat.find().sort({
    coach: 1,
    seatNumber: 1,
  });

  return seats;
};

// Get one seat
export const getSeatByIdService = async (seatId) => {
  const seat = await Seat.findById(seatId);

  if (!seat) {
    throw new ApiError(404, "Seat not found");
  }

  return seat;
};
