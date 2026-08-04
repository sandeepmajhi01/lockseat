import mongoose from "mongoose";

import { env } from "../../config/env.js";
import Seat from "./seat.model.js";

const seedSeats = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);

    console.log("MongoDB Connected");

    await Seat.deleteMany();

    const seats = [];

    const coaches = ["A1", "A2"];

    coaches.forEach((coach) => {
      for (let seatNumber = 1; seatNumber <= 50; seatNumber++) {
        seats.push({
          coach,
          seatNumber,
        });
      }
    });

    await Seat.insertMany(seats);

    console.log(`${seats.length} seats inserted successfully`);

    process.exit(0);
  } catch (error) {
    console.error(error);

    process.exit(1);
  }
};

seedSeats();
