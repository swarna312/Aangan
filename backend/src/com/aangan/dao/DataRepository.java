package com.aangan.dao;

import com.aangan.model.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

/**
 * Thread-safe Data Repository managing entities in memory with fallback/sync to MySQL.
 * Provides clean CRUD abstraction and query methods.
 */
public class DataRepository {
    private static DataRepository instance;

    private final Map<Integer, User> users = new ConcurrentHashMap<>();
    private final Map<Integer, Student> students = new ConcurrentHashMap<>();
    private final Map<Integer, Admin> admins = new ConcurrentHashMap<>();
    private final Map<Integer, Room> rooms = new ConcurrentHashMap<>();
    private final Map<Integer, FeeRecord> feeRecords = new ConcurrentHashMap<>();
    private final Map<Integer, Payment> payments = new ConcurrentHashMap<>();
    private final Map<Integer, AttendanceRecord> attendance = new ConcurrentHashMap<>();
    private final Map<Integer, Complaint> complaints = new ConcurrentHashMap<>();
    private final Map<Integer, Notice> notices = new ConcurrentHashMap<>();

    private final AtomicInteger nextUserId = new AtomicInteger(10);
    private final AtomicInteger nextStudentId = new AtomicInteger(10);
    private final AtomicInteger nextRoomId = new AtomicInteger(10);
    private final AtomicInteger nextFeeId = new AtomicInteger(10);
    private final AtomicInteger nextPaymentId = new AtomicInteger(10);
    private final AtomicInteger nextAttendanceId = new AtomicInteger(100);
    private final AtomicInteger nextComplaintId = new AtomicInteger(10);
    private final AtomicInteger nextNoticeId = new AtomicInteger(10);

    private DataRepository() {
        seedInitialData();
    }

    public static synchronized DataRepository getInstance() {
        if (instance == null) {
            instance = new DataRepository();
        }
        return instance;
    }

    private void seedInitialData() {
        // 1. Seed Admins
        Admin admin1 = new Admin(1, "admin", "admin@aangan.edu.in", "admin123", "ADM-001", "Dr. Rajeshwar Sharma");
        admin1.setDesignation("Chief Warden & Hostel Superintendent");
        admin1.setDepartment("Hostel Administration");
        admin1.setPhone("+91 98765 43210");
        users.put(1, admin1);
        admins.put(1, admin1);

        Admin admin2 = new Admin(2, "warden_sunita", "warden@aangan.edu.in", "admin123", "ADM-002", "Mrs. Sunita Verma");
        admin2.setDesignation("Assistant Warden (Blocks A & B)");
        admin2.setDepartment("Student Affairs");
        admin2.setPhone("+91 98765 43211");
        users.put(2, admin2);
        admins.put(2, admin2);

        // 2. Seed Rooms
        Room r1 = new Room(1, "A-101", 1, "DOUBLE", 2, 2, 75000.0, "FULL", "Attached Bath, Study Balcony, High-Speed Wi-Fi, Air Cooler");
        Room r2 = new Room(2, "A-102", 1, "DOUBLE", 2, 1, 75000.0, "PARTIALLY_OCCUPIED", "Attached Bath, Study Balcony, High-Speed Wi-Fi");
        Room r3 = new Room(3, "A-103", 1, "SINGLE", 1, 1, 95000.0, "FULL", "Attached Bath, AC, Ergonomic Study Table, Garden View");
        Room r4 = new Room(4, "B-201", 2, "TRIPLE", 3, 2, 60000.0, "PARTIALLY_OCCUPIED", "Spacious Wardrobes, Shared Bath, Study Desks");
        Room r5 = new Room(5, "B-202", 2, "DOUBLE", 2, 0, 75000.0, "AVAILABLE", "Corner Room, Ample Sunlight, Wi-Fi 6");
        Room r6 = new Room(6, "B-203", 2, "FOUR_SHARING", 4, 3, 50000.0, "PARTIALLY_OCCUPIED", "Bunk Beds, Individual Lockers, Large Study Area");
        Room r7 = new Room(7, "C-301", 3, "SINGLE", 1, 0, 95000.0, "AVAILABLE", "Private Balcony, Quiet Zone, AC, Bookshelf");
        Room r8 = new Room(8, "C-302", 3, "DOUBLE", 2, 0, 75000.0, "AVAILABLE", "Spacious Balcony, Mountain View, Study Lamps");

        rooms.put(1, r1);
        rooms.put(2, r2);
        rooms.put(3, r3);
        rooms.put(4, r4);
        rooms.put(5, r5);
        rooms.put(6, r6);
        rooms.put(7, r7);
        rooms.put(8, r8);

        // 3. Seed Students (ID aligns across Users & Students)
        Student s1 = new Student(1, "aarav.sharma", "aarav.sharma@aangan.edu.in", "student123", "1AG22CS045", "Aarav Sharma");
        s1.setDepartment("Computer Science & Engineering");
        s1.setCourse("B.Tech CSE");
        s1.setYearOfStudy(3);
        s1.setPhone("+91 98451 12345");
        s1.setGender("MALE");
        s1.setAddress("Flat 402, Green Glen Layout, Bellandur, Bengaluru");
        s1.setGuardianName("Mahesh Sharma");
        s1.setGuardianPhone("+91 98451 98765");
        s1.setRoomId(1);
        s1.setRoomNumber("A-101");
        s1.setBedNumber(1);
        s1.setAdmissionDate("2023-08-10");
        users.put(101, s1);
        students.put(1, s1);

        Student s2 = new Student(2, "ananya.iyer", "ananya.iyer@aangan.edu.in", "student123", "1AG22IS018", "Ananya Iyer");
        s2.setDepartment("Information Science & Engineering");
        s2.setCourse("B.Tech ISE");
        s2.setYearOfStudy(3);
        s2.setPhone("+91 97412 34567");
        s2.setGender("FEMALE");
        s2.setAddress("House 14, 2nd Main, Malleshwaram, Bengaluru");
        s2.setGuardianName("Venkatesh Iyer");
        s2.setGuardianPhone("+91 97412 99887");
        s2.setRoomId(2);
        s2.setRoomNumber("A-102");
        s2.setBedNumber(1);
        s2.setAdmissionDate("2023-08-12");
        users.put(102, s2);
        students.put(2, s2);

        Student s3 = new Student(3, "rohan.patel", "rohan.patel@aangan.edu.in", "student123", "1AG23EC089", "Rohan Patel");
        s3.setDepartment("Electronics & Communication");
        s3.setCourse("B.Tech ECE");
        s3.setYearOfStudy(2);
        s3.setPhone("+91 91234 56789");
        s3.setGender("MALE");
        s3.setAddress("Plot 88, Sunrise Enclave, Surat, Gujarat");
        s3.setGuardianName("Kirit Patel");
        s3.setGuardianPhone("+91 91234 99001");
        s3.setRoomId(1);
        s3.setRoomNumber("A-101");
        s3.setBedNumber(2);
        s3.setAdmissionDate("2024-08-05");
        users.put(103, s3);
        students.put(3, s3);

        Student s4 = new Student(4, "priya.nair", "priya.nair@aangan.edu.in", "student123", "1AG21ME034", "Priya Nair");
        s4.setDepartment("Mechanical Engineering");
        s4.setCourse("B.Tech ME");
        s4.setYearOfStudy(4);
        s4.setPhone("+91 96325 87410");
        s4.setGender("FEMALE");
        s4.setAddress("C-12, Palm Meadows, Whitefield, Bengaluru");
        s4.setGuardianName("Radhakrishnan Nair");
        s4.setGuardianPhone("+91 96325 11223");
        s4.setRoomId(3);
        s4.setRoomNumber("A-103");
        s4.setBedNumber(1);
        s4.setAdmissionDate("2022-08-15");
        users.put(104, s4);
        students.put(4, s4);

        // 4. Seed Fee Records
        FeeRecord f1 = new FeeRecord(1, 1, "2026-2027", 5, 75000.0, 75000.0, LocalDate.of(2026, 9, 30));
        f1.setStudentName("Aarav Sharma");
        f1.setStudentUsn("1AG22CS045");
        feeRecords.put(1, f1);

        FeeRecord f2 = new FeeRecord(2, 2, "2026-2027", 5, 75000.0, 50000.0, LocalDate.of(2026, 12, 15));
        f2.setStudentName("Ananya Iyer");
        f2.setStudentUsn("1AG22IS018");
        feeRecords.put(2, f2);

        FeeRecord f3 = new FeeRecord(3, 3, "2026-2027", 3, 75000.0, 75000.0, LocalDate.of(2026, 9, 30));
        f3.setStudentName("Rohan Patel");
        f3.setStudentUsn("1AG23EC089");
        feeRecords.put(3, f3);

        FeeRecord f4 = new FeeRecord(4, 4, "2026-2027", 7, 95000.0, 45000.0, LocalDate.of(2026, 11, 15));
        f4.setStudentName("Priya Nair");
        f4.setStudentUsn("1AG21ME034");
        feeRecords.put(4, f4);

        // 5. Seed Payments
        Payment p1 = new Payment(1, 1, 1, 75000.0, "ONLINE_NETBANKING", "TXN_AANG_88392019", "REC-2026-001");
        p1.setNotes("Annual Hostel Fee - Full Payment");
        payments.put(1, p1);

        Payment p2 = new Payment(2, 2, 2, 50000.0, "UPI", "TXN_UPI_99482103", "REC-2026-002");
        p2.setNotes("First Installment Paid via UPI");
        payments.put(2, p2);

        // 6. Seed Complaints
        Complaint c1 = new Complaint(1, "CMP-2026-0101", 1, "ROOM_MAINTENANCE", "Ceiling Fan Clicking Noise", "The ceiling fan in Room A-101 makes continuous clicking sounds at speed 3 and 4.", "MEDIUM");
        c1.setStudentName("Aarav Sharma");
        c1.setStudentUsn("1AG22CS045");
        c1.setRoomNumber("A-101");
        c1.setStatus("IN_PROGRESS");
        c1.addResponse(new ComplaintResponse(1, 1, 1, "Dr. Rajeshwar Sharma", "Electrician assigned. Inspection scheduled for Monday afternoon."));
        complaints.put(1, c1);

        Complaint c2 = new Complaint(2, "CMP-2026-0102", 1, "WIFI", "Intermittent Wi-Fi signal in A Block", "Signal drops periodically during evening study hours (9pm to 11pm).", "HIGH");
        c2.setStudentName("Aarav Sharma");
        c2.setStudentUsn("1AG22CS045");
        c2.setRoomNumber("A-101");
        c2.setStatus("RESOLVED");
        c2.setResolvedDate(LocalDateTime.now().minusDays(3));
        c2.addResponse(new ComplaintResponse(2, 2, 2, "Mrs. Sunita Verma", "New Wi-Fi access point installed in Floor 1 corridor. Issue resolved."));
        complaints.put(2, c2);

        Complaint c3 = new Complaint(3, "CMP-2026-0103", 2, "PLUMBING", "Bathroom Faucet Slow Drip", "Faucet in Room A-102 bathroom has a slow drip even when fully closed.", "LOW");
        c3.setStudentName("Ananya Iyer");
        c3.setStudentUsn("1AG22IS018");
        c3.setRoomNumber("A-102");
        c3.setStatus("PENDING");
        complaints.put(3, c3);

        // 7. Seed Notices
        Notice n1 = new Notice(1, "Hostel Annual Cultural Night & Dinner Gathering", "We are delighted to announce the Annual Aangan Cultural Night on December 12th at the Central Amphitheatre. Music performances, special feast dinner, and awards ceremony.", "EVENT", "IMPORTANT", 1, "Dr. Rajeshwar Sharma", LocalDate.of(2026, 11, 20));
        Notice n2 = new Notice(2, "Planned Wi-Fi Maintenance & Fiber Upgrade", "Campus IT will carry out router firmware updates and fiber speed optimization on Saturday between 02:00 AM and 05:00 AM.", "MAINTENANCE", "NORMAL", 2, "Mrs. Sunita Verma", LocalDate.of(2026, 11, 19));
        Notice n3 = new Notice(3, "Semester End Mess Fee Settlement & Vacation Policy", "All resident students are requested to clear any pending semester mess dues before Dec 10th. Students staying during break must submit warden consent.", "MESS", "URGENT", 1, "Dr. Rajeshwar Sharma", LocalDate.of(2026, 11, 15));
        Notice n4 = new Notice(4, "Library and Common Study Hall Extended 24/7 Hours", "During examination season, the 2nd Floor Central Study Lounge will remain open 24/7 with tea/coffee dispensers active at night.", "GENERAL", "NORMAL", 1, "Dr. Rajeshwar Sharma", LocalDate.of(2026, 11, 10));

        notices.put(1, n1);
        notices.put(2, n2);
        notices.put(3, n3);
        notices.put(4, n4);

        // 8. Seed Attendance for Aarav Sharma (Student 1) for current month
        LocalDate today = LocalDate.of(2026, 11, 22);
        for (int day = 1; day <= 22; day++) {
            LocalDate d = LocalDate.of(2026, 11, day);
            String status = "PRESENT";
            String rem = "Biometric check-in " + (20 + (day % 2)) + ":" + (10 + (day * 2) % 45);
            if (day == 8 || day == 9) {
                status = "LEAVE";
                rem = "Weekend Home Visit Approved";
            } else if (day == 16) {
                status = "ABSENT";
                rem = "Unexcused absence";
            }
            AttendanceRecord rec = new AttendanceRecord(day, 1, d, status, rem);
            rec.setStudentName("Aarav Sharma");
            rec.setStudentUsn("1AG22CS045");
            attendance.put(day, rec);
        }
    }

    // Access methods
    public User findUserByUsernameOrEmail(String identifier) {
        for (User u : users.values()) {
            if (u.getUsername().equalsIgnoreCase(identifier) || u.getEmail().equalsIgnoreCase(identifier)) {
                return u;
            }
        }
        for (Student s : students.values()) {
            if (s.getUsn() != null && s.getUsn().equalsIgnoreCase(identifier)) {
                return s;
            }
        }
        return null;
    }

    public List<Student> getAllStudents() {
        return new ArrayList<>(students.values());
    }

    public Student getStudentById(int id) {
        return students.get(id);
    }

    public Student getStudentByUserId(int userId) {
        for (Student s : students.values()) {
            if (s.getId() == userId) return s;
        }
        return null;
    }

    public synchronized Student saveStudent(Student s) {
        if (s.getId() <= 0) {
            int newId = nextStudentId.incrementAndGet();
            s.setId(newId);
        }
        students.put(s.getId(), s);
        users.put(s.getId(), s);
        return s;
    }

    public synchronized boolean deleteStudent(int id) {
        Student s = students.remove(id);
        if (s != null) {
            users.remove(id);
            // Free bed in room if allocated
            if (s.getRoomId() != null && rooms.containsKey(s.getRoomId())) {
                Room r = rooms.get(s.getRoomId());
                r.setOccupiedBeds(Math.max(0, r.getOccupiedBeds() - 1));
            }
            return true;
        }
        return false;
    }

    public List<Room> getAllRooms() {
        return new ArrayList<>(rooms.values());
    }

    public Room getRoomById(int id) {
        return rooms.get(id);
    }

    public synchronized Room saveRoom(Room r) {
        if (r.getId() <= 0) {
            int newId = nextRoomId.incrementAndGet();
            r.setId(newId);
        }
        r.updateStatus();
        rooms.put(r.getId(), r);
        return r;
    }

    public synchronized boolean deleteRoom(int id) {
        Room r = rooms.get(id);
        if (r != null && r.getOccupiedBeds() > 0) {
            throw new IllegalStateException("Cannot delete room with active occupants. Please reallocate students first.");
        }
        return rooms.remove(id) != null;
    }

    public List<FeeRecord> getAllFeeRecords() {
        return new ArrayList<>(feeRecords.values());
    }

    public FeeRecord getFeeRecordByStudentId(int studentId) {
        for (FeeRecord f : feeRecords.values()) {
            if (f.getStudentId() == studentId) return f;
        }
        return null;
    }

    public synchronized Payment recordPayment(int studentId, double amount, String method, String notes) {
        FeeRecord fee = getFeeRecordByStudentId(studentId);
        if (fee == null) {
            throw new IllegalArgumentException("No fee record found for student ID " + studentId);
        }
        if (amount <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero.");
        }

        int payId = nextPaymentId.incrementAndGet();
        String txnRef = "TXN_" + System.currentTimeMillis();
        String recNo = "REC-2026-" + String.format("%03d", payId);

        Payment payment = new Payment(payId, fee.getId(), studentId, amount, method, txnRef, recNo);
        payment.setNotes(notes);
        payments.put(payId, payment);

        fee.setAmountPaid(fee.getAmountPaid() + amount);
        fee.updateStatus();

        return payment;
    }

    public List<Payment> getPaymentsByStudentId(int studentId) {
        return payments.values().stream()
                .filter(p -> p.getStudentId() == studentId)
                .sorted((a, b) -> b.getPaymentDate().compareTo(a.getPaymentDate()))
                .collect(Collectors.toList());
    }

    public List<AttendanceRecord> getAttendanceByStudent(int studentId) {
        return attendance.values().stream()
                .filter(a -> a.getStudentId() == studentId)
                .sorted(Comparator.comparing(AttendanceRecord::getDate))
                .collect(Collectors.toList());
    }

    public List<AttendanceRecord> getAttendanceByDate(LocalDate date) {
        return attendance.values().stream()
                .filter(a -> a.getDate().equals(date))
                .collect(Collectors.toList());
    }

    public synchronized AttendanceRecord markAttendance(int studentId, LocalDate date, String status, String remarks) {
        for (AttendanceRecord existing : attendance.values()) {
            if (existing.getStudentId() == studentId && existing.getDate().equals(date)) {
                existing.setStatus(status);
                existing.setRemarks(remarks);
                return existing;
            }
        }
        int id = nextAttendanceId.incrementAndGet();
        AttendanceRecord rec = new AttendanceRecord(id, studentId, date, status, remarks);
        Student s = students.get(studentId);
        if (s != null) {
            rec.setStudentName(s.getFullName());
            rec.setStudentUsn(s.getUsn());
        }
        attendance.put(id, rec);
        return rec;
    }

    public List<Complaint> getAllComplaints() {
        return complaints.values().stream()
                .sorted((a, b) -> b.getSubmissionDate().compareTo(a.getSubmissionDate()))
                .collect(Collectors.toList());
    }

    public List<Complaint> getComplaintsByStudent(int studentId) {
        return complaints.values().stream()
                .filter(c -> c.getStudentId() == studentId)
                .sorted((a, b) -> b.getSubmissionDate().compareTo(a.getSubmissionDate()))
                .collect(Collectors.toList());
    }

    public synchronized Complaint createComplaint(int studentId, String category, String title, String description, String priority) {
        int id = nextComplaintId.incrementAndGet();
        String code = "CMP-2026-" + String.format("%04d", id);
        Complaint c = new Complaint(id, code, studentId, category, title, description, priority);
        Student s = students.get(studentId);
        if (s != null) {
            c.setStudentName(s.getFullName());
            c.setStudentUsn(s.getUsn());
            c.setRoomNumber(s.getRoomNumber());
        }
        complaints.put(id, c);
        return c;
    }

    public synchronized Complaint updateComplaintStatus(int id, String status, String adminResponseText, int adminId, String adminName) {
        Complaint c = complaints.get(id);
        if (c != null) {
            c.setStatus(status);
            if ("RESOLVED".equalsIgnoreCase(status)) {
                c.setResolvedDate(LocalDateTime.now());
            }
            if (adminResponseText != null && !adminResponseText.trim().isEmpty()) {
                c.addResponse(new ComplaintResponse(c.getResponses().size() + 1, id, adminId, adminName, adminResponseText));
            }
        }
        return c;
    }

    public List<Notice> getAllNotices() {
        return notices.values().stream()
                .sorted((a, b) -> b.getPublishedDate().compareTo(a.getPublishedDate()))
                .collect(Collectors.toList());
    }

    public synchronized Notice saveNotice(Notice n) {
        if (n.getId() <= 0) {
            n.setId(nextNoticeId.incrementAndGet());
        }
        notices.put(n.getId(), n);
        return n;
    }

    public synchronized boolean deleteNotice(int id) {
        return notices.remove(id) != null;
    }
}
