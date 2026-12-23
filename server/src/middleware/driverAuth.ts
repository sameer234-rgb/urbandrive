import crypto from "crypto";
import { NextFunction, Request, Response } from "express";
import { getDriverById } from "../services/dataStore";
import { PublicDriverProfile } from "../types/domain";

const TOKEN_SECRET = process.env.DRIVER_TOKEN_SECRET || "urbandrive-driver-secret-2026";

export interface AuthenticatedDriverRequest extends Request {
  driver?: PublicDriverProfile;
}

export function signDriverToken(driverId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: driverId, iat: Date.now() }),
    "utf-8"
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyDriverToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as { sub?: string };
    return parsed.sub || null;
  } catch {
    return null;
  }
}

export async function requireDriverAuth(
  req: AuthenticatedDriverRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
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
  const driver = await getDriverById(driverId);
  if (!driver) {
    res.status(401).json({ error: "Driver account no longer exists." });
    return;
  }
  req.driver = driver;
  next();
}
