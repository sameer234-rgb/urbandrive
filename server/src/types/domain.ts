export type TransmissionType = "Manual" | "Automatic";
export type AcType = "AC" | "Non-AC";
export type PriceOption = "accept" | "negotiable";
export type BookingStatus = "pending" | "accepted" | "rejected" | "auto-rejected";
export type DriverContactTuple = readonly [name: string, phone: string, experienceYears: number];

export interface DriverInfo {
  readonly name: string;
  readonly experience: number;
  readonly phone: string;
}

export interface DriverAccount {
  readonly id: string;
  name: string;
  phone: string;
  email: string;
  experience: number;
  bio: string;
  passwordHash: string;
  readonly createdAt: string;
}

export type PublicDriverProfile = Omit<DriverAccount, "passwordHash">;

export interface VehicleDTO {
  readonly id: string;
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
  hideFromHomeGrid?: boolean;
  transmission: TransmissionType;
  fuel?: string;
  driver: DriverInfo;
  description: string;
  features: string[];
}

export type VehicleRecord = VehicleDTO & {
  readonly createdAt: string;
};

export interface BookingInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleId: string;
  pickupDate: string;
  days: number;
  passengers: number;
  approxKm: number;
  acType: AcType;
  priceOption: PriceOption;
  negotiableOffer?: number;
  notes?: string;
}

export interface BookingRecord extends BookingInput {
  readonly id: string;
  vehicleName: string;
  driverId: string;
  driverName: string;
  ratePerKm: number;
  additionalCharges: number;
  totalAmount: number;
  status: BookingStatus;
  decisionReason?: string;
  readonly createdAt: string;
  readonly expiresAt: string;
  respondedAt?: string;
}

export class ValidationError extends Error {
  public readonly statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class AuthError extends Error {
  public readonly statusCode = 401;
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export class ForbiddenError extends Error {
  public readonly statusCode = 403;
  constructor(message: string) {
    super(message);
    this.name = "ForbiddenError";
  }
}

export function getDefaultRatesForCapacity(capacity: number): {
  nonAcRatePerKm: number;
  acRatePerKm: number;
  additionalChargesPerDay: number;
} {
  if (capacity <= 5) {
    return { nonAcRatePerKm: 18, acRatePerKm: 19, additionalChargesPerDay: 300 };
  }
  if (capacity <= 7) {
    return { nonAcRatePerKm: 18, acRatePerKm: 19, additionalChargesPerDay: 350 };
  }
  return { nonAcRatePerKm: 22, acRatePerKm: 25, additionalChargesPerDay: 500 };
}

export function formatPrice(amount: number): string;
export function formatPrice(amount: number, unit: string): string;
export function formatPrice(amount: number, unit = "per day"): string {
  return `₹${amount.toLocaleString("en-IN")} ${unit}`;
}

export const toDriverTuple = ({ name, phone, experience }: DriverInfo): DriverContactTuple => [
  name,
  phone,
  experience
];
