/**
 * AANGAN - Central Configuration & Brand Constants
 * "A Better Place to Call Home."
 */

const AANGAN_CONFIG = {
    appName: "AANGAN",
    tagline: "A Better Place to Call Home.",
    version: "2.0.0",
    apiBaseUrl: "http://localhost:8080/api",
    storagePrefix: "aangan_",
    
    // Brand Color Palette
    colors: {
        deepBurgundy: "#641D32",
        darkWine: "#421321",
        richBurgundy: "#7B2943",
        pureWhite: "#FFFFFF",
        warmIvory: "#F8F4F0",
        mutedRose: "#E9D5D9",
        softGold: "#C6A16B",
        textCharcoal: "#292326",
        subtleGrey: "#777177",
        successGreen: "#2E7D32",
        warningAmber: "#ED6C02",
        dangerRed: "#D32F2F"
    },

    // Demo Credentials for College Presentation / Hackathon
    demoCredentials: {
        student: {
            username: "1AG22CS045",
            email: "aarav.sharma@aangan.edu.in",
            password: "student123",
            name: "Aarav Sharma",
            department: "Computer Science & Engineering"
        },
        admin: {
            username: "admin",
            email: "admin@aangan.edu.in",
            password: "admin123",
            name: "Dr. Rajeshwar Sharma",
            designation: "Chief Warden & Superintendent"
        }
    },

    // Curated authentic hostel & Indian student accommodation photography
    photos: {
        hero: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1920&q=80",
        interiorIntro: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
        introCollageSmall: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=800&q=80",
        facilities: {
            rooms: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80", // comfortable twin student beds
            study: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80", // library reading hall
            dining: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?auto=format&fit=crop&w=800&q=80", // hostel mess & cafeteria
            lounge: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=800&q=80", // student common room
            wifi: "https://images.unsplash.com/photo-1534665482403-a909d0d97c67?auto=format&fit=crop&w=800&q=80", // Indian student on laptop
            laundry: "https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&w=800&q=80", // laundry facility
            security: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80", // security gate
            recreation: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=80" // table tennis & indoor sports
        },
        gallery: [
            {
                url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80",
                title: "Furnished Twin Bedroom",
                category: "Rooms",
                caption: "Twin bedroom with personal study desks and storage."
            },
            {
                url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
                title: "Hostel Reading Hall",
                category: "Study",
                caption: "Quiet late-night university reading desks with lamps."
            },
            {
                url: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?auto=format&fit=crop&w=1200&q=80",
                title: "Aangan Dining Mess",
                category: "Dining",
                caption: "Clean, hygienic hostel dining facility serving fresh meals."
            },
            {
                url: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80",
                title: "Common Living Lounge",
                category: "Lounge",
                caption: "Spacious common room for discussions, TV, and recreation."
            },
            {
                url: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
                title: "Campus Hostel Block",
                category: "Campus",
                caption: "Residential college block with central walkway."
            },
            {
                url: "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1200&q=80",
                title: "Student Study Desk",
                category: "Rooms",
                caption: "Individual student room desk with books and study lamp."
            }
        ],
        portals: {
            student: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80",
            admin: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80"
        }
    }
};

window.AANGAN_CONFIG = AANGAN_CONFIG;
