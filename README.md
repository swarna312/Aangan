# AANGAN – Complete Hostel Management Platform
> *"A Better Place to Call Home."*

A premium-quality, fully functional boutique hostel management platform designed for modern student living and collegiate accommodation operations.

---

## 1. Brand Identity & Design Direction

- **Deep Burgundy**: `#641D32` *(Signature Brand Color)*
- **Dark Wine**: `#421321` *(Deep Contrast & Accents)*
- **Rich Burgundy**: `#7B2943` *(Gradients & Highlights)*
- **Pure White**: `#FFFFFF` *(Cards & Surfaces)*
- **Warm Ivory**: `#F8F4F0` *(Primary Background)*
- **Muted Rose**: `#E9D5D9` *(Soft Borders & Dividers)*
- **Soft Gold**: `#C6A16B` *(Premium Badges & Monograms)*
- **Text Charcoal**: `#292326` *(Readable Content)*
- **Subtle Grey**: `#777177` *(Secondary Metadata)*

**Typography**:
- Headings: *Playfair Display* (Editorial boutique hospitality serif)
- Body & Dashboard UI: *DM Sans* (Clean, legible sans-serif)

---

## 2. System Architecture & Features

### A. Public Landing Page (`index.html`)
- **Sticky Glassmorphic Navigation Bar**: Transparent on hero, turns solid white with blur and subtle shadow on scroll.
- **Atmospheric Photographic Hero Section**: Warm student accommodation bedroom photograph, dark overlay, badge `"WELCOME TO AANGAN"`, heading `"A Better Place to Call Home."`, and scroll indicator.
- **Introduction & Collage**: `"More Than Just a Place to Stay"`, multi-layered visual collage, and 3 pillar highlights.
- **8 Photographic Facility Cards**: Comfortable Rooms, Study Spaces, Dining Facilities, Common Lounge, Wi-Fi Connectivity, Laundry Facilities, Security & Support, and Recreational Spaces.
- **Why Choose AANGAN**: 6 core advantages with numbered editorial typography.
- **Interactive Photo Gallery with Lightbox**: Masonry-style grid with image enlarge modal, captions, and close handlers.
- **Student Experience (Testimonials)**: Verified student cards with course details.
- **Footer**: Brand statement, quick links, emergency office details.

### B. Dedicated Authentication (`login.html`, `student-login.html`, `admin-login.html`)
- **Portal Selector (`login.html`)**: High-contrast split cards for Student Portal vs Admin Portal.
- **Student Login (`student-login.html`)**: USN or email input, password with show/hide toggle, remember me, quick demo pre-fill button (`1AG22CS045` / `student123`).
- **Admin Login (`admin-login.html`)**: Admin ID input, password toggle, quick demo pre-fill button (`admin` / `admin123`).
- **Route Guards (`js/auth.js`)**: Enforces authentication and prevents unauthorized cross-role access between student and admin dashboards.

### C. Student Portal (`student/`)
- **Dashboard (`dashboard.html`)**: Personalized greeting, 4 stat summary cards, quick action buttons, live circular updates, and warden helpline widget.
- **My Profile (`profile.html`)**: Complete scholar profile, room assignment, academic details, and editable contact info modal.
- **Room Details (`room.html`)**: Floor info, room type, visual bed allocation (indicating user's bed vs roommate's bed), roommates cards, and amenities tags.
- **Fee Details & Payment Simulator (`fees.html`)**: Total fee, paid amount, balance dues, payment progress bar, transaction history ledger, and **Demo Payment Simulator** generating verified printable receipts.
- **Attendance Tracker (`attendance.html`)**: Monthly biometric attendance calendar (color-coded Present, Absent, and Approved Leave dots), total working days, and exam eligibility percentage.
- **Complaints & Maintenance (`complaints.html`)**: Ticket submission form with category selection (Plumbing, Electrical, Cleaning, Wi-Fi, Food, Room), priority tags, and timeline tracking with official Warden responses.
- **Notices & Bulletins (`notices.html`)**: Priority-coded announcements from the administration.
- **Help & Support (`support.html`)**: Emergency hotlines, interactive FAQs accordion, and direct message dispatch form.

### D. Admin & Warden Portal (`admin/`)
- **Dashboard Overview (`dashboard.html`)**: Live statistics (Total Students, Total Rooms, Occupancy, Vacant Beds, Fee Revenue, Pending Dues, Open Complaints), **Interactive Donut Occupancy Chart**, **Monthly Revenue Bar Chart**, and quick triage tables.
- **Student Management CRUD (`students.html`)**: Search by name/USN, filter by department and study year, register new student modal with validation, edit student, and delete student (with bed vacancy release).
- **Room Management & Allocation (`rooms.html`)**: Visual room inventory grid with color-coded status (Green: Available, Gold: Partially Occupied, Burgundy: Full), bed capacity meters, "+ Add New Room" modal, and **Bed Allocation Modal** with capacity enforcement.
- **Fee Management (`fees.html`)**: Comprehensive financial ledger, payment status filters (`PAID`, `PENDING`, `OVERDUE`), and **Record Offline Payment** modal.
- **Daily Attendance Recorder (`attendance.html`)**: Date picker, student roster with individual `Present` / `Absent` / `On Leave` quick toggles, and **Mark All Present** batch action.
- **Complaint Triage (`complaints.html`)**: Review student tickets, update status to `IN_PROGRESS` or `RESOLVED`, and post official administrative responses.
- **Notices Publisher (`notices.html`)**: Compose and broadcast notices with category and priority tags immediately to all student portals.
- **Hostel Settings (`settings.html`)**: Configure curfew lock times, warden contacts, caution deposits, and attendance requirements.

---

## 3. Java Backend & OOP Architecture

The Java backend is designed with pure Object-Oriented Principles:

```
backend/
├── src/
│   └── com/
│       └── aangan/
│           ├── model/
│           │   ├── User.java                (Abstract base class demonstrating Abstraction & Encapsulation)
│           │   ├── Student.java             (Extends User - Demonstrating Inheritance & Polymorphism)
│           │   ├── Admin.java               (Extends User - Demonstrating Inheritance & Polymorphism)
│           │   ├── Room.java                (Encapsulated Room entity with capacity validation)
│           │   ├── RoomAllocation.java      (Bed allocation relationship entity)
│           │   ├── FeeRecord.java           (Fee financial ledger entity)
│           │   ├── Payment.java             (Payment transaction model)
│           │   ├── AttendanceRecord.java    (Daily attendance model)
│           │   ├── Complaint.java           (Maintenance ticket model)
│           │   ├── ComplaintResponse.java   (Admin response model)
│           │   └── Notice.java              (Bulletin model)
│           ├── service/
│           │   ├── HostelService.java       (Base Interface)
│           │   ├── AuthenticationService.java & AuthenticationServiceImpl.java
│           │   ├── StudentService.java & StudentServiceImpl.java
│           │   ├── RoomService.java & RoomServiceImpl.java
│           │   ├── FeeService.java & FeeServiceImpl.java
│           │   ├── ComplaintService.java & ComplaintServiceImpl.java
│           │   └── NoticeService.java & NoticeServiceImpl.java
│           ├── dao/
│           │   ├── DatabaseConfig.java      (MySQL JDBC Configuration)
│           │   └── DataRepository.java      (Thread-safe Data Access Object with seed store)
│           └── server/
│               └── AanganServer.java        (Native Java HTTP Server & REST API on port 8080)
├── bin/                                     (Compiled Java bytecode classes)
├── build.bat                                (Batch compilation script)
└── run.bat                                  (Batch server execution script)
```

### OOPS Concepts Implemented:
1. **Encapsulation**: Private fields across all models with getters, setters, and internal state invariants (e.g. room occupancy cannot exceed capacity, balance cannot be negative).
2. **Inheritance**: `Student` and `Admin` inherit from abstract `User`.
3. **Polymorphism**: `getDisplayName()`, `getRoleBadge()`, and `hasAdminPrivileges()` overridden across roles.
4. **Abstraction**: High-level business contracts defined in `HostelService`, `StudentService`, `RoomService`, `FeeService`, and `ComplaintService`.
5. **Separation of Concerns**: Modular split between Models, Services, DAOs, Server, and Frontend client.

---

## 4. MySQL Database Schema (`database/schema.sql`)

Includes complete relational tables with foreign keys and cascade rules:
- `users`: Base authentication table
- `students`: Student details linked to `users(id)` and `rooms(id)`
- `admins`: Administrative credentials and designations
- `rooms`: Room inventory with capacity constraints
- `room_allocations`: Historic and current bed allocations
- `fee_records`: Semester fee structures and balance calculations
- `payments`: Financial ledger and transaction logs
- `attendance`: Daily roll-call entries (composite unique key on student & date)
- `complaints`: Maintenance tickets with priority and category enums
- `complaint_responses`: Official admin replies linked to tickets
- `notices`: Bulletin announcements with priority and category enums

---

## 5. How to Run & Demonstrate

### Option A: Direct Web Preview (Interactive Demo Mode)
You can directly open `index.html` in any web browser!
- All frontend features, modals, local storage data persistence, room allocations, simulated payment receipt generation, complaint tracking, and attendance marking work 100% interactively without requiring any external tools to be installed.
- Notice the **"System Mode: Interactive Demo Mode"** badge in the dashboard topbar.

### Option B: Running the Java REST Backend
1. Open terminal in the project directory:
   ```cmd
   cd backend
   build.bat
   run.bat
   ```
2. The server starts at `http://localhost:8080/`.
3. When you open the website, the topbar will automatically switch to **"🟢 Java Backend: Connected (MySQL/REST)"**!

---

## 6. Demo Credentials for Evaluation

| Role | Username / Identifier | Password | Name |
| :--- | :--- | :--- | :--- |
| **Student** | `1AG22CS045` *(or `aarav.sharma@aangan.edu.in`)* | `student123` | Aarav Sharma (Room A-101) |
| **Admin** | `admin` *(or `admin@aangan.edu.in`)* | `admin123` | Dr. Rajeshwar Sharma (Chief Warden) |

*(Quick "Auto-fill Demo Credentials" buttons are provided on both login pages for effortless presentation).*
