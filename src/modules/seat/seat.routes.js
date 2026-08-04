import { Router } from "express";

import {
  getAllSeatsController,
  getSeatByIdController,
} from "./seat.controller.js";

const router = Router();

router.get("/", getAllSeatsController);

router.get("/:id", getSeatByIdController);

export default router;
