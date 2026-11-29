-- ==========================================================
-- AANGAN HOSTEL MANAGEMENT SYSTEM - DATABASE SCHEMA
-- Target Database: MySQL 8.0+
-- Database Name: aangan_db
-- ==========================================================

DROP DATABASE IF EXISTS aangan_db;
CREATE DATABASE aangan_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aangan_db;

-- 1. USERS TABLE (Base authentication and common user fields)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('STUDENT', 'ADMIN', 'WARDEN') NOT NULL DEFAULT 'STUDENT',
    status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    avatar_url VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. ROOMS TABLE
CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    floor_number INT NOT NULL,
    room_type ENUM('SINGLE', 'DOUBLE', 'TRIPLE', 'FOUR_SHARING') NOT NULL,
    capacity INT NOT NULL,
    occupied_beds INT NOT NULL DEFAULT 0,
    base_fee DECIMAL(10, 2) NOT NULL,
    status ENUM('AVAILABLE', 'PARTIALLY_OCCUPIED', 'FULL', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
    amenities TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_occupancy CHECK (occupied_beds <= capacity AND occupied_beds >= 0)
) ENGINE=InnoDB;

-- 3. STUDENTS TABLE (Inherits from users conceptually via user_id)
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    usn VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    department VARCHAR(100) NOT NULL,
    course VARCHAR(100) NOT NULL,
    year_of_study INT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    gender ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    address TEXT NOT NULL,
    guardian_name VARCHAR(150) NOT NULL,
    guardian_phone VARCHAR(20) NOT NULL,
    room_id INT DEFAULT NULL,
    bed_number INT DEFAULT NULL,
    admission_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 4. ADMINS TABLE (Inherits from users conceptually via user_id)
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    admin_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    department VARCHAR(100) DEFAULT 'Hostel Administration',
    phone VARCHAR(20) NOT NULL,
    permissions JSON DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. ROOM ALLOCATIONS TABLE (Historical and current allocations)
CREATE TABLE room_allocations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    room_id INT NOT NULL,
    bed_number INT NOT NULL,
    allocated_date DATE NOT NULL,
    vacated_date DATE DEFAULT NULL,
    status ENUM('ACTIVE', 'TRANSFERRED', 'VACATED') NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. FEE RECORDS TABLE
CREATE TABLE fee_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    semester INT NOT NULL,
    total_fee DECIMAL(10, 2) NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    balance DECIMAL(10, 2) GENERATED ALWAYS AS (total_fee - amount_paid) STORED,
    due_date DATE NOT NULL,
    status ENUM('PAID', 'PENDING', 'OVERDUE') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. PAYMENTS TABLE
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fee_record_id INT NOT NULL,
    student_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('ONLINE_NETBANKING', 'UPI', 'CREDIT_DEBIT_CARD', 'CASH', 'DEMO_SIMULATION') NOT NULL,
    transaction_ref VARCHAR(100) NOT NULL UNIQUE,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    status ENUM('SUCCESS', 'FAILED', 'PENDING') NOT NULL DEFAULT 'SUCCESS',
    notes TEXT DEFAULT NULL,
    FOREIGN KEY (fee_record_id) REFERENCES fee_records(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. ATTENDANCE TABLE
CREATE TABLE attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    date DATE NOT NULL,
    status ENUM('PRESENT', 'ABSENT', 'LEAVE', 'HOLIDAY') NOT NULL DEFAULT 'PRESENT',
    remarks VARCHAR(255) DEFAULT NULL,
    recorded_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_student_date (student_id, date),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 9. COMPLAINTS TABLE
CREATE TABLE complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_code VARCHAR(30) NOT NULL UNIQUE,
    student_id INT NOT NULL,
    category ENUM('ROOM_MAINTENANCE', 'PLUMBING', 'ELECTRICAL', 'CLEANING', 'FOOD', 'WIFI', 'OTHER') NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') NOT NULL DEFAULT 'MEDIUM',
    status ENUM('SUBMITTED', 'PENDING', 'IN_PROGRESS', 'RESOLVED') NOT NULL DEFAULT 'SUBMITTED',
    attachment_url VARCHAR(255) DEFAULT NULL,
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_date TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. COMPLAINT RESPONSES TABLE
CREATE TABLE complaint_responses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    admin_id INT NOT NULL,
    response_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. NOTICES TABLE
CREATE TABLE notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category ENUM('GENERAL', 'MAINTENANCE', 'EVENT', 'MESS', 'EXAMINATION', 'URGENT') NOT NULL DEFAULT 'GENERAL',
    priority ENUM('NORMAL', 'IMPORTANT', 'URGENT') NOT NULL DEFAULT 'NORMAL',
    published_by INT NOT NULL,
    published_date DATE NOT NULL,
    expiry_date DATE DEFAULT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (published_by) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ==========================================================
-- SEED DATA (INITIAL DATA FOR DEMONSTRATION & TESTING)
-- ==========================================================

-- Insert Admin User (Password is 'admin123' for demonstration)
INSERT INTO users (id, username, email, password_hash, role, status) VALUES
(1, 'admin', 'admin@aangan.edu.in', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'ADMIN', 'ACTIVE'),
(2, 'warden_sharma', 'warden@aangan.edu.in', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'ADMIN', 'ACTIVE');

INSERT INTO admins (user_id, admin_code, full_name, designation, department, phone) VALUES
(1, 'ADM-001', 'Dr. Rajeshwar Sharma', 'Chief Warden & Hostel Superintendent', 'Hostel Administration', '+91 98765 43210'),
(2, 'ADM-002', 'Mrs. Sunita Verma', 'Assistant Warden (Block A & B)', 'Student Affairs', '+91 98765 43211');

-- Insert Rooms
INSERT INTO rooms (id, room_number, floor_number, room_type, capacity, occupied_beds, base_fee, status, amenities) VALUES
(1, 'A-101', 1, 'DOUBLE', 2, 2, 75000.00, 'FULL', 'Attached Bath, Study Balcony, High-Speed Wi-Fi, Air Cooler'),
(2, 'A-102', 1, 'DOUBLE', 2, 1, 75000.00, 'PARTIALLY_OCCUPIED', 'Attached Bath, Study Balcony, High-Speed Wi-Fi'),
(3, 'A-103', 1, 'SINGLE', 1, 1, 95000.00, 'FULL', 'Attached Bath, AC, Ergonomic Study Table, Garden View'),
(4, 'B-201', 2, 'TRIPLE', 3, 2, 60000.00, 'PARTIALLY_OCCUPIED', 'Spacious Wardrobes, Shared Bath, Study Desks'),
(5, 'B-202', 2, 'DOUBLE', 2, 0, 75000.00, 'AVAILABLE', 'Corner Room, Ample Sunlight, Wi-Fi 6'),
(6, 'B-203', 2, 'FOUR_SHARING', 4, 3, 50000.00, 'PARTIALLY_OCCUPIED', 'Bunk Beds, Individual Lockers, Large Study Area'),
(7, 'C-301', 3, 'SINGLE', 1, 0, 95000.00, 'AVAILABLE', 'Private Balcony, Quiet Zone, AC, Bookshelf'),
(8, 'C-302', 3, 'DOUBLE', 2, 0, 75000.00, 'AVAILABLE', 'Spacious Balcony, Mountain View, Study Lamps');

-- Insert Students (Passwords are 'student123' for demonstration)
INSERT INTO users (id, username, email, password_hash, role, status) VALUES
(3, 'aarav.sharma', 'aarav.sharma@aangan.edu.in', '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'STUDENT', 'ACTIVE'),
(4, 'ananya.iyer', 'ananya.iyer@aangan.edu.in', '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'STUDENT', 'ACTIVE'),
(5, 'rohan.patel', 'rohan.patel@aangan.edu.in', '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'STUDENT', 'ACTIVE'),
(6, 'priya.nair', 'priya.nair@aangan.edu.in', '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', 'STUDENT', 'ACTIVE');

INSERT INTO students (id, user_id, usn, full_name, department, course, year_of_study, phone, gender, address, guardian_name, guardian_phone, room_id, bed_number, admission_date) VALUES
(1, 3, '1AG22CS045', 'Aarav Sharma', 'Computer Science & Engineering', 'B.Tech CSE', 3, '+91 98451 12345', 'MALE', 'Flat 402, Green Glen Layout, Bellandur, Bengaluru', 'Mahesh Sharma', '+91 98451 98765', 1, 1, '2023-08-10'),
(2, 4, '1AG22IS018', 'Ananya Iyer', 'Information Science & Engineering', 'B.Tech ISE', 3, '+91 97412 34567', 'FEMALE', 'House 14, 2nd Main, Malleshwaram, Bengaluru', 'Venkatesh Iyer', '+91 97412 99887', 2, 1, '2023-08-12'),
(3, 5, '1AG23EC089', 'Rohan Patel', 'Electronics & Communication', 'B.Tech ECE', 2, '+91 91234 56789', 'MALE', 'Plot 88, Sunrise Enclave, Surat, Gujarat', 'Kirit Patel', '+91 91234 99001', 1, 2, '2024-08-05'),
(4, 6, '1AG21ME034', 'Priya Nair', 'Mechanical Engineering', 'B.Tech ME', 4, '+91 96325 87410', 'FEMALE', 'C-12, Palm Meadows, Whitefield, Bengaluru', 'Radhakrishnan Nair', '+91 96325 11223', 3, 1, '2022-08-15');

-- Insert Room Allocations
INSERT INTO room_allocations (student_id, room_id, bed_number, allocated_date, status) VALUES
(1, 1, 1, '2023-08-10', 'ACTIVE'),
(2, 2, 1, '2023-08-12', 'ACTIVE'),
(3, 1, 2, '2024-08-05', 'ACTIVE'),
(4, 3, 1, '2022-08-15', 'ACTIVE');

-- Insert Fee Records
INSERT INTO fee_records (student_id, academic_year, semester, total_fee, amount_paid, due_date, status) VALUES
(1, '2026-2027', 5, 75000.00, 75000.00, '2026-09-30', 'PAID'),
(2, '2026-2027', 5, 75000.00, 50000.00, '2026-12-15', 'PENDING'),
(3, '2026-2027', 3, 75000.00, 75000.00, '2026-09-30', 'PAID'),
(4, '2026-2027', 7, 95000.00, 45000.00, '2026-11-15', 'OVERDUE');

-- Insert Payments
INSERT INTO payments (fee_record_id, student_id, amount, payment_method, transaction_ref, receipt_number, status, notes) VALUES
(1, 1, 75000.00, 'ONLINE_NETBANKING', 'TXN_AANG_88392019', 'REC-2026-001', 'SUCCESS', 'Annual Hostel Fee - Full Payment'),
(2, 2, 50000.00, 'UPI', 'TXN_UPI_99482103', 'REC-2026-002', 'SUCCESS', 'First Installment Paid via GPay'),
(3, 3, 75000.00, 'CREDIT_DEBIT_CARD', 'TXN_CARD_77182934', 'REC-2026-003', 'SUCCESS', 'Annual Hostel Fee - Full Payment'),
(4, 4, 45000.00, 'ONLINE_NETBANKING', 'TXN_NET_66281902', 'REC-2026-004', 'SUCCESS', 'Semester Fee Installment 1');

-- Insert Complaints
INSERT INTO complaints (complaint_code, student_id, category, title, description, priority, status, submission_date) VALUES
('CMP-2026-0101', 1, 'ROOM_MAINTENANCE', 'Ceiling Fan Making Clicking Sound', 'The ceiling fan in Room A-101 has developed a persistent metallic clicking sound at speed 3 and 4.', 'MEDIUM', 'IN_PROGRESS', '2026-11-18 10:30:00'),
('CMP-2026-0102', 1, 'WIFI', 'Intermittent Wi-Fi signal in A Block East Wing', 'Wi-Fi connection drops frequently around 9:00 PM to 11:00 PM during study hours.', 'HIGH', 'RESOLVED', '2026-11-10 14:15:00'),
('CMP-2026-0103', 2, 'PLUMBING', 'Bathroom Faucet Slow Drip', 'Faucet in Room A-102 bathroom is continuously dripping water even when fully tightened.', 'LOW', 'PENDING', '2026-11-20 09:00:00'),
('CMP-2026-0104', 3, 'CLEANING', 'Balcony Dust Cleaning Request', 'Post-monsoon cleaning needed on balcony sliding glass rails.', 'LOW', 'RESOLVED', '2026-11-05 11:00:00');

-- Insert Complaint Responses
INSERT INTO complaint_responses (complaint_id, admin_id, response_text, created_at) VALUES
(1, 1, 'Hostel electrician has been notified. Inspection scheduled for Monday afternoon 2:00 PM.', '2026-11-19 11:00:00'),
(2, 2, 'IT Infrastructure team replaced the Access Point on Floor 1. Bandwidth re-tested successfully at 150 Mbps.', '2026-11-12 16:45:00');

-- Insert Notices
INSERT INTO notices (title, description, category, priority, published_by, published_date, expiry_date, is_active) VALUES
('Hostel Annual Cultural Night & Dinner Gathering', 'We are delighted to announce the Annual Aangan Cultural Night on December 12th at the Central Amphitheatre. Music performances, special feast dinner, and awards ceremony. Register your performance at the office.', 'EVENT', 'IMPORTANT', 1, '2026-11-20', '2026-12-13', TRUE),
('Planned Wi-Fi Maintenance & Fiber Upgrade', 'Campus IT will carry out router firmware updates and fiber speed optimization on Saturday, Nov 29, between 02:00 AM and 05:00 AM. Internet access may experience brief intermittent pauses.', 'MAINTENANCE', 'NORMAL', 2, '2026-11-19', '2026-11-30', TRUE),
('Semester End Mess Fee Settlement & Vacation Policy', 'All resident students are requested to clear any pending semester mess and utility dues before Dec 10th. Students staying during the winter break must submit the official Warden permission form.', 'MESS', 'URGENT', 1, '2026-11-15', '2026-12-10', TRUE),
('Library and Common Study Hall Extended Hours', 'During the upcoming examination month, the 2nd Floor Central Study Lounge will remain open 24/7 with tea/coffee dispensers active from 11:00 PM to 04:00 AM.', 'GENERAL', 'NORMAL', 1, '2026-11-10', '2026-12-25', TRUE);

-- Insert Sample Attendance for November 2026
INSERT INTO attendance (student_id, date, status, remarks) VALUES
(1, '2026-11-01', 'PRESENT', 'Biometric Check-in 20:45'),
(1, '2026-11-02', 'PRESENT', 'Biometric Check-in 21:00'),
(1, '2026-11-03', 'PRESENT', 'Biometric Check-in 20:30'),
(1, '2026-11-04', 'PRESENT', 'Biometric Check-in 21:10'),
(1, '2026-11-05', 'PRESENT', 'Biometric Check-in 20:55'),
(1, '2026-11-06', 'PRESENT', 'Biometric Check-in 21:00'),
(1, '2026-11-07', 'PRESENT', 'Biometric Check-in 21:15'),
(1, '2026-11-08', 'LEAVE', 'Weekend Home Visit Approved'),
(1, '2026-11-09', 'LEAVE', 'Weekend Home Visit Approved'),
(1, '2026-11-10', 'PRESENT', 'Biometric Check-in 20:40'),
(1, '2026-11-11', 'PRESENT', 'Biometric Check-in 20:50'),
(1, '2026-11-12', 'PRESENT', 'Biometric Check-in 21:05'),
(1, '2026-11-13', 'PRESENT', 'Biometric Check-in 20:35'),
(1, '2026-11-14', 'PRESENT', 'Biometric Check-in 21:20'),
(1, '2026-11-15', 'PRESENT', 'Biometric Check-in 20:45'),
(1, '2026-11-16', 'ABSENT', 'Unreported Late Entry'),
(1, '2026-11-17', 'PRESENT', 'Biometric Check-in 20:50'),
(1, '2026-11-18', 'PRESENT', 'Biometric Check-in 21:00'),
(1, '2026-11-19', 'PRESENT', 'Biometric Check-in 20:40'),
(1, '2026-11-20', 'PRESENT', 'Biometric Check-in 21:10'),
(1, '2026-11-21', 'PRESENT', 'Biometric Check-in 20:55'),
(1, '2026-11-22', 'PRESENT', 'Biometric Check-in 21:05');
