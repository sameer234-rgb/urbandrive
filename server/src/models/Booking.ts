import mongoose, { Schema, Document } from "mongoose";
import { AcType, BookingStatus, PriceOption } from "../types/domain";

export interface IBookingDocument extends Document {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleId: string;
  vehicleName: string;
  driverId: string;
  driverName: string;
  pickupDate: string;
  days: number;
  passengers: number;
  approxKm: number;
  acType: AcType;
  ratePerKm: number;
  additionalCharges: number;
  totalAmount: number;
  priceOption: PriceOption;
  negotiableOffer?: number;
  notes?: string;
  status: BookingStatus;
  decisionReason?: string;
  createdAt: string;
  expiresAt: string;
  respondedAt?: string;
}

const BookingSchema = new Schema<IBookingDocument>({
  id: { type: String, required: true, unique: true, index: true },
  customerName: { type: String, required: true, trim: true, minlength: 2 },
  customerEmail: { type: String, required: true, trim: true, lowercase: true },
  customerPhone: { type: String, required: true, trim: true },
  vehicleId: { type: String, required: true, index: true },
  vehicleName: { type: String, required: true },
  driverId: { type: String, required: true, index: true },
  driverName: { type: String, required: true },
  pickupDate: { type: String, required: true },
  days: { type: Number, required: true, min: 1 },
  passengers: { type: Number, required: true, min: 1, max: 50 },
  approxKm: { type: Number, required: true, min: 1 },
  acType: { type: String, enum: ["AC", "Non-AC"], required: true },
  ratePerKm: { type: Number, required: true, min: 1 },
  additionalCharges: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 1 },
  priceOption: { type: String, enum: ["accept", "negotiable"], required: true },
  negotiableOffer: { type: Number },
  notes: { type: String, maxlength: 500, default: "" },
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected", "auto-rejected"],
    default: "pending",
    index: true
  },
  decisionReason: { type: String, default: "" },
  createdAt: { type: String, required: true },
  expiresAt: { type: String, required: true },
  respondedAt: { type: String }
});

export const BookingModel = mongoose.model<IBookingDocument>("Booking", BookingSchema);
