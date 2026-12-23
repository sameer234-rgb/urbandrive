import base64
import json
import os
import sys
import time
from datetime import datetime, timedelta
from urllib.request import Request, urlopen
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.edge.options import Options
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = os.environ.get("URBANDRIVE_URL", "http://127.0.0.1:5000")
ADMIN_URL = os.environ.get("URBANDRIVE_ADMIN_URL", "http://127.0.0.1:5001")
TRACK_URL = os.environ.get("URBANDRIVE_TRACK_URL", "http://127.0.0.1:5002")
DRIVER_URL = os.environ.get("URBANDRIVE_DRIVER_URL", "http://127.0.0.1:5003")
ADMIN_USER = os.environ.get("ADMIN_USER", "admin")
ADMIN_PASS = os.environ.get("ADMIN_PASS", "urbandrive2026")

OUT_DIR = os.path.join(os.path.dirname(__file__), "screenshots")
os.makedirs(OUT_DIR, exist_ok=True)


def admin_request(path: str, method: str = "GET"):
    token = base64.b64encode(f"{ADMIN_USER}:{ADMIN_PASS}".encode("utf-8")).decode("ascii")
    req = Request(
        f"{ADMIN_URL}{path}",
        headers={"Authorization": f"Basic {token}"},
        method=method,
    )
    with urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode("utf-8"))


def cleanup_test_records(booking_refs, temp_vehicle_ids):
    deleted_bookings = 0
    for ref in booking_refs:
        try:
            admin_request(f"/api/db/bookings/{ref}", method="DELETE")
            deleted_bookings += 1
        except Exception:
            pass
    for vid in temp_vehicle_ids:
        try:
            admin_request(f"/api/db/vehicles/{vid}", method="DELETE")
        except Exception:
            pass
    if deleted_bookings:
        print(f"[CLEANUP] Deleted {deleted_bookings} test booking(s) from database ({', '.join(booking_refs)}).", flush=True)


def run_tests():
    options = Options()
    options.binary_location = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    # Opens a visible browser window on screen by default so all components are tested visibly
    if os.environ.get("URBANDRIVE_HEADLESS") == "1":
        options.add_argument("--headless=new")
    options.add_argument("--start-maximized")
    options.add_argument("--disable-gpu")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    driver = webdriver.Edge(options=options)
    wait = WebDriverWait(driver, 12)
    passed = 0
    failed = 0
    booking_refs = []
    temp_vehicle_ids = []
    initial_counts = None
    try:
        initial_counts = admin_request("/api/db/overview").get("counts")
    except Exception:
        initial_counts = None

    def run_case(tc_id: str, desc: str, fn):
        nonlocal passed, failed
        t0 = time.time()
        try:
            fn()
            dur = time.time() - t0
            passed += 1
            print(f"[PASS] {tc_id} - {desc} ({dur:.2f}s)", flush=True)
        except Exception as exc:
            dur = time.time() - t0
            failed += 1
            print(f"[FAIL] {tc_id} - {desc} ({dur:.2f}s): {exc}", flush=True)

    try:
        def tc1():
            driver.get(f"{BASE_URL}/")
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".hero h1")))
            assert "UrbanDrive" in driver.title, f"Unexpected title: {driver.title}"
            assert ":5002" in driver.find_element(By.ID, "trackBookingLink").get_attribute("href")
            assert ":5003" in driver.find_element(By.ID, "driverLoginLink").get_attribute("href")
            driver.save_screenshot(os.path.join(OUT_DIR, "01_homepage.png"))
            time.sleep(0.5)

        def tc2():
            driver.get(f"{BASE_URL}/vehicle.html?id=vehicle5")
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "[data-cat-index]")))
            assert len(driver.find_elements(By.CSS_SELECTOR, "[data-cat-index]")) == 3
            driver.find_elements(By.CSS_SELECTOR, "[data-cat-index]")[1].click()
            assert "FORCE TRAX CRUISER" in driver.find_element(By.CSS_SELECTOR, ".collection-content h1").text.upper()
            thumbs = driver.find_elements(By.CSS_SELECTOR, ".gallery-thumb")
            driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", thumbs[1])
            time.sleep(0.3)
            thumbs[1].click()
            time.sleep(0.3)
            driver.save_screenshot(os.path.join(OUT_DIR, "02_vehicle_categories.png"))

        def tc3():
            driver.get(f"{BASE_URL}/")
            reserve_btn = wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, "a.reserve-btn")))
            reserve_btn.click()
            wait.until(EC.url_contains("/app/"))
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-card")))
            cards_all = driver.find_elements(By.CSS_SELECTOR, ".ud-card")
            assert len(cards_all) >= 8, f"Expected >= 8 vehicles, got {len(cards_all)}"
            driver.find_element(By.XPATH, "//button[text()='GROUP TRAVEL']").click()
            assert len(driver.find_elements(By.CSS_SELECTOR, ".ud-card")) >= 2
            driver.save_screenshot(os.path.join(OUT_DIR, "03_react_fleet.png"))
            time.sleep(0.4)

        def tc4():
            driver.find_element(By.XPATH, "//button[contains(text(),'Book Vehicle')]").click()
            wait.until(EC.presence_of_element_located((By.ID, "r-name")))
            driver.find_element(By.ID, "r-name").send_keys("A")
            driver.find_element(By.ID, "r-phone").send_keys("12345")
            driver.find_element(By.ID, "r-email").send_keys("invalid-email")
            driver.find_element(By.CSS_SELECTOR, "form.ud-form button[type='submit']").click()
            errs = driver.find_elements(By.CSS_SELECTOR, ".ud-err")
            assert len(errs) >= 3, "Expected validation error messages for invalid inputs"
            driver.save_screenshot(os.path.join(OUT_DIR, "04_validation_errors.png"))
            time.sleep(0.4)

        def tc5():
            future_date = (datetime.now() + timedelta(days=5)).strftime("%Y-%m-%d")
            # Booking #1: Accept Rate (AC)
            driver.find_element(By.ID, "r-name").clear()
            driver.find_element(By.ID, "r-name").send_keys("Mahesh Kalaburgi")
            driver.find_element(By.ID, "r-phone").clear()
            driver.find_element(By.ID, "r-phone").send_keys("+919876543210")
            driver.find_element(By.ID, "r-email").clear()
            driver.find_element(By.ID, "r-email").send_keys("mahesh@example.com")
            Select(driver.find_element(By.ID, "r-vehicle")).select_by_value("vehicle1")
            driver.execute_script(
                "const el = document.getElementById('r-date');"
                "Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, arguments[0]);"
                "el.dispatchEvent(new Event('input', { bubbles: true }));"
                "el.dispatchEvent(new Event('change', { bubbles: true }));",
                future_date,
            )
            km_el = driver.find_element(By.ID, "r-km")
            km_el.clear()
            km_el.send_keys("120")
            fare_box = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-fare-total")))
            assert "₹" in fare_box.text
            driver.find_element(By.ID, "r-notes").send_keys("Hubballi Airport Pickup")
            driver.find_element(By.CSS_SELECTOR, "form.ud-form button[type='submit']").click()
            ok1 = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-ok")))
            ref1 = ok1.find_element(By.TAG_NAME, "strong").text.strip()
            booking_refs.append(ref1)

            # Booking #2: Negotiable (Non-AC)
            driver.find_element(By.ID, "r-name").send_keys("Mahesh Kalaburgi")
            driver.find_element(By.ID, "r-phone").send_keys("+919876543210")
            driver.find_element(By.ID, "r-email").send_keys("mahesh@example.com")
            Select(driver.find_element(By.ID, "r-vehicle")).select_by_value("vehicle1")
            driver.execute_script(
                "const el = document.getElementById('r-date');"
                "Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, arguments[0]);"
                "el.dispatchEvent(new Event('input', { bubbles: true }));"
                "el.dispatchEvent(new Event('change', { bubbles: true }));",
                future_date,
            )
            driver.find_element(By.XPATH, "//label[contains(.,'Non-AC')]").click()
            km2 = driver.find_element(By.ID, "r-km")
            km2.clear()
            km2.send_keys("150")
            driver.find_element(By.XPATH, "//label[contains(.,'Negotiable')]").click()
            driver.find_element(By.ID, "r-offer").send_keys("2800")
            driver.find_element(By.ID, "r-notes").send_keys("Negotiable offer test")
            driver.find_element(By.CSS_SELECTOR, "form.ud-form button[type='submit']").click()
            wait.until(lambda d: d.find_element(By.CSS_SELECTOR, ".ud-ok strong").text.strip() != ref1)
            ref2 = driver.find_element(By.CSS_SELECTOR, ".ud-ok strong").text.strip()
            booking_refs.append(ref2)
            driver.save_screenshot(os.path.join(OUT_DIR, "05_booking_success.png"))

        def tc6():
            driver.get(f"{TRACK_URL}/")
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-phone-prefix")))
            assert driver.find_element(By.CSS_SELECTOR, ".ud-phone-prefix").text.strip() == "+91"
            driver.find_element(By.ID, "t-name").send_keys("Mahesh Kalaburgi")
            driver.find_element(By.ID, "t-phone").send_keys("9876543210")
            driver.find_element(By.CSS_SELECTOR, "form.ud-form button[type='submit']").click()
            wait.until(lambda d: len(d.find_elements(By.CSS_SELECTOR, ".ud-badge.pending")) >= 2)
            driver.save_screenshot(os.path.join(OUT_DIR, "06_track_booking.png"))
            time.sleep(0.4)

        def tc7():
            driver.get(f"{DRIVER_URL}/")
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-phone-prefix")))
            assert driver.find_element(By.CSS_SELECTOR, ".ud-phone-prefix").text.strip() == "+91"
            inputs = driver.find_elements(By.CSS_SELECTOR, "form.ud-form input")
            inputs[0].send_keys("9742488119")
            inputs[1].send_keys("driver123")
            driver.find_element(By.CSS_SELECTOR, "form.ud-form button[type='submit']").click()

            # Check My Vehicles -> Edit modal -> Add temporary vehicle -> Delete it cleanly
            wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(text(),'My Vehicles')]"))).click()
            wait.until(lambda d: len(d.find_elements(By.CSS_SELECTOR, ".ud-grid .ud-card")) >= 3)
            initial_count = len(driver.find_elements(By.CSS_SELECTOR, ".ud-grid .ud-card"))

            driver.find_elements(By.XPATH, "//button[text()='Edit']")[0].click()
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-modal")))
            driver.save_screenshot(os.path.join(OUT_DIR, "07_driver_portal.png"))
            driver.find_element(By.XPATH, "//div[@class='ud-modal']//button[text()='Cancel']").click()

            # Add temporary vehicle & immediately delete it from UI so original DB stays clean
            driver.find_element(By.XPATH, "//label[contains(text(),'Vehicle Name')]/following-sibling::input").send_keys("Selenium Temp Vehicle")
            driver.find_element(By.XPATH, "//label[contains(text(),'Car Photo Path')]/following-sibling::input").send_keys("images/swift.jpg")
            driver.find_element(By.CSS_SELECTOR, "form.ud-form button[type='submit']").click()
            wait.until(lambda d: len(d.find_elements(By.CSS_SELECTOR, ".ud-grid .ud-card")) == initial_count + 1)

            temp_card = driver.find_element(By.XPATH, "//article[.//h3[text()='Selenium Temp Vehicle']]")
            temp_card.find_element(By.XPATH, ".//button[text()='Delete']").click()
            wait.until(lambda d: len(d.find_elements(By.CSS_SELECTOR, ".ud-grid .ud-card")) == initial_count)

        def tc8():
            driver.find_element(By.XPATH, "//button[contains(text(),'My Booking Requests')]").click()
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-table tbody tr")))

            # Accept Booking #1
            driver.find_element(By.XPATH, f"//tr[contains(.,'{booking_refs[0]}')]//button[text()='Details']").click()
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-modal")))
            driver.find_element(By.XPATH, "//button[text()='Accept Booking']").click()
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-modal .ud-badge.accepted")))
            driver.find_element(By.XPATH, "//button[text()='Close']").click()

            # Reject Booking #2
            driver.find_element(By.XPATH, f"//tr[contains(.,'{booking_refs[1]}')]//button[text()='Details']").click()
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-modal")))
            driver.find_element(By.XPATH, "//button[text()='Reject Booking']").click()
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-modal .ud-badge.rejected")))
            driver.find_element(By.XPATH, "//button[text()='Close']").click()
            driver.save_screenshot(os.path.join(OUT_DIR, "08_driver_accept_reject.png"))

            # Verify on Track Booking Port 5002
            driver.get(f"{TRACK_URL}/")
            wait.until(EC.presence_of_element_located((By.ID, "t-name")))
            driver.find_element(By.ID, "t-name").send_keys("Mahesh Kalaburgi")
            driver.find_element(By.ID, "t-phone").send_keys("9876543210")
            driver.find_element(By.CSS_SELECTOR, "form.ud-form button[type='submit']").click()
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-badge.accepted")))
            wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, ".ud-badge.rejected")))
            time.sleep(0.5)

        run_case("TC_SEL_01", "Homepage (:5000) & Port Links (:5002, :5003)", tc1)
        run_case("TC_SEL_02", "Vehicle Category Tabs (vehicle5) & Gallery", tc2)
        run_case("TC_SEL_03", "RESERVE NOW -> :5000/app/ & Category Filter", tc3)
        run_case("TC_SEL_04", "Booking Form Client-Side Validation", tc4)
        run_case("TC_SEL_05", "Passenger Books Twice (Accept Rate + Negotiable)", tc5)
        run_case("TC_SEL_06", "Track Booking Portal (:5002) with +91 Phone & Name", tc6)
        run_case("TC_SEL_07", "Driver Portal (:5003) +91 Login, Edit Modal, Add & Delete Temp Vehicle", tc7)
        run_case("TC_SEL_08", "Driver Accept & Reject + Live Track Update (:5002)", tc8)

    finally:
        driver.quit()
        cleanup_test_records(booking_refs, temp_vehicle_ids)
        try:
            final_counts = admin_request("/api/db/overview").get("counts")
            if initial_counts and final_counts:
                print(
                    f"[CLEANUP] Database verified: initial={initial_counts} -> after_cleanup={final_counts}",
                    flush=True,
                )
        except Exception:
            pass

    print(f"\n=== SELENIUM TEST SUMMARY: {passed} PASSED, {failed} FAILED ===", flush=True)
    if os.environ.get("URBANDRIVE_NO_PAUSE") != "1":
        print("\nPress any key to exit...", end="", flush=True)
        try:
            import msvcrt
            msvcrt.getch()
        except Exception:
            input()
    if failed > 0:
        sys.exit(1)


if __name__ == "__main__":
    run_tests()
