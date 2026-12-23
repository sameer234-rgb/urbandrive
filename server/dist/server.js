"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const vehicleRoutes_1 = __importDefault(require("./routes/vehicleRoutes"));
const bookingRoutes_1 = __importDefault(require("./routes/bookingRoutes"));
const driverRoutes_1 = __importDefault(require("./routes/driverRoutes"));
const uploadRoutes_1 = __importDefault(require("./routes/uploadRoutes"));
const dataStore_1 = require("./services/dataStore");
const adminApp_1 = require("./adminApp");
const trackApp_1 = require("./trackApp");
const driverPortalApp_1 = require("./driverPortalApp");
const app = (0, express_1.default)();
const PORT = Number(process.env.PORT || 5000);
const ADMIN_PORT = Number(process.env.ADMIN_PORT || 5001);
const TRACK_PORT = Number(process.env.TRACK_PORT || 5002);
const DRIVER_PORT = Number(process.env.DRIVER_PORT || 5003);
const ADMIN_HOST = process.env.ADMIN_HOST || "127.0.0.1";
const ROOT_DIR = path_1.default.resolve(__dirname, "..", "..");
const REACT_DIST = path_1.default.join(ROOT_DIR, "client", "dist");
const isCloudManaged = Boolean(process.env.RENDER ||
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.FLY_APP_NAME ||
    process.env.DYNO ||
    process.env.HEROKU_APP_NAME ||
    process.env.KOYEB_APP_ID ||
    (process.env.PORT && process.env.PORT !== "5000"));
const SINGLE_PORT_MODE = process.env.SINGLE_PORT === "true" ||
    (process.env.SINGLE_PORT !== "false" && isCloudManaged);
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: "8mb" }));
app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok",
        service: "UrbanDrive Public Server",
        port: PORT,
        singlePortMode: SINGLE_PORT_MODE,
        storage: (0, dataStore_1.getStoreMode)()
    });
});
// Mount all portal APIs on the primary port (supports both cloud single-port and local modes)
app.use("/api/vehicles", vehicleRoutes_1.default);
app.use("/api/bookings", bookingRoutes_1.default);
app.use("/api/track", (0, trackApp_1.createTrackRouter)());
app.use("/api/drivers", driverRoutes_1.default);
app.use("/api/upload", uploadRoutes_1.default);
// Mount Admin DB Console at /admin/ on the primary port (HTTP Basic Auth)
const adminApp = (0, adminApp_1.createAdminApp)();
app.use("/admin", (req, res, next) => {
    if (req.originalUrl.split("?")[0] === "/admin") {
        res.redirect(301, "/admin/");
        return;
    }
    next();
}, adminApp);
if (fs_1.default.existsSync(REACT_DIST)) {
    app.use("/app", express_1.default.static(REACT_DIST));
    app.get(["/app/*", "/track", "/track/*", "/driver", "/driver/*"], (_req, res) => {
        res.sendFile(path_1.default.join(REACT_DIST, "index.html"));
    });
}
// Serve the original UrbanDrive static website untouched at /
app.use(express_1.default.static(ROOT_DIR));
async function bootstrap() {
    app.listen(PORT, () => {
        console.log(`UrbanDrive Homepage & Portals running on http://localhost:${PORT} (storage: ${(0, dataStore_1.getStoreMode)()})`);
    });
    if (!SINGLE_PORT_MODE) {
        adminApp.listen(ADMIN_PORT, ADMIN_HOST, () => {
            console.log(`UrbanDrive ADMIN DB Console running on http://${ADMIN_HOST}:${ADMIN_PORT} (auth required)`);
        });
        const trackApp = (0, trackApp_1.createTrackApp)(ROOT_DIR);
        trackApp.listen(TRACK_PORT, () => {
            console.log(`UrbanDrive Track Booking Portal running on http://localhost:${TRACK_PORT}`);
        });
        const driverPortalApp = (0, driverPortalApp_1.createDriverPortalApp)(ROOT_DIR);
        driverPortalApp.listen(DRIVER_PORT, () => {
            console.log(`UrbanDrive Driver Login & Portal running on http://localhost:${DRIVER_PORT}`);
        });
    }
    else {
        console.log("Single-port mode enabled: /app/, /track, /driver, and /admin/ are served on the main PORT.");
    }
    const { mode } = await (0, dataStore_1.initDataStore)();
    console.log(`Storage initialized in ${mode} mode.`);
    // Periodically auto-reject bookings older than 2 days (48 hours)
    await (0, dataStore_1.expireOverdueBookings)();
    setInterval(() => {
        void (0, dataStore_1.expireOverdueBookings)();
    }, 60_000);
}
bootstrap().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
