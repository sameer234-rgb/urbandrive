import json
import os
import sqlite3

OUT_DIR = os.path.dirname(__file__)
SQL_FILE = os.path.join(OUT_DIR, "queries_20.sql")
TXT_OUT = os.path.join(OUT_DIR, "sql_execution_results.txt")
JSON_OUT = os.path.join(OUT_DIR, "sql_execution_results.json")


def setup_db(conn: sqlite3.Connection):
    cur = conn.cursor()
    cur.executescript("""
    PRAGMA foreign_keys = ON;

    CREATE TABLE drivers (
        driver_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL UNIQUE,
        email TEXT DEFAULT '',
        experience_years INTEGER NOT NULL CHECK (experience_years >= 0),
        bio TEXT DEFAULT '',
        password_hash TEXT NOT NULL
    );

    CREATE TABLE vehicles (
        vehicle_id TEXT PRIMARY KEY,
        driver_id TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        capacity INTEGER NOT NULL CHECK (capacity >= 1),
        non_ac_rate_per_km INTEGER NOT NULL CHECK (non_ac_rate_per_km >= 1),
        ac_rate_per_km INTEGER NOT NULL CHECK (ac_rate_per_km >= 1),
        additional_charges_per_day INTEGER NOT NULL CHECK (additional_charges_per_day >= 0),
        transmission TEXT NOT NULL CHECK (transmission IN ('Manual', 'Automatic')),
        fuel TEXT DEFAULT 'Diesel',
        hide_from_home_grid INTEGER NOT NULL DEFAULT 0,
        description TEXT NOT NULL,
        FOREIGN KEY (driver_id) REFERENCES drivers(driver_id) ON DELETE RESTRICT
    );

    CREATE TABLE vehicle_images (
        image_id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id TEXT NOT NULL,
        image_url TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE
    );

    CREATE TABLE vehicle_features (
        feature_id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_id TEXT NOT NULL,
        feature_name TEXT NOT NULL,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE CASCADE
    );

    CREATE TABLE bookings (
        booking_id TEXT PRIMARY KEY,
        vehicle_id TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        pickup_date TEXT NOT NULL,
        days INTEGER NOT NULL CHECK (days >= 1),
        passengers INTEGER NOT NULL CHECK (passengers BETWEEN 1 AND 50),
        approx_km INTEGER NOT NULL CHECK (approx_km >= 1),
        ac_type TEXT NOT NULL CHECK (ac_type IN ('AC', 'Non-AC')),
        rate_per_km INTEGER NOT NULL,
        additional_charges INTEGER NOT NULL,
        total_amount INTEGER NOT NULL,
        price_option TEXT NOT NULL CHECK (price_option IN ('accept', 'negotiable')),
        negotiable_offer INTEGER,
        status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'auto-rejected')),
        expires_at TEXT NOT NULL,
        responded_at TEXT,
        FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id) ON DELETE RESTRICT
    );
    """)

    drivers = [
        ("drv-1", "Kiran Menasinakai", "+919742488119", "kiran@urbandrive.local", 8, "15+ yrs Hubballi-Dharwad partner.", "sha256_hash"),
        ("drv-2", "Krishna M Gollar", "+917975742340", "krishna@urbandrive.local", 10, "Group tours specialist.", "sha256_hash"),
        ("drv-3", "Manjunath", "+919743384151", "manjunath@urbandrive.local", 6, "Family journeys.", "sha256_hash"),
        ("drv-4", "Sannappa", "+919148251883", "sannappa@urbandrive.local", 9, "Premium automatic trips.", "sha256_hash"),
        ("drv-5", "Amrut Mathapati", "+917411241589", "amrut@urbandrive.local", 7, "Group explorer specialist.", "sha256_hash"),
        ("drv-6", "Malatesh", "+918050973863", "malatesh@urbandrive.local", 12, "Swift Dzire chauffeur.", "sha256_hash"),
        ("drv-7", "Sagar B Hosamani", "+918722773931", "sagar@urbandrive.local", 12, "Executive sedan trips.", "sha256_hash"),
        ("drv-8", "Kishan Pawar", "+918722773932", "kishan@urbandrive.local", 12, "Refined family travel.", "sha256_hash"),
    ]
    cur.executemany("INSERT INTO drivers VALUES (?, ?, ?, ?, ?, ?, ?)", drivers)

    vehicles = [
        ("vehicle1", "drv-1", "Sri Sai Travels", "FAMILY TRIP", 6, 18, 19, 350, "Manual", "Diesel", 0, "Trusted travel partner."),
        ("vehicle2", "drv-2", "Group Travel", "GROUP TRAVEL", 13, 22, 25, 500, "Manual", "Diesel", 0, "Spacious group vehicle."),
        ("vehicle3", "drv-3", "Family Travel", "FAMILY TRAVEL", 4, 18, 19, 300, "Manual", "Diesel", 0, "Safe family journeys."),
        ("vehicle4", "drv-4", "Family Premium", "FAMILY TRAVEL", 4, 18, 19, 300, "Automatic", "Diesel", 0, "Premium family trips."),
        ("vehicle5", "drv-5", "Group Explorer", "GROUP TRAVEL", 12, 20, 24, 500, "Manual", "Diesel", 0, "Group journeys."),
        ("vehicle6", "drv-6", "Swift dzire", "FAMILY TRAVEL", 5, 18, 19, 300, "Automatic", "Diesel", 0, "Refined travel."),
        ("vehicle7", "drv-7", "Sedan Aura", "FAMILY TRAVEL", 4, 18, 19, 300, "Manual", "Diesel", 0, "Refined travel."),
        ("vehicle8", "drv-8", "Sedan Aura", "FAMILY TRAVEL", 4, 18, 19, 300, "Manual", "Diesel", 0, "Refined travel."),
        ("vehicle1-sedan", "drv-1", "Toyota Etios Sedan", "EXECUTIVE TRAVEL", 4, 18, 19, 300, "Manual", "Diesel", 1, "Airport & family sedan."),
        ("vehicle1-traveller", "drv-1", "Force Tempo Traveller", "GROUP TRAVEL", 13, 22, 25, 500, "Manual", "Diesel", 1, "13-seater tempo traveller."),
        ("vehicle5-cruiser", "drv-5", "Force Trax Cruiser", "GROUP CRUISER", 12, 20, 23, 500, "Manual", "Diesel", 1, "12-seater group cruiser."),
        ("vehicle5-sedan", "drv-5", "Toyota Etios Sedan", "FAMILY SEDAN", 4, 18, 19, 300, "Manual", "Diesel", 1, "4+1 family sedan."),
    ]
    cur.executemany("INSERT INTO vehicles VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", vehicles)

    bookings = [
        ("UD-1001", "vehicle1", "Mahesh Kalaburgi", "+919876543210", "mahesh@example.com", "2026-12-22", 2, 4, 120, "AC", 19, 700, 2980, "accept", None, "accepted", "2026-12-19T12:00:00Z", "2026-12-17T14:00:00Z"),
        ("UD-1002", "vehicle2", "Ananya Patil", "+919845012345", "ananya@example.com", "2026-12-24", 2, 11, 200, "AC", 25, 1000, 6000, "negotiable", 5500, "accepted", "2026-12-19T14:00:00Z", "2026-12-17T16:00:00Z"),
        ("UD-1003", "vehicle5-cruiser", "Rohan Kulkarni", "+919900112233", "rohan@example.com", "2026-12-26", 1, 9, 150, "Non-AC", 20, 500, 3500, "accept", None, "pending", "2026-12-19T18:00:00Z", None),
        ("UD-1004", "vehicle1-sedan", "Aarav Joshi", "+919740556677", "aarav@example.com", "2026-12-28", 1, 3, 100, "Non-AC", 18, 300, 2100, "negotiable", 1800, "rejected", "2026-12-19T20:00:00Z", "2026-12-17T21:00:00Z"),
        ("UD-1005", "vehicle4", "Sneha Desai", "+919611223344", "sneha@example.com", "2026-12-29", 1, 4, 80, "AC", 19, 300, 1820, "accept", None, "auto-rejected", "2026-12-15T10:00:00Z", "2026-12-17T10:01:00Z"),
    ]
    cur.executemany("INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", bookings)
    conn.commit()


def parse_queries(path: str):
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()
    blocks = []
    cur_comment = ""
    cur_sql = []
    for line in text.splitlines():
        s = line.strip()
        if s.startswith("-- Q"):
            cur_comment = s[3:].strip()
        elif s.startswith("--"):
            continue
        elif s:
            cur_sql.append(line)
            if s.endswith(";"):
                blocks.append((cur_comment, "\n".join(cur_sql)))
                cur_comment = ""
                cur_sql = []
    return blocks


def main():
    conn = sqlite3.connect(":memory:")
    setup_db(conn)
    queries = parse_queries(SQL_FILE)
    assert len(queries) == 20, f"Expected 20 queries, got {len(queries)}"

    results = []
    lines_out = []
    for idx, (question, sql) in enumerate(queries, 1):
        cur = conn.cursor()
        cur.execute(sql)
        cols = [d[0] for d in cur.description]
        rows = cur.fetchall()
        results.append({
            "num": idx,
            "question": question,
            "sql": sql,
            "columns": cols,
            "rows": [list(r) for r in rows]
        })
        lines_out.append(f"=== {question} ===")
        lines_out.append(sql)
        lines_out.append(" | ".join(cols))
        lines_out.append("-" * 60)
        for r in rows:
            lines_out.append(" | ".join(str(x) for x in r))
        lines_out.append(f"({len(rows)} row(s))\n")

    with open(TXT_OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines_out))
    with open(JSON_OUT, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print(f"Executed {len(results)} updated SQL queries -> {TXT_OUT}")


if __name__ == "__main__":
    main()
