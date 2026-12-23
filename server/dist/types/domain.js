"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toDriverTuple = exports.ForbiddenError = exports.AuthError = exports.ValidationError = void 0;
exports.getDefaultRatesForCapacity = getDefaultRatesForCapacity;
exports.formatPrice = formatPrice;
class ValidationError extends Error {
    statusCode = 400;
    constructor(message) {
        super(message);
        this.name = "ValidationError";
    }
}
exports.ValidationError = ValidationError;
class AuthError extends Error {
    statusCode = 401;
    constructor(message) {
        super(message);
        this.name = "AuthError";
    }
}
exports.AuthError = AuthError;
class ForbiddenError extends Error {
    statusCode = 403;
    constructor(message) {
        super(message);
        this.name = "ForbiddenError";
    }
}
exports.ForbiddenError = ForbiddenError;
function getDefaultRatesForCapacity(capacity) {
    if (capacity <= 5) {
        return { nonAcRatePerKm: 18, acRatePerKm: 19, additionalChargesPerDay: 300 };
    }
    if (capacity <= 7) {
        return { nonAcRatePerKm: 18, acRatePerKm: 19, additionalChargesPerDay: 350 };
    }
    return { nonAcRatePerKm: 22, acRatePerKm: 25, additionalChargesPerDay: 500 };
}
function formatPrice(amount, unit = "per day") {
    return `₹${amount.toLocaleString("en-IN")} ${unit}`;
}
const toDriverTuple = ({ name, phone, experience }) => [
    name,
    phone,
    experience
];
exports.toDriverTuple = toDriverTuple;
