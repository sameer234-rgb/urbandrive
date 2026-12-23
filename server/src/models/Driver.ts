import mongoose, { Schema, Document } from "mongoose";

export interface IDriverDocument extends Document {
  id: string;
  name: string;
  phone: string;
  email: string;
  experience: number;
  bio: string;
  passwordHash: string;
  createdAt: string;
}

const DriverSchema = new Schema<IDriverDocument>({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true, trim: true, index: true },
  email: { type: String, default: "", trim: true, lowercase: true },
  experience: { type: Number, required: true, min: 0 },
  bio: { type: String, default: "" },
  passwordHash: { type: String, required: true },
  createdAt: { type: String, required: true }
});

export const DriverModel = mongoose.model<IDriverDocument>("Driver", DriverSchema);
