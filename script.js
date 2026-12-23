
// URBANDRIVE WEBSITE

console.log("Welcome to UrbanDrive!");


// Mobile navigation

const menuToggle = document.getElementById("menuToggle");

const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {

    navLinks.classList.toggle("show");

    const isOpen = navLinks.classList.contains("show");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.textContent = isOpen ? "✕" : "☰";

});


// Close mobile menu after clicking a link

document.querySelectorAll(".nav-links a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("show");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute("aria-expanded", "false");

    });

});



// Automatic copyright year

document.getElementById("year").textContent =
    new Date().getFullYear();


/* =================================
   URBANDRIVE SCROLL ANIMATION ENGINE
================================= */

const canvas = document.getElementById("driveCanvas");
const ctx = canvas.getContext("2d");

const scrollSection = document.getElementById("driveExperience");
const progressText = document.getElementById("driveProgress");

const totalFrames = 151;

const frames = [];

let loadedFrames = 0;
let currentFrame = -1;
let animationReady = false;


// 1. Load all animation frames

function preloadFrames() {

    for (let i = 1; i <= totalFrames; i++) {

        const img = new Image();

        const frameNumber = String(i).padStart(3, "0");

        img.src = `images/scroll-frames/ezgif-frame-${frameNumber}.jpg`;

        img.onload = () => {

            loadedFrames++;

            if (loadedFrames === totalFrames) {

                animationReady = true;

                drawFrame(0);

                updateAnimation();

            }

        };

        img.onerror = () => {
            console.error("Failed to load frame:", img.src);
        };

        frames.push(img);

    }

}


// 2. Draw the selected image

function drawFrame(index) {

    if (!animationReady) return;

    if (index === currentFrame) return;

    const img = frames[index];

    if (!img || !img.complete) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
        img,
        0,
        0,
        canvas.width,
        canvas.height
    );

    currentFrame = index;

}


// 3. Connect scrolling to animation

function updateAnimation() {

    if (!animationReady) return;

    const sectionTop =
        scrollSection.getBoundingClientRect().top +
        window.scrollY;

    const scrollDistance =
        scrollSection.offsetHeight - window.innerHeight;

    const scrollPosition =
        window.scrollY - sectionTop;

    let progress = scrollPosition / scrollDistance;

    progress = Math.max(0, Math.min(1, progress));

    // Select frame based on scroll position

    const frameIndex = Math.min(
        totalFrames - 1,
        Math.floor(progress * totalFrames)
    );

    drawFrame(frameIndex);

    // Update percentage

    progressText.textContent =
        Math.round(progress * 100) + "%";

}


// 4. Smooth and efficient scroll handling

let ticking = false;

window.addEventListener("scroll", () => {

    if (!ticking) {

        window.requestAnimationFrame(() => {

            updateAnimation();

            ticking = false;

        });

        ticking = true;

    }

}, { passive: true });


// 5. Start

preloadFrames();


// 6. Sync dynamically added or edited vehicles from the backend onto the main homepage
async function syncDynamicVehicles() {
    if (window.location.protocol === "file:") return;
    const fleetGrid = document.querySelector(".fleet-grid");
    if (!fleetGrid) return;

    try {
        const res = await fetch("/api/vehicles");
        if (!res.ok) return;
        const data = await res.json();
        const apiVehicles = Array.isArray(data.vehicles) ? data.vehicles : [];

        apiVehicles.forEach((v) => {
            if (v.hideFromHomeGrid) return;
            const existingLink = fleetGrid.querySelector(`a[href="vehicle.html?id=${v.id}"]`);
            if (existingLink) {
                const card = existingLink.closest(".vehicle-card");
                if (card) {
                    const img = card.querySelector(".vehicle-image img");
                    const desc = card.querySelector(".vehicle-info p");
                    if (img && v.images && v.images[0] && !v.id.startsWith("vehicle")) {
                        img.src = v.images[0];
                    } else if (img && v.images && v.images[0] && img.dataset.dynamic === "true") {
                        img.src = v.images[0];
                    }
                    if (desc && card.dataset.dynamic === "true") {
                        desc.textContent = v.description;
                    }
                }
                return;
            }

            const article = document.createElement("article");
            article.className = "vehicle-card";
            article.dataset.dynamic = "true";
            const thumb = (v.images && v.images[0]) || "images/swift.jpg";
            const rateText = `Non-AC ₹${v.nonAcRatePerKm}/km · AC ₹${v.acRatePerKm}/km`;
            article.innerHTML = `
                <div class="vehicle-image">
                    <img src="${thumb}" alt="${v.name}" data-dynamic="true">
                </div>
                <div class="vehicle-info">
                    <h3>${v.driver?.name || v.name}</h3>
                    <p>${v.name} (${rateText})</p>
                    <a href="vehicle.html?id=${v.id}">EXPLORE VEHICLE ↗</a>
                </div>
            `;
            fleetGrid.appendChild(article);
        });
    } catch {
        // Keep static showcase working if backend is offline
    }
}

syncDynamicVehicles();

// 7. Point Track Booking and Driver Login links to dedicated local ports when on :5000/:5173, or same-origin paths in cloud deployment
if (window.location.protocol !== "file:") {
    const trackLink = document.getElementById("trackBookingLink");
    const driverLink = document.getElementById("driverLoginLink");
    const port = window.location.port;
    if (port === "5000" || port === "5173") {
        const baseHost = `${window.location.protocol}//${window.location.hostname}`;
        if (trackLink) trackLink.href = `${baseHost}:5002`;
        if (driverLink) driverLink.href = `${baseHost}:5003`;
    } else {
        if (trackLink) trackLink.href = "/track";
        if (driverLink) driverLink.href = "/driver";
    }
}
