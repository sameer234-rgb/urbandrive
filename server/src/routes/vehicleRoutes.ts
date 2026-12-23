import { Router, Request, Response } from "express";
import { AuthenticatedDriverRequest, requireDriverAuth } from "../middleware/driverAuth";
import {
  createVehicleForDriver,
  deleteVehicle,
  getVehicleById,
  listVehicles,
  updateVehicleForDriver
} from "../services/dataStore";
import { ForbiddenError, ValidationError } from "../types/domain";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const vehicles = await listVehicles();
    res.json({ count: vehicles.length, vehicles });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const vehicle = await getVehicleById(String(req.params.id));
    if (!vehicle) {
      res.status(404).json({ error: "Vehicle not found." });
      return;
    }
    res.json({ vehicle });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const vehicle = await createVehicleForDriver(req.driver!, req.body);
    res.status(201).json({ vehicle });
  } catch (err) {
    const status = err instanceof ValidationError ? err.statusCode : 500;
    res.status(status).json({ error: (err as Error).message });
  }
});

router.put("/:id", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const vehicle = await updateVehicleForDriver(String(req.params.id), req.driver!.id, req.body);
    if (!vehicle) {
      res.status(404).json({ error: "Vehicle not found." });
      return;
    }
    res.json({ vehicle });
  } catch (err) {
    if (err instanceof ForbiddenError || err instanceof ValidationError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: (err as Error).message });
  }
});

router.delete("/:id", requireDriverAuth, async (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const deleted = await deleteVehicle(String(req.params.id), req.driver!.id);
    if (!deleted) {
      res.status(404).json({ error: "Vehicle not found." });
      return;
    }
    res.json({ message: "Vehicle deleted." });
  } catch (err) {
    if (err instanceof ForbiddenError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
