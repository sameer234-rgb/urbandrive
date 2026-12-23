/* ======================================
   URBANDRIVE - DYNAMIC VEHICLE DETAILS
====================================== */

const container = document.getElementById("vehicleDetails");

const params = new URLSearchParams(window.location.search);
const vehicleId = params.get("id");

// Sub-vehicles belonging to the same driver, grouped as clickable categories
const extraVehicle = {
    id: "vehicle1-sedan",
    name: "Toyota Etios Sedan",
    category: "4+1 SEDAN",
    description:
        "Comfortable Toyota Etios sedan ideal for airport transfers and business or family trips across Hubballi and Dharwad.",
    capacity: 4,
    transmission: "Manual",
    price: 4500,
    priceUnit: "per day",
    nonAcRatePerKm: 18,
    acRatePerKm: 19,
    additionalChargesPerDay: 300,
    extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹300/day",
    driver: {
        name: "Kiran Menasinakai",
        experience: 8,
        phone: "+919742488119"
    },
    features: [
        "Air Conditioning",
        "Comfortable Seating",
        "Luggage Space",
        "Professional Driver"
    ],
    images: [
        "images/extra-vehicle/photo1.jpg",
        "images/extra-vehicle/photo2.jpg",
        "images/extra-vehicle/photo3.jpg",
        "images/extra-vehicle/photo4.jpg"
    ]
};

const extraVehicle2 = {
    id: "vehicle1-traveller",
    name: "Force Tempo Traveller",
    category: "13-SEATER GROUP",
    description:
        "Spacious 13-seater Force Tempo Traveller built for comfortable group tours and outstation family trips.",
    capacity: 13,
    transmission: "Manual",
    price: 6000,
    priceUnit: "per day",
    nonAcRatePerKm: 22,
    acRatePerKm: 25,
    additionalChargesPerDay: 500,
    extraKmNote: "Non-AC ₹22/km · AC ₹25/km · Driver allowance ₹500/day",
    driver: {
        name: "Kiran Menasinakai",
        experience: 8,
        phone: "+919742488119"
    },
    features: [
        "Air Conditioning",
        "Comfortable Seating",
        "Large Luggage Space",
        "Professional Driver"
    ],
    images: [
        "images/extra-vehicle/photo5.jpg",
        "images/extra-vehicle/photo6.jpg",
        "images/extra-vehicle/photo7.jpg"
    ]
};

const extraVehicleForVehicle5 = {
    id: "vehicle5-cruiser",
    name: "Force Trax Cruiser",
    category: "12-SEATER CRUISER",
    description:
        "Well-maintained 12-seater Force Trax Cruiser for corporate outings, pilgrimages, and family tours.",
    capacity: 12,
    transmission: "Manual",
    price: 5500,
    priceUnit: "per day",
    nonAcRatePerKm: 20,
    acRatePerKm: 23,
    additionalChargesPerDay: 500,
    extraKmNote: "Non-AC ₹20/km · AC ₹23/km · Driver allowance ₹500/day",
    driver: {
        name: "Amrut Mathapati",
        experience: 7,
        phone: "+917411241589"
    },
    features: [
        "Air Conditioning",
        "Comfortable Seating",
        "Luggage Space",
        "Professional Driver"
    ],
    images: [
        "images/amrut4.jpg",
        "images/amrut5.jpg",
        "images/amrut6.jpg",
        "images/amrut7.jpg"
    ]
};

const extraVehicleForVehicle5B = {
    id: "vehicle5-sedan",
    name: "Toyota Etios Sedan",
    category: "4+1 SEDAN",
    description:
        "Comfortable 4+1 Toyota Etios sedan for smooth city and outstation family travel.",
    capacity: 4,
    transmission: "Manual",
    price: 4500,
    priceUnit: "per day",
    nonAcRatePerKm: 18,
    acRatePerKm: 19,
    additionalChargesPerDay: 300,
    extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹300/day",
    driver: {
        name: "Amrut Mathapati",
        experience: 7,
        phone: "+917411241589"
    },
    features: [
        "Air Conditioning",
        "Comfortable Seating",
        "Luggage Space",
        "Professional Driver"
    ],
    images: [
        "images/extra-vehicle/amrut10.jpg",
        "images/extra-vehicle/amrut8.jpg",
        "images/extra-vehicle/amrut9.jpg",
        "images/extra-vehicle/amrut11.jpg"
    ]
};

function getVehicleImages(item) {
    return (
        Array.isArray(item.images) && item.images.length
            ? item.images
            : [item.image]
    ).filter(Boolean);
}

function renderVehicleBlock(item) {
    return `
    <!-- ${item.name.toUpperCase()} GALLERY -->
    <section class="vehicle-gallery-section">
        <div class="vehicle-heading">
            <span>EXPLORE THE VEHICLE</span>
            <h2>
                EVERY ANGLE.<br>
                <strong>EVERY DETAIL.</strong>
            </h2>
        </div>

        <div class="vehicle-gallery">
            <div class="gallery-main">
                <img
                    class="main-gallery-image"
                    src="${getVehicleImages(item)[0]}"
                    alt="${item.name}"
                >
            </div>

            <div class="gallery-thumbnails">
                ${getVehicleImages(item).map((image, index) => `
                    <button
                        class="gallery-thumb ${index === 0 ? "active" : ""}"
                        type="button"
                    >
                        <img src="${image}" alt="${item.name}">
                    </button>
                `).join("")}
            </div>
        </div>
    </section>

    <!-- ${item.name.toUpperCase()} INFORMATION -->
    <section class="vehicle-information">
        <div class="vehicle-heading">
            <span>VEHICLE SPECIFICATIONS</span>
            <h2>
                EVERY DETAIL.<br>
                <strong>EVERY COMFORT.</strong>
            </h2>
        </div>

        <div class="specification-grid">
            <div class="specification-card">
                <span>PASSENGER CAPACITY</span>
                <h3>${item.capacity}</h3>
                <p>Passengers</p>
            </div>

            <div class="specification-card">
                <span>TRANSMISSION</span>
                <h3>${item.transmission}</h3>
                <p>Gear system</p>
            </div>

            <div class="specification-card">
                <span>NON-AC RATE</span>
                <h3>₹${item.nonAcRatePerKm || 18}/km</h3>
                <p>Standard per km</p>
            </div>

            <div class="specification-card">
                <span>AC RATE</span>
                <h3>₹${item.acRatePerKm || 19}/km</h3>
                <p>Air-conditioned per km</p>
            </div>
        </div>

        <!-- PRICE -->
        <div class="vehicle-price-section">
            <div>
                <span>PER-KM &amp; ADDITIONAL CHARGES</span>
                <h2>
                    ₹${item.nonAcRatePerKm || 18} – ₹${item.acRatePerKm || 19}/km
                </h2>
                <p>Additional driver allowance: ₹${item.additionalChargesPerDay ?? 300}/day</p>
            </div>

            <div class="price-note">
                <span>RATE DETAILS</span>
                <p>
                    ${item.extraKmNote || "Base rental: ₹" + Number(item.price).toLocaleString("en-IN") + " " + item.priceUnit + ". Contact us to confirm availability."}
                </p>
            </div>
        </div>
    </section>
    `;
}

function getCategoryList(baseVehicle) {
    if (baseVehicle.id === "vehicle1") {
        return [
            { label: "6+1 SUV (Innova Crysta)", item: baseVehicle },
            { label: "4+1 Sedan (Toyota Etios)", item: extraVehicle },
            { label: "13-Seater (Tempo Traveller)", item: extraVehicle2 }
        ];
    }
    if (baseVehicle.id === "vehicle5") {
        return [
            { label: "Mini Bus (Group Explorer)", item: baseVehicle },
            { label: "12-Seater Cruiser (Force Trax)", item: extraVehicleForVehicle5 },
            { label: "4+1 Sedan (Toyota Etios)", item: extraVehicleForVehicle5B }
        ];
    }
    return [{ label: baseVehicle.category, item: baseVehicle }];
}

function bindGalleryEvents() {
    document.querySelectorAll(".vehicle-gallery").forEach(gallery => {
        const mainImage = gallery.querySelector(".main-gallery-image");
        const thumbnails = gallery.querySelectorAll(".gallery-thumb");

        thumbnails.forEach(thumb => {
            thumb.addEventListener("click", () => {
                const selectedImage = thumb.querySelector("img").src;
                mainImage.style.opacity = "0";
                setTimeout(() => {
                    mainImage.src = selectedImage;
                    mainImage.style.opacity = "1";
                }, 180);
                thumbnails.forEach(item => item.classList.remove("active"));
                thumb.classList.add("active");
            });
        });
    });
}

async function loadActiveVehicle() {
    let resolved = vehicles.find(item => item.id === vehicleId) || null;
    if (window.location.protocol !== "file:" && vehicleId) {
        try {
            const res = await fetch(`/api/vehicles/${encodeURIComponent(vehicleId)}`);
            if (res.ok) {
                const data = await res.json();
                if (data.vehicle) resolved = data.vehicle;
            }
        } catch {
            // fallback to static vehicles array
        }
    }
    renderPage(resolved, 0);
}

function renderPage(baseVehicle, selectedIndex) {
    if (!baseVehicle) {
        container.innerHTML = `
            <section class="vehicle-not-found">
                <h1>VEHICLE NOT FOUND</h1>
                <p>Please select a vehicle from our fleet.</p>
                <a href="index.html#fleet" class="vehicle-gold-btn">
                    RETURN TO FLEET
                </a>
            </section>
        `;
        return;
    }

    const categories = getCategoryList(baseVehicle);
    const activeItem = categories[selectedIndex]?.item || baseVehicle;
    const driverInfo = activeItem.driver || baseVehicle.driver;

    document.title = `${activeItem.name} | UrbanDrive`;

    const categoryButtonsHtml =
        categories.length > 1
            ? `
            <div style="margin-top: 28px; display: flex; flex-wrap: wrap; gap: 10px;">
                ${categories
                    .map(
                        (cat, idx) => `
                    <button
                        type="button"
                        class="${idx === selectedIndex ? "vehicle-gold-btn" : "vehicle-outline-btn"}"
                        data-cat-index="${idx}"
                        style="cursor: pointer;"
                    >
                        ${cat.label}
                    </button>
                `
                    )
                    .join("")}
            </div>
        `
            : "";

    container.innerHTML = `
        <!-- CINEMATIC VEHICLE HERO -->
        <section class="collection-hero">
            <div class="collection-content">
                <span class="gold-label">${activeItem.category}</span>
                <h1>
                    <strong>${activeItem.name}</strong>
                </h1>
                <p>
                    ${activeItem.description}
                </p>
                ${categoryButtonsHtml}
            </div>
        </section>

        ${renderVehicleBlock(activeItem)}

        <!-- DRIVER, FEATURES & BOOKING -->
        <section class="vehicle-information">
            <div class="driver-section">
                <div class="driver-heading">
                    <span>MEET YOUR DRIVER</span>
                    <h2>
                        YOUR JOURNEY.<br>
                        <strong>IN SAFE HANDS.</strong>
                    </h2>
                </div>

                <div class="driver-card">
                    <div class="driver-avatar">
                        <span>UD</span>
                    </div>

                    <div class="driver-information">
                        <span>PROFESSIONAL DRIVER</span>
                        <h3>${driverInfo.name}</h3>
                        <p>
                            ${driverInfo.experience} years of driving experience
                        </p>
                        <a href="tel:${driverInfo.phone}" class="driver-phone">
                            ☎ ${driverInfo.phone}
                        </a>
                    </div>
                </div>
            </div>

            <div class="vehicle-features">
                <span>TRAVEL IN COMFORT</span>
                <h2>VEHICLE FEATURES</h2>
                <div class="features-grid">
                    ${activeItem.features.map(feature => `
                        <div class="feature-item">
                            <span>✦</span>
                            ${feature}
                        </div>
                    `).join("")}
                </div>
            </div>

            <section class="vehicle-booking">
                <div>
                    <span>READY FOR YOUR NEXT JOURNEY?</span>
                    <h2>BOOK THIS VEHICLE.</h2>
                    <p>
                        Contact our team or book online to confirm availability
                        and final trip pricing.
                    </p>
                </div>

                <a href="tel:${driverInfo.phone}" class="vehicle-gold-btn">
                    CALL DRIVER ↗
                </a>

                <a href="/app/?vehicle=${activeItem.id}" class="vehicle-outline-btn">
                    RESERVE ONLINE ↗
                </a>
            </section>
        </section>
    `;

    document.querySelectorAll("[data-cat-index]").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-cat-index"));
            renderPage(baseVehicle, idx);
        });
    });

    bindGalleryEvents();
}

loadActiveVehicle();
