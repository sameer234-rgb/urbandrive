import html
import json
import os

DIR = os.path.dirname(__file__)
ER_SVG = open(os.path.join(DIR, "diagrams", "er_diagram.svg"), encoding="utf-8").read()
SCHEMA_SVG = open(os.path.join(DIR, "diagrams", "schema_diagram.svg"), encoding="utf-8").read()
SQL_RESULTS = json.load(open(os.path.join(DIR, "sql_execution_results.json"), encoding="utf-8"))


def render_query_blocks():
    blocks = []
    for item in SQL_RESULTS:
        cols_html = "".join(f"<th>{html.escape(str(c))}</th>" for c in item["columns"])
        rows_html = ""
        for r in item["rows"]:
            tds = "".join(f"<td>{html.escape(str(v))}</td>" for v in r)
            rows_html += f"<tr>{tds}</tr>"
        if not rows_html:
            rows_html = f"<tr><td colspan='{len(item['columns'])}'>(0 rows)</td></tr>"
        blocks.append(f"""
        <div class="q-block">
          <h4>Q{item['num']}: {html.escape(item['question'])}</h4>
          <pre>{html.escape(item['sql'])}</pre>
          <table class="data"><thead><tr>{cols_html}</tr></thead><tbody>{rows_html}</tbody></table>
        </div>
        """)
    return "\n".join(blocks)


def build():
    queries_html = render_query_blocks()
    doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>UrbanDrive - Database Design and SQL Documentation</title>
<style>
  @page {{ size: A4; margin: 16mm 15mm; }}
  body {{ font-family: 'Segoe UI', Arial, sans-serif; color: #1c1917; line-height: 1.48; font-size: 10pt; margin: 0; }}
  .cover {{ text-align: center; padding: 65px 20px; border: 2px solid #d6b45c; border-radius: 8px; page-break-after: always; background: #fafaf9; }}
  .cover h1 {{ font-size: 22pt; color: #18181b; margin: 28px 0 10px; border: none; }}
  .cover .sub {{ font-size: 13pt; color: #b45309; font-weight: 700; }}
  .cover table {{ margin: 35px auto; width: 82%; border-collapse: collapse; text-align: left; background: #ffffff; }}
  .cover td {{ padding: 8px 12px; border: 1px solid #d6d3d1; }}
  h1 {{ font-size: 18pt; color: #18181b; border-bottom: 2px solid #b45309; padding-bottom: 5px; margin-top: 20px; }}
  h2 {{ font-size: 13pt; color: #18181b; border-left: 4px solid #b45309; padding-left: 8px; page-break-after: avoid; }}
  h3 {{ font-size: 11pt; color: #44403c; page-break-after: avoid; }}
  h4 {{ font-size: 10pt; color: #18181b; margin: 10px 0 4px; }}
  table.data {{ width: 100%; border-collapse: collapse; margin: 6px 0 14px; font-size: 8.6pt; }}
  table.data th, table.data td {{ border: 1px solid #d6d3d1; padding: 5px 6px; text-align: left; vertical-align: top; }}
  table.data th {{ background: #fefce8; color: #18181b; font-weight: 700; }}
  .diagram {{ border: 1px solid #d6d3d1; padding: 8px; border-radius: 6px; margin: 10px 0; page-break-inside: avoid; background: #ffffff; }}
  .q-block {{ border: 1px solid #e7e5e4; border-radius: 6px; padding: 8px 10px; margin-bottom: 12px; page-break-inside: avoid; background: #fafaf9; }}
  pre {{ background: #18181b; color: #fef3c7; padding: 8px; border-radius: 4px; font-size: 8.4pt; white-space: pre-wrap; margin: 4px 0 8px; }}
  .page-break {{ page-break-before: always; }}
</style>
</head>
<body>

<div class="cover">
  <div style="font-size:15pt;font-weight:700;color:#991b1b;">KLE TECHNOLOGICAL UNIVERSITY</div>
  <div style="font-size:11pt;color:#475569;margin-top:4px;">Database Management Systems &amp; Web Technologies</div>
  <h1>Database Design and SQL Documentation</h1>
  <div class="sub">UrbanDrive — Role-Based Travel &amp; Fleet Booking Platform</div>
  <table>
    <tr><td><strong>Project</strong></td><td>UrbanDrive (SE-WT / 26ECSC207)</td></tr>
    <tr><td><strong>Runtime Persistence</strong></td><td>MongoDB (Mongoose) + Local JSON Persistence Fallback</td></tr>
    <tr><td><strong>Relational Model</strong></td><td>BCNF (5 Normalized Tables: <code>drivers</code>, <code>vehicles</code>, <code>vehicle_images</code>, <code>vehicle_features</code>, <code>bookings</code>)</td></tr>
    <tr><td><strong>Seeded Fleet</strong></td><td>8 Verified Drivers, 12 Categorized Vehicles (including AC / Non-AC per-km rates)</td></tr>
    <tr><td><strong>SQL Execution Engine</strong></td><td>SQLite 3 (Verified 20/20 Queries)</td></tr>
  </table>
</div>

<h1>1. Database Design</h1>
<p>UrbanDrive operates across four dedicated ports: Passenger Homepage &amp; Booking (<code>:5000</code>), Admin Database Console (<code>:5001</code>), Name+Phone Track Booking (<code>:5002</code>), and Driver Portal (<code>:5003</code>). While the Node.js/TypeScript backend uses MongoDB Mongoose models (with local JSON persistence fallback under <code>server/data-store/</code>), this document provides the complete BCNF relational database design supporting all actual application features: driver credentials &amp; password hashes, AC/Non-AC per-km rates, additional daily charges, negotiable fare offers, and 48-hour auto-reject tracking.</p>

<h2>1.1 Entities, Attributes &amp; Keys</h2>
<table class="data">
  <tr><th>Entity / Table</th><th>Primary Key (PK)</th><th>Foreign / Unique Keys</th><th>Key Attributes</th></tr>
  <tr><td><strong>drivers</strong></td><td><code>driver_id</code></td><td><code>phone (UK)</code></td><td><code>name</code>, <code>email</code>, <code>experience_years</code>, <code>bio</code>, <code>password_hash</code></td></tr>
  <tr><td><strong>vehicles</strong></td><td><code>vehicle_id</code></td><td><code>driver_id → drivers(driver_id)</code></td><td><code>name</code>, <code>category</code>, <code>capacity</code>, <code>non_ac_rate_per_km</code>, <code>ac_rate_per_km</code>, <code>additional_charges_per_day</code>, <code>transmission</code>, <code>fuel</code>, <code>hide_from_home_grid</code>, <code>description</code></td></tr>
  <tr><td><strong>vehicle_images</strong></td><td><code>image_id</code></td><td><code>vehicle_id → vehicles(vehicle_id)</code></td><td><code>image_url</code> (supports uploaded <code>images/uploads/...</code> &amp; static paths), <code>sort_order</code></td></tr>
  <tr><td><strong>vehicle_features</strong></td><td><code>feature_id</code></td><td><code>vehicle_id → vehicles(vehicle_id)</code></td><td><code>feature_name</code></td></tr>
  <tr><td><strong>bookings</strong></td><td><code>booking_id</code></td><td><code>vehicle_id → vehicles(vehicle_id)</code></td><td><code>customer_name</code>, <code>customer_phone</code>, <code>customer_email</code>, <code>pickup_date</code>, <code>days</code>, <code>passengers</code>, <code>approx_km</code>, <code>ac_type</code>, <code>rate_per_km</code>, <code>additional_charges</code>, <code>total_amount</code>, <code>price_option</code>, <code>negotiable_offer</code>, <code>status</code>, <code>expires_at</code>, <code>responded_at</code></td></tr>
</table>

<h2>1.2 Relationships, Cardinalities &amp; Participation</h2>
<ul>
  <li><strong>DRIVER — OWNS — VEHICLE (1:N):</strong> One driver can register and manage one or multiple vehicles (e.g., Kiran owns 3 vehicles, Amrut owns 3 vehicles); each vehicle must belong to exactly one driver (Total participation on <code>VEHICLE</code>).</li>
  <li><strong>VEHICLE — HAS_IMAGE — VEHICLE_IMAGE (1:N):</strong> Each vehicle has one or more gallery photos (Total participation on <code>VEHICLE_IMAGE</code>, cascade delete).</li>
  <li><strong>VEHICLE — HAS_FEATURE — VEHICLE_FEATURE (1:N):</strong> Each vehicle lists one or more comfort features (cascade delete).</li>
  <li><strong>VEHICLE — RESERVED_IN — BOOKING (1:N):</strong> One vehicle receives zero or many bookings; each booking targets exactly one vehicle (and routes exclusively to that vehicle's owner via <code>vehicles.driver_id</code>).</li>
</ul>

<div class="page-break"></div>
<h1>2. Entity-Relationship (ER) Diagram</h1>
<div class="diagram">{ER_SVG}</div>

<div class="page-break"></div>
<h1>3. Semantic / Relational Schema Diagram</h1>
<div class="diagram">{SCHEMA_SVG}</div>
<p><strong>Referential Integrity:</strong> <code>vehicles.driver_id</code> and <code>bookings.vehicle_id</code> enforce <code>ON DELETE RESTRICT</code> to preserve active reservation history, while <code>vehicle_images.vehicle_id</code> and <code>vehicle_features.vehicle_id</code> use <code>ON DELETE CASCADE</code>.</p>

<div class="page-break"></div>
<h1>4. Database Normalization (UNF → BCNF)</h1>
<h3>4.1 Unnormalized Form (UNF / 0NF)</h3>
<pre>UNF_UrbanDrive(booking_id, customer_name, customer_phone, customer_email, pickup_date, days, passengers, approx_km, ac_type, rate_per_km, additional_charges, total_amount, price_option, negotiable_offer, status, expires_at, responded_at, vehicle_id, name, category, capacity, non_ac_rate_per_km, ac_rate_per_km, additional_charges_per_day, transmission, fuel, hide_from_home_grid, description, driver_id, driver_name, driver_phone, driver_email, experience_years, bio, password_hash, &#123;images&#125;, &#123;features&#125;)</pre>

<h3>4.2 First Normal Form (1NF)</h3>
<p>Repeating groups <code>&#123;images&#125;</code> and <code>&#123;features&#125;</code> are decomposed into <code>vehicle_images</code> and <code>vehicle_features</code> so every column contains only atomic scalar values.</p>

<h3>4.3 Second Normal Form (2NF)</h3>
<p>With composite key <code>(booking_id, vehicle_id)</code>, customer trip fields (<code>customer_name</code>, <code>approx_km</code>, <code>ac_type</code>, <code>total_amount</code>, <code>price_option</code>, <code>status</code>, <code>expires_at</code>) depend solely on <code>booking_id</code> while vehicle/driver fields depend solely on <code>vehicle_id</code>. Splitting into <code>bookings</code> and <code>vehicles_2nf</code> removes all partial dependencies.</p>

<h3>4.4 Third Normal Form (3NF)</h3>
<p>In <code>vehicles_2nf</code>, <code>vehicle_id → driver_id → &#123;driver_name, driver_phone, driver_email, experience_years, bio, password_hash&#125;</code> creates a transitive dependency. Extracting <code>drivers</code> eliminates update anomalies when multi-vehicle owners (Kiran, Amrut) update their profile or change passwords. Note that <code>rate_per_km</code> and <code>total_amount</code> on <code>bookings</code> are historical snapshots so future rate edits never corrupt past invoices.</p>

<h3>4.5 Boyce-Codd Normal Form (BCNF)</h3>
<p>In all 5 tables (<code>drivers</code>, <code>vehicles</code>, <code>vehicle_images</code>, <code>vehicle_features</code>, <code>bookings</code>), every determinant of a non-trivial functional dependency is a candidate/superkey (<code>driver_id</code>/<code>phone</code> in <code>drivers</code>; respective single PKs in the other 4 tables). Decomposition is lossless and dependency-preserving.</p>

<div class="page-break"></div>
<h1>5. 20 SQL Queries &amp; Actual Execution Results</h1>
<p>All 20 queries below were executed against an SQLite 3 database implementing the exact 5-table BCNF schema seeded with UrbanDrive's 8 drivers, 12 vehicles, and 5 bookings covering <code>accepted</code>, <code>pending</code>, <code>rejected</code>, and <code>auto-rejected</code> (48h expired) states.</p>
{queries_html}

</body>
</html>"""

    html_path = os.path.join(DIR, "Database_Design_Report.html")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(doc)
    print(f"Wrote {html_path}")


if __name__ == "__main__":
    build()
