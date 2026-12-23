-- UrbanDrive Updated Relational Database (BCNF) - 20 SQL Queries
-- Tables: drivers, vehicles, vehicle_images, vehicle_features, bookings

-- Q1: List all vehicles with their capacity, Non-AC rate/km, AC rate/km, and daily additional charges.
SELECT vehicle_id, name, category, capacity, non_ac_rate_per_km, ac_rate_per_km, additional_charges_per_day
FROM vehicles;

-- Q2: List all distinct vehicle categories offered across the UrbanDrive fleet.
SELECT DISTINCT category
FROM vehicles;

-- Q3: Display all registered drivers with phone numbers, experience, and email.
SELECT driver_id, name, phone, experience_years, email
FROM drivers;

-- Q4: Find all vehicles whose AC rate is between 19 and 23 rupees per km.
SELECT vehicle_id, name, capacity, non_ac_rate_per_km, ac_rate_per_km
FROM vehicles
WHERE ac_rate_per_km BETWEEN 19 AND 23;

-- Q5: Find all vehicles visible directly on the main homepage grid (hide_from_home_grid = 0).
SELECT vehicle_id, name, category, capacity, ac_rate_per_km
FROM vehicles
WHERE hide_from_home_grid = 0;

-- Q6: Find all bookings using the 'negotiable' price option or starting with customer name 'A' or 'M'.
SELECT booking_id, customer_name, vehicle_id, approx_km, total_amount, price_option, negotiable_offer, status
FROM bookings
WHERE price_option = 'negotiable' OR customer_name LIKE 'A%' OR customer_name LIKE 'M%';

-- Q7: List all vehicles ordered by AC rate per km (highest to lowest), then by name.
SELECT vehicle_id, name, category, capacity, ac_rate_per_km
FROM vehicles
ORDER BY ac_rate_per_km DESC, name ASC;

-- Q8: List all drivers ordered by driving experience (most experienced first).
SELECT driver_id, name, experience_years, phone
FROM drivers
ORDER BY experience_years DESC, name ASC;

-- Q9: Calculate total vehicle count, min/max/avg AC per-km rate across all 12 vehicles.
SELECT COUNT(*) AS total_vehicles,
       MIN(ac_rate_per_km) AS min_ac_rate,
       MAX(ac_rate_per_km) AS max_ac_rate,
       ROUND(AVG(ac_rate_per_km), 2) AS avg_ac_rate
FROM vehicles;

-- Q10: Calculate total estimated revenue across all 'accepted' bookings.
SELECT SUM(total_amount) AS accepted_revenue,
       SUM(approx_km) AS total_accepted_km
FROM bookings
WHERE status = 'accepted';

-- Q11: Count bookings that were automatically rejected due to the 2-day (48-hour) expiry rule.
SELECT COUNT(*) AS auto_rejected_count
FROM bookings
WHERE status = 'auto-rejected';

-- Q12: Count vehicles and compute average Non-AC and AC per-km rates per category.
SELECT category,
       COUNT(*) AS vehicle_count,
       ROUND(AVG(non_ac_rate_per_km), 2) AS avg_non_ac,
       ROUND(AVG(ac_rate_per_km), 2) AS avg_ac
FROM vehicles
GROUP BY category;

-- Q13: Find drivers who own more than 1 vehicle (multi-vehicle owners like Kiran & Amrut).
SELECT d.driver_id, d.name, COUNT(v.vehicle_id) AS owned_vehicles
FROM drivers d
INNER JOIN vehicles v ON d.driver_id = v.driver_id
GROUP BY d.driver_id, d.name
HAVING COUNT(v.vehicle_id) > 1;

-- Q14: Group bookings by AC category ('AC' vs 'Non-AC') having at least 1 booking and show average fare.
SELECT ac_type, COUNT(*) AS trip_count, ROUND(AVG(total_amount), 2) AS avg_total_amount
FROM bookings
GROUP BY ac_type
HAVING COUNT(*) >= 1;

-- Q15: INNER JOIN — Display each vehicle with its owner driver's name, phone, and per-km rates.
SELECT v.vehicle_id, v.name, v.category, d.name AS driver_name, d.phone, v.non_ac_rate_per_km, v.ac_rate_per_km
FROM vehicles v
INNER JOIN drivers d ON v.driver_id = d.driver_id
ORDER BY v.vehicle_id;

-- Q16: LEFT JOIN — Show every driver and how many bookings their vehicles have received (including 0).
SELECT d.driver_id, d.name AS driver_name, COUNT(b.booking_id) AS total_bookings
FROM drivers d
LEFT JOIN vehicles v ON d.driver_id = v.driver_id
LEFT JOIN bookings b ON v.vehicle_id = b.vehicle_id
GROUP BY d.driver_id, d.name
ORDER BY total_bookings DESC, d.driver_id ASC;

-- Q17: 3-Way JOIN — Track bookings for a specific customer ('Mahesh Kalaburgi', '+919876543210') with vehicle & driver details.
SELECT b.booking_id, b.pickup_date, b.days, b.approx_km, b.ac_type, b.total_amount, b.status, v.name AS vehicle_name, d.name AS driver_name
FROM bookings b
INNER JOIN vehicles v ON b.vehicle_id = v.vehicle_id
INNER JOIN drivers d ON v.driver_id = d.driver_id
WHERE b.customer_name = 'Mahesh Kalaburgi' AND b.customer_phone = '+919876543210';

-- Q18: Scalar Subquery — Find vehicles whose AC rate per km is above the fleet average.
SELECT vehicle_id, name, capacity, ac_rate_per_km
FROM vehicles
WHERE ac_rate_per_km > (SELECT AVG(ac_rate_per_km) FROM vehicles)
ORDER BY ac_rate_per_km DESC;

-- Q19: IN Subquery — Find drivers who have at least one 'accepted' booking.
SELECT driver_id, name, phone
FROM drivers
WHERE driver_id IN (
    SELECT v.driver_id
    FROM vehicles v
    INNER JOIN bookings b ON v.vehicle_id = b.vehicle_id
    WHERE b.status = 'accepted'
);

-- Q20: Correlated Subquery (NOT EXISTS) — Find vehicles that currently have zero bookings.
SELECT v.vehicle_id, v.name, v.category
FROM vehicles v
WHERE NOT EXISTS (
    SELECT 1
    FROM bookings b
    WHERE b.vehicle_id = v.vehicle_id
)
ORDER BY v.vehicle_id;
