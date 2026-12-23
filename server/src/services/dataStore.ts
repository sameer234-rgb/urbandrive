import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { hashPassword, SEED_DRIVERS, SEED_VEHICLES } from "../data/seedVehicles";
import { DriverModel } from "../models/Driver";
import { VehicleModel } from "../models/Vehicle";
import { BookingModel } from "../models/Booking";
import {
  AuthError,
  BookingInput,
  BookingRecord,
  BookingStatus,
  DriverAccount,
  ForbiddenError,
  getDefaultRatesForCapacity,
  PublicDriverProfile,
  ValidationError,
  VehicleDTO,
  VehicleRecord
} from "../types/domain";

const TWO_DAYS_MS = 48 * 60 * 60 * 1000;
const DATA_DIR = path.resolve(__dirname, "..", "..", "data-store");
const DRIVERS_FILE = path.join(DATA_DIR, "drivers.json");
const VEHICLES_FILE = path.join(DATA_DIR, "vehicles.json");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

let useMongo = false;
let memoryDrivers: DriverAccount[] = [];
let memoryVehicles: VehicleRecord[] = [];
let memoryBookings: BookingRecord[] = [];

function normalizePhone(phone: string): string {
  const digits = (phone || "").replace(/[\s\-+]/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return phone.trim();
}

function toPublicDriver(d: DriverAccount): PublicDriverProfile {
  const { passwordHash: _ignored, ...rest } = d;
  return rest;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function saveJsonFiles(): void {
  ensureDataDir();
  fs.writeFileSync(DRIVERS_FILE, JSON.stringify(memoryDrivers, null, 2), "utf-8");
  fs.writeFileSync(VEHICLES_FILE, JSON.stringify(memoryVehicles, null, 2), "utf-8");
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(memoryBookings, null, 2), "utf-8");
}

function loadJsonFallback(): void {
  ensureDataDir();
  if (fs.existsSync(DRIVERS_FILE)) {
    memoryDrivers = JSON.parse(fs.readFileSync(DRIVERS_FILE, "utf-8")) as DriverAccount[];
  } else {
    memoryDrivers = SEED_DRIVERS.map((d) => ({ ...d }));
  }

  if (fs.existsSync(VEHICLES_FILE)) {
    memoryVehicles = JSON.parse(fs.readFileSync(VEHICLES_FILE, "utf-8")) as VehicleRecord[];
    // Backfill missing driverId/rate fields if vehicles.json came from an older run
    for (const sv of SEED_VEHICLES) {
      const idx = memoryVehicles.findIndex((v) => v.id === sv.id);
      if (idx === -1) {
        memoryVehicles.push({ ...sv, createdAt: new Date().toISOString() });
      } else if (!memoryVehicles[idx].driverId || !memoryVehicles[idx].nonAcRatePerKm) {
        memoryVehicles[idx] = { ...sv, ...memoryVehicles[idx], driverId: sv.driverId };
      }
    }
  } else {
    memoryVehicles = SEED_VEHICLES.map((v) => ({ ...v, createdAt: new Date().toISOString() }));
  }

  if (fs.existsSync(BOOKINGS_FILE)) {
    memoryBookings = JSON.parse(fs.readFileSync(BOOKINGS_FILE, "utf-8")) as BookingRecord[];
  } else {
    memoryBookings = [];
  }
  saveJsonFiles();
}

export async function initDataStore(mongoUri?: string): Promise<{ mode: "mongodb" | "file-json" }> {
  loadJsonFallback();
  const uri =
    mongoUri ||
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/urbandrive";
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 1500 });
    useMongo = true;
    if ((await DriverModel.countDocuments()) === 0) {
      await DriverModel.insertMany(SEED_DRIVERS);
    }
    if ((await VehicleModel.countDocuments()) === 0) {
      await VehicleModel.insertMany(SEED_VEHICLES);
    }
    return { mode: "mongodb" };
  } catch {
    useMongo = false;
    return { mode: "file-json" };
  }
}

export function getStoreMode(): "mongodb" | "file-json" {
  return useMongo ? "mongodb" : "file-json";
}

export async function expireOverdueBookings(nowMs = Date.now()): Promise<number> {
  const nowIso = new Date(nowMs).toISOString();
  const reason = "Automatically rejected: Driver did not respond within 2 days (48 hours).";
  let updated = 0;

  if (useMongo) {
    const res = await BookingModel.updateMany(
      { status: "pending", expiresAt: { $lt: nowIso } },
      { $set: { status: "auto-rejected", decisionReason: reason, respondedAt: nowIso } }
    );
    return res.modifiedCount ?? 0;
  }

  for (const b of memoryBookings) {
    if (b.status === "pending" && Date.parse(b.expiresAt) <= nowMs) {
      b.status = "auto-rejected";
      b.decisionReason = reason;
      b.respondedAt = nowIso;
      updated++;
    }
  }
  if (updated > 0) saveJsonFiles();
  return updated;
}

/* ===========================
   DRIVER AUTH & PROFILE
=========================== */

export async function registerDriver(input: {
  name: string;
  phone: string;
  email?: string;
  experience: number;
  bio?: string;
  password: string;
}): Promise<PublicDriverProfile> {
  const name = (input.name || "").trim();
  const phone = normalizePhone(input.phone || "");
  const email = (input.email || "").trim().toLowerCase();
  const password = input.password || "";
  const experience = Number(input.experience ?? 0);

  if (name.length < 2) throw new ValidationError("Driver name must be at least 2 characters.");
  if (!/^\+91[6-9]\d{9}$/.test(phone)) {
    throw new ValidationError("Valid 10-digit Indian mobile number is required.");
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError("Valid email address is required.");
  }
  if (Number.isNaN(experience) || experience < 0 || experience > 60) {
    throw new ValidationError("Experience must be between 0 and 60 years.");
  }
  if (password.length < 4) {
    throw new ValidationError("Password must be at least 4 characters.");
  }

  const account: DriverAccount = {
    id: `drv-${Date.now().toString(36)}`,
    name,
    phone,
    email,
    experience,
    bio: (input.bio || "Professional UrbanDrive driver partner.").trim(),
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  if (useMongo) {
    const existing = await DriverModel.findOne({ phone });
    if (existing) throw new ValidationError("A driver account with this phone number already exists.");
    await DriverModel.create(account);
    return toPublicDriver(account);
  }

  if (memoryDrivers.some((d) => normalizePhone(d.phone) === phone)) {
    throw new ValidationError("A driver account with this phone number already exists.");
  }
  memoryDrivers.push(account);
  saveJsonFiles();
  return toPublicDriver(account);
}

export async function loginDriver(phoneOrEmail: string, password: string): Promise<PublicDriverProfile> {
  const raw = (phoneOrEmail || "").trim();
  const normPhone = normalizePhone(raw);
  const hash = hashPassword(password || "");

  if (useMongo) {
    const doc = await DriverModel.findOne({
      $or: [{ phone: normPhone }, { email: raw.toLowerCase() }]
    }).lean();
    if (!doc || doc.passwordHash !== hash) {
      throw new AuthError("Invalid phone/email or password.");
    }
    return toPublicDriver(doc);
  }

  const found = memoryDrivers.find(
    (d) => normalizePhone(d.phone) === normPhone || (d.email && d.email.toLowerCase() === raw.toLowerCase())
  );
  if (!found || found.passwordHash !== hash) {
    throw new AuthError("Invalid phone/email or password.");
  }
  return toPublicDriver(found);
}

export async function getDriverById(driverId: string): Promise<PublicDriverProfile | null> {
  if (useMongo) {
    const doc = await DriverModel.findOne({ id: driverId }).lean();
    return doc ? toPublicDriver(doc) : null;
  }
  const found = memoryDrivers.find((d) => d.id === driverId);
  return found ? toPublicDriver(found) : null;
}

export async function listDrivers(): Promise<PublicDriverProfile[]> {
  if (useMongo) {
    const docs = await DriverModel.find().lean();
    return docs.map(toPublicDriver);
  }
  return memoryDrivers.map(toPublicDriver);
}

export async function updateDriverProfile(
  driverId: string,
  patch: { name?: string; email?: string; experience?: number; bio?: string }
): Promise<PublicDriverProfile | null> {
  const existing = await getDriverById(driverId);
  if (!existing) return null;

  const updatedName = patch.name ? patch.name.trim() : existing.name;
  const updatedExp = patch.experience !== undefined ? Number(patch.experience) : existing.experience;
  const updatedEmail = patch.email !== undefined ? patch.email.trim().toLowerCase() : existing.email;
  const updatedBio = patch.bio !== undefined ? patch.bio.trim() : existing.bio;

  if (updatedName.length < 2) throw new ValidationError("Name must be at least 2 characters.");

  if (useMongo) {
    const doc = await DriverModel.findOneAndUpdate(
      { id: driverId },
      { name: updatedName, email: updatedEmail, experience: updatedExp, bio: updatedBio },
      { new: true }
    ).lean();
    await VehicleModel.updateMany(
      { driverId },
      { $set: { "driver.name": updatedName, "driver.experience": updatedExp } }
    );
    return doc ? toPublicDriver(doc) : null;
  }

  const idx = memoryDrivers.findIndex((d) => d.id === driverId);
  if (idx === -1) return null;
  memoryDrivers[idx] = {
    ...memoryDrivers[idx],
    name: updatedName,
    email: updatedEmail,
    experience: updatedExp,
    bio: updatedBio
  };
  for (const v of memoryVehicles) {
    if (v.driverId === driverId) {
      v.driver = { ...v.driver, name: updatedName, experience: updatedExp };
    }
  }
  saveJsonFiles();
  return toPublicDriver(memoryDrivers[idx]);
}

export async function changeDriverPassword(
  driverId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (!currentPassword || !newPassword) {
    throw new ValidationError("Current password and new password are required.");
  }
  if (newPassword.length < 4) {
    throw new ValidationError("New password must be at least 4 characters.");
  }

  const currentHash = hashPassword(currentPassword);
  const nextHash = hashPassword(newPassword);

  if (useMongo) {
    const doc = await DriverModel.findOne({ id: driverId });
    if (!doc) throw new AuthError("Driver account not found.");
    if (doc.passwordHash !== currentHash) {
      throw new AuthError("Current password is incorrect.");
    }
    doc.passwordHash = nextHash;
    await doc.save();
    return;
  }

  const idx = memoryDrivers.findIndex((d) => d.id === driverId);
  if (idx === -1) throw new AuthError("Driver account not found.");
  if (memoryDrivers[idx].passwordHash !== currentHash) {
    throw new AuthError("Current password is incorrect.");
  }
  memoryDrivers[idx].passwordHash = nextHash;
  saveJsonFiles();
}

/* ===========================
   VEHICLES
=========================== */

export async function listVehicles(): Promise<VehicleDTO[]> {
  if (useMongo) {
    return VehicleModel.find().sort({ createdAt: 1 }).lean();
  }
  return memoryVehicles;
}

export async function getVehicleById(id: string): Promise<VehicleDTO | null> {
  if (useMongo) {
    return VehicleModel.findOne({ id }).lean();
  }
  return memoryVehicles.find((v) => v.id === id) ?? null;
}

export async function createVehicleForDriver(
  driver: PublicDriverProfile,
  input: Partial<VehicleDTO>
): Promise<VehicleDTO> {
  const name = (input.name || "").trim();
  const category = (input.category || "FAMILY TRAVEL").trim().toUpperCase();
  const capacity = Number(input.capacity || 4);
  const defaults = getDefaultRatesForCapacity(capacity);
  const nonAcRatePerKm = Number(input.nonAcRatePerKm ?? defaults.nonAcRatePerKm);
  const acRatePerKm = Number(input.acRatePerKm ?? defaults.acRatePerKm);
  const additionalChargesPerDay = Number(
    input.additionalChargesPerDay ?? defaults.additionalChargesPerDay
  );
  const price = Number(input.price || Math.max(4000, nonAcRatePerKm * 250));
  const images = (Array.isArray(input.images) ? input.images : [])
    .map((s) => s.trim())
    .filter(Boolean);
  const features = (Array.isArray(input.features) ? input.features : [])
    .map((s) => s.trim())
    .filter(Boolean);

  if (name.length < 2) throw new ValidationError("Vehicle name is required.");
  if (capacity < 1 || capacity > 50) throw new ValidationError("Capacity must be between 1 and 50.");
  if (nonAcRatePerKm < 1 || acRatePerKm < 1) {
    throw new ValidationError("AC and Non-AC per-km rates must be positive numbers.");
  }
  if (images.length === 0) {
    throw new ValidationError("Please upload or provide at least one vehicle photo.");
  }

  const newVehicle: VehicleDTO = {
    id: input.id || `vehicle-${Date.now().toString(36)}`,
    driverId: driver.id,
    name,
    category,
    images,
    capacity,
    capacityLabel: input.capacityLabel || `${capacity} Seater`,
    price,
    priceUnit: input.priceUnit === "per km" ? "per km" : "per day",
    nonAcRatePerKm,
    acRatePerKm,
    additionalChargesPerDay,
    extraKmNote:
      (input.extraKmNote || "").trim() ||
      `Non-AC ₹${nonAcRatePerKm}/km · AC ₹${acRatePerKm}/km · Driver allowance ₹${additionalChargesPerDay}/day`,
    transmission: input.transmission === "Automatic" ? "Automatic" : "Manual",
    fuel: (input.fuel || "Diesel").trim(),
    driver: {
      name: driver.name,
      experience: driver.experience,
      phone: driver.phone
    },
    description: (input.description || "Clean, comfortable vehicle with verified UrbanDrive driver.").trim(),
    features: features.length ? features : ["Air Conditioning", "Comfortable Seating", "Professional Driver"]
  };

  if (useMongo) {
    const doc = await VehicleModel.create(newVehicle);
    return doc.toObject();
  }

  const record: VehicleRecord = { ...newVehicle, createdAt: new Date().toISOString() };
  memoryVehicles.push(record);
  saveJsonFiles();
  return record;
}

export async function updateVehicleForDriver(
  vehicleId: string,
  driverId: string,
  patch: Partial<VehicleDTO>
): Promise<VehicleDTO | null> {
  const existing = await getVehicleById(vehicleId);
  if (!existing) return null;
  if (existing.driverId !== driverId) {
    throw new ForbiddenError("You can only edit vehicles that belong to your driver account.");
  }

  const nextCapacity = patch.capacity !== undefined ? Number(patch.capacity) : existing.capacity;
  const nextNonAc = patch.nonAcRatePerKm !== undefined ? Number(patch.nonAcRatePerKm) : existing.nonAcRatePerKm;
  const nextAc = patch.acRatePerKm !== undefined ? Number(patch.acRatePerKm) : existing.acRatePerKm;
  const nextExtra =
    patch.additionalChargesPerDay !== undefined
      ? Number(patch.additionalChargesPerDay)
      : existing.additionalChargesPerDay;

  const updated: VehicleDTO = {
    ...existing,
    ...patch,
    id: existing.id,
    driverId: existing.driverId,
    capacity: nextCapacity,
    nonAcRatePerKm: nextNonAc,
    acRatePerKm: nextAc,
    additionalChargesPerDay: nextExtra,
    extraKmNote:
      patch.extraKmNote !== undefined
        ? patch.extraKmNote
        : `Non-AC ₹${nextNonAc}/km · AC ₹${nextAc}/km · Driver allowance ₹${nextExtra}/day`
  };

  if (useMongo) {
    return VehicleModel.findOneAndUpdate({ id: vehicleId }, updated, { new: true }).lean();
  }
  const idx = memoryVehicles.findIndex((v) => v.id === vehicleId);
  if (idx === -1) return null;
  memoryVehicles[idx] = { ...memoryVehicles[idx], ...updated };
  saveJsonFiles();
  return memoryVehicles[idx];
}

export async function deleteVehicle(id: string, driverId?: string): Promise<boolean> {
  const existing = await getVehicleById(id);
  if (!existing) return false;
  if (driverId && existing.driverId !== driverId) {
    throw new ForbiddenError("You can only delete your own vehicles.");
  }
  if (useMongo) {
    const res = await VehicleModel.deleteOne({ id });
    return res.deletedCount > 0;
  }
  const idx = memoryVehicles.findIndex((v) => v.id === id);
  if (idx === -1) return false;
  memoryVehicles.splice(idx, 1);
  saveJsonFiles();
  return true;
}

/* ===========================
   BOOKINGS (2-DAY AUTO-REJECT)
=========================== */

export function validateBookingInput(input: BookingInput): void {
  const name = (input.customerName ?? "").trim();
  const email = (input.customerEmail ?? "").trim();
  const phoneDigits = (input.customerPhone ?? "").replace(/[\s\-+]/g, "");

  if (name.length < 2 || !/^[a-zA-Z\s.'-]+$/.test(name)) {
    throw new ValidationError("Full name must be at least 2 letters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError("Valid email address is required.");
  }
  if (!/^(91)?[6-9]\d{9}$/.test(phoneDigits)) {
    throw new ValidationError("Valid 10-digit Indian mobile number is required.");
  }
  if (!input.vehicleId) {
    throw new ValidationError("Vehicle selection is required.");
  }
  if (!input.pickupDate) {
    throw new ValidationError("Date of traveling is required.");
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(input.pickupDate + "T00:00:00") < today) {
    throw new ValidationError("Date of traveling cannot be in the past.");
  }
  if (!Number.isInteger(Number(input.days)) || Number(input.days) < 1 || Number(input.days) > 60) {
    throw new ValidationError("Number of days must be between 1 and 60.");
  }
  if (!Number.isInteger(Number(input.passengers)) || Number(input.passengers) < 1 || Number(input.passengers) > 50) {
    throw new ValidationError("Number of persons must be between 1 and 50.");
  }
  if (Number(input.approxKm) < 1 || Number(input.approxKm) > 50000) {
    throw new ValidationError("Approximate kilometers must be at least 1 km.");
  }
  if (!["AC", "Non-AC"].includes(input.acType)) {
    throw new ValidationError("AC category must be 'AC' or 'Non-AC'.");
  }
  if (!["accept", "negotiable"].includes(input.priceOption)) {
    throw new ValidationError("Price option must be 'accept' or 'negotiable'.");
  }
}

export async function createBooking(input: BookingInput): Promise<BookingRecord> {
  validateBookingInput(input);
  const vehicle = await getVehicleById(input.vehicleId);
  if (!vehicle) {
    throw new ValidationError(`Selected vehicle '${input.vehicleId}' does not exist.`);
  }

  const days = Number(input.days);
  const passengers = Number(input.passengers);
  const approxKm = Number(input.approxKm);
  const ratePerKm = input.acType === "AC" ? vehicle.acRatePerKm : vehicle.nonAcRatePerKm;
  const additionalCharges = days * (vehicle.additionalChargesPerDay ?? 0);
  const totalAmount = Math.round(approxKm * ratePerKm + additionalCharges);

  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const expiresAt = new Date(now + TWO_DAYS_MS).toISOString();

  const record: BookingRecord = {
    id: `UD-${now.toString(36).toUpperCase()}`,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    customerPhone: normalizePhone(input.customerPhone),
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
    driverId: vehicle.driverId,
    driverName: vehicle.driver.name,
    pickupDate: input.pickupDate,
    days,
    passengers,
    approxKm,
    acType: input.acType,
    ratePerKm,
    additionalCharges,
    totalAmount,
    priceOption: input.priceOption,
    negotiableOffer:
      input.priceOption === "negotiable" && input.negotiableOffer
        ? Number(input.negotiableOffer)
        : undefined,
    notes: (input.notes || "").trim(),
    status: "pending",
    createdAt,
    expiresAt
  };

  if (useMongo) {
    await BookingModel.create(record);
    return record;
  }

  memoryBookings.push(record);
  saveJsonFiles();
  return record;
}

export async function listBookings(): Promise<BookingRecord[]> {
  await expireOverdueBookings();
  if (useMongo) {
    return BookingModel.find().sort({ createdAt: -1 }).lean();
  }
  return [...memoryBookings].reverse();
}

export async function listBookingsForCustomer(
  customerName: string,
  customerPhone: string,
  bookingId?: string
): Promise<BookingRecord[]> {
  await expireOverdueBookings();
  const cleanName = (customerName || "").trim().toLowerCase();
  const normPhone = normalizePhone(customerPhone || "");
  if (cleanName.length < 2) {
    throw new ValidationError("Please enter your full name (at least 2 characters).");
  }
  if (!/^\+91[6-9]\d{9}$/.test(normPhone)) {
    throw new ValidationError("Please enter a valid 10-digit Indian mobile number.");
  }

  const all = await listBookings();
  return all.filter((b) => {
    const nameMatch = b.customerName.trim().toLowerCase() === cleanName;
    const phoneMatch = normalizePhone(b.customerPhone) === normPhone;
    const idMatch = bookingId && bookingId.trim()
      ? b.id.toLowerCase() === bookingId.trim().toLowerCase()
      : true;
    return nameMatch && phoneMatch && idMatch;
  });
}

export async function listBookingsForDriver(driverId: string): Promise<BookingRecord[]> {
  await expireOverdueBookings();
  if (useMongo) {
    return BookingModel.find({ driverId }).sort({ createdAt: -1 }).lean();
  }
  return [...memoryBookings].filter((b) => b.driverId === driverId).reverse();
}

export async function decideBookingForDriver(
  bookingId: string,
  driverId: string,
  decision: "accepted" | "rejected",
  reason?: string
): Promise<BookingRecord | null> {
  await expireOverdueBookings();
  if (!["accepted", "rejected"].includes(decision)) {
    throw new ValidationError("Decision must be 'accepted' or 'rejected'.");
  }

  if (useMongo) {
    const existing = await BookingModel.findOne({ id: bookingId }).lean();
    if (!existing) return null;
    if (existing.driverId !== driverId) {
      throw new ForbiddenError("You can only respond to bookings for your own vehicles.");
    }
    if (existing.status === "auto-rejected") {
      throw new ValidationError("Booking has already expired and was auto-rejected after 2 days.");
    }
    const updated = await BookingModel.findOneAndUpdate(
      { id: bookingId },
      {
        status: decision,
        decisionReason: reason?.trim() || (decision === "accepted" ? "Accepted by driver." : "Rejected by driver."),
        respondedAt: new Date().toISOString()
      },
      { new: true }
    ).lean();
    return updated;
  }

  const found = memoryBookings.find((b) => b.id === bookingId);
  if (!found) return null;
  if (found.driverId !== driverId) {
    throw new ForbiddenError("You can only respond to bookings for your own vehicles.");
  }
  if (found.status === "auto-rejected") {
    throw new ValidationError("Booking has already expired and was auto-rejected after 2 days.");
  }
  found.status = decision;
  found.decisionReason =
    reason?.trim() || (decision === "accepted" ? "Accepted by driver." : "Rejected by driver.");
  found.respondedAt = new Date().toISOString();
  saveJsonFiles();
  return found;
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<BookingRecord | null> {
  await expireOverdueBookings();
  if (!["pending", "accepted", "rejected", "auto-rejected"].includes(status)) {
    throw new ValidationError("Invalid booking status.");
  }
  if (useMongo) {
    return BookingModel.findOneAndUpdate({ id }, { status }, { new: true }).lean();
  }
  const found = memoryBookings.find((b) => b.id === id);
  if (!found) return null;
  found.status = status;
  saveJsonFiles();
  return found;
}

export async function deleteBooking(id: string): Promise<boolean> {
  if (useMongo) {
    const res = await BookingModel.deleteOne({ id });
    return res.deletedCount > 0;
  }
  const idx = memoryBookings.findIndex((b) => b.id === id);
  if (idx === -1) return false;
  memoryBookings.splice(idx, 1);
  saveJsonFiles();
  return true;
}
