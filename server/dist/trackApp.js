"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTrackRouter = createTrackRouter;
exports.createTrackApp = createTrackApp;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const express_1 = __importStar(require("express"));
const cors_1 = __importDefault(require("cors"));
const dataStore_1 = require("./services/dataStore");
const domain_1 = require("./types/domain");
function createTrackRouter() {
    const router = (0, express_1.Router)();
    // Passenger verifies with Name + Phone Number (and optional Reference ID)
    router.post("/", async (req, res) => {
        try {
            const { customerName, customerPhone, bookingId } = req.body;
            const matches = await (0, dataStore_1.listBookingsForCustomer)(customerName || "", customerPhone || "", bookingId);
            res.json({ count: matches.length, bookings: matches });
        }
        catch (err) {
            const status = err instanceof domain_1.ValidationError ? err.statusCode : 500;
            res.status(status).json({ error: err.message });
        }
    });
    return router;
}
function createTrackApp(rootDir) {
    const trackApp = (0, express_1.default)();
    const reactDist = path_1.default.join(rootDir, "client", "dist");
    trackApp.use((0, cors_1.default)());
    trackApp.use(express_1.default.json());
    trackApp.get("/api/health", (_req, res) => {
        res.json({ status: "ok", portal: "UrbanDrive Track Booking Portal (Port 5002)" });
    });
    trackApp.use("/api/track", createTrackRouter());
    if (fs_1.default.existsSync(reactDist)) {
        trackApp.use("/app", express_1.default.static(reactDist));
        trackApp.get(["/", "/app", "/app/*"], (_req, res) => {
            res.sendFile(path_1.default.join(reactDist, "index.html"));
        });
    }
    return trackApp;
}
