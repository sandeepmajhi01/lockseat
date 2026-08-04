import { Router } from "express";

import { bookSeatController } from "./booking.controller.js";

const router = Router();

router.post("/", bookSeatController);

export default router;
