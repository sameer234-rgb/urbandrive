/* ======================================
   URBANDRIVE - SIX VEHICLE DATABASE
====================================== */

const vehicles = [

    //vehicle-1

    {
        id: "vehicle1",
        driverId: "drv-1",
        name: "Sri Sai Travels",
        category: "FAMILY TRIP",
        image: "images/innova.jpeg",
       images: [
    "images/innova.jpeg",
    "images/innova1.jpg",
    "images/innova2.jpg",
    "images/innova3.jpg"
],
    

        capacity: 5+1,
        price: 4500,
        priceUnit: "per day",
        nonAcRatePerKm: 18,
        acRatePerKm: 19,
        additionalChargesPerDay: 350,
        extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹350/day",
        transmission: "Manual",

        

        driver: {
            name: "Kiran Menasinakai",
            experience: 8,
            phone: "+919742488119"
        },

        description:
            "With 15+ years of experience, we make every journey safe, comfortable, and tension-free. Your trusted travel partner across Hubballi and Dharwad.",

        features: [
            "Air Conditioning",
            "Premium Seating",
            "Spacious Luggage Area",
            "Professional Driver"
        ]
    },

    {
        id: "vehicle2",
        driverId: "drv-2",
        name: "Group Travel",
        category: "GROUP TRAVEL",
        images: [
            "images/fleet/force.jpeg",
    "images/force1.jpg",
    "images/force3.jpg",
    "images/force2.jpg"
],

        capacity: 13,

        price: 6000,
        priceUnit: "per day",
        nonAcRatePerKm: 22,
        acRatePerKm: 25,
        additionalChargesPerDay: 500,
        extraKmNote: "Non-AC ₹22/km · AC ₹25/km · Driver allowance ₹500/day",

        transmission: "Manual",
        fuel: "Diesel",

        driver: {
            name: "Krishna M Gollar",
            experience: 10,
            phone: "+917975742340"
        },

        description:
            "Travel together with friends and family in a spacious and comfortable vehicle.",

        features: [
            "Air Conditioning",
            "Comfortable Seating",
            "Large Luggage Space",
            "Professional Driver"
        ]
    },

    {
        id: "vehicle3",
        driverId: "drv-3",
        name: "Family Travel",
        category: "FAMILY TRAVEL",
        images:[ "images/manju.jpg",
            "images/manju1.jpg",
            "images/manju2.jpg",
            "images/manju3.jpg"
        ],

        capacity: 4,
        luggage: 4,

        price: 4000,
        priceUnit: "per day",
        nonAcRatePerKm: 18,
        acRatePerKm: 19,
        additionalChargesPerDay: 300,
        extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹300/day",

        transmission: "Manual",
        fuel: "Diesel",

        driver: {
            name: "Manjunath",
            experience: 6,
            phone: "+919743384151"
        },

        description:
            "Enjoy safe and comfortable family journeys with convenient travel facilities.",

        features: [
            "Air Conditioning",
            "Family Seating",
            "Luggage Space",
            "Professional Driver"
        ]
    },

    {
        id: "vehicle4",
        driverId: "drv-4",
        name: "Family Premium",
        category: "FAMILY TRAVEL",
        images:
        [ "images/fleet/hundai.jpg",
          "images/sannappa1.jpg",
          "images/sannappa2.jpg"        

        ],
        capacity: 4,
        luggage: 4,

        price: 5000,
        priceUnit: "per day",
        nonAcRatePerKm: 18,
        acRatePerKm: 19,
        additionalChargesPerDay: 300,
        extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹300/day",

        transmission: "Automatic",
        fuel: "Diesel",

        driver: {
            name: "Sannappa",
            experience: 9,
            phone: "+919148251883"
        },

        description:
            "A premium travel experience designed for comfortable family trips.",

        features: [
            "Air Conditioning",
            "Premium Interior",
            "Comfortable Seating",
            "Professional Driver"
        ]
    },

    {
        id: "vehicle5",
        driverId: "drv-5",
        name: "Group Explorer",
        category: "GROUP TRAVEL",
        images:[ "images/amruth1.jpg",
            "images/amrut2.jpg",
            "images/amrut3.jpg"

        ],
        capacity: 12,
        luggage: 8,

        price: 6500,
        priceUnit: "per day",
        nonAcRatePerKm: 20,
        acRatePerKm: 24,
        additionalChargesPerDay: 500,
        extraKmNote: "Non-AC ₹20/km · AC ₹24/km · Driver allowance ₹500/day",

        transmission: "Manual",
        fuel: "Diesel",

        driver: {
            name: "Amrut Mathapati ",
            experience: 7,
            phone: "+917411241589"
        },

        description:
            "Explore destinations with extra space and comfort for group journeys.",

        features: [
            "Air Conditioning",
            "Comfortable Seating",
            "Large Luggage Space",
            "Professional Driver"
        ]
    },

    {
        id: "vehicle6",
        driverId: "drv-6",
        name: "Swift dzire",
        category: "FAMILY TRAVEL",
        image: "images/swift.jpg",
        images: [
    "images/swift.jpg",
    "images/malatesh1.jpg",
    "images/malatesh2.jpg",
    "images/malatesh3.jpg"
],


        capacity: 4+1,

        price: 5500,
        priceUnit: "per day",
        nonAcRatePerKm: 18,
        acRatePerKm: 19,
        additionalChargesPerDay: 300,
        extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹300/day",

        transmission: "Automatic",
        fuel: "Diesel",

        driver: {
            name: "Malatesh",
            experience: 12,
            phone: "+918050973863"
        },

        description:
            "Discover a refined travelling experience with comfort and convenience.",

        features: [
            "Air Conditioning",
            "Luxury Interior",
            "Spacious Seating",
            "Professional Driver"
        ]
    },

    {
        id: "vehicle7",
        driverId: "drv-7",
        name: "Sedan Aura",
        category: "FAMILY TRAVEL",
        images: [
    "images/extra-vehicle/sagar.jpg",
    "images/extra-vehicle/sagar1.jpg",
    "images/extra-vehicle/sagar2.jpg",
    "images/extra-vehicle/sagar3.jpg",
    "images/extra-vehicle/sagar4.jpg"
],


        capacity: 4,

        price: 5500,
        priceUnit: "per day",
        nonAcRatePerKm: 18,
        acRatePerKm: 19,
        additionalChargesPerDay: 300,
        extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹300/day",

        transmission: "Manual",
        fuel: "Diesel",

        driver: {
            name: "Sagar B Hosamani",
            experience: 12,
            phone: "+918722773931"
        },

        description:
            "Discover a refined travelling experience with comfort and convenience.",

        features: [
            "Air Conditioning",
            "Luxury Interior",
            "Spacious Seating",
            "Professional Driver"
        ]
    },

    
    {
        id: "vehicle8",
        driverId: "drv-8",
        name: "Sedan Aura",
        category: "FAMILY TRAVEL",
        images: [
    "images/extra-vehicle/kishan.jpg",
    "images/extra-vehicle/kishan1.jpg"
],


        capacity: 4,

        price: 5500,
        priceUnit: "per day",
        nonAcRatePerKm: 18,
        acRatePerKm: 19,
        additionalChargesPerDay: 300,
        extraKmNote: "Non-AC ₹18/km · AC ₹19/km · Driver allowance ₹300/day",

        transmission: "Manual",
        fuel: "Diesel",

        driver: {
            name: "Kishan Pawar",
            experience: 12,
            phone: "+918722773931"
        },

        description:
            "Discover a refined travelling experience with comfort and convenience.",

        features: [
            "Air Conditioning",
            "Luxury Interior",
            "Spacious Seating",
            "Professional Driver"
        ]
    }
];
