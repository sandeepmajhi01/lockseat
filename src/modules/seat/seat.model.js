import mongoose from "mongoose";

const seatSchema = new mongoose.Schema(
  {
    coach: {
      type: String,
      required: true,
    },

    seatNumber: {
      type: Number,
      required: true,
    },

    isBooked: {
      type: Boolean,
      default: false,
    },

    bookedBy: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

seatSchema.index(
  {
    coach: 1,
    seatNumber: 1,
  },
  {
    unique: true,
  },
);

const Seat = mongoose.model("Seat", seatSchema);

export default Seat;
