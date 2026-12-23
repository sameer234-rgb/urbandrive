import { Router, Request, Response } from "express";
import { createBooking } from "../services/dataStore";
import { ValidationError } from "../types/domain";

const router = Router();

// Port 5000: Public booking submission (no passenger login required)
router.post("/", async (req: Request, res: Response) => {
  try {
    const booking = await createBooking(req.body);
    res.status(201).json({ booking });
  } catch (err) {
    const status = err instanceof ValidationError ? err.statusCode : 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

export default router;
