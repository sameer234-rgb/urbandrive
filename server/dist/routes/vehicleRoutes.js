"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const driverAuth_1 = require("../middleware/driverAuth");
const dataStore_1 = require("../services/dataStore");
const domain_1 = require("../types/domain");
const router = (0, express_1.Router)();
router.get("/", async (_req, res) => {
    try {
        const vehicles = await (0, dataStore_1.listVehicles)();
        res.json({ count: vehicles.length, vehicles });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const vehicle = await (0, dataStore_1.getVehicleById)(String(req.params.id));
        if (!vehicle) {
            res.status(404).json({ error: "Vehicle not found." });
            return;
        }
        res.json({ vehicle });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.post("/", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const vehicle = await (0, dataStore_1.createVehicleForDriver)(req.driver, req.body);
        res.status(201).json({ vehicle });
    }
    catch (err) {
        const status = err instanceof domain_1.ValidationError ? err.statusCode : 500;
        res.status(status).json({ error: err.message });
    }
});
router.put("/:id", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const vehicle = await (0, dataStore_1.updateVehicleForDriver)(String(req.params.id), req.driver.id, req.body);
        if (!vehicle) {
            res.status(404).json({ error: "Vehicle not found." });
            return;
        }
        res.json({ vehicle });
    }
    catch (err) {
        if (err instanceof domain_1.ForbiddenError || err instanceof domain_1.ValidationError) {
            res.status(err.statusCode).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: err.message });
    }
});
router.delete("/:id", driverAuth_1.requireDriverAuth, async (req, res) => {
    try {
        const deleted = await (0, dataStore_1.deleteVehicle)(String(req.params.id), req.driver.id);
        if (!deleted) {
            res.status(404).json({ error: "Vehicle not found." });
            return;
        }
        res.json({ message: "Vehicle deleted." });
    }
    catch (err) {
        if (err instanceof domain_1.ForbiddenError) {
            res.status(err.statusCode).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;
