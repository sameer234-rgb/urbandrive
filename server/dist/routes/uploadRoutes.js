"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const express_1 = require("express");
const driverAuth_1 = require("../middleware/driverAuth");
const router = (0, express_1.Router)();
const UPLOADS_DIR = path_1.default.resolve(__dirname, "..", "..", "..", "images", "uploads");
router.post("/", driverAuth_1.requireDriverAuth, (req, res) => {
    try {
        const { filename, dataUrl } = req.body;
        if (!dataUrl || typeof dataUrl !== "string") {
            res.status(400).json({ error: "Image dataUrl is required." });
            return;
        }
        const match = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i.exec(dataUrl);
        if (!match) {
            res.status(400).json({ error: "Only PNG, JPG, JPEG, or WEBP images are supported." });
            return;
        }
        const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
        const buffer = Buffer.from(match[2], "base64");
        if (buffer.length > 5 * 1024 * 1024) {
            res.status(400).json({ error: "Image must be smaller than 5 MB." });
            return;
        }
        if (!fs_1.default.existsSync(UPLOADS_DIR)) {
            fs_1.default.mkdirSync(UPLOADS_DIR, { recursive: true });
        }
        const baseSafe = (filename || "vehicle")
            .replace(/\.[^.]+$/, "")
            .replace(/[^a-zA-Z0-9_-]/g, "_")
            .slice(0, 32);
        const outName = `${Date.now()}-${baseSafe || "car"}.${ext}`;
        fs_1.default.writeFileSync(path_1.default.join(UPLOADS_DIR, outName), buffer);
        res.status(201).json({ url: `images/uploads/${outName}` });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;
