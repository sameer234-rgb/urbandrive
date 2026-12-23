# UrbanDrive — Updated Database Normalization (UNF to BCNF)

## 1. Initial Unnormalized Relation (UNF / 0NF)
In the full-stack UrbanDrive system (`Driver`, `Vehicle`, `Booking`), an unnormalized combined table stores driver credentials, vehicle rates, repeating image/feature lists, and booking fare calculations together:

```
UNF_UrbanDrive(
  booking_id, customer_name, customer_phone, customer_email, pickup_date, days, passengers,
  approx_km, ac_type, rate_per_km, additional_charges, total_amount, price_option, negotiable_offer,
  status, expires_at, responded_at,
  vehicle_id, vehicle_name, category, capacity, non_ac_rate_per_km, ac_rate_per_km,
  additional_charges_per_day, transmission, fuel, hide_from_home_grid, description,
  driver_id, driver_name, driver_phone, driver_email, experience_years, bio, password_hash,
  {images}, {features}
)
```

---

## 2. First Normal Form (1NF)
**Rule:** Every attribute must hold atomic values; eliminate repeating groups `{images}` and `{features}`.
**Resulting 1NF Relations:**
- `R1_BookingVehicle(booking_id [PK], vehicle_id, ..., driver_id, ...)`
- `vehicle_images(image_id [PK], vehicle_id [FK], image_url, sort_order)`
- `vehicle_features(feature_id [PK], vehicle_id [FK], feature_name)`

---

## 3. Second Normal Form (2NF)
**Rule:** Must be in 1NF and contain no **partial dependencies** on a composite key `(booking_id, vehicle_id)`.
- Customer trip details (`customer_name`, `pickup_date`, `days`, `approx_km`, `ac_type`, `total_amount`, `price_option`, `status`, `expires_at`) depend solely on `booking_id`.
- Vehicle & driver attributes depend solely on `vehicle_id`.

**Decomposition (Lossless & Dependency Preserving):**
- `bookings(booking_id [PK], vehicle_id [FK], customer_name, customer_phone, customer_email, pickup_date, days, passengers, approx_km, ac_type, rate_per_km, additional_charges, total_amount, price_option, negotiable_offer, status, expires_at, responded_at)`
- `vehicles_2nf(vehicle_id [PK], name, category, capacity, non_ac_rate_per_km, ac_rate_per_km, additional_charges_per_day, transmission, fuel, hide_from_home_grid, description, driver_id, driver_name, driver_phone, driver_email, experience_years, bio, password_hash)`
- `vehicle_images(...)` and `vehicle_features(...)`

---

## 4. Third Normal Form (3NF)
**Rule:** Must be in 2NF and have no **transitive dependencies**.
**Analysis:**
1. In `vehicles_2nf`: `vehicle_id -> driver_id` and `driver_id -> {driver_name, driver_phone, driver_email, experience_years, bio, password_hash}`. Because Kiran (`drv-1`) and Amrut (`drv-5`) own 3 vehicles each, keeping driver details inside `vehicles_2nf` causes update/insertion/deletion anomalies.
2. In `bookings`: note that `driver_id` in the NoSQL `Booking` document is a denormalized routing cache; in the 3NF relational model `booking_id -> vehicle_id -> driver_id`, so `driver_id` is obtained via `bookings JOIN vehicles` rather than stored redundantly in `bookings`! Similarly, `rate_per_km` and `total_amount` are historical price snapshots captured at booking time (because future vehicle rate edits must not alter past confirmed invoice totals).

**Resulting 3NF Relations (5 Tables):**
1. `drivers(driver_id [PK], name, phone [UK], email, experience_years, bio, password_hash)`
2. `vehicles(vehicle_id [PK], driver_id [FK -> drivers.driver_id], name, category, capacity, non_ac_rate_per_km, ac_rate_per_km, additional_charges_per_day, transmission, fuel, hide_from_home_grid, description)`
3. `vehicle_images(image_id [PK], vehicle_id [FK -> vehicles.vehicle_id], image_url, sort_order)`
4. `vehicle_features(feature_id [PK], vehicle_id [FK -> vehicles.vehicle_id], feature_name)`
5. `bookings(booking_id [PK], vehicle_id [FK -> vehicles.vehicle_id], customer_name, customer_phone, customer_email, pickup_date, days, passengers, approx_km, ac_type, rate_per_km, additional_charges, total_amount, price_option, negotiable_offer, status, expires_at, responded_at)`

---

## 5. Boyce-Codd Normal Form (BCNF)
**Rule:** Every determinant `X` in a non-trivial functional dependency `X -> Y` must be a superkey.
- In `drivers`, both `driver_id` and `phone` are candidate keys (`driver_id -> ...` and `phone -> ...`), so every determinant is a superkey.
- In `vehicles`, `vehicle_images`, `vehicle_features`, and `bookings`, the single primary key is the sole determinant of all non-key attributes.
Therefore, all 5 relations satisfy **BCNF** with lossless join and dependency preservation.
