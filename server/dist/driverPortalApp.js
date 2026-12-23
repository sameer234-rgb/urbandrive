"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDriverPortalApp = createDriverPortalApp;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const driverRoutes_1 = __importDefault(require("./routes/driverRoutes"));
const vehicleRoutes_1 = __importDefault(require("./routes/vehicleRoutes"));
const uploadRoutes_1 = __importDefault(require("./routes/uploadRoutes"));
function createDriverPortalApp(rootDir) {
    const driverApp = (0, express_1.default)();
    const reactDist = path_1.default.join(rootDir, "client", "dist");
    driverApp.use((0, cors_1.default)());
    driverApp.use(express_1.default.json({ limit: "8mb" }));
    driverApp.get("/api/health", (_req, res) => {
        res.json({ status: "ok", portal: "UrbanDrive Driver Portal (Port 5003)" });
    });
    driverApp.use("/api/drivers", driverRoutes_1.default);
    driverApp.use("/api/vehicles", vehicleRoutes_1.default);
    driverApp.use("/api/upload", uploadRoutes_1.default);
    // Serve vehicle images so uploaded & existing car photos render on Port 5003
    driverApp.use("/images", express_1.default.static(path_1.default.join(rootDir, "images")));
    if (fs_1.default.existsSync(reactDist)) {
        driverApp.use("/app", express_1.default.static(reactDist));
        driverApp.get(["/", "/app", "/app/*"], (_req, res) => {
            res.sendFile(path_1.default.join(reactDist, "index.html"));
        });
    }
    return driverApp;
}
