/**
 * AANGAN - Client-Side Reactive Data Store
 * Provides persistent local state with initial seed data matching MySQL database schema.
 */

class AanganDataStore {
    constructor() {
        this.storageKey = "aangan_master_store_v3";
        this.data = this.loadData();
    }

    loadData() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.warn("Failed to parse existing data store, reinitializing defaults.", e);
            }
        }
        const initial = this.getDefaultSeedData();
        this.saveData(initial);
        return initial;
    }

    saveData(data = this.data) {
        this.data = data;
        localStorage.setItem(this.storageKey, JSON.stringify(data));
        window.dispatchEvent(new CustomEvent("aangan:data-updated", { detail: data }));
    }

    resetToDefaults() {
        const defaults = this.getDefaultSeedData();
        this.saveData(defaults);
        return defaults;
    }

    getDefaultSeedData() {
        return {
            students: [
                {
                    id: 1,
                    usn: "1AG22CS045",
                    fullName: "Aarav Sharma",
                    email: "aarav.sharma@aangan.edu.in",
                    phone: "+91 98451 12345",
                    department: "Computer Science & Engineering",
                    course: "B.Tech CSE",
                    yearOfStudy: 3,
                    gender: "MALE",
                    address: "Flat 402, Green Glen Layout, Bellandur, Bengaluru",
                    guardianName: "Mahesh Sharma",
                    guardianPhone: "+91 98451 98765",
                    roomId: 1,
                    roomNumber: "A-101",
                    bedNumber: 1,
                    admissionDate: "2023-08-10"
                },
                {
                    id: 2,
                    usn: "1AG22IS018",
                    fullName: "Ananya Iyer",
                    email: "ananya.iyer@aangan.edu.in",
                    phone: "+91 97412 34567",
                    department: "Information Science & Engineering",
                    course: "B.Tech ISE",
                    yearOfStudy: 3,
                    gender: "FEMALE",
                    address: "House 14, 2nd Main, Malleshwaram, Bengaluru",
                    guardianName: "Venkatesh Iyer",
                    guardianPhone: "+91 97412 99887",
                    roomId: 2,
                    roomNumber: "A-102",
                    bedNumber: 1,
                    admissionDate: "2023-08-12"
                },
                {
                    id: 3,
                    usn: "1AG23EC089",
                    fullName: "Rohan Patel",
                    email: "rohan.patel@aangan.edu.in",
                    phone: "+91 91234 56789",
                    department: "Electronics & Communication",
                    course: "B.Tech ECE",
                    yearOfStudy: 2,
                    gender: "MALE",
                    address: "Plot 88, Sunrise Enclave, Surat, Gujarat",
                    guardianName: "Kirit Patel",
                    guardianPhone: "+91 91234 99001",
                    roomId: 1,
                    roomNumber: "A-101",
                    bedNumber: 2,
                    admissionDate: "2024-08-05"
                },
                {
                    id: 4,
                    usn: "1AG21ME034",
                    fullName: "Priya Nair",
                    email: "priya.nair@aangan.edu.in",
                    phone: "+91 96325 87410",
                    department: "Mechanical Engineering",
                    course: "B.Tech ME",
                    yearOfStudy: 4,
                    gender: "FEMALE",
                    address: "C-12, Palm Meadows, Whitefield, Bengaluru",
                    guardianName: "Radhakrishnan Nair",
                    guardianPhone: "+91 96325 11223",
                    roomId: 3,
                    roomNumber: "A-103",
                    bedNumber: 1,
                    admissionDate: "2022-08-15"
                }
            ],
            rooms: [
                {
                    id: 1,
                    roomNumber: "A-101",
                    floorNumber: 1,
                    roomType: "DOUBLE",
                    capacity: 2,
                    occupiedBeds: 2,
                    baseFee: 75000,
                    status: "FULL",
                    amenities: "Attached Bath, Study Balcony, High-Speed Wi-Fi, Air Cooler"
                },
                {
                    id: 2,
                    roomNumber: "A-102",
                    floorNumber: 1,
                    roomType: "DOUBLE",
                    capacity: 2,
                    occupiedBeds: 1,
                    baseFee: 75000,
                    status: "PARTIALLY_OCCUPIED",
                    amenities: "Attached Bath, Study Balcony, High-Speed Wi-Fi"
                },
                {
                    id: 3,
                    roomNumber: "A-103",
                    floorNumber: 1,
                    roomType: "SINGLE",
                    capacity: 1,
                    occupiedBeds: 1,
                    baseFee: 95000,
                    status: "FULL",
                    amenities: "Attached Bath, AC, Ergonomic Study Table, Garden View"
                },
                {
                    id: 4,
                    roomNumber: "B-201",
                    floorNumber: 2,
                    roomType: "TRIPLE",
                    capacity: 3,
                    occupiedBeds: 2,
                    baseFee: 60000,
                    status: "PARTIALLY_OCCUPIED",
                    amenities: "Spacious Wardrobes, Shared Bath, Study Desks"
                },
                {
                    id: 5,
                    roomNumber: "B-202",
                    floorNumber: 2,
                    roomType: "DOUBLE",
                    capacity: 2,
                    occupiedBeds: 0,
                    baseFee: 75000,
                    status: "AVAILABLE",
                    amenities: "Corner Room, Ample Sunlight, Wi-Fi 6"
                },
                {
                    id: 6,
                    roomNumber: "B-203",
                    floorNumber: 2,
                    roomType: "FOUR_SHARING",
                    capacity: 4,
                    occupiedBeds: 3,
                    baseFee: 50000,
                    status: "PARTIALLY_OCCUPIED",
                    amenities: "Bunk Beds, Individual Lockers, Large Study Area"
                },
                {
                    id: 7,
                    roomNumber: "C-301",
                    floorNumber: 3,
                    roomType: "SINGLE",
                    capacity: 1,
                    occupiedBeds: 0,
                    baseFee: 95000,
                    status: "AVAILABLE",
                    amenities: "Private Balcony, Quiet Zone, AC, Bookshelf"
                },
                {
                    id: 8,
                    roomNumber: "C-302",
                    floorNumber: 3,
                    roomType: "DOUBLE",
                    capacity: 2,
                    occupiedBeds: 0,
                    baseFee: 75000,
                    status: "AVAILABLE",
                    amenities: "Spacious Balcony, Mountain View, Study Lamps"
                }
            ],
            feeRecords: [
                {
                    id: 1,
                    studentId: 1,
                    studentName: "Aarav Sharma",
                    studentUsn: "1AG22CS045",
                    academicYear: "2026-2027",
                    semester: 5,
                    totalFee: 75000,
                    amountPaid: 75000,
                    balance: 0,
                    dueDate: "2026-09-30",
                    status: "PAID"
                },
                {
                    id: 2,
                    studentId: 2,
                    studentName: "Ananya Iyer",
                    studentUsn: "1AG22IS018",
                    academicYear: "2026-2027",
                    semester: 5,
                    totalFee: 75000,
                    amountPaid: 50000,
                    balance: 25000,
                    dueDate: "2026-12-15",
                    status: "PENDING"
                },
                {
                    id: 3,
                    studentId: 3,
                    studentName: "Rohan Patel",
                    studentUsn: "1AG23EC089",
                    academicYear: "2026-2027",
                    semester: 3,
                    totalFee: 75000,
                    amountPaid: 75000,
                    balance: 0,
                    dueDate: "2026-09-30",
                    status: "PAID"
                },
                {
                    id: 4,
                    studentId: 4,
                    studentName: "Priya Nair",
                    studentUsn: "1AG21ME034",
                    academicYear: "2026-2027",
                    semester: 7,
                    totalFee: 95000,
                    amountPaid: 45000,
                    balance: 50000,
                    dueDate: "2026-11-15",
                    status: "OVERDUE"
                }
            ],
            payments: [
                {
                    id: 1,
                    feeRecordId: 1,
                    studentId: 1,
                    amount: 75000,
                    paymentMethod: "ONLINE_NETBANKING",
                    transactionRef: "TXN_AANG_88392019",
                    receiptNumber: "REC-2026-001",
                    paymentDate: "2026-08-15 11:20:00",
                    status: "SUCCESS",
                    notes: "Annual Hostel Fee - Full Payment"
                },
                {
                    id: 2,
                    feeRecordId: 2,
                    studentId: 2,
                    amount: 50000,
                    paymentMethod: "UPI",
                    transactionRef: "TXN_UPI_99482103",
                    receiptNumber: "REC-2026-002",
                    paymentDate: "2026-08-18 14:10:00",
                    status: "SUCCESS",
                    notes: "First Installment Paid via GPay"
                },
                {
                    id: 3,
                    feeRecordId: 3,
                    studentId: 3,
                    amount: 75000,
                    paymentMethod: "CREDIT_DEBIT_CARD",
                    transactionRef: "TXN_CARD_77182934",
                    receiptNumber: "REC-2026-003",
                    paymentDate: "2026-08-20 09:45:00",
                    status: "SUCCESS",
                    notes: "Annual Hostel Fee - Full Payment"
                },
                {
                    id: 4,
                    feeRecordId: 4,
                    studentId: 4,
                    amount: 45000,
                    paymentMethod: "ONLINE_NETBANKING",
                    transactionRef: "TXN_NET_66281902",
                    receiptNumber: "REC-2026-004",
                    paymentDate: "2026-08-22 17:30:00",
                    status: "SUCCESS",
                    notes: "Semester Fee Installment 1"
                }
            ],
            complaints: [
                {
                    id: 1,
                    code: "CMP-2026-0101",
                    studentId: 1,
                    studentName: "Aarav Sharma",
                    studentUsn: "1AG22CS045",
                    roomNumber: "A-101",
                    category: "ROOM_MAINTENANCE",
                    title: "Ceiling Fan Clicking Noise",
                    description: "The ceiling fan in Room A-101 makes continuous metallic clicking sounds at speed 3 and 4.",
                    priority: "MEDIUM",
                    status: "IN_PROGRESS",
                    submissionDate: "2026-11-18 10:30",
                    responses: [
                        {
                            id: 1,
                            adminName: "Dr. Rajeshwar Sharma",
                            text: "Hostel electrician has been notified. Inspection scheduled for Monday afternoon 2:00 PM.",
                            date: "2026-11-19 11:00"
                        }
                    ]
                },
                {
                    id: 2,
                    code: "CMP-2026-0102",
                    studentId: 1,
                    studentName: "Aarav Sharma",
                    studentUsn: "1AG22CS045",
                    roomNumber: "A-101",
                    category: "WIFI",
                    title: "Intermittent Wi-Fi signal in A Block East Wing",
                    description: "Signal drops periodically during evening study hours (9pm to 11pm).",
                    priority: "HIGH",
                    status: "RESOLVED",
                    submissionDate: "2026-11-10 14:15",
                    resolvedDate: "2026-11-12 16:45",
                    responses: [
                        {
                            id: 2,
                            adminName: "Mrs. Sunita Verma",
                            text: "Campus IT upgraded the access point router firmware. Speed test verified at 120 Mbps.",
                            date: "2026-11-12 16:45"
                        }
                    ]
                },
                {
                    id: 3,
                    code: "CMP-2026-0103",
                    studentId: 2,
                    studentName: "Ananya Iyer",
                    studentUsn: "1AG22IS018",
                    roomNumber: "A-102",
                    category: "PLUMBING",
                    title: "Bathroom Faucet Slow Drip",
                    description: "Faucet in Room A-102 bathroom has a persistent slow drip even when fully tightened.",
                    priority: "LOW",
                    status: "PENDING",
                    submissionDate: "2026-11-20 09:00",
                    responses: []
                },
                {
                    id: 4,
                    code: "CMP-2026-0104",
                    studentId: 3,
                    studentName: "Rohan Patel",
                    studentUsn: "1AG23EC089",
                    roomNumber: "A-101",
                    category: "CLEANING",
                    title: "Balcony Sliding Window Rail Cleaning",
                    description: "Post-rain dust accumulation on sliding window frame.",
                    priority: "LOW",
                    status: "RESOLVED",
                    submissionDate: "2026-11-05 11:00",
                    resolvedDate: "2026-11-06 15:30",
                    responses: [
                        {
                            id: 3,
                            adminName: "Mrs. Sunita Verma",
                            text: "Housekeeping staff completed the deep clean.",
                            date: "2026-11-06 15:30"
                        }
                    ]
                }
            ],
            notices: [
                {
                    id: 1,
                    title: "Hostel Annual Cultural Night & Special Dinner Gathering",
                    description: "We are delighted to announce the Annual Aangan Cultural Night on December 12th at the Central Amphitheatre. Featuring musical performances, comedy sets, special feast dinner, and student recognition awards.",
                    category: "EVENT",
                    priority: "IMPORTANT",
                    publishedBy: "Dr. Rajeshwar Sharma",
                    publishedDate: "2026-11-20"
                },
                {
                    id: 2,
                    title: "Planned Wi-Fi Maintenance & Fiber Speed Upgrade",
                    description: "Campus IT will carry out router firmware updates and high-speed fiber optimization on Saturday, Nov 29, between 02:00 AM and 05:00 AM. Minimal disruption expected.",
                    category: "MAINTENANCE",
                    priority: "NORMAL",
                    publishedBy: "Mrs. Sunita Verma",
                    publishedDate: "2026-11-19"
                },
                {
                    id: 3,
                    title: "Semester End Mess Dues Settlement & Vacation Policy",
                    description: "All resident students are requested to clear any pending semester mess dues before Dec 10th. Students staying on-campus during winter break must submit the official Warden permission form.",
                    category: "MESS",
                    priority: "URGENT",
                    publishedBy: "Dr. Rajeshwar Sharma",
                    publishedDate: "2026-11-15"
                },
                {
                    id: 4,
                    title: "Library and Common Study Hall Extended 24/7 Hours",
                    description: "During the upcoming semester examinations, the 2nd Floor Central Study Lounge will remain open 24/7 with tea/coffee dispensers active from 11:00 PM to 04:00 AM.",
                    category: "GENERAL",
                    priority: "NORMAL",
                    publishedBy: "Dr. Rajeshwar Sharma",
                    publishedDate: "2026-11-10"
                }
            ],
            attendance: [
                // Generated 22 days of November 2026 for student 1
                ...Array.from({ length: 22 }, (_, idx) => {
                    const day = idx + 1;
                    const dateStr = `2026-11-${String(day).padStart(2, "0")}`;
                    let status = "PRESENT";
                    let remarks = `Biometric check-in 20:${String(30 + (day % 25)).padStart(2, "0")}`;
                    if (day === 8 || day === 9) {
                        status = "LEAVE";
                        remarks = "Weekend Home Visit Approved";
                    } else if (day === 16) {
                        status = "ABSENT";
                        remarks = "Unreported Late Entry";
                    }
                    return {
                        id: day,
                        studentId: 1,
                        studentName: "Aarav Sharma",
                        studentUsn: "1AG22CS045",
                        date: dateStr,
                        status: status,
                        remarks: remarks
                    };
                })
            ]
        };
    }
}

// Global singleton instance
window.aanganStore = new AanganDataStore();
