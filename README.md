# UrbanDrive — Full-Stack Luxury Travel & Fleet Booking Platform

**Course:** Software Engineering & Web Technology (`SE-WT` / `26ECSC207`) — KLE Technological University

---

## 1. Project Description & Features

Local travel operators and independent drivers across Hubballi–Dharwad often rely on informal phone referrals, resulting in poor fleet visibility, manual scheduling errors, and inconsistent pricing. **UrbanDrive** is a full-stack, role-isolated web platform connecting passengers directly with verified drivers and vehicles.

### Sustainable Development Goals (SDG) Alignment
- **SDG 8 (Decent Work & Economic Growth):** Digitizes local drivers' businesses with transparent AC/Non-AC per-km rates and direct owner booking management.
- **SDG 9 (Industry, Innovation & Infrastructure):** Modernizes regional transportation with a TypeScript + Express + React + MongoDB architecture.
- **SDG 11 (Sustainable Cities & Communities):** Promotes organized shared group travel (12–13 seater Cruisers/Tempo Travellers) and urban mobility.

### Key Features & Role-Isolated Portals
The application supports **both** a **4-port local architecture** (for local SE-WT lab demonstration & Selenium verification) and a **single-port cloud mode** (`SINGLE_PORT=true`, used automatically on Render/Railway/PaaS hosts):

| Portal / Role | Local URL | Cloud Single-Port Path | Features |
| :--- | :--- | :--- | :--- |
| **Public Homepage & Book Vehicle** | `http://localhost:5000` & `/app/` | `/` & `/app/` | Static showcase (`index.html`, `vehicle.html` with 3-tab categories for multi-vehicle owners) + React booking app (`/app/`) with zero-login booking, AC/Non-AC live fare calculation (`approxKm × ratePerKm + days × additionalChargesPerDay`), and `Accept Rate` vs. `Negotiable` pricing. |
| **Track Booking Portal** | `http://localhost:5002` | `/track` | Passenger verifies with **Full Name + 10-digit `+91` Phone** (and optional Reference ID) to view live booking status (`pending`, `accepted`, `rejected`, `auto-rejected`). |
| **Driver Login & Portal** | `http://localhost:5003` | `/driver` | `+91` 10-digit Login / Register, Edit Profile & Change Password, PC photo upload (`images/uploads/`), Add/Edit/Delete vehicles, owner-only Booking Details, Accept/Reject requests, and 48-hour auto-reject scheduler. |
| **Admin Database Console** | `http://127.0.0.1:5001` | `/admin/` | Protected by HTTP Basic Auth; inspects Drivers, Vehicles, and Bookings collections and supports status updates/deletions. |

---

## 2. Deployment & Portfolio Links

- **Live Application URL:** https://urbandrive-fxi7.onrender.com
  - Homepage: https://urbandrive-fxi7.onrender.com/
  - Book Vehicle: https://urbandrive-fxi7.onrender.com/app/
  - Track Booking: https://urbandrive-fxi7.onrender.com/track
  - Driver Login & Portal: https://urbandrive-fxi7.onrender.com/driver
  - Admin DB Console: https://urbandrive-fxi7.onrender.com/admin/
- **GitHub Repository:** https://github.com/sameer234-rgb/urbandrive
- **Lab Portfolio Documentation:** [docs/PORTFOLIO.md](https://github.com/sameer234-rgb/urbandrive/blob/main/docs/PORTFOLIO.md)
- **Deliverables & Reports:**
  - [Database Design Report (PDF)](UrbanDrriver_deliverables/Database_Documentation/Database_Design_Report.pdf)
  - [TW & SL Report (PDF)](UrbanDrriver_deliverables/TW_SL_Report/UrbanDrive_TW_SL_Report.pdf)

---

## 3. Prerequisites & Dependencies

### Prerequisites
- **Node.js** `>= 18.0.0` and **npm**
- **MongoDB** *(optional — if no MongoDB instance is reachable, the server automatically falls back to persistent JSON storage under `server/data-store/`)*
- **Python 3** + **Microsoft Edge** *(optional — only required to run the automated Selenium E2E test suite)*

### Project Dependencies

**Backend (`server/package.json`):**
- `express` (`^4.21.2`) — HTTP server & REST APIs
- `mongoose` (`^8.9.5`) — MongoDB ODM (with JSON file fallback)
- `cors` (`^2.8.5`) — Cross-origin resource sharing
- `typescript` (`^5.7.3`), `@types/express`, `@types/cors`, `@types/node` *(devDependencies)*

**Frontend (`client/package.json`):**
- `react` (`^19.0.0`), `react-dom` (`^19.0.0`) — UI framework for Booking, Track, and Driver portals
- `vite` (`^6.0.11`), `@vitejs/plugin-react` (`^4.3.4`) *(devDependencies)*

**Testing (`tests_for_se/selenium_test.py`):**
- `selenium` (Python package)

---

## 4. Required Installation Commands

Run these commands from the project root directory (`UrbanDrive/`):

```bash
# Install all dependencies and build both React client and TypeScript server
npm run build
```

Or install and build each workspace step-by-step:

```bash
# 1. Install and build the React client
cd client
npm install
npm run build
cd ..

# 2. Install and build the TypeScript server
cd server
npm install
npm run build
cd ..

# 3. (Optional) Install Python Selenium for automated browser tests
pip install selenium
```

---

## 5. Instructions for Setting Up & Running the Project

### Option A: Quick Start on Windows
Double-click **`start.bat`** from the project root. It automatically installs dependencies (if missing), builds the server and client, starts the server, and opens `http://localhost:5000`.

### Option B: Manual Local Run (Multi-Port Mode)
```bash
npm run build
npm start
```
Then open:
- Homepage & Booking: `http://localhost:5000` (Booking UI: `http://localhost:5000/app/`)
- Track Booking: `http://localhost:5002`
- Driver Portal: `http://localhost:5003`
- Admin DB Console: `http://127.0.0.1:5001`

### Option C: Single-Port Mode / Cloud Deployment
Set `SINGLE_PORT=true` (automatically enabled on Render/Railway/Fly/Heroku) and start the server:
```bash
# Linux / macOS
SINGLE_PORT=true npm start

# Windows PowerShell
$env:SINGLE_PORT="true"; npm start
```
All portals are served on the main `PORT`: `/`, `/app/`, `/track`, `/driver`, and `/admin/`.

### Environment Variables (Optional)
| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `5000` | Main HTTP server port |
| `SINGLE_PORT` | `false` (auto `true` in cloud) | Disable separate `5001`/`5002`/`5003` listeners and route all portals on `PORT` |
| `MONGO_URI` / `MONGODB_URI` | `mongodb://127.0.0.1:27017/urbandrive` | MongoDB connection string (uses JSON fallback if unavailable) |
| `ADMIN_USER` | `admin` | HTTP Basic Auth username for Admin DB Console |
| `ADMIN_PASS` | `urbandrive2026` | HTTP Basic Auth password for Admin DB Console |
| `DRIVER_TOKEN_SECRET` | `urbandrive-driver-secret-2026` | HMAC secret for driver session tokens |

---

## 6. Access Credentials (Usernames & Passwords)

### Passenger Portal (Browse, Book & Track)
- **No username/password required.**
- To track a booking, enter the **Full Name** and **10-digit `+91` Phone Number** used during booking.

### Admin Database Console (`http://127.0.0.1:5001` or `/admin/`)
- **Username:** `admin`
- **Password:** `urbandrive2026`

### Driver Portal (`http://localhost:5003` or `/driver`)
All seeded drivers share the default password **`driver123`** (you can also register a new driver account directly in the Driver Portal):

| Driver Name | Login Phone (10-digit / `+91`) | Email | Password |
| :--- | :--- | :--- | :--- |
| Kiran Menasinakai | `9742488119` / `+919742488119` | `kiran@urbandrive.local` | `driver123` |
| Krishna M Gollar | `7975742340` / `+917975742340` | `krishna@urbandrive.local` | `driver123` |
| Manjunath | `9743384151` / `+919743384151` | `manjunath@urbandrive.local` | `driver123` |
| Sannappa | `9148251883` / `+919148251883` | `sannappa@urbandrive.local` | `driver123` |
| Amrut Mathapati | `7411241589` / `+917411241589` | `amrut@urbandrive.local` | `driver123` |
| Malatesh | `8050973863` / `+918050973863` | `malatesh@urbandrive.local` | `driver123` |
| Sagar B Hosamani | `8722773931` / `+918722773931` | `sagar@urbandrive.local` | `driver123` |
| Kishan Pawar | `8722773932` / `+918722773932` | `kishan@urbandrive.local` | `driver123` |

---

## 7. Automated Selenium Verification

With the local multi-port server running (`npm start`), run:
```powershell
python tests_for_se\selenium_test.py
```
This opens a Microsoft Edge window, verifies all 8 end-to-end scenarios across ports `5000`, `5002`, and `5003`, and automatically cleans up temporary test records via Port `5001`.
