# UrbanDrive — Lab Portfolio & Rubric Evidence (`26ECSC207`)

## 1. Stakeholder Requirements
- **Passengers (`:5000`, `:5002`):** Browse vehicles by category, switch between multi-vehicle driver tabs (`vehicle1`, `vehicle5`), calculate trip fares dynamically (`approxKm × AC/Non-AC rate + days × additionalCharges`), submit Accept/Negotiable bookings without login, and track status via Name + `+91` phone.
- **Drivers (`:5003`):** Authenticate with `+91` 10-digit phone + password, manage profile & password, upload vehicle photos, add/edit/delete vehicles, and accept/reject bookings routed exclusively to their vehicles within 48 hours.
- **Administrator (`:5001`):** Inspect and manage all database collections behind HTTP Basic Auth.

## 2. Database Schema & Relationship (BCNF)
```mermaid
erDiagram
  DRIVER ||--o{ VEHICLE : "owns"
  VEHICLE ||--o{ VEHICLE_IMAGE : "has_image"
  VEHICLE ||--o{ VEHICLE_FEATURE : "has_feature"
  VEHICLE ||--o{ BOOKING : "reserved_in"
```
Full diagrams, normalization (`UNF → BCNF`), and 20 executed SQL queries are located in `UrbanDrriver_deliverables/Database_Documentation/`.

## 3. TypeScript Self-Learning (TW & SL) Coverage
Implemented in `server/src/types/domain.ts`, `server/src/services/dataStore.ts`, `server/src/middleware/driverAuth.ts`, and `server/src/routes/`:
1. **TypeScript Basics:** `tsconfig.json` (`strict: true`), primitives, annotations, unions/intersections (`TransmissionType`, `AcType`, `PriceOption`, `BookingStatus`), literal types, type assertions.
2. **Variables & Functions:** Arrow functions, typed parameters/return types, function overloading (`formatPrice`).
3. **Objects & Arrays:** Typed interfaces, `readonly` properties, tuples (`DriverContactTuple`), destructuring (`toDriverTuple`).
4. **Error Handling & Async:** `ValidationError`, `AuthError`, `ForbiddenError`, `try/catch`, typed `Promise<T>`, `async/await`.
5. **Multi-Port & Single-Port Express APIs:** Isolated apps for `:5000`, `:5001`, `:5002`, and `:5003` locally (with automatic single-port routing `/`, `/app/`, `/track`, `/driver`, `/admin/` for cloud deployment), HMAC auth, file upload, and 60s 48-hour expiry scheduler.

## 4. Selenium Automation & Deliverables
- **Visible End-to-End Suite:** `tests_for_se/selenium_test.py` runs 8 tests (`TC_SEL_01`–`TC_SEL_08`) in a visible browser and automatically removes all created test records before exiting.
- **Deliverables:** See `UrbanDrriver_deliverables/Database_Documentation/Database_Design_Report.pdf` and `UrbanDrriver_deliverables/TW_SL_Report/UrbanDrive_TW_SL_Report.pdf`.
