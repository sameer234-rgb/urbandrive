"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const driverAuth_1 = require("../middleware/driverAuth");
const dataStore_1 = require("../services/dataStore");
const domain_1 = require("../types/domain");
const router = (0, express_1.Router)();
router.post("/register", async (req, res) => {
    try {
        const driver = await (0, dataStore_1.registerDriver)(req.body);
        const token = (0, driverAuth_1.signDriverToken)(driver.id);
        res.status(201).json({ driver, token });
    }
    catch (err) {
        const status = err instanceof domain_1.ValidationError ? err.statusCode : 500;
        res.status(status).json({ error: err.message });
    }
});
router.post("/login", async (req, res) => {
    try {
        const driver = await (0, dataStore_1.loginDriver)(req.body.phoneOrEmail || req.body.phone || "", req.body.password || "");
        const token = (0, driverAuth_1.signDriverToken)(driver.id);
        res.json({ driver, token });
    }
    catch (err) {
        const status = err instanceof domain_1.AuthError ? err.statusCode : 500;
        res.status(status).json({ error: err.message });
    }
});
router.get("/me", driverAuth_1.requireDriverAuth, (req, res) => {
    res.json({ driver: req.driver });
});
router.put("/me", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const updated = await (0, dataStore_1.updateDriverProfile)(req.driver.id, req.body);
        if (!updated) {
            res.status(404).json({ error: "Driver not found." });
            return;
        }
        res.json({ driver: updated });
    }
    catch (err) {
        const status = err instanceof domain_1.ValidationError ? err.statusCode : 500;
        res.status(status).json({ error: err.message });
    }
});
router.put("/me/password", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        await (0, dataStore_1.changeDriverPassword)(req.driver.id, currentPassword || "", newPassword || "");
        res.json({ message: "Password updated successfully." });
    }
    catch (err) {
        if (err instanceof domain_1.AuthError || err instanceof domain_1.ValidationError) {
            res.status(err.statusCode).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: err.message });
    }
});
router.get("/me/vehicles", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const all = await (0, dataStore_1.listVehicles)();
        const mine = all.filter((v) => v.driverId === req.driver.id);
        res.json({ count: mine.length, vehicles: mine });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get("/me/bookings", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const bookings = await (0, dataStore_1.listBookingsForDriver)(req.driver.id);
        res.json({ count: bookings.length, bookings });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.patch("/me/bookings/:id", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const updated = await (0, dataStore_1.decideBookingForDriver)(String(req.params.id), req.driver.id, req.body.decision, req.body.reason);
        if (!updated) {
            res.status(404).json({ error: "Booking not found." });
            return;
        }
        res.json({ booking: updated });
    }
    catch (err) {
        if (err instanceof domain_1.ForbiddenError || err instanceof domain_1.ValidationError) {
            res.status(err.statusCode).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;
