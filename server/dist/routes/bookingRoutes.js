"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dataStore_1 = require("../services/dataStore");
const domain_1 = require("../types/domain");
const router = (0, express_1.Router)();
// Port 5000: Public booking submission (no passenger login required)
router.post("/", async (req, res) => {
    try {
        const booking = await (0, dataStore_1.createBooking)(req.body);
        res.status(201).json({ booking });
    }
    catch (err) {
        const status = err instanceof domain_1.ValidationError ? err.statusCode : 500;
        res.status(status).json({ error: err.message });
    }
});
exports.default = router;
