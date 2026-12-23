import base64
import html
import os

DIR = os.path.dirname(__file__)
DIAG_DIR = os.path.join(DIR, "diagrams")
SHOTS_DIR = os.path.join(DIR, "screenshots")
os.makedirs(DIAG_DIR, exist_ok=True)


def save_svg(name: str, svg: str) -> str:
    path = os.path.join(DIAG_DIR, name)
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg.strip())
    return svg.strip()


def img_b64(filename: str) -> str:
    with open(os.path.join(SHOTS_DIR, filename), "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode("ascii")


USE_CASE_SVG = save_svg("use_case_diagram.svg", """
<svg viewBox="0 0 800 410" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <rect width="800" height="410" fill="#fff"/>
  <rect x="180" y="15" width="440" height="380" rx="10" fill="#f8fafc" stroke="#1e293b" stroke-width="2"/>
  <text x="400" y="38" text-anchor="middle" font-size="14" font-weight="bold">UrbanDrive Multi-Port System</text>

  <!-- Passenger -->
  <circle cx="75" cy="120" r="15" fill="none" stroke="#1e293b" stroke-width="2"/>
  <line x1="75" y1="135" x2="75" y2="185" stroke="#1e293b" stroke-width="2"/>
  <line x1="50" y1="155" x2="100" y2="155" stroke="#1e293b" stroke-width="2"/>
  <line x1="75" y1="185" x2="55" y2="215" stroke="#1e293b" stroke-width="2"/>
  <line x1="75" y1="185" x2="95" y2="215" stroke="#1e293b" stroke-width="2"/>
  <text x="75" y="235" text-anchor="middle" font-size="12" font-weight="bold">Passenger</text>

  <!-- Driver -->
  <circle cx="725" cy="125" r="15" fill="none" stroke="#1e293b" stroke-width="2"/>
  <line x1="725" y1="140" x2="725" y2="190" stroke="#1e293b" stroke-width="2"/>
  <line x1="700" y1="160" x2="750" y2="160" stroke="#1e293b" stroke-width="2"/>
  <line x1="725" y1="190" x2="705" y2="220" stroke="#1e293b" stroke-width="2"/>
  <line x1="725" y1="190" x2="745" y2="220" stroke="#1e293b" stroke-width="2"/>
  <text x="725" y="240" text-anchor="middle" font-size="12" font-weight="bold">Driver (:5003)</text>

  <!-- Admin -->
  <circle cx="725" cy="290" r="14" fill="none" stroke="#1e293b" stroke-width="2"/>
  <line x1="725" y1="304" x2="725" y2="345" stroke="#1e293b" stroke-width="2"/>
  <line x1="703" y1="320" x2="747" y2="320" stroke="#1e293b" stroke-width="2"/>
  <line x1="725" y1="345" x2="708" y2="370" stroke="#1e293b" stroke-width="2"/>
  <line x1="725" y1="345" x2="742" y2="370" stroke="#1e293b" stroke-width="2"/>
  <text x="725" y="388" text-anchor="middle" font-size="11.5" font-weight="bold">Admin (:5001)</text>

  <ellipse cx="400" cy="72" rx="145" ry="20" fill="#e2e8f0" stroke="#334155"/>
  <text x="400" y="76" text-anchor="middle" font-size="11">Browse Fleet &amp; Category Tabs (:5000)</text>

  <ellipse cx="400" cy="124" rx="145" ry="20" fill="#e2e8f0" stroke="#334155"/>
  <text x="400" y="128" text-anchor="middle" font-size="11">Book Car (Km Fare / Negotiable :5000)</text>

  <ellipse cx="400" cy="176" rx="145" ry="20" fill="#e2e8f0" stroke="#334155"/>
  <text x="400" y="180" text-anchor="middle" font-size="11">Track Status (Name + +91 Phone :5002)</text>

  <ellipse cx="400" cy="228" rx="145" ry="20" fill="#fef3c7" stroke="#b45309"/>
  <text x="400" y="232" text-anchor="middle" font-size="11">Driver Login / Register / Password (:5003)</text>

  <ellipse cx="400" cy="280" rx="145" ry="20" fill="#fef3c7" stroke="#b45309"/>
  <text x="400" y="284" text-anchor="middle" font-size="11">Add / Edit / Delete Vehicle &amp; Photo (:5003)</text>

  <ellipse cx="400" cy="332" rx="145" ry="20" fill="#fef3c7" stroke="#b45309"/>
  <text x="400" y="336" text-anchor="middle" font-size="11">Accept / Reject Owner Bookings (:5003)</text>

  <ellipse cx="400" cy="376" rx="145" ry="17" fill="#dcfce7" stroke="#15803d"/>
  <text x="400" y="380" text-anchor="middle" font-size="10.5">Inspect Full DB Collections (:5001)</text>

  <line x1="100" y1="145" x2="255" y2="72" stroke="#475569"/>
  <line x1="100" y1="152" x2="255" y2="124" stroke="#475569"/>
  <line x1="100" y1="162" x2="255" y2="176" stroke="#475569"/>
  <line x1="700" y1="165" x2="545" y2="228" stroke="#b45309"/>
  <line x1="700" y1="175" x2="545" y2="280" stroke="#b45309"/>
  <line x1="700" y1="185" x2="545" y2="332" stroke="#b45309"/>
  <line x1="700" y1="322" x2="545" y2="376" stroke="#15803d"/>
</svg>
""")

ACTIVITY_SVG = save_svg("activity_diagram.svg", """
<svg viewBox="0 0 800 225" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <defs><marker id="a1" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#1e293b"/></marker></defs>
  <rect width="800" height="225" fill="#fff"/>
  <circle cx="25" cy="90" r="9" fill="#0f172a"/>
  <line x1="34" y1="90" x2="62" y2="90" stroke="#1e293b" marker-end="url(#a1)"/>
  <rect x="62" y="68" width="105" height="44" rx="8" fill="#e2e8f0" stroke="#1e293b"/>
  <text x="114" y="87" text-anchor="middle" font-size="10">Passenger Books</text>
  <text x="114" y="102" text-anchor="middle" font-size="9.5">Km+AC+Option (:5000)</text>
  <line x1="167" y1="90" x2="198" y2="90" stroke="#1e293b" marker-end="url(#a1)"/>
  <rect x="198" y="68" width="115" height="44" rx="8" fill="#e2e8f0" stroke="#1e293b"/>
  <text x="255" y="87" text-anchor="middle" font-size="10">Route to Owner</text>
  <text x="255" y="102" text-anchor="middle" font-size="9.5">Start 48h Timer</text>
  <line x1="313" y1="90" x2="345" y2="90" stroke="#1e293b" marker-end="url(#a1)"/>

  <polygon points="392,58 438,90 392,122 345,90" fill="#fef3c7" stroke="#b45309" stroke-width="1.5"/>
  <text x="392" y="87" text-anchor="middle" font-size="9.5" font-weight="bold">Driver</text>
  <text x="392" y="99" text-anchor="middle" font-size="9.5" font-weight="bold">&lt; 48h?</text>

  <!-- Expired path -->
  <line x1="392" y1="122" x2="392" y2="165" stroke="#b91c1c" stroke-width="1.5" marker-end="url(#a1)"/>
  <text x="435" y="146" font-size="9.5" fill="#b91c1c">No (48h expired)</text>
  <rect x="330" y="165" width="125" height="38" rx="8" fill="#fee2e2" stroke="#dc2626"/>
  <text x="392" y="188" text-anchor="middle" font-size="10">Auto-Rejected</text>

  <!-- Driver responds path -->
  <line x1="438" y1="90" x2="478" y2="90" stroke="#15803d" stroke-width="1.5" marker-end="url(#a1)"/>
  <text x="458" y="82" text-anchor="middle" font-size="9.5" fill="#15803d">Yes</text>
  <rect x="478" y="68" width="115" height="44" rx="8" fill="#dcfce7" stroke="#15803d"/>
  <text x="535" y="87" text-anchor="middle" font-size="10">Driver (:5003)</text>
  <text x="535" y="102" text-anchor="middle" font-size="9.5">Accept / Reject</text>
  <line x1="593" y1="90" x2="625" y2="90" stroke="#1e293b" marker-end="url(#a1)"/>

  <rect x="625" y="68" width="125" height="44" rx="8" fill="#eff6ff" stroke="#1d4ed8"/>
  <text x="687" y="87" text-anchor="middle" font-size="10">Track Status (:5002)</text>
  <text x="687" y="102" text-anchor="middle" font-size="9.5">Name + +91 Phone</text>
  <line x1="750" y1="90" x2="772" y2="90" stroke="#1e293b"/>
  <circle cx="780" cy="90" r="8" fill="none" stroke="#0f172a" stroke-width="2"/>
  <circle cx="780" cy="90" r="4" fill="#0f172a"/>
</svg>
""")

STATE_SVG = save_svg("state_transition_diagram.svg", """
<svg viewBox="0 0 760 205" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <defs><marker id="a2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#1e293b"/></marker></defs>
  <rect width="760" height="205" fill="#fff"/>
  <circle cx="40" cy="75" r="10" fill="#0f172a"/>
  <line x1="50" y1="75" x2="120" y2="75" stroke="#1e293b" stroke-width="1.5" marker-end="url(#a2)"/>
  <text x="85" y="67" text-anchor="middle" font-size="9.5">POST /bookings</text>
  <rect x="120" y="50" width="135" height="50" rx="12" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.5"/>
  <text x="187" y="79" text-anchor="middle" font-size="12" font-weight="bold">Pending</text>

  <line x1="255" y1="68" x2="395" y2="42" stroke="#15803d" stroke-width="1.5" marker-end="url(#a2)"/>
  <text x="325" y="45" text-anchor="middle" font-size="9.5" fill="#15803d">Driver Accept</text>
  <rect x="395" y="20" width="145" height="44" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
  <text x="467" y="46" text-anchor="middle" font-size="12" font-weight="bold">Accepted</text>

  <line x1="255" y1="84" x2="395" y2="106" stroke="#b91c1c" stroke-width="1.5" marker-end="url(#a2)"/>
  <text x="325" y="88" text-anchor="middle" font-size="9.5" fill="#b91c1c">Driver Reject</text>
  <rect x="395" y="86" width="145" height="44" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
  <text x="467" y="112" text-anchor="middle" font-size="12" font-weight="bold">Rejected</text>

  <line x1="187" y1="100" x2="187" y2="165" stroke="#991b1b" stroke-width="1.5"/>
  <line x1="187" y1="165" x2="395" y2="165" stroke="#991b1b" stroke-width="1.5" marker-end="url(#a2)"/>
  <text x="290" y="158" text-anchor="middle" font-size="9.5" fill="#991b1b">48 Hours (2 Days) Timeout</text>
  <rect x="395" y="145" width="155" height="42" rx="12" fill="#fecaca" stroke="#991b1b" stroke-width="1.5"/>
  <text x="472" y="170" text-anchor="middle" font-size="12" font-weight="bold">Auto-Rejected</text>
</svg>
""")

SEQUENCE_SVG = save_svg("sequence_diagram.svg", """
<svg viewBox="0 0 780 285" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <defs><marker id="a3" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#1e293b"/></marker></defs>
  <rect width="780" height="285" fill="#fff"/>
  <rect x="25" y="15" width="120" height="32" rx="4" fill="#e2e8f0" stroke="#1e293b"/>
  <text x="85" y="35" text-anchor="middle" font-size="10.5" font-weight="bold">Passenger (:5000)</text>
  <line x1="85" y1="47" x2="85" y2="265" stroke="#94a3b8" stroke-dasharray="4,4"/>

  <rect x="215" y="15" width="125" height="32" rx="4" fill="#e2e8f0" stroke="#1e293b"/>
  <text x="277" y="35" text-anchor="middle" font-size="10.5" font-weight="bold">DataStore / DB</text>
  <line x1="277" y1="47" x2="277" y2="265" stroke="#94a3b8" stroke-dasharray="4,4"/>

  <rect x="415" y="15" width="135" height="32" rx="4" fill="#fef3c7" stroke="#b45309"/>
  <text x="482" y="35" text-anchor="middle" font-size="10.5" font-weight="bold">Driver Portal (:5003)</text>
  <line x1="482" y1="47" x2="482" y2="265" stroke="#94a3b8" stroke-dasharray="4,4"/>

  <rect x="620" y="15" width="135" height="32" rx="4" fill="#eff6ff" stroke="#1d4ed8"/>
  <text x="687" y="35" text-anchor="middle" font-size="10.5" font-weight="bold">Track Portal (:5002)</text>
  <line x1="687" y1="47" x2="687" y2="265" stroke="#94a3b8" stroke-dasharray="4,4"/>

  <line x1="85" y1="75" x2="277" y2="75" stroke="#1e293b" stroke-width="1.4" marker-end="url(#a3)"/>
  <text x="181" y="69" text-anchor="middle" font-size="9.5">1. POST /api/bookings (Km, AC, Option)</text>

  <line x1="277" y1="106" x2="85" y2="106" stroke="#475569" stroke-dasharray="4,3" marker-end="url(#a3)"/>
  <text x="181" y="100" text-anchor="middle" font-size="9.5">2. 201 Created (Ref UD-..., 48h expiry)</text>

  <line x1="482" y1="140" x2="277" y2="140" stroke="#b45309" stroke-width="1.4" marker-end="url(#a3)"/>
  <text x="380" y="134" text-anchor="middle" font-size="9.5">3. GET /api/drivers/me/bookings (Owner Only)</text>

  <line x1="482" y1="175" x2="277" y2="175" stroke="#15803d" stroke-width="1.4" marker-end="url(#a3)"/>
  <text x="380" y="169" text-anchor="middle" font-size="9.5">4. PATCH decision: accepted / rejected</text>

  <line x1="687" y1="212" x2="277" y2="212" stroke="#1d4ed8" stroke-width="1.4" marker-end="url(#a3)"/>
  <text x="482" y="206" text-anchor="middle" font-size="9.5">5. POST /api/track (Name + +91 10-digit Phone)</text>

  <line x1="277" y1="246" x2="687" y2="246" stroke="#475569" stroke-dasharray="4,3" marker-end="url(#a3)"/>
  <text x="482" y="240" text-anchor="middle" font-size="9.5">6. Live Status + Fare Breakdown</text>
</svg>
""")

ARCH_SELECTED_SVG = save_svg("architecture_selected.svg", """
<svg viewBox="0 0 800 245" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <defs><marker id="a4" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#1e293b"/></marker></defs>
  <rect width="800" height="245" fill="#fff"/>
  <rect x="20" y="15" width="235" height="215" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.8"/>
  <text x="137" y="38" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">4 Isolated Port Interfaces</text>
  <text x="137" y="64" text-anchor="middle" font-size="10.5">:5000 — Showcase &amp; Book Vehicle</text>
  <text x="137" y="92" text-anchor="middle" font-size="10.5">:5002 — Track Booking (Name + +91)</text>
  <text x="137" y="120" text-anchor="middle" font-size="10.5">:5003 — Driver Login &amp; Fleet CRUD</text>
  <text x="137" y="148" text-anchor="middle" font-size="10.5">:5001 — Admin DB (Basic Auth)</text>
  <text x="137" y="190" text-anchor="middle" font-size="9.5" fill="#475569">HTML5, CSS3, Canvas JS, React 19</text>

  <line x1="255" y1="120" x2="310" y2="120" stroke="#1e293b" stroke-width="1.6" marker-end="url(#a4)"/>
  <text x="282" y="110" text-anchor="middle" font-size="9.5">REST</text>

  <rect x="310" y="15" width="225" height="215" rx="8" fill="#fefce8" stroke="#ca8a04" stroke-width="1.8"/>
  <text x="422" y="38" text-anchor="middle" font-size="12" font-weight="bold" fill="#854d0e">TypeScript Express Core</text>
  <text x="422" y="68" text-anchor="middle" font-size="10.5">HMAC Token Auth (Drivers)</text>
  <text x="422" y="94" text-anchor="middle" font-size="10.5">Photo Upload (/images/uploads)</text>
  <text x="422" y="120" text-anchor="middle" font-size="10.5">Km + AC/Non-AC Fare Engine</text>
  <text x="422" y="146" text-anchor="middle" font-size="10.5">48-Hour Auto-Reject Scheduler</text>
  <text x="422" y="190" text-anchor="middle" font-size="9.5" fill="#475569">Node.js v26 + TypeScript (strict)</text>

  <line x1="535" y1="120" x2="590" y2="120" stroke="#1e293b" stroke-width="1.6" marker-end="url(#a4)"/>
  <text x="562" y="110" text-anchor="middle" font-size="9.5">ODM</text>

  <rect x="590" y="15" width="190" height="215" rx="8" fill="#f0fdf4" stroke="#15803d" stroke-width="1.8"/>
  <text x="685" y="38" text-anchor="middle" font-size="12" font-weight="bold" fill="#166534">Unified Data Tier</text>
  <text x="685" y="80" text-anchor="middle" font-size="10.5">MongoDB (Mongoose)</text>
  <text x="685" y="106" text-anchor="middle" font-size="10.5">Driver / Vehicle / Booking</text>
  <text x="685" y="140" text-anchor="middle" font-size="10">Local JSON Fallback</text>
  <text x="685" y="160" text-anchor="middle" font-size="9.5" fill="#475569">(server/data-store/*.json)</text>
</svg>
""")

ARCH_ALT1_SVG = save_svg("architecture_alt1_mvc.svg", """
<svg viewBox="0 0 760 140" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <defs><marker id="a5" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#1e293b"/></marker></defs>
  <rect width="760" height="140" fill="#fff"/>
  <rect x="30" y="30" width="150" height="75" rx="6" fill="#f1f5f9" stroke="#475569"/>
  <text x="105" y="65" text-anchor="middle" font-size="11" font-weight="bold">Browser</text>
  <text x="105" y="82" text-anchor="middle" font-size="9.5">Single Port HTML</text>
  <line x1="180" y1="68" x2="255" y2="68" stroke="#1e293b" marker-end="url(#a5)"/>
  <rect x="255" y="20" width="230" height="95" rx="6" fill="#fef3c7" stroke="#b45309"/>
  <text x="370" y="48" text-anchor="middle" font-size="11" font-weight="bold">Monolithic Express MVC</text>
  <text x="370" y="68" text-anchor="middle" font-size="10">Controllers + EJS Templates</text>
  <text x="370" y="86" text-anchor="middle" font-size="9.5">(No Port Separation / Tight Coupling)</text>
  <line x1="485" y1="68" x2="560" y2="68" stroke="#1e293b" marker-end="url(#a5)"/>
  <rect x="560" y="30" width="165" height="75" rx="6" fill="#dcfce7" stroke="#15803d"/>
  <text x="642" y="65" text-anchor="middle" font-size="11" font-weight="bold">Database</text>
  <text x="642" y="82" text-anchor="middle" font-size="9.5">MongoDB / SQL</text>
</svg>
""")

ARCH_ALT2_SVG = save_svg("architecture_alt2_micro.svg", """
<svg viewBox="0 0 760 170" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <defs><marker id="a6" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 Z" fill="#1e293b"/></marker></defs>
  <rect width="760" height="170" fill="#fff"/>
  <rect x="25" y="50" width="125" height="65" rx="6" fill="#eff6ff" stroke="#1d4ed8"/>
  <text x="87" y="85" text-anchor="middle" font-size="11" font-weight="bold">React SPA</text>
  <line x1="150" y1="82" x2="215" y2="82" stroke="#1e293b" marker-end="url(#a6)"/>
  <rect x="215" y="45" width="130" height="75" rx="6" fill="#fef9c3" stroke="#ca8a04"/>
  <text x="280" y="80" text-anchor="middle" font-size="11" font-weight="bold">API Gateway</text>
  <text x="280" y="96" text-anchor="middle" font-size="9.5">Routing &amp; Auth</text>
  <line x1="345" y1="65" x2="430" y2="35" stroke="#1e293b" marker-end="url(#a6)"/>
  <line x1="345" y1="82" x2="430" y2="82" stroke="#1e293b" marker-end="url(#a6)"/>
  <line x1="345" y1="100" x2="430" y2="132" stroke="#1e293b" marker-end="url(#a6)"/>
  <rect x="430" y="15" width="155" height="38" rx="5" fill="#e2e8f0" stroke="#334155"/>
  <text x="507" y="38" text-anchor="middle" font-size="10">Fleet Service + DB</text>
  <rect x="430" y="64" width="155" height="38" rx="5" fill="#e2e8f0" stroke="#334155"/>
  <text x="507" y="87" text-anchor="middle" font-size="10">Booking Service + DB</text>
  <rect x="430" y="113" width="155" height="38" rx="5" fill="#e2e8f0" stroke="#334155"/>
  <text x="507" y="136" text-anchor="middle" font-size="10">Driver Auth Service + DB</text>
</svg>
""")


def build():
    shots = {k: img_b64(f"{k}_{n}.png") for k, n in [
        ("01", "homepage"), ("02", "vehicle_categories"), ("03", "react_fleet"),
        ("04", "validation_errors"), ("05", "booking_success"), ("06", "track_booking"),
        ("07", "driver_portal"), ("08", "driver_accept_reject")
    ]}
    snippet = html.escape(open(os.path.join(DIR, "selenium_test.py"), encoding="utf-8").read())

    doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>UrbanDrive - Term Work &amp; Self-Learning Report</title>
<style>
  @page {{ size: A4; margin: 16mm 15mm; }}
  body {{ font-family: 'Segoe UI', Arial, sans-serif; color: #1c1917; line-height: 1.46; font-size: 10pt; margin: 0; }}
  .cover {{ text-align: center; padding: 55px 20px; border: 2px solid #d6b45c; border-radius: 8px; page-break-after: always; background: #fafaf9; }}
  .cover .uni {{ font-size: 16pt; font-weight: 700; color: #991b1b; }}
  .cover .title {{ font-size: 22pt; font-weight: 800; color: #18181b; margin: 34px 0 10px; }}
  .cover .proj {{ font-size: 13pt; font-weight: 600; color: #b45309; margin-bottom: 30px; }}
  .cover table {{ margin: 22px auto; width: 82%; border-collapse: collapse; text-align: left; background: #ffffff; }}
  .cover td {{ padding: 8px 12px; border: 1px solid #d6d3d1; }}
  .toc {{ page-break-after: always; }}
  .toc li {{ padding: 5px 0; border-bottom: 1px dotted #d6d3d1; font-weight: 600; list-style: none; }}
  h1 {{ font-size: 17pt; color: #18181b; border-bottom: 2px solid #b45309; padding-bottom: 5px; margin-top: 18px; }}
  h2 {{ font-size: 12.5pt; color: #18181b; border-left: 4px solid #b45309; padding-left: 8px; page-break-after: avoid; }}
  h3 {{ font-size: 10.8pt; color: #44403c; page-break-after: avoid; }}
  table.data {{ width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 8.7pt; }}
  table.data th, table.data td {{ border: 1px solid #d6d3d1; padding: 5px 7px; text-align: left; vertical-align: top; }}
  table.data th {{ background: #fefce8; color: #18181b; font-weight: 700; }}
  .diagram-box {{ border: 1px solid #d6d3d1; border-radius: 6px; padding: 8px; margin: 10px 0; page-break-inside: avoid; background: #ffffff; }}
  .caption {{ font-size: 8.5pt; color: #57534e; text-align: center; font-style: italic; margin-top: 4px; }}
  pre {{ background: #18181b; color: #fef3c7; padding: 9px; border-radius: 5px; font-size: 7.7pt; white-space: pre-wrap; }}
  .shot-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }}
  .shot-card {{ border: 1px solid #d6d3d1; padding: 5px; border-radius: 5px; page-break-inside: avoid; background: #fafaf9; }}
  .shot-card img {{ width: 100%; height: auto; }}
  .pass {{ color: #15803d; font-weight: 700; }}
  .page-break {{ page-break-before: always; }}
</style>
</head>
<body>

<div class="cover">
  <div class="uni">KLE TECHNOLOGICAL UNIVERSITY</div>
  <div style="color:#475569;margin-top:4px;">School of Computer Science &amp; Engineering</div>
  <div class="title">Term Work &amp; Self-Learning (TW &amp; SL) Report</div>
  <div class="proj">UrbanDrive — Role-Based Luxury Travel &amp; Fleet Booking Platform</div>
  <table>
    <tr><td><strong>Course</strong></td><td>Software Engineering &amp; Web Technology (SE-WT / 26ECSC207)</td></tr>
    <tr><td><strong>Academic Year</strong></td><td>2026–27 (III Semester)</td></tr>
    <tr><td><strong>Architecture</strong></td><td>Multi-Port 3-Tier MERN + TypeScript (:5000 Public, :5001 Admin, :5002 Track, :5003 Driver)</td></tr>
    <tr><td><strong>Automation Testing</strong></td><td>Selenium WebDriver (Visible Microsoft Edge) — 8/8 Executed, Verified &amp; Auto-Cleaned</td></tr>
    <tr><td><strong>Repository</strong></td><td>github.com/maheshcpkalaburgi-ui/UrbanDrive</td></tr>
  </table>
</div>

<div class="toc">
  <h1>Table of Contents</h1>
  <ul style="padding-left:0;">
    <li>Introduction to the Proposed Application</li>
    <li>Experiment 1: Requirement Analysis</li>
    <li>Experiment 2: Sprint Planning</li>
    <li>Experiment 3: System Modelling (UML Diagrams)</li>
    <li>Experiment 4: System Architecture</li>
    <li>Experiment 5: Software Testing &amp; Selenium Automation (8 Executed Cases)</li>
    <li>Tools and Technologies Used</li>
    <li>Implementation Evidence</li>
    <li>Conclusion &amp; Learning Outcomes</li>
  </ul>
</div>

<h1>Introduction to the Proposed Application</h1>
<p><strong>UrbanDrive</strong> is a full-stack role-based travel and fleet booking web platform built for passengers and local transport operators across Hubballi and Dharwad. It combines a visual vehicle showcase (<code>index.html</code>, <code>vehicle.html</code> with clickable category tabs for multi-vehicle owners, and a 151-frame scroll-driven HTML5 Canvas animation) with a React booking platform, a TypeScript + Express.js REST backend across four role-isolated ports (<code>:5000</code> Public Booking, <code>:5001</code> Admin DB Console, <code>:5002</code> Passenger Track Booking, <code>:5003</code> Driver Portal), and MongoDB / JSON persistence.</p>

<h1>Experiment 1: Requirement Analysis</h1>
<h2>1.1 Application &amp; Problem Statement</h2>
<p><strong>Problem Statement:</strong> Local fleet operators lack transparent per-kilometer AC/Non-AC rate visibility, automated fare calculation, and isolated booking tracking—leading to manual phone confusion and unresponded inquiries. UrbanDrive provides zero-login booking for passengers, dedicated Name + <code>+91</code> phone tracking, authenticated driver management, and automatic 2-day (48-hour) booking expiration.</p>

<h2>1.2 Target Users, Roles &amp; Responsibilities</h2>
<table class="data">
  <tr><th>Role &amp; Port</th><th>Access</th><th>Responsibilities</th></tr>
  <tr><td><strong>Passenger (:5000 &amp; :5002)</strong></td><td>No login to book; Name + <code>+91</code> 10-digit Phone to track</td><td>Browse showcase &amp; category tabs, submit validated booking with approx km &amp; AC/Non-AC choice, choose Accept Rate or Negotiable, track status on <code>:5002</code>.</td></tr>
  <tr><td><strong>Driver (:5003)</strong></td><td><code>+91</code> 10-digit Phone + Password Auth</td><td>Register/Log In, edit profile &amp; change password, upload car photos, add/edit/delete vehicles &amp; AC/Non-AC rates, view Details &amp; Accept/Reject owner-routed bookings within 48h.</td></tr>
  <tr><td><strong>Admin (:5001)</strong></td><td>HTTP Basic Auth (<code>127.0.0.1:5001</code>)</td><td>Inspect all Drivers, Vehicles, and Bookings collections and perform administrative overrides.</td></tr>
</table>

<h2>1.3 Functional Requirements (FR)</h2>
<table class="data">
  <tr><th>ID</th><th>Functional Requirement</th></tr>
  <tr><td>FR-1</td><td>Display 8 main fleet cards on <code>:5000/</code> and separate multi-vehicle owners (<code>vehicle1</code>, <code>vehicle5</code>) into 3 clickable category tabs on <code>vehicle.html</code>.</td></tr>
  <tr><td>FR-2</td><td>Provide zero-login passenger booking on <code>:5000/app/</code> capturing Name, Phone, Email, Vehicle, AC/Non-AC, Travel Date, Days, Persons, Approx Km, and Accept vs. Negotiable offer.</td></tr>
  <tr><td>FR-3</td><td>Calculate live fare: <code>(approxKm × perKmRate) + (days × additionalChargesPerDay)</code> using AC/Non-AC rates (4/4+1 &amp; 6+1: ₹18/₹19; 12+: ₹20–₹25).</td></tr>
  <tr><td>FR-4</td><td>Route each booking exclusively to the selected vehicle's owner (<code>driverId</code>) and auto-reject pending bookings after 2 days (48 hours).</td></tr>
  <tr><td>FR-5</td><td>Provide dedicated Track Booking portal on <code>:5002</code> requiring Name + <code>+91</code> 10-digit Phone verification.</td></tr>
  <tr><td>FR-6</td><td>Provide dedicated Driver Portal on <code>:5003</code> with <code>+91</code> 10-digit Login/Register, Change Password, PC photo upload, Add/Edit/Delete vehicles (reflected on <code>:5000/</code>), and Booking Details + Accept/Reject.</td></tr>
  <tr><td>FR-7</td><td>Restrict Admin Database Console to <code>127.0.0.1:5001</code> via HTTP Basic Authentication.</td></tr>
</table>

<h2>1.4 Non-Functional Requirements (NFR)</h2>
<table class="data">
  <tr><th>ID</th><th>Category</th><th>Requirement</th></tr>
  <tr><td>NFR-1</td><td>Security &amp; Isolation</td><td>Port separation across 4 ports; HMAC token auth for drivers; <code>403</code> cross-driver vehicle block; <code>401</code> on Admin <code>:5001</code>.</td></tr>
  <tr><td>NFR-2</td><td>Usability &amp; Compatibility</td><td>Preserve original <code>style.css</code> &amp; homepage layout while syncing new driver vehicles dynamically.</td></tr>
  <tr><td>NFR-3</td><td>Reliability</td><td>MongoDB Mongoose persistence with automatic local JSON file fallback (<code>server/data-store/</code>).</td></tr>
  <tr><td>NFR-4</td><td>Performance</td><td>REST responses &lt; 500 ms; smooth <code>requestAnimationFrame</code> canvas scrolling.</td></tr>
</table>

<div class="page-break"></div>
<h1>Experiment 2: Sprint Planning</h1>
<table class="data">
  <tr><th>Sprint</th><th>Goal</th><th>Deliverables</th></tr>
  <tr><td>Sprint 1 (2 Wks)</td><td>Static Showcase &amp; Category Tabs</td><td><code>index.html</code>, <code>vehicle.html</code>, <code>style.css</code> (untouched), <code>script.js</code>, <code>vehicle-details.js</code> (3-tab split for Kiran &amp; Amrut)</td></tr>
  <tr><td>Sprint 2 (2 Wks)</td><td>TypeScript Backend, Auth &amp; DB</td><td><code>server/src/</code>: Mongoose + JSON persistence, 4-port Express servers, photo upload, Admin <code>:5001</code></td></tr>
  <tr><td>Sprint 3 (2 Wks)</td><td>Multi-Port React UI &amp; Fare Engine</td><td><code>client/src/App.jsx</code> port-scoped UI (<code>:5000</code>, <code>:5002</code>, <code>:5003</code>), <code>+91</code> phone inputs, Change Password</td></tr>
  <tr><td>Sprint 4 (1 Wk)</td><td>Automation, Auto-Reject &amp; Docs</td><td>48h auto-reject scheduler, 8-case Selenium suite, SQL/BCNF &amp; TW/SL PDF reports</td></tr>
</table>

<h2>2.1 User Stories, Story Points &amp; Acceptance Criteria</h2>
<table class="data">
  <tr><th>ID</th><th>Sprint</th><th>User Story</th><th>Pts</th><th>Acceptance Criteria</th></tr>
  <tr><td>US-01</td><td>S1</td><td>As a passenger, I want clickable vehicle categories on <code>vehicle1</code> &amp; <code>vehicle5</code>.</td><td>5</td><td>3 category tabs switch gallery, specs, and AC/Non-AC rates cleanly.</td></tr>
  <tr><td>US-02</td><td>S2</td><td>As a driver, I want a separate portal (<code>:5003</code>) with <code>+91</code> auth &amp; password change.</td><td>8</td><td>Login/Register/Change Password work; cross-driver edits return <code>403</code>.</td></tr>
  <tr><td>US-03</td><td>S2</td><td>As a driver, I want to upload a photo &amp; add/edit/delete vehicles.</td><td>8</td><td>Uploaded photo displays on homepage <code>:5000/</code>; Edit modal &amp; Delete work.</td></tr>
  <tr><td>US-04</td><td>S3</td><td>As a passenger, I want live fare calculation with AC/Non-AC &amp; Negotiable options.</td><td>5</td><td>Live total = <code>approxKm * ratePerKm + days * additionalPerDay</code>.</td></tr>
  <tr><td>US-05</td><td>S3</td><td>As a passenger, I want to track bookings on <code>:5002</code> via Name + <code>+91</code> phone.</td><td>5</td><td>Only bookings matching Name + Phone are returned with live status.</td></tr>
  <tr><td>US-06</td><td>S4</td><td>As an operator/system, I want 48h auto-reject &amp; Selenium verification.</td><td>8</td><td>Overdue pending bookings auto-reject; 8/8 Selenium tests pass.</td></tr>
</table>

<h2>2.2 Sprint Capacity &amp; Velocity (Assumed 4-Member Team)</h2>
<p><em>Assumption (labeled):</em> 4 team members × 10 productive hrs/sprint = <strong>40 hours/sprint capacity</strong>. Completed story points: S1 = 5, S2 = 16, S3 = 10, S4 = 8 → <strong>Average Velocity = 39 / 4 = 9.75 pts/sprint</strong>.</p>

<div class="page-break"></div>
<h1>Experiment 3: System Modelling (UML Diagrams)</h1>
<div class="diagram-box">{USE_CASE_SVG}<div class="caption">Figure 3.1: Multi-Port Use Case Diagram</div></div>
<div class="diagram-box">{ACTIVITY_SVG}<div class="caption">Figure 3.2: Activity Diagram — Booking, 48h Decision &amp; Tracking</div></div>
<div class="diagram-box">{STATE_SVG}<div class="caption">Figure 3.3: State Transition Diagram — Booking Lifecycle with 48h Auto-Reject</div></div>
<div class="diagram-box">{SEQUENCE_SVG}<div class="caption">Figure 3.4: Sequence Diagram across Ports 5000, 5002, and 5003</div></div>

<div class="page-break"></div>
<h1>Experiment 4: System Architecture</h1>
<div class="diagram-box">{ARCH_SELECTED_SVG}<div class="caption">Figure 4.1: Selected Multi-Port 3-Tier MERN + TypeScript Architecture</div></div>
<p><strong>Components &amp; Data Flow:</strong> A single Node.js/TypeScript process mounts four role-isolated Express apps (<code>:5000</code> Public Showcase &amp; Book Vehicle, <code>:5001</code> Admin DB Console, <code>:5002</code> Track Booking, <code>:5003</code> Driver Portal) sharing a unified <code>dataStore</code> (MongoDB Mongoose ODM with local JSON persistence fallback) and a 60-second background 48-hour expiry worker.</p>
<div class="diagram-box">{ARCH_ALT1_SVG}<div class="caption">Figure 4.2: Alternative 1 — Monolithic Single-Port Server-Side MVC</div></div>
<div class="diagram-box">{ARCH_ALT2_SVG}<div class="caption">Figure 4.3: Alternative 2 — Distributed Microservices Architecture</div></div>
<p><strong>Comparison &amp; Justification:</strong> Unlike Monolithic MVC (tight UI/server coupling, no port isolation) or distributed Microservices (heavy DevOps/container overhead), the selected <strong>Multi-Port 3-Tier TypeScript MERN</strong> architecture provides strict role-based port separation, shared ACID-like local persistence, and zero-config localhost execution via <code>start.bat</code>.</p>

<div class="page-break"></div>
<h1>Experiment 5: Software Testing</h1>
<h2>A. Test-Driven Development (TDD), B. Functional, C. UI &amp; D. Performance</h2>
<table class="data">
  <tr><th>ID</th><th>Category</th><th>Scenario &amp; Input</th><th>Expected &amp; Actual Result</th><th>Status</th></tr>
  <tr><td>TDD-01</td><td>TDD</td><td><code>getDefaultRatesForCapacity(4 / 12)</code></td><td>Returns <code>18/19/300</code> for 4-seater, <code>22/25/500</code> for 12-seater</td><td class="pass">PASS</td></tr>
  <tr><td>TDD-02</td><td>TDD</td><td><code>expireOverdueBookings()</code> on expired <code>expiresAt</code></td><td>Transitions <code>pending</code> → <code>auto-rejected</code></td><td class="pass">PASS</td></tr>
  <tr><td>TC_FR_01</td><td>Functional</td><td>Cross-driver edit/booking isolation</td><td>Other driver gets <code>403</code> &amp; <code>0</code> bookings</td><td class="pass">PASS</td></tr>
  <tr><td>TC_UI_01</td><td>UI</td><td><code>Edit</code> &amp; <code>Delete</code> on Driver Portal <code>:5003</code></td><td>Edit modal opens &amp; updates; Delete removes card</td><td class="pass">PASS</td></tr>
  <tr><td>TC_PERF_01</td><td>Performance</td><td>Multi-port visible Selenium suite</td><td>All 8 browser scenarios complete in 1.43s–4.42s each</td><td class="pass">PASS</td></tr>
</table>

<h2>E. Equivalence Partitioning &amp; F. Boundary Value Analysis</h2>
<table class="data">
  <tr><th>Method</th><th>Target</th><th>Test Inputs</th><th>Result</th><th>Status</th></tr>
  <tr><td>EP</td><td><code>+91</code> 10-digit Phone</td><td><code>9742488119</code> (Valid) vs <code>12345</code> (Invalid)</td><td>Accepts 10 digits; rejects short input</td><td class="pass">PASS</td></tr>
  <tr><td>BVA</td><td>Capacity Defaults</td><td><code>4, 5</code> (₹18/19) · <code>6, 7</code> (₹18/19) · <code>8, 12</code> (₹22/25)</td><td>Auto-fills exact tier rate boundaries</td><td class="pass">PASS</td></tr>
  <tr><td>BVA</td><td>Days &amp; Approx Km</td><td><code>days: 0, 1, 60, 61</code> · <code>approxKm: 0, 1</code></td><td>Rejects <code>0</code> &amp; <code>61</code>; accepts <code>1..60</code></td><td class="pass">PASS</td></tr>
</table>

<h2>G. Selenium WebDriver Execution Results (8/8 Passed + Auto-Cleanup)</h2>
<p>Executed in a visible Microsoft Edge browser window across ports <code>:5000</code>, <code>:5002</code>, and <code>:5003</code>. After all tests complete, <code>cleanup_test_records()</code> automatically deletes temporary test bookings via <code>:5001</code> and verifies database state restoration (<code>initial=&#123;'drivers': 8, 'vehicles': 12, 'bookings': 0&#125; → after_cleanup=&#123;'drivers': 8, 'vehicles': 12, 'bookings': 0&#125;</code>).</p>
<table class="data">
  <tr><th>Test Case</th><th>Workflow Tested</th><th>Status</th><th>Duration</th></tr>
  <tr><td>TC_SEL_01</td><td>Homepage (<code>:5000</code>) &amp; Port Links (<code>:5002</code>, <code>:5003</code>)</td><td class="pass">PASS</td><td>3.91s</td></tr>
  <tr><td>TC_SEL_02</td><td>Vehicle Category Tabs (<code>vehicle5</code>) &amp; Gallery</td><td class="pass">PASS</td><td>1.91s</td></tr>
  <tr><td>TC_SEL_03</td><td>RESERVE NOW → <code>:5000/app/</code> &amp; Category Filter</td><td class="pass">PASS</td><td>2.51s</td></tr>
  <tr><td>TC_SEL_04</td><td>Booking Form Client-Side Validation</td><td class="pass">PASS</td><td>2.04s</td></tr>
  <tr><td>TC_SEL_05</td><td>Passenger Books Twice (Accept Rate + Negotiable)</td><td class="pass">PASS</td><td>4.42s</td></tr>
  <tr><td>TC_SEL_06</td><td>Track Booking Portal (<code>:5002</code>) with <code>+91</code> Phone &amp; Name</td><td class="pass">PASS</td><td>1.74s</td></tr>
  <tr><td>TC_SEL_07</td><td>Driver Portal (<code>:5003</code>) <code>+91</code> Login, Edit Modal, Add &amp; Delete Temp Vehicle</td><td class="pass">PASS</td><td>3.80s</td></tr>
  <tr><td>TC_SEL_08</td><td>Driver Accept &amp; Reject + Live Track Update (<code>:5002</code>)</td><td class="pass">PASS</td><td>3.29s</td></tr>
</table>

<div class="shot-grid">
  <div class="shot-card"><img src="{shots['01']}"><div class="caption">TC_SEL_01: Homepage (:5000)</div></div>
  <div class="shot-card"><img src="{shots['02']}"><div class="caption">TC_SEL_02: Category Tabs (vehicle5)</div></div>
  <div class="shot-card"><img src="{shots['03']}"><div class="caption">TC_SEL_03: React Fleet (:5000/app/)</div></div>
  <div class="shot-card"><img src="{shots['04']}"><div class="caption">TC_SEL_04: Validation Errors</div></div>
  <div class="shot-card"><img src="{shots['05']}"><div class="caption">TC_SEL_05: Booking Fare &amp; Submit</div></div>
  <div class="shot-card"><img src="{shots['06']}"><div class="caption">TC_SEL_06: Track Booking (:5002)</div></div>
  <div class="shot-card"><img src="{shots['07']}"><div class="caption">TC_SEL_07: Driver Edit Modal (:5003)</div></div>
  <div class="shot-card"><img src="{shots['08']}"><div class="caption">TC_SEL_08: Accept &amp; Reject (:5003)</div></div>
</div>

<h3>Updated Selenium Script (<code>selenium_test.py</code>)</h3>
<pre>{snippet}</pre>

<div class="page-break"></div>
<h1>Tools &amp; Technologies, Evidence, Conclusion &amp; Learning Outcomes</h1>
<ul>
  <li><strong>Frontend:</strong> HTML5, CSS3 (<code>style.css</code> preserved), JavaScript ES6+, React 19, Vite 6.</li>
  <li><strong>Backend &amp; DB:</strong> Node.js v26, Express.js 4, TypeScript 5.7, MongoDB/Mongoose 8 + Local JSON Persistence.</li>
  <li><strong>Testing:</strong> Python 3.13, Selenium WebDriver 4.55, Microsoft Edge (Visible Browser Automation + Auto-Cleanup).</li>
</ul>
<p><strong>Conclusion &amp; Learning Outcomes:</strong> UrbanDrive achieves complete role-based multi-port isolation, real-time AC/Non-AC fare calculation, driver CRUD with photo uploads, Name + <code>+91</code> phone tracking, 48-hour auto-reject automation, BCNF relational modeling, and 8/8 verified Selenium execution.</p>

</body>
</html>"""

    html_path = os.path.join(DIR, "TW_SL_Report.html")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(doc)
    print(f"Wrote {html_path}")


if __name__ == "__main__":
    build()
