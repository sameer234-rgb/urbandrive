import path from "path";
import fs from "fs";
import express, { Request, Response, Router } from "express";
import cors from "cors";
import { listBookingsForCustomer } from "./services/dataStore";
import { ValidationError } from "./types/domain";

export function createTrackRouter(): Router {
  const router = Router();

  // Passenger verifies with Name + Phone Number (and optional Reference ID)
  router.post("/", async (req: Request, res: Response) => {
    try {
      const { customerName, customerPhone, bookingId } = req.body as {
        customerName?: string;
        customerPhone?: string;
        bookingId?: string;
      };
      const matches = await listBookingsForCustomer(
        customerName || "",
        customerPhone || "",
        bookingId
      );
      res.json({ count: matches.length, bookings: matches });
    } catch (err) {
      const status = err instanceof ValidationError ? err.statusCode : 500;
      res.status(status).json({ error: (err as Error).message });
    }
  });

  return router;
}

export function createTrackApp(rootDir: string): express.Express {
  const trackApp = express();
  const reactDist = path.join(rootDir, "client", "dist");

  trackApp.use(cors());
  trackApp.use(express.json());

  trackApp.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", portal: "UrbanDrive Track Booking Portal (Port 5002)" });
  });

  trackApp.use("/api/track", createTrackRouter());

  if (fs.existsSync(reactDist)) {
    trackApp.use("/app", express.static(reactDist));
    trackApp.get(["/", "/app", "/app/*"], (_req: Request, res: Response) => {
      res.sendFile(path.join(reactDist, "index.html"));
    });
  }

  return trackApp;
}
