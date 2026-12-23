import fs from "fs";
import path from "path";
import { Router, Response } from "express";
import { AuthenticatedDriverRequest, requireDriverAuth } from "../middleware/driverAuth";

const router = Router();
const UPLOADS_DIR = path.resolve(__dirname, "..", "..", "..", "images", "uploads");

router.post("/", requireDriverAuth, (req: AuthenticatedDriverRequest, res: Response) => {
  try {
    const { filename, dataUrl } = req.body as { filename?: string; dataUrl?: string };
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

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    const baseSafe = (filename || "vehicle")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 32);
    const outName = `${Date.now()}-${baseSafe || "car"}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, outName), buffer);

    res.status(201).json({ url: `images/uploads/${outName}` });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
