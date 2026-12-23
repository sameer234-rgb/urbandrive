"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signDriverToken = signDriverToken;
exports.verifyDriverToken = verifyDriverToken;
exports.requireDriverAuth = requireDriverAuth;
const crypto_1 = __importDefault(require("crypto"));
const dataStore_1 = require("../services/dataStore");
const TOKEN_SECRET = process.env.DRIVER_TOKEN_SECRET || "urbandrive-driver-secret-2026";
function signDriverToken(driverId) {
    const payload = Buffer.from(JSON.stringify({ sub: driverId, iat: Date.now() }), "utf-8").toString("base64url");
    const sig = crypto_1.default.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
    return `${payload}.${sig}`;
}
function verifyDriverToken(token) {
    const parts = token.split(".");
    if (parts.length !== 2)
        return null;
    const [payload, sig] = parts;
    const expected = crypto_1.default.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
    if (sig !== expected)
        return null;
    try {
        const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
        return parsed.sub || null;
    }
    catch {
        return null;
    }
}
async function requireDriverAuth(req, res, next) {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
        res.status(401).json({ error: "Driver login required." });
        return;
    }
    const token = authHeader.slice(7).trim();
    const driverId = verifyDriverToken(token);
    if (!driverId) {
        res.status(401).json({ error: "Invalid or expired driver session token." });
        return;
    }
    const driver = await (0, dataStore_1.getDriverById)(driverId);
    if (!driver) {
        res.status(401).json({ error: "Driver account no longer exists." });
        return;
    }
    req.driver = driver;
    next();
}
