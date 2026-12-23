import path from "path";
import fs from "fs";
import express, { Request, Response } from "express";
import cors from "cors";
import driverRoutes from "./routes/driverRoutes";
import vehicleRoutes from "./routes/vehicleRoutes";
import uploadRoutes from "./routes/uploadRoutes";

export function createDriverPortalApp(rootDir: string): express.Express {
  const driverApp = express();
  const reactDist = path.join(rootDir, "client", "dist");

  driverApp.use(cors());
  driverApp.use(express.json({ limit: "8mb" }));

  driverApp.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", portal: "UrbanDrive Driver Portal (Port 5003)" });
  });

  driverApp.use("/api/drivers", driverRoutes);
  driverApp.use("/api/vehicles", vehicleRoutes);
  driverApp.use("/api/upload", uploadRoutes);

  // Serve vehicle images so uploaded & existing car photos render on Port 5003
  driverApp.use("/images", express.static(path.join(rootDir, "images")));

  if (fs.existsSync(reactDist)) {
    driverApp.use("/app", express.static(reactDist));
    driverApp.get(["/", "/app", "/app/*"], (_req: Request, res: Response) => {
      res.sendFile(path.join(reactDist, "index.html"));
    });
  }

  return driverApp;
}
