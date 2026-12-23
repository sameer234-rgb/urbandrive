import path from "path";
import fs from "fs";
import express from "express";
import cors from "cors";
import vehicleRoutes from "./routes/vehicleRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import driverRoutes from "./routes/driverRoutes";
import uploadRoutes from "./routes/uploadRoutes";
import { expireOverdueBookings, getStoreMode, initDataStore } from "./services/dataStore";
import { createAdminApp } from "./adminApp";
import { createTrackApp, createTrackRouter } from "./trackApp";
import { createDriverPortalApp } from "./driverPortalApp";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const ADMIN_PORT = Number(process.env.ADMIN_PORT || 5001);
const TRACK_PORT = Number(process.env.TRACK_PORT || 5002);
const DRIVER_PORT = Number(process.env.DRIVER_PORT || 5003);
const ADMIN_HOST = process.env.ADMIN_HOST || "127.0.0.1";
const ROOT_DIR = path.resolve(__dirname, "..", "..");
const REACT_DIST = path.join(ROOT_DIR, "client", "dist");

const isCloudManaged = Boolean(
  process.env.RENDER ||
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.FLY_APP_NAME ||
    process.env.DYNO ||
    process.env.HEROKU_APP_NAME ||
    process.env.KOYEB_APP_ID ||
    (process.env.PORT && process.env.PORT !== "5000")
);
const SINGLE_PORT_MODE =
  process.env.SINGLE_PORT === "true" ||
  (process.env.SINGLE_PORT !== "false" && isCloudManaged);

app.use(cors());
app.use(express.json({ limit: "8mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "UrbanDrive Public Server",
    port: PORT,
    singlePortMode: SINGLE_PORT_MODE,
    storage: getStoreMode()
  });
});

// Mount all portal APIs on the primary port (supports both cloud single-port and local modes)
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/track", createTrackRouter());
app.use("/api/drivers", driverRoutes);
app.use("/api/upload", uploadRoutes);

// Mount Admin DB Console at /admin/ on the primary port (HTTP Basic Auth)
const adminApp = createAdminApp();
app.use(
  "/admin",
  (req, res, next) => {
    if (req.originalUrl.split("?")[0] === "/admin") {
      res.redirect(301, "/admin/");
      return;
    }
    next();
  },
  adminApp
);

if (fs.existsSync(REACT_DIST)) {
  app.use("/app", express.static(REACT_DIST));
  app.get(["/app/*", "/track", "/track/*", "/driver", "/driver/*"], (_req, res) => {
    res.sendFile(path.join(REACT_DIST, "index.html"));
  });
}

// Serve the original UrbanDrive static website untouched at /
app.use(express.static(ROOT_DIR));

async function bootstrap(): Promise<void> {
  app.listen(PORT, () => {
    console.log(`UrbanDrive Homepage & Portals running on http://localhost:${PORT} (storage: ${getStoreMode()})`);
  });

  if (!SINGLE_PORT_MODE) {
    adminApp.listen(ADMIN_PORT, ADMIN_HOST, () => {
      console.log(`UrbanDrive ADMIN DB Console running on http://${ADMIN_HOST}:${ADMIN_PORT} (auth required)`);
    });

    const trackApp = createTrackApp(ROOT_DIR);
    trackApp.listen(TRACK_PORT, () => {
      console.log(`UrbanDrive Track Booking Portal running on http://localhost:${TRACK_PORT}`);
    });

    const driverPortalApp = createDriverPortalApp(ROOT_DIR);
    driverPortalApp.listen(DRIVER_PORT, () => {
      console.log(`UrbanDrive Driver Login & Portal running on http://localhost:${DRIVER_PORT}`);
    });
  } else {
    console.log("Single-port mode enabled: /app/, /track, /driver, and /admin/ are served on the main PORT.");
  }

  const { mode } = await initDataStore();
  console.log(`Storage initialized in ${mode} mode.`);

  // Periodically auto-reject bookings older than 2 days (48 hours)
  await expireOverdueBookings();
  setInterval(() => {
    void expireOverdueBookings();
  }, 60_000);
}

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
