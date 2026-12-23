import mongoose, { Schema, Document } from "mongoose";
import { TransmissionType } from "../types/domain";

export interface IVehicleDocument extends Document {
  id: string;
  driverId: string;
  name: string;
  category: string;
  images: string[];
  capacity: number;
  capacityLabel?: string;
  price: number;
  priceUnit: "per day" | "per km";
  acRatePerKm: number;
  nonAcRatePerKm: number;
  additionalChargesPerDay: number;
  extraKmNote?: string;
  transmission: TransmissionType;
  fuel?: string;
  driver: {
    name: string;
    experience: number;
    phone: string;
  };
  description: string;
  features: string[];
}

const VehicleSchema = new Schema<IVehicleDocument>(
  {
    id: { type: String, required: true, unique: true, index: true },
    driverId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    capacity: { type: Number, required: true, min: 1, max: 50 },
    capacityLabel: { type: String, default: "" },
    price: { type: Number, required: true, min: 500 },
    priceUnit: { type: String, enum: ["per day", "per km"], default: "per day" },
    acRatePerKm: { type: Number, required: true, min: 1 },
    nonAcRatePerKm: { type: Number, required: true, min: 1 },
    additionalChargesPerDay: { type: Number, required: true, min: 0 },
    extraKmNote: { type: String, default: "" },
    transmission: { type: String, enum: ["Manual", "Automatic"], required: true },
    fuel: { type: String, default: "Diesel" },
    driver: {
      name: { type: String, required: true, trim: true },
      experience: { type: Number, required: true, min: 0 },
      phone: { type: String, required: true, trim: true }
    },
    description: { type: String, required: true },
    features: { type: [String], default: [] }
  },
  { timestamps: true }
);

export const VehicleModel = mongoose.model<IVehicleDocument>("Vehicle", VehicleSchema);
