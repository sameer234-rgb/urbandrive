"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAdminApp = createAdminApp;
const express_1 = __importDefault(require("express"));
const dataStore_1 = require("./services/dataStore");
const domain_1 = require("./types/domain");
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || "urbandrive2026";
function requireAdminAuth(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Basic ")) {
        res.setHeader("WWW-Authenticate", 'Basic realm="UrbanDrive Admin Database"');
        res.status(401).send("Admin authentication required.");
        return;
    }
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const sep = decoded.indexOf(":");
    const user = sep >= 0 ? decoded.slice(0, sep) : "";
    const pass = sep >= 0 ? decoded.slice(sep + 1) : "";
    if (user !== ADMIN_USER || pass !== ADMIN_PASS) {
        res.setHeader("WWW-Authenticate", 'Basic realm="UrbanDrive Admin Database"');
        res.status(401).send("Invalid admin credentials.");
        return;
    }
    next();
}
function createAdminApp() {
    const adminApp = (0, express_1.default)();
    adminApp.use(express_1.default.json());
    adminApp.use(requireAdminAuth);
    adminApp.get("/api/db/overview", async (_req, res) => {
        try {
            const [drivers, vehicles, bookings] = await Promise.all([
                (0, dataStore_1.listDrivers)(),
                (0, dataStore_1.listVehicles)(),
                (0, dataStore_1.listBookings)()
            ]);
            res.json({
                storage: (0, dataStore_1.getStoreMode)(),
                counts: { drivers: drivers.length, vehicles: vehicles.length, bookings: bookings.length },
                drivers,
                vehicles,
                bookings
            });
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    adminApp.patch("/api/db/bookings/:id", async (req, res) => {
        try {
            const booking = await (0, dataStore_1.updateBookingStatus)(String(req.params.id), req.body.status);
            if (!booking) {
                res.status(404).json({ error: "Booking not found." });
                return;
            }
            res.json({ booking });
        }
        catch (err) {
            const status = err instanceof domain_1.ValidationError ? err.statusCode : 500;
            res.status(status).json({ error: err.message });
        }
    });
    adminApp.delete("/api/db/bookings/:id", async (req, res) => {
        try {
            const ok = await (0, dataStore_1.deleteBooking)(String(req.params.id));
            if (!ok) {
                res.status(404).json({ error: "Booking not found." });
                return;
            }
            res.json({ message: "Booking deleted." });
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    adminApp.delete("/api/db/vehicles/:id", async (req, res) => {
        try {
            const ok = await (0, dataStore_1.deleteVehicle)(String(req.params.id));
            if (!ok) {
                res.status(404).json({ error: "Vehicle not found." });
                return;
            }
            res.json({ message: "Vehicle deleted." });
        }
        catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
    adminApp.get("/", (_req, res) => {
        res.type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>UrbanDrive | Admin Database Console (Port 5001)</title>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800&family=Cormorant+Garamond:wght@700&display=swap" rel="stylesheet" />
  <style>
    :root { --gold: #D6B45C; --black: #080808; --dark: #151515; }
    body { margin: 0; font-family: 'Montserrat', system-ui, sans-serif; background: var(--black); color: #ffffff; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 18px 5%; background: rgba(8,8,8,0.97); border-bottom: 1px solid #282828; flex-wrap: wrap; gap: 12px; }
    .brand { font-family: 'Cormorant Garamond', serif; font-weight: 700; letter-spacing: 3px; font-size: 22px; color: var(--gold); }
    .brand span { color: #ffffff; }
    .badge { padding: 6px 13px; border: 1px solid var(--gold); color: var(--gold); font-size: 11px; letter-spacing: 1px; background: #17130b; }
    main { max-width: 1280px; margin: 28px auto; padding: 0 22px; }
    .stats { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 26px; }
    .stat { background: var(--dark); border: 1px solid #2c261b; padding: 18px 24px; min-width: 190px; }
    .stat small { color: var(--gold); letter-spacing: 1.5px; font-size: 10.5px; text-transform: uppercase; font-weight: 600; }
    .stat h2 { margin: 8px 0 0; font-size: 26px; }
    .toolbar { display: flex; justify-content: space-between; align-items: center; margin: 24px 0 12px; }
    button { background: var(--gold); color: var(--black); border: 1px solid var(--gold); padding: 7px 13px; font-family: inherit; font-weight: 700; cursor: pointer; font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; }
    button.outline { background: transparent; color: var(--gold); border: 1px solid var(--gold); }
    button.outline:hover { background: var(--gold); color: var(--black); }
    button.danger { background: transparent; color: #f87171; border: 1px solid #f87171; }
    button.danger:hover { background: #7f1d1d; color: #ffffff; }
    table { width: 100%; border-collapse: collapse; background: var(--dark); border: 1px solid #2c261b; margin-bottom: 34px; }
    th, td { padding: 10px 12px; border-bottom: 1px solid #242424; text-align: left; font-size: 12.5px; vertical-align: top; }
    th { color: var(--gold); font-size: 10.5px; letter-spacing: 1px; text-transform: uppercase; background: #101010; }
  </style>
</head>
<body>
  <header>
    <div class="brand">URBAN<span>DRIVE</span> ADMIN DB</div>
    <div style="display:flex;gap:10px;align-items:center;">
      <span class="badge" id="storageBadge">Loading...</span>
      <button class="outline" onclick="loadDb()">Refresh</button>
    </div>
  </header>
  <main>
    <div class="stats">
      <div class="stat"><small>Drivers Collection</small><h2 id="dCount">-</h2></div>
      <div class="stat"><small>Vehicles Collection</small><h2 id="vCount">-</h2></div>
      <div class="stat"><small>Bookings Collection</small><h2 id="bCount">-</h2></div>
    </div>

    <div class="toolbar"><h3>Bookings Collection</h3></div>
    <table>
      <thead>
        <tr><th>Ref ID</th><th>Customer</th><th>Vehicle / Driver</th><th>Trip Details</th><th>Fare &amp; Option</th><th>Status &amp; Expiry</th><th>Actions</th></tr>
      </thead>
      <tbody id="bookingsBody"></tbody>
    </table>

    <div class="toolbar"><h3>Vehicles Collection</h3></div>
    <table>
      <thead>
        <tr><th>ID</th><th>Name</th><th>Category</th><th>Owner</th><th>Seats</th><th>Non-AC / AC</th><th>Extra/Day</th><th>Transmission</th></tr>
      </thead>
      <tbody id="vehiclesBody"></tbody>
    </table>

    <div class="toolbar"><h3>Drivers Collection</h3></div>
    <table>
      <thead>
        <tr><th>Driver ID</th><th>Name</th><th>Phone</th><th>Email</th><th>Experience</th><th>Bio</th></tr>
      </thead>
      <tbody id="driversBody"></tbody>
    </table>
  </main>
  <script>
    async function loadDb() {
      const res = await fetch('api/db/overview');
      const data = await res.json();
      document.getElementById('storageBadge').textContent = 'Storage: ' + data.storage.toUpperCase();
      document.getElementById('dCount').textContent = data.counts.drivers;
      document.getElementById('vCount').textContent = data.counts.vehicles;
      document.getElementById('bCount').textContent = data.counts.bookings;

      const bBody = document.getElementById('bookingsBody');
      bBody.innerHTML = data.bookings.length ? data.bookings.map(b => \`
        <tr>
          <td>\${b.id}</td>
          <td>\${b.customerName}<br><small>\${b.customerPhone}<br>\${b.customerEmail}</small></td>
          <td>\${b.vehicleName || b.vehicleId}<br><small>Owner: \${b.driverName || b.driverId}</small></td>
          <td>\${b.pickupDate} · \${b.days}d<br><small>\${b.passengers} pax · \${b.approxKm} km (\${b.acType})</small></td>
          <td>₹\${Number(b.totalAmount || 0).toLocaleString('en-IN')}<br><small>\${b.priceOption}\${b.negotiableOffer ? ' (Offer: ₹' + b.negotiableOffer + ')' : ''}</small></td>
          <td><strong>\${b.status}</strong><br><small>Exp: \${new Date(b.expiresAt).toLocaleString()}</small></td>
          <td>
            <button class="outline" onclick="setStatus('\${b.id}','accepted')">Accept</button>
            <button class="outline" onclick="setStatus('\${b.id}','rejected')">Reject</button>
            <button class="danger" onclick="delBooking('\${b.id}')">Delete</button>
          </td>
        </tr>\`).join('') : '<tr><td colspan="7">No bookings in database yet.</td></tr>';

      const vBody = document.getElementById('vehiclesBody');
      vBody.innerHTML = data.vehicles.map(v => \`
        <tr>
          <td>\${v.id}</td>
          <td>\${v.name}</td>
          <td>\${v.category}</td>
          <td>\${v.driver?.name || '-'} (\${v.driverId})</td>
          <td>\${v.capacity}</td>
          <td>₹\${v.nonAcRatePerKm}/km · ₹\${v.acRatePerKm}/km</td>
          <td>₹\${v.additionalChargesPerDay}/day</td>
          <td>\${v.transmission}</td>
        </tr>\`).join('');

      const dBody = document.getElementById('driversBody');
      dBody.innerHTML = data.drivers.map(d => \`
        <tr>
          <td>\${d.id}</td>
          <td>\${d.name}</td>
          <td>\${d.phone}</td>
          <td>\${d.email || '-'}</td>
          <td>\${d.experience} yrs</td>
          <td>\${d.bio || '-'}</td>
        </tr>\`).join('');
    }

    async function setStatus(id, status) {
      await fetch('api/db/bookings/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      loadDb();
    }

    async function delBooking(id) {
      await fetch('api/db/bookings/' + id, { method: 'DELETE' });
      loadDb();
    }

    loadDb();
  </script>
</body>
</html>`);
    });
    return adminApp;
}
