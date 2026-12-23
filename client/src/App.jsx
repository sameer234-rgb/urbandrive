import { useEffect, useState } from "react";

function getDefaultRates(cap) {
  const n = Number(cap) || 4;
  if (n <= 5) return { nonAcRatePerKm: 18, acRatePerKm: 19, additionalChargesPerDay: 300 };
  if (n <= 7) return { nonAcRatePerKm: 18, acRatePerKm: 19, additionalChargesPerDay: 350 };
  return { nonAcRatePerKm: 22, acRatePerKm: 25, additionalChargesPerDay: 500 };
}

function formatRemaining(expiresAt) {
  const diff = Date.parse(expiresAt) - Date.now();
  if (diff <= 0) return "Expired (Auto-rejecting)";
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${hrs}h ${mins}m left`;
}

function detectPortalMode() {
  const port = window.location.port;
  const path = window.location.pathname;
  const qp = new URLSearchParams(window.location.search).get("portal");
  if (port === "5002" || qp === "track" || path.startsWith("/track")) return "track";
  if (port === "5003" || qp === "driver" || path.startsWith("/driver")) return "driver";
  return "public";
}

function getPortalLinks() {
  const port = window.location.port;
  const isLocalMultiPort = port === "5000" || port === "5002" || port === "5003" || port === "5173";
  if (isLocalMultiPort) {
    const proto = window.location.protocol || "http:";
    const host = window.location.hostname || "localhost";
    return {
      homeUrl: `${proto}//${host}:5000/`,
      bookUrl: `${proto}//${host}:5000/app/`,
      trackUrl: `${proto}//${host}:5002/`,
      driverUrl: `${proto}//${host}:5003/`,
      trackLabel: "Track Booking (Port 5002)"
    };
  }
  return {
    homeUrl: "/",
    bookUrl: "/app/",
    trackUrl: "/track",
    driverUrl: "/driver",
    trackLabel: "Track Booking"
  };
}

export default function App() {
  const portalMode = detectPortalMode();
  const params = new URLSearchParams(window.location.search);
  const initialVehicle = params.get("vehicle") || "";

  const [view, setView] = useState(initialVehicle ? "book" : "fleet");
  const [vehicles, setVehicles] = useState([]);
  const [category, setCategory] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Port 5000: Passenger booking form state (no login required)
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    vehicleId: initialVehicle,
    pickupDate: "",
    days: 1,
    passengers: 2,
    approxKm: 100,
    acType: "AC",
    priceOption: "accept",
    negotiableOffer: "",
    notes: ""
  });
  const [formErrors, setFormErrors] = useState({});
  const [createdBooking, setCreatedBooking] = useState(null);

  // Port 5002: Track booking with Name + Phone Number credentials
  const [trackName, setTrackName] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [trackRefId, setTrackRefId] = useState("");
  const [trackedBookings, setTrackedBookings] = useState(null);
  const [trackError, setTrackError] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);

  // Port 5003: Driver auth & dashboard state
  const [driverToken, setDriverToken] = useState(() => localStorage.getItem("ud_driver_token") || "");
  const [driverProfile, setDriverProfile] = useState(null);
  const [driverAuthMode, setDriverAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    phone: "",
    email: "",
    experience: 3,
    bio: "",
    password: ""
  });
  const [authError, setAuthError] = useState("");

  const [driverTab, setDriverTab] = useState("bookings");
  const [driverVehicles, setDriverVehicles] = useState([]);
  const [driverBookings, setDriverBookings] = useState([]);
  const [selectedBookingDetail, setSelectedBookingDetail] = useState(null);
  const [profileMsg, setProfileMsg] = useState("");
  const [editingProfile, setEditingProfile] = useState({ name: "", email: "", experience: 0, bio: "" });
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const [editingVehicleId, setEditingVehicleId] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [vehForm, setVehForm] = useState({
    name: "",
    category: "FAMILY TRAVEL",
    capacity: 4,
    nonAcRatePerKm: 18,
    acRatePerKm: 19,
    additionalChargesPerDay: 300,
    transmission: "Manual",
    fuel: "Diesel",
    featuresText: "Air Conditioning, Comfortable Seating, Luggage Space",
    description: "",
    imageUrl: "",
    extraKmNote: ""
  });
  const [vehUploading, setVehUploading] = useState(false);
  const [vehMsg, setVehMsg] = useState("");
  const [vehErr, setVehErr] = useState("");

  async function loadVehicles() {
    setLoading(true);
    try {
      const res = await fetch("/api/vehicles");
      const data = await res.json();
      setVehicles(data.vehicles || []);
    } catch {
      setError("Failed to fetch vehicles from Express API.");
    } finally {
      setLoading(false);
    }
  }

  async function loadDriverWorkspace(token = driverToken) {
    if (!token) return;
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [meRes, vehRes, bkRes] = await Promise.all([
        fetch("/api/drivers/me", { headers }),
        fetch("/api/drivers/me/vehicles", { headers }),
        fetch("/api/drivers/me/bookings", { headers })
      ]);
      if (!meRes.ok) {
        handleDriverLogout();
        return;
      }
      const meData = await meRes.json();
      const vehData = await vehRes.json();
      const bkData = await bkRes.json();
      setDriverProfile(meData.driver);
      setEditingProfile({
        name: meData.driver.name,
        email: meData.driver.email || "",
        experience: meData.driver.experience,
        bio: meData.driver.bio || ""
      });
      setDriverVehicles(vehData.vehicles || []);
      setDriverBookings(bkData.bookings || []);
    } catch {
      setAuthError("Unable to load driver dashboard.");
    }
  }

  useEffect(() => {
    if (portalMode === "public") {
      loadVehicles();
    }
  }, [portalMode]);

  useEffect(() => {
    if (portalMode === "driver" && driverToken) {
      loadDriverWorkspace(driverToken);
    }
  }, [portalMode, driverToken]);

  const categories = ["ALL", ...Array.from(new Set(vehicles.map((v) => v.category).filter(Boolean)))];
  const filteredVehicles = category === "ALL" ? vehicles : vehicles.filter((v) => v.category === category);

  const activeVehicle = vehicles.find((v) => v.id === form.vehicleId);
  const perKmRate = activeVehicle
    ? form.acType === "AC"
      ? Number(activeVehicle.acRatePerKm || 19)
      : Number(activeVehicle.nonAcRatePerKm || 18)
    : 0;
  const approxKmNum = Math.max(0, Number(form.approxKm) || 0);
  const daysNum = Math.max(1, Number(form.days) || 1);
  const addPerDay = activeVehicle ? Number(activeVehicle.additionalChargesPerDay ?? 300) : 0;
  const baseFare = Math.round(approxKmNum * perKmRate);
  const additionalTotal = daysNum * addPerDay;
  const totalEstimatedAmount = baseFare + additionalTotal;

  function validateBooking(nextForm) {
    const errs = {};
    if (!nextForm.customerName.trim() || nextForm.customerName.trim().length < 2) {
      errs.customerName = "Full name must be at least 2 characters.";
    }
    const digits = nextForm.customerPhone.replace(/[\s\-+]/g, "");
    if (!/^(91)?[6-9]\d{9}$/.test(digits)) {
      errs.customerPhone = "Enter a valid 10-digit Indian mobile number.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextForm.customerEmail.trim())) {
      errs.customerEmail = "Enter a valid email address.";
    }
    if (!nextForm.vehicleId) {
      errs.vehicleId = "Please select a vehicle.";
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!nextForm.pickupDate || new Date(nextForm.pickupDate + "T00:00:00") < today) {
      errs.pickupDate = "Date of traveling must be today or in the future.";
    }
    const d = Number(nextForm.days);
    if (!Number.isInteger(d) || d < 1 || d > 60) {
      errs.days = "Days must be between 1 and 60.";
    }
    const pax = Number(nextForm.passengers);
    if (!Number.isInteger(pax) || pax < 1 || pax > 50) {
      errs.passengers = "Persons must be between 1 and 50.";
    }
    if (Number(nextForm.approxKm) < 1) {
      errs.approxKm = "Approximate kilometers must be at least 1.";
    }
    if (nextForm.priceOption === "negotiable" && nextForm.negotiableOffer && Number(nextForm.negotiableOffer) < 100) {
      errs.negotiableOffer = "Enter a valid proposed amount.";
    }
    return errs;
  }

  function handleBookingChange(key, value) {
    const next = { ...form, [key]: value };
    setForm(next);
    setFormErrors(validateBooking(next));
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    setCreatedBooking(null);
    const errs = validateBooking(form);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      ...form,
      days: Number(form.days),
      passengers: Number(form.passengers),
      approxKm: Number(form.approxKm),
      negotiableOffer:
        form.priceOption === "negotiable" && form.negotiableOffer
          ? Number(form.negotiableOffer)
          : undefined
    };

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      setFormErrors({ submit: data.error || "Booking failed." });
      return;
    }

    setCreatedBooking(data.booking);
    setForm({
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      vehicleId: "",
      pickupDate: "",
      days: 1,
      passengers: 2,
      approxKm: 100,
      acType: "AC",
      priceOption: "accept",
      negotiableOffer: "",
      notes: ""
    });
  }

  async function handleTrackSubmit(e) {
    e.preventDefault();
    setTrackError("");
    setTrackedBookings(null);
    if (trackName.trim().length < 2) {
      setTrackError("Please enter your full name (at least 2 characters).");
      return;
    }
    const digitsOnly = trackPhone.replace(/\D/g, "");
    const tenDigits = digitsOnly.length === 12 && digitsOnly.startsWith("91") ? digitsOnly.slice(2) : digitsOnly;
    if (!/^[6-9]\d{9}$/.test(tenDigits)) {
      setTrackError("Please enter a valid 10-digit mobile number after +91.");
      return;
    }

    setTrackLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: trackName.trim(),
          customerPhone: `+91${tenDigits}`,
          bookingId: trackRefId.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data.error || "Unable to verify booking.");
        return;
      }
      setTrackedBookings(data.bookings || []);
    } catch {
      setTrackError("Unable to reach Track Booking server.");
    } finally {
      setTrackLoading(false);
    }
  }

  async function handleDriverAuthSubmit(e) {
    e.preventDefault();
    setAuthError("");
    const digitsOnly = authForm.phone.replace(/\D/g, "");
    const tenDigits = digitsOnly.length === 12 && digitsOnly.startsWith("91") ? digitsOnly.slice(2) : digitsOnly;
    if (!/^[6-9]\d{9}$/.test(tenDigits)) {
      setAuthError("Please enter a valid 10-digit mobile number after +91.");
      return;
    }
    const fullPhone = `+91${tenDigits}`;
    const endpoint = driverAuthMode === "login" ? "/api/drivers/login" : "/api/drivers/register";
    const body =
      driverAuthMode === "login"
        ? { phoneOrEmail: fullPhone, password: authForm.password }
        : {
            name: authForm.name,
            phone: fullPhone,
            email: authForm.email,
            experience: Number(authForm.experience),
            bio: authForm.bio,
            password: authForm.password
          };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Authentication failed.");
        return;
      }
      localStorage.setItem("ud_driver_token", data.token);
      setDriverToken(data.token);
      setDriverProfile(data.driver);
    } catch {
      setAuthError("Unable to connect to Driver Portal server.");
    }
  }

  function handleDriverLogout() {
    localStorage.removeItem("ud_driver_token");
    setDriverToken("");
    setDriverProfile(null);
    setDriverVehicles([]);
    setDriverBookings([]);
    setShowChangePassword(false);
    setAuthForm((prev) => ({ ...prev, password: "" }));
  }

  async function handleProfileUpdate(e) {
    e.preventDefault();
    setProfileMsg("");
    const res = await fetch("/api/drivers/me", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${driverToken}`
      },
      body: JSON.stringify(editingProfile)
    });
    const data = await res.json();
    if (res.ok) {
      setDriverProfile(data.driver);
      setProfileMsg("Profile updated.");
      loadDriverWorkspace();
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    if (pwForm.newPassword.length < 4) {
      setPwErr("New password must be at least 4 characters.");
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwErr("New password and confirm password do not match.");
      return;
    }
    const res = await fetch("/api/drivers/me/password", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${driverToken}`
      },
      body: JSON.stringify({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setPwErr(data.error || "Failed to update password.");
      return;
    }
    setPwMsg("Password updated successfully.");
    setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setVehUploading(true);
    setVehErr("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${driverToken}`
        },
        body: JSON.stringify({ filename: file.name, dataUrl })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setVehForm((prev) => ({ ...prev, imageUrl: data.url }));
    } catch (err) {
      setVehErr(err.message || "Photo upload failed.");
    } finally {
      setVehUploading(false);
    }
  }

  function handleVehCapacityChange(capVal) {
    const defaults = getDefaultRates(capVal);
    setVehForm((prev) => ({
      ...prev,
      capacity: capVal,
      nonAcRatePerKm: defaults.nonAcRatePerKm,
      acRatePerKm: defaults.acRatePerKm,
      additionalChargesPerDay: defaults.additionalChargesPerDay
    }));
  }

  async function handleSaveVehicle(e) {
    e.preventDefault();
    setVehErr("");
    setVehMsg("");
    const payload = {
      name: vehForm.name,
      category: vehForm.category,
      capacity: Number(vehForm.capacity),
      nonAcRatePerKm: Number(vehForm.nonAcRatePerKm),
      acRatePerKm: Number(vehForm.acRatePerKm),
      additionalChargesPerDay: Number(vehForm.additionalChargesPerDay),
      extraKmNote: vehForm.extraKmNote,
      transmission: vehForm.transmission,
      fuel: vehForm.fuel,
      description: vehForm.description,
      features: vehForm.featuresText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      images: vehForm.imageUrl
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    };

    const url = editingVehicleId ? `/api/vehicles/${editingVehicleId}` : "/api/vehicles";
    const method = editingVehicleId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${driverToken}`
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      setVehErr(data.error || "Failed to save vehicle.");
      return;
    }

    setVehMsg(
      editingVehicleId
        ? "Vehicle updated! Homepage and passenger booking fleet are updated."
        : "Vehicle added! It is now visible on the main homepage and passenger fleet."
    );
    setEditingVehicleId(null);
    setShowEditModal(false);
    setVehForm({
      name: "",
      category: "FAMILY TRAVEL",
      capacity: 4,
      nonAcRatePerKm: 18,
      acRatePerKm: 19,
      additionalChargesPerDay: 300,
      transmission: "Manual",
      fuel: "Diesel",
      featuresText: "Air Conditioning, Comfortable Seating, Luggage Space",
      description: "",
      imageUrl: "",
      extraKmNote: ""
    });
    loadDriverWorkspace();
  }

  function startEditVehicle(v) {
    setEditingVehicleId(v.id);
    setShowEditModal(true);
    setVehMsg("");
    setVehErr("");
    setVehForm({
      name: v.name,
      category: v.category,
      capacity: v.capacity,
      nonAcRatePerKm: v.nonAcRatePerKm,
      acRatePerKm: v.acRatePerKm,
      additionalChargesPerDay: v.additionalChargesPerDay ?? 300,
      transmission: v.transmission || "Manual",
      fuel: v.fuel || "Diesel",
      featuresText: (v.features || []).join(", "),
      description: v.description || "",
      imageUrl: (v.images || []).join(", "),
      extraKmNote: v.extraKmNote || ""
    });
  }

  function resetVehicleForm() {
    setEditingVehicleId(null);
    setShowEditModal(false);
    setVehForm({
      name: "",
      category: "FAMILY TRAVEL",
      capacity: 4,
      nonAcRatePerKm: 18,
      acRatePerKm: 19,
      additionalChargesPerDay: 300,
      transmission: "Manual",
      fuel: "Diesel",
      featuresText: "Air Conditioning, Comfortable Seating, Luggage Space",
      description: "",
      imageUrl: "",
      extraKmNote: ""
    });
  }

  async function handleDeleteVehicle(id) {
    setVehErr("");
    setVehMsg("");
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${driverToken}` }
      });
      const data = await res.json();
      if (!res.ok) {
        setVehErr(data.error || "Unable to delete vehicle.");
        return;
      }
      if (editingVehicleId === id) {
        resetVehicleForm();
      }
      setVehMsg("Vehicle deleted successfully.");
      await loadDriverWorkspace();
    } catch {
      setVehErr("Network error while deleting vehicle.");
    }
  }

  async function handleDriverDecision(bookingId, decision) {
    const res = await fetch(`/api/drivers/me/bookings/${bookingId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${driverToken}`
      },
      body: JSON.stringify({ decision })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Unable to update booking decision.");
      return;
    }
    setSelectedBookingDetail(data.booking);
    loadDriverWorkspace();
  }

  const { homeUrl, bookUrl, trackUrl, driverUrl, trackLabel } = getPortalLinks();

  /* ===========================================================
     PORT 5002 / /track: DEDICATED TRACK BOOKING PORTAL
  =========================================================== */
  if (portalMode === "track") {
    return (
      <div>
        <header className="ud-header">
          <div className="ud-brand">
            URBAN<span>DRIVE</span> TRACK BOOKING
          </div>
          <nav className="ud-nav" aria-label="Track Booking Navigation">
            <a href={homeUrl}>Homepage ↗</a>
            <a href={bookUrl}>Book Vehicle ↗</a>
            <a href={driverUrl}>Driver Login ↗</a>
          </nav>
        </header>

        <main className="ud-container">
          <h2>Track Your Booking Status</h2>
          <p className="ud-subnote">
            Enter your <strong>Full Name</strong> and <strong>Phone Number</strong> used when booking to check your reservation status.
          </p>

          <form className="ud-form" onSubmit={handleTrackSubmit} noValidate>
            <div className="ud-form-grid">
              <div className="ud-field">
                <label htmlFor="t-name">Full Name *</label>
                <input
                  id="t-name"
                  value={trackName}
                  onChange={(e) => setTrackName(e.target.value)}
                  placeholder="Enter your booked full name"
                  required
                />
              </div>
              <div className="ud-field">
                <label htmlFor="t-phone">10-Digit Phone Number *</label>
                <div className="ud-phone-wrap">
                  <span className="ud-phone-prefix">+91</span>
                  <input
                    id="t-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={trackPhone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setTrackPhone(digits);
                    }}
                    placeholder="9876543210"
                    required
                  />
                </div>
              </div>
              <div className="ud-field full">
                <label htmlFor="t-ref">Booking Reference ID (Optional)</label>
                <input
                  id="t-ref"
                  value={trackRefId}
                  onChange={(e) => setTrackRefId(e.target.value)}
                  placeholder="Leave blank to see all bookings for your Name & Phone"
                />
              </div>
            </div>

            {trackError && <span className="ud-err">{trackError}</span>}
            <button type="submit" className="ud-btn" disabled={trackLoading}>
              {trackLoading ? "Checking..." : "View Booking Status"}
            </button>
          </form>

          {Array.isArray(trackedBookings) && (
            <div style={{ marginTop: 24 }}>
              <h3>Matching Bookings ({trackedBookings.length})</h3>
              {trackedBookings.length === 0 ? (
                <div className="ud-panel">
                  <p style={{ margin: 0 }}>
                    No bookings found matching that Name and Phone Number.
                  </p>
                </div>
              ) : (
                trackedBookings.map((b) => (
                  <div className="ud-fare-box" style={{ marginBottom: 14 }} key={b.id}>
                    <div>
                      <strong>Reference:</strong> {b.id} —{" "}
                      <span className={`ud-badge ${b.status}`}>{b.status}</span>
                    </div>
                    <div>
                      <strong>Vehicle:</strong> {b.vehicleName} (Driver: {b.driverName})
                    </div>
                    <div>
                      <strong>Travel Date &amp; Trip:</strong> {b.pickupDate} · {b.days} day(s) · {b.passengers} person(s) · {b.approxKm} km ({b.acType})
                    </div>
                    <div>
                      <strong>Total Fare:</strong> ₹{Number(b.totalAmount).toLocaleString("en-IN")} ({b.priceOption === "negotiable" ? `Negotiable Offer: ₹${b.negotiableOffer || "N/A"}` : "Standard Rate Accepted"})
                    </div>
                    {b.decisionReason && (
                      <div>
                        <strong>Status Note:</strong> {b.decisionReason}
                      </div>
                    )}
                    {b.status === "pending" && (
                      <div className="ud-subnote">
                        2-Day Driver Response Window: {formatRemaining(b.expiresAt)}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>
    );
  }

  /* ===========================================================
     PORT 5003: DEDICATED DRIVER LOGIN & PORTAL
  =========================================================== */
  if (portalMode === "driver") {
    return (
      <div>
        <header className="ud-header">
          <div className="ud-brand">
            URBAN<span>DRIVE</span> DRIVER PORTAL
          </div>
          <nav className="ud-nav" aria-label="Driver Portal Navigation">
            <a href={homeUrl}>Homepage ↗</a>
            <a href={bookUrl}>Book Vehicle ↗</a>
            <a href={trackUrl}>Track Booking ↗</a>
          </nav>
        </header>

        <main className="ud-container">
          {!driverProfile ? (
            <section>
              <h2>Driver Login &amp; Registration</h2>
              <p className="ud-subnote">
                Dedicated Driver Portal — Create an account or log in to manage your profile, add vehicles &amp; photos, set AC/Non-AC per-km rates, and accept or reject user bookings.
              </p>

              <div className="ud-filters" style={{ marginBottom: 16 }}>
                <button
                  className={driverAuthMode === "login" ? "active" : ""}
                  onClick={() => {
                    setDriverAuthMode("login");
                    setAuthError("");
                  }}
                >
                  Log In (Existing Driver)
                </button>
                <button
                  className={driverAuthMode === "register" ? "active" : ""}
                  onClick={() => {
                    setDriverAuthMode("register");
                    setAuthError("");
                  }}
                >
                  Create Driver Account
                </button>
              </div>

              <form className="ud-form" onSubmit={handleDriverAuthSubmit}>
                {driverAuthMode === "register" && (
                  <>
                    <div className="ud-field">
                      <label>Driver Full Name *</label>
                      <input
                        required
                        value={authForm.name}
                        onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                        placeholder="e.g., Ramesh Kulkarni"
                      />
                    </div>
                    <div className="ud-field">
                      <label>Email Address</label>
                      <input
                        type="email"
                        value={authForm.email}
                        onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                        placeholder="driver@example.com"
                      />
                    </div>
                    <div className="ud-field">
                      <label>Driving Experience (Years) *</label>
                      <input
                        type="number"
                        min="0"
                        max="60"
                        value={authForm.experience}
                        onChange={(e) => setAuthForm({ ...authForm, experience: e.target.value })}
                      />
                    </div>
                    <div className="ud-field">
                      <label>Short Profile Bio</label>
                      <input
                        value={authForm.bio}
                        onChange={(e) => setAuthForm({ ...authForm, bio: e.target.value })}
                        placeholder="Safe family & outstation travel specialist"
                      />
                    </div>
                  </>
                )}

                <div className="ud-field">
                  <label>10-Digit Mobile Number *</label>
                  <div className="ud-phone-wrap">
                    <span className="ud-phone-prefix">+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={authForm.phone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setAuthForm({ ...authForm, phone: digits });
                      }}
                      placeholder="9742488119"
                    />
                  </div>
                </div>

                <div className="ud-field">
                  <label>Password *</label>
                  <input
                    type="password"
                    required
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    placeholder="Enter password"
                  />
                </div>

                {driverAuthMode === "login" && (
                  <div className="ud-subnote">
                    Existing fleet drivers (e.g. Kiran: <code>9742488119</code>, Krishna: <code>7975742340</code>) default password: <code>driver123</code>
                  </div>
                )}

                {authError && <span className="ud-err">{authError}</span>}
                <button type="submit" className="ud-btn">
                  {driverAuthMode === "login" ? "Log In to Driver Dashboard" : "Create Account & Continue"}
                </button>
              </form>
            </section>
          ) : (
            <section>
              <div className="ud-panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <span className="ud-tag">VERIFIED DRIVER PROFILE</span>
                  <h2 style={{ margin: "4px 0" }}>{driverProfile.name}</h2>
                  <p className="ud-subnote" style={{ margin: 0 }}>
                    {driverProfile.phone} · {driverProfile.experience} yrs experience · {driverProfile.bio}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    className={driverTab === "bookings" ? "ud-btn" : "ud-btn-outline"}
                    style={{ marginTop: 0 }}
                    onClick={() => {
                      setDriverTab("bookings");
                      loadDriverWorkspace();
                    }}
                  >
                    My Booking Requests ({driverBookings.length})
                  </button>
                  <button
                    className={driverTab === "vehicles" ? "ud-btn" : "ud-btn-outline"}
                    style={{ marginTop: 0 }}
                    onClick={() => setDriverTab("vehicles")}
                  >
                    My Vehicles ({driverVehicles.length})
                  </button>
                  <button
                    className={driverTab === "profile" ? "ud-btn" : "ud-btn-outline"}
                    style={{ marginTop: 0 }}
                    onClick={() => setDriverTab("profile")}
                  >
                    Edit Profile
                  </button>
                  <button className="ud-btn-danger" onClick={handleDriverLogout}>
                    Log Out
                  </button>
                </div>
              </div>

              {driverTab === "bookings" && (
                <div>
                  <h3>Incoming Booking Requests (Only Your Vehicles)</h3>
                  <p className="ud-subnote">
                    Pending bookings must be accepted or rejected within 2 days (48 hours) or they automatically reject.
                  </p>
                  {driverBookings.length === 0 ? (
                    <p>No booking requests for your vehicles yet.</p>
                  ) : (
                    <table className="ud-table">
                      <thead>
                        <tr>
                          <th>Ref</th>
                          <th>Passenger</th>
                          <th>Vehicle</th>
                          <th>Travel Date &amp; Km</th>
                          <th>Total &amp; Option</th>
                          <th>Status / Timer</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {driverBookings.map((b) => (
                          <tr key={b.id}>
                            <td>{b.id}</td>
                            <td>
                              <strong>{b.customerName}</strong>
                              <br />
                              <small>{b.customerPhone}</small>
                            </td>
                            <td>{b.vehicleName}</td>
                            <td>
                              {b.pickupDate} ({b.days}d)
                              <br />
                              <small>
                                {b.approxKm} km · {b.acType} · {b.passengers} pax
                              </small>
                            </td>
                            <td>
                              ₹{Number(b.totalAmount).toLocaleString("en-IN")}
                              <br />
                              <small>
                                {b.priceOption === "negotiable"
                                  ? `Negotiable (Offer: ₹${b.negotiableOffer || "N/A"})`
                                  : "Accepted Rate"}
                              </small>
                            </td>
                            <td>
                              <span className={`ud-badge ${b.status}`}>{b.status}</span>
                              {b.status === "pending" && (
                                <div className="ud-subnote">{formatRemaining(b.expiresAt)}</div>
                              )}
                            </td>
                            <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <button className="ud-btn-outline" onClick={() => setSelectedBookingDetail(b)}>
                                Details
                              </button>
                              {b.status === "pending" && (
                                <>
                                  <button
                                    className="ud-btn-accept"
                                    onClick={() => handleDriverDecision(b.id, "accepted")}
                                  >
                                    Accept
                                  </button>
                                  <button
                                    className="ud-btn-danger"
                                    onClick={() => handleDriverDecision(b.id, "rejected")}
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {driverTab === "vehicles" && (
                <div>
                  <h3>Your Listed Vehicles</h3>
                  {vehErr && !showEditModal && <p className="ud-err">{vehErr}</p>}
                  {vehMsg && !showEditModal && <p className="ud-ok">{vehMsg}</p>}
                  <div className="ud-grid" style={{ marginBottom: 26 }}>
                    {driverVehicles.map((v) => (
                      <article className="ud-card" key={v.id}>
                        <img src={`/${v.images?.[0] || "images/swift.jpg"}`} alt={v.name} />
                        <div className="ud-card-body">
                          <span className="ud-tag">{v.category}</span>
                          <h3>{v.name}</h3>
                          <p>
                            Capacity: {v.capacity} · {v.transmission}
                          </p>
                          <div className="ud-price">
                            Non-AC ₹{v.nonAcRatePerKm}/km · AC ₹{v.acRatePerKm}/km
                          </div>
                          <div className="ud-subnote">Additional: ₹{v.additionalChargesPerDay ?? 300}/day</div>
                          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                            <button type="button" className="ud-btn-outline" onClick={() => startEditVehicle(v)}>
                              Edit
                            </button>
                            <button type="button" className="ud-btn-danger" onClick={() => handleDeleteVehicle(v.id)}>
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {!showEditModal && (
                    <>
                      <h3>Add a Vehicle / Add Another Vehicle</h3>
                      <form className="ud-form" onSubmit={handleSaveVehicle}>
                        <div className="ud-form-grid">
                          <div className="ud-field">
                            <label>Vehicle Name *</label>
                            <input
                              required
                              value={vehForm.name}
                              onChange={(e) => setVehForm({ ...vehForm, name: e.target.value })}
                              placeholder="e.g., Innova Crysta VIP"
                            />
                          </div>
                          <div className="ud-field">
                            <label>Category *</label>
                            <select
                              value={vehForm.category}
                              onChange={(e) => setVehForm({ ...vehForm, category: e.target.value })}
                            >
                              <option value="FAMILY TRAVEL">FAMILY TRAVEL</option>
                              <option value="FAMILY TRIP">FAMILY TRIP</option>
                              <option value="GROUP TRAVEL">GROUP TRAVEL</option>
                              <option value="EXECUTIVE TRAVEL">EXECUTIVE TRAVEL</option>
                            </select>
                          </div>
                          <div className="ud-field">
                            <label>Passenger Capacity (auto-fills default rates) *</label>
                            <input
                              type="number"
                              min="1"
                              max="50"
                              value={vehForm.capacity}
                              onChange={(e) => handleVehCapacityChange(e.target.value)}
                            />
                            <span className="ud-subnote">
                              Defaults: 4/4+1 &amp; 6+1 → Non-AC ₹18, AC ₹19 | Larger → ₹20–₹25
                            </span>
                          </div>
                          <div className="ud-field">
                            <label>Transmission *</label>
                            <select
                              value={vehForm.transmission}
                              onChange={(e) => setVehForm({ ...vehForm, transmission: e.target.value })}
                            >
                              <option value="Manual">Manual</option>
                              <option value="Automatic">Automatic</option>
                            </select>
                          </div>
                          <div className="ud-field">
                            <label>Non-AC Rate (₹/km) *</label>
                            <input
                              type="number"
                              min="1"
                              value={vehForm.nonAcRatePerKm}
                              onChange={(e) => setVehForm({ ...vehForm, nonAcRatePerKm: e.target.value })}
                            />
                          </div>
                          <div className="ud-field">
                            <label>AC Rate (₹/km) *</label>
                            <input
                              type="number"
                              min="1"
                              value={vehForm.acRatePerKm}
                              onChange={(e) => setVehForm({ ...vehForm, acRatePerKm: e.target.value })}
                            />
                          </div>
                          <div className="ud-field">
                            <label>Additional Charges / Driver Allowance (₹/day)</label>
                            <input
                              type="number"
                              min="0"
                              value={vehForm.additionalChargesPerDay}
                              onChange={(e) => setVehForm({ ...vehForm, additionalChargesPerDay: e.target.value })}
                            />
                          </div>
                          <div className="ud-field">
                            <label>Fuel</label>
                            <input
                              value={vehForm.fuel}
                              onChange={(e) => setVehForm({ ...vehForm, fuel: e.target.value })}
                            />
                          </div>
                          <div className="ud-field full">
                            <label>Upload Car Photo from PC (PNG/JPG/WEBP)</label>
                            <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                            {vehUploading && <span className="ud-subnote">Uploading photo...</span>}
                          </div>
                          <div className="ud-field full">
                            <label>Car Photo Path / URL(s) (comma-separated) *</label>
                            <input
                              required
                              value={vehForm.imageUrl}
                              onChange={(e) => setVehForm({ ...vehForm, imageUrl: e.target.value })}
                              placeholder="images/uploads/car.jpg or images/swift.jpg"
                            />
                          </div>
                          <div className="ud-field full">
                            <label>Features (comma-separated)</label>
                            <input
                              value={vehForm.featuresText}
                              onChange={(e) => setVehForm({ ...vehForm, featuresText: e.target.value })}
                            />
                          </div>
                          <div className="ud-field full">
                            <label>Description</label>
                            <textarea
                              rows="2"
                              value={vehForm.description}
                              onChange={(e) => setVehForm({ ...vehForm, description: e.target.value })}
                              placeholder="Short description of your vehicle"
                            />
                          </div>
                        </div>
                        {vehErr && <span className="ud-err">{vehErr}</span>}
                        {vehMsg && <span className="ud-ok">{vehMsg}</span>}
                        <button type="submit" className="ud-btn">
                          Add Vehicle to Homepage &amp; Fleet
                        </button>
                      </form>
                    </>
                  )}

                  {showEditModal && (
                    <div className="ud-modal-backdrop" onClick={resetVehicleForm}>
                      <div className="ud-modal" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
                        <h3>Edit Vehicle — {vehForm.name}</h3>
                        <form onSubmit={handleSaveVehicle} style={{ display: "grid", gap: 12 }}>
                          <div className="ud-form-grid">
                            <div className="ud-field">
                              <label>Vehicle Name *</label>
                              <input
                                required
                                value={vehForm.name}
                                onChange={(e) => setVehForm({ ...vehForm, name: e.target.value })}
                              />
                            </div>
                            <div className="ud-field">
                              <label>Category *</label>
                              <select
                                value={vehForm.category}
                                onChange={(e) => setVehForm({ ...vehForm, category: e.target.value })}
                              >
                                <option value="FAMILY TRAVEL">FAMILY TRAVEL</option>
                                <option value="FAMILY TRIP">FAMILY TRIP</option>
                                <option value="GROUP TRAVEL">GROUP TRAVEL</option>
                                <option value="EXECUTIVE TRAVEL">EXECUTIVE TRAVEL</option>
                                <option value="GROUP CRUISER">GROUP CRUISER</option>
                                <option value="FAMILY SEDAN">FAMILY SEDAN</option>
                              </select>
                            </div>
                            <div className="ud-field">
                              <label>Passenger Capacity *</label>
                              <input
                                type="number"
                                min="1"
                                max="50"
                                value={vehForm.capacity}
                                onChange={(e) => handleVehCapacityChange(e.target.value)}
                              />
                            </div>
                            <div className="ud-field">
                              <label>Transmission *</label>
                              <select
                                value={vehForm.transmission}
                                onChange={(e) => setVehForm({ ...vehForm, transmission: e.target.value })}
                              >
                                <option value="Manual">Manual</option>
                                <option value="Automatic">Automatic</option>
                              </select>
                            </div>
                            <div className="ud-field">
                              <label>Non-AC Rate (₹/km) *</label>
                              <input
                                type="number"
                                min="1"
                                value={vehForm.nonAcRatePerKm}
                                onChange={(e) => setVehForm({ ...vehForm, nonAcRatePerKm: e.target.value })}
                              />
                            </div>
                            <div className="ud-field">
                              <label>AC Rate (₹/km) *</label>
                              <input
                                type="number"
                                min="1"
                                value={vehForm.acRatePerKm}
                                onChange={(e) => setVehForm({ ...vehForm, acRatePerKm: e.target.value })}
                              />
                            </div>
                            <div className="ud-field">
                              <label>Additional Charges (₹/day)</label>
                              <input
                                type="number"
                                min="0"
                                value={vehForm.additionalChargesPerDay}
                                onChange={(e) => setVehForm({ ...vehForm, additionalChargesPerDay: e.target.value })}
                              />
                            </div>
                            <div className="ud-field">
                              <label>Fuel</label>
                              <input
                                value={vehForm.fuel}
                                onChange={(e) => setVehForm({ ...vehForm, fuel: e.target.value })}
                              />
                            </div>
                            <div className="ud-field full">
                              <label>Upload New Car Photo from PC</label>
                              <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                              {vehUploading && <span className="ud-subnote">Uploading photo...</span>}
                            </div>
                            <div className="ud-field full">
                              <label>Car Photo Path / URL(s) *</label>
                              <input
                                required
                                value={vehForm.imageUrl}
                                onChange={(e) => setVehForm({ ...vehForm, imageUrl: e.target.value })}
                              />
                            </div>
                            <div className="ud-field full">
                              <label>Features (comma-separated)</label>
                              <input
                                value={vehForm.featuresText}
                                onChange={(e) => setVehForm({ ...vehForm, featuresText: e.target.value })}
                              />
                            </div>
                            <div className="ud-field full">
                              <label>Description</label>
                              <textarea
                                rows="2"
                                value={vehForm.description}
                                onChange={(e) => setVehForm({ ...vehForm, description: e.target.value })}
                              />
                            </div>
                          </div>
                          {vehErr && <span className="ud-err">{vehErr}</span>}
                          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                            <button type="submit" className="ud-btn">Save Changes</button>
                            <button type="button" className="ud-btn-outline" onClick={resetVehicleForm}>Cancel</button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {driverTab === "profile" && (
                <div>
                  <form className="ud-form" onSubmit={handleProfileUpdate}>
                    <h3>Edit Driver Profile</h3>
                    <div className="ud-field">
                      <label>Full Name</label>
                      <input
                        value={editingProfile.name}
                        onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                      />
                    </div>
                    <div className="ud-field">
                      <label>Email</label>
                      <input
                        value={editingProfile.email}
                        onChange={(e) => setEditingProfile({ ...editingProfile, email: e.target.value })}
                      />
                    </div>
                    <div className="ud-field">
                      <label>Experience (Years)</label>
                      <input
                        type="number"
                        min="0"
                        value={editingProfile.experience}
                        onChange={(e) => setEditingProfile({ ...editingProfile, experience: e.target.value })}
                      />
                    </div>
                    <div className="ud-field">
                      <label>Bio</label>
                      <textarea
                        rows="2"
                        value={editingProfile.bio}
                        onChange={(e) => setEditingProfile({ ...editingProfile, bio: e.target.value })}
                      />
                    </div>
                    {profileMsg && <span className="ud-ok">{profileMsg}</span>}
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button type="submit" className="ud-btn">
                        Update Profile
                      </button>
                      <button
                        type="button"
                        className="ud-btn-outline"
                        onClick={() => {
                          setShowChangePassword((prev) => !prev);
                          setPwErr("");
                          setPwMsg("");
                        }}
                      >
                        {showChangePassword ? "Hide Change Password" : "Change Password"}
                      </button>
                    </div>
                  </form>

                  {showChangePassword && (
                    <form className="ud-form" style={{ marginTop: 18 }} onSubmit={handleChangePassword}>
                      <h3>Change Password</h3>
                      <div className="ud-field">
                        <label>Current Password *</label>
                        <input
                          type="password"
                          required
                          value={pwForm.currentPassword}
                          onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                          placeholder="Enter current password"
                        />
                      </div>
                      <div className="ud-field">
                        <label>New Password *</label>
                        <input
                          type="password"
                          required
                          minLength={4}
                          value={pwForm.newPassword}
                          onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                          placeholder="At least 4 characters"
                        />
                      </div>
                      <div className="ud-field">
                        <label>Confirm New Password *</label>
                        <input
                          type="password"
                          required
                          value={pwForm.confirmPassword}
                          onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                          placeholder="Re-enter new password"
                        />
                      </div>
                      {pwErr && <span className="ud-err">{pwErr}</span>}
                      {pwMsg && <span className="ud-ok">{pwMsg}</span>}
                      <button type="submit" className="ud-btn">
                        Save New Password
                      </button>
                    </form>
                  )}
                </div>
              )}

              {selectedBookingDetail && (
                <div className="ud-modal-backdrop" onClick={() => setSelectedBookingDetail(null)}>
                  <div className="ud-modal" onClick={(e) => e.stopPropagation()}>
                    <h3>Booking Details — {selectedBookingDetail.id}</h3>
                    <span className={`ud-badge ${selectedBookingDetail.status}`}>
                      {selectedBookingDetail.status}
                    </span>
                    <div className="ud-detail-grid">
                      <div><strong>Passenger Name:</strong><br />{selectedBookingDetail.customerName}</div>
                      <div><strong>Phone Number:</strong><br />{selectedBookingDetail.customerPhone}</div>
                      <div><strong>Email ID:</strong><br />{selectedBookingDetail.customerEmail}</div>
                      <div><strong>Vehicle:</strong><br />{selectedBookingDetail.vehicleName}</div>
                      <div><strong>Travel Date:</strong><br />{selectedBookingDetail.pickupDate}</div>
                      <div><strong>Days / Persons:</strong><br />{selectedBookingDetail.days} day(s) · {selectedBookingDetail.passengers} person(s)</div>
                      <div><strong>Distance &amp; AC:</strong><br />{selectedBookingDetail.approxKm} km ({selectedBookingDetail.acType} @ ₹{selectedBookingDetail.ratePerKm}/km)</div>
                      <div><strong>Additional Charges:</strong><br />₹{Number(selectedBookingDetail.additionalCharges).toLocaleString("en-IN")}</div>
                      <div><strong>Total Amount:</strong><br />₹{Number(selectedBookingDetail.totalAmount).toLocaleString("en-IN")}</div>
                      <div>
                        <strong>Price Option:</strong><br />
                        {selectedBookingDetail.priceOption === "negotiable"
                          ? `Negotiable (Offer: ₹${selectedBookingDetail.negotiableOffer || "Not specified"})`
                          : "Accept Standard Rate"}
                      </div>
                      <div><strong>Submitted:</strong><br />{new Date(selectedBookingDetail.createdAt).toLocaleString()}</div>
                      <div><strong>2-Day Expiry:</strong><br />{new Date(selectedBookingDetail.expiresAt).toLocaleString()}</div>
                    </div>
                    {selectedBookingDetail.notes && (
                      <p><strong>Notes:</strong> {selectedBookingDetail.notes}</p>
                    )}
                    {selectedBookingDetail.decisionReason && (
                      <p><strong>Decision Note:</strong> {selectedBookingDetail.decisionReason}</p>
                    )}
                    <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                      {selectedBookingDetail.status === "pending" && (
                        <>
                          <button
                            className="ud-btn-accept"
                            onClick={() => handleDriverDecision(selectedBookingDetail.id, "accepted")}
                          >
                            Accept Booking
                          </button>
                          <button
                            className="ud-btn-danger"
                            onClick={() => handleDriverDecision(selectedBookingDetail.id, "rejected")}
                          >
                            Reject Booking
                          </button>
                        </>
                      )}
                      <button className="ud-btn-outline" onClick={() => setSelectedBookingDetail(null)}>
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    );
  }

  /* ===========================================================
     PORT 5000: PUBLIC FLEET & BOOK VEHICLE
  =========================================================== */
  return (
    <div>
      <header className="ud-header">
        <div className="ud-brand">
          URBAN<span>DRIVE</span> BOOKING
        </div>
        <nav className="ud-nav" aria-label="Booking Navigation">
          <button className={view === "fleet" ? "active" : ""} onClick={() => setView("fleet")}>
            Fleet ({vehicles.length})
          </button>
          <button className={view === "book" ? "active" : ""} onClick={() => setView("book")}>
            Book Vehicle
          </button>
          <a href={trackUrl}>Track Booking ↗</a>
          <a href={driverUrl}>Driver Login ↗</a>
          <a href="/">Homepage ↗</a>
        </nav>
      </header>

      <main className="ud-container">
        {error && <p className="ud-err">{error}</p>}

        {view === "fleet" && (
          <section>
            <div className="ud-toolbar">
              <div>
                <h2 style={{ margin: 0 }}>Available Fleet (No Login Required)</h2>
                <p className="ud-subnote">
                  Compare AC / Non-AC per-km rates and additional charges before booking.
                </p>
              </div>
              <div className="ud-filters">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    className={category === cat ? "active" : ""}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <p>Loading vehicles...</p>
            ) : (
              <div className="ud-grid">
                {filteredVehicles.map((v) => (
                  <article className="ud-card" key={v.id}>
                    <img src={`/${v.images?.[0] || "images/swift.jpg"}`} alt={v.name} />
                    <div className="ud-card-body">
                      <span className="ud-tag">{v.category}</span>
                      <h3>{v.name}</h3>
                      <p>
                        Driver: <strong>{v.driver?.name}</strong> ({v.driver?.experience} yrs)
                      </p>
                      <p>
                        {v.capacityLabel || `${v.capacity} Seats`} · {v.transmission}
                      </p>
                      <div className="ud-price">
                        Non-AC: ₹{v.nonAcRatePerKm}/km · AC: ₹{v.acRatePerKm}/km
                      </div>
                      <div className="ud-subnote">
                        + Additional: ₹{v.additionalChargesPerDay ?? 300}/day · {v.extraKmNote}
                      </div>
                      <button
                        className="ud-btn"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, vehicleId: v.id }));
                          setView("book");
                        }}
                      >
                        Book This Car
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {view === "book" && (
          <section>
            <h2>Book a Vehicle (Passenger)</h2>
            <p className="ud-subnote">
              Your booking request is sent directly to that vehicle&apos;s driver. The driver has 2 days (48 hours) to accept or reject.
            </p>
            <form className="ud-form" onSubmit={handleBookingSubmit} noValidate>
              <div className="ud-form-grid">
                <div className="ud-field">
                  <label htmlFor="r-name">Full Name *</label>
                  <input
                    id="r-name"
                    value={form.customerName}
                    onChange={(e) => handleBookingChange("customerName", e.target.value)}
                    placeholder="Enter your name"
                  />
                  {formErrors.customerName && <span className="ud-err">{formErrors.customerName}</span>}
                </div>

                <div className="ud-field">
                  <label htmlFor="r-phone">Phone Number *</label>
                  <input
                    id="r-phone"
                    value={form.customerPhone}
                    onChange={(e) => handleBookingChange("customerPhone", e.target.value)}
                    placeholder="+91 9876543210"
                  />
                  {formErrors.customerPhone && <span className="ud-err">{formErrors.customerPhone}</span>}
                </div>

                <div className="ud-field">
                  <label htmlFor="r-email">Email ID *</label>
                  <input
                    id="r-email"
                    type="email"
                    value={form.customerEmail}
                    onChange={(e) => handleBookingChange("customerEmail", e.target.value)}
                    placeholder="you@example.com"
                  />
                  {formErrors.customerEmail && <span className="ud-err">{formErrors.customerEmail}</span>}
                </div>

                <div className="ud-field">
                  <label htmlFor="r-vehicle">Select Vehicle *</label>
                  <select
                    id="r-vehicle"
                    value={form.vehicleId}
                    onChange={(e) => handleBookingChange("vehicleId", e.target.value)}
                  >
                    <option value="">Choose a vehicle...</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} — {v.driver?.name} (Non-AC ₹{v.nonAcRatePerKm}/km | AC ₹{v.acRatePerKm}/km)
                      </option>
                    ))}
                  </select>
                  {formErrors.vehicleId && <span className="ud-err">{formErrors.vehicleId}</span>}
                </div>

                <div className="ud-field">
                  <label htmlFor="r-date">Date of Traveling *</label>
                  <input
                    id="r-date"
                    type="date"
                    value={form.pickupDate}
                    onChange={(e) => handleBookingChange("pickupDate", e.target.value)}
                  />
                  {formErrors.pickupDate && <span className="ud-err">{formErrors.pickupDate}</span>}
                </div>

                <div className="ud-field">
                  <label htmlFor="r-days">Number of Days *</label>
                  <input
                    id="r-days"
                    type="number"
                    min="1"
                    max="60"
                    value={form.days}
                    onChange={(e) => handleBookingChange("days", e.target.value)}
                  />
                  {formErrors.days && <span className="ud-err">{formErrors.days}</span>}
                </div>

                <div className="ud-field">
                  <label htmlFor="r-pax">Number of Persons *</label>
                  <input
                    id="r-pax"
                    type="number"
                    min="1"
                    max="50"
                    value={form.passengers}
                    onChange={(e) => handleBookingChange("passengers", e.target.value)}
                  />
                  {formErrors.passengers && <span className="ud-err">{formErrors.passengers}</span>}
                </div>

                <div className="ud-field">
                  <label htmlFor="r-km">Approx Kilometers (km) *</label>
                  <input
                    id="r-km"
                    type="number"
                    min="1"
                    value={form.approxKm}
                    onChange={(e) => handleBookingChange("approxKm", e.target.value)}
                  />
                  {formErrors.approxKm && <span className="ud-err">{formErrors.approxKm}</span>}
                </div>

                <div className="ud-field full">
                  <label>AC Category *</label>
                  <div className="ud-radio-row">
                    {["AC", "Non-AC"].map((opt) => (
                      <label
                        key={opt}
                        className={`ud-radio-pill ${form.acType === opt ? "selected" : ""}`}
                      >
                        <input
                          type="radio"
                          name="acType"
                          checked={form.acType === opt}
                          onChange={() => handleBookingChange("acType", opt)}
                        />
                        {opt}
                        {activeVehicle &&
                          ` (₹${opt === "AC" ? activeVehicle.acRatePerKm : activeVehicle.nonAcRatePerKm}/km)`}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {activeVehicle && (
                <div className="ud-fare-box">
                  <div>
                    <strong>Driver Profile:</strong> {activeVehicle.driver?.name} ({activeVehicle.driver?.experience} yrs · {activeVehicle.driver?.phone})
                  </div>
                  <div>
                    <strong>Rate Breakdown:</strong> {approxKmNum} km × ₹{perKmRate}/km = ₹{baseFare.toLocaleString("en-IN")}
                  </div>
                  <div>
                    <strong>Additional Charges:</strong> {daysNum} day(s) × ₹{addPerDay}/day = ₹{additionalTotal.toLocaleString("en-IN")}
                  </div>
                  <div className="ud-subnote">{activeVehicle.extraKmNote}</div>
                  <div className="ud-fare-total">
                    Total Estimated Amount: ₹{totalEstimatedAmount.toLocaleString("en-IN")}
                  </div>
                </div>
              )}

              <div className="ud-field">
                <label>Price Decision *</label>
                <div className="ud-radio-row">
                  <label className={`ud-radio-pill ${form.priceOption === "accept" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="priceOption"
                      checked={form.priceOption === "accept"}
                      onChange={() => handleBookingChange("priceOption", "accept")}
                    />
                    Accept Total Amount
                  </label>
                  <label className={`ud-radio-pill ${form.priceOption === "negotiable" ? "selected" : ""}`}>
                    <input
                      type="radio"
                      name="priceOption"
                      checked={form.priceOption === "negotiable"}
                      onChange={() => handleBookingChange("priceOption", "negotiable")}
                    />
                    Negotiable (Propose Offer)
                  </label>
                </div>
              </div>

              {form.priceOption === "negotiable" && (
                <div className="ud-field">
                  <label htmlFor="r-offer">Proposed Offer Amount (₹)</label>
                  <input
                    id="r-offer"
                    type="number"
                    min="100"
                    placeholder="Enter your proposed fare"
                    value={form.negotiableOffer}
                    onChange={(e) => handleBookingChange("negotiableOffer", e.target.value)}
                  />
                  {formErrors.negotiableOffer && <span className="ud-err">{formErrors.negotiableOffer}</span>}
                </div>
              )}

              <div className="ud-field">
                <label htmlFor="r-notes">Trip Notes (Optional)</label>
                <textarea
                  id="r-notes"
                  rows="2"
                  placeholder="Pickup address, route, or special requests"
                  value={form.notes}
                  onChange={(e) => handleBookingChange("notes", e.target.value)}
                />
              </div>

              {formErrors.submit && <span className="ud-err">{formErrors.submit}</span>}
              {createdBooking && (
                <div className="ud-ok">
                  Booking submitted! Reference: <strong>{createdBooking.id}</strong> — Sent only to owner{" "}
                  <strong>{createdBooking.driverName}</strong>. Check status anytime on{" "}
                  <a href={trackUrl} style={{ color: "#d6b45c", textDecoration: "underline" }}>
                    {trackLabel}
                  </a>{" "}
                  using your Name &amp; Phone Number.
                </div>
              )}

              <button type="submit" className="ud-btn">
                Submit Booking Request
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
