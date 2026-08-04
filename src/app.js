import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { errorMiddleware } from "./middleware/error.middleware.js";
import seatRoutes from "./modules/seat/index.js";
import bookingRoutes from "./modules/booking/index.js";

const app = express();

app.use(cors());

app.use(helmet());

app.use(morgan("dev"));

app.use(express.json());

app.use("/seats", seatRoutes);
app.use("/booking", bookingRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "LockSeat API Running",
  });
});

app.use(errorMiddleware);

export default app;
