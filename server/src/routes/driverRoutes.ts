import { Router, Request, Response } from "express";
import {
  AuthenticatedDriverRequest,
  requireDriverAuth,
  signDriverToken
} from "../middleware/driverAuth";
import {
  changeDriverPassword,
  decideBookingForDriver,
  listBookingsForDriver,
  listVehicles,
  loginDriver,
  registerDriver,
  updateDriverProfile
} from "../services/dataStore";
import { AuthError, ForbiddenError, ValidationError } from "../types/domain";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  try {
    const driver = await registerDriver(req.body);
    const token = signDriverToken(driver.id);
    res.status(201).json({ driver, token });
  } catch (err) {
    const status = err instanceof ValidationError ? err.statusCode : 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const driver = await loginDriver(req.body.phoneOrEmail || req.body.phone || "", req.body.password || "");
    const token = signDriverToken(driver.id);
    res.json({ driver, token });
  } catch (err) {
    const status = err instanceof AuthError ? err.statusCode : 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

router.get("/me", requireDriverAuth, (req: AuthenticatedDriverRequest, res: Response) => {
  res.json({ driver: req.driver });
});

router.put("/me", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const updated = await updateDriverProfile(req.driver!.id, req.body);
    if (!updated) {
      res.status(404).json({ error: "Driver not found." });
      return;
    }
    res.json({ driver: updated });
  } catch (err) {
    const status = err instanceof ValidationError ? err.statusCode : 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

router.put("/me/password", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    await changeDriverPassword(req.driver!.id, currentPassword || "", newPassword || "");
    res.json({ message: "Password updated successfully." });
  } catch (err) {
    if (err instanceof AuthError || err instanceof ValidationError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/me/vehicles", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const all = await listVehicles();
    const mine = all.filter((v) => v.driverId === req.driver!.id);
    res.json({ count: mine.length, vehicles: mine });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/me/bookings", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const bookings = await listBookingsForDriver(req.driver!.id);
    res.json({ count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.patch("/me/bookings/:id", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const updated = await decideBookingForDriver(
      String(req.params.id),
      req.driver!.id,
      req.body.decision,
      req.body.reason
    );
    if (!updated) {
      res.status(404).json({ error: "Booking not found." });
      return;
    }
    res.json({ booking: updated });
  } catch (err) {
    if (err instanceof ForbiddenError || err instanceof ValidationError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
