/**
 * AANGAN - Admin Portal Controller
 * Manages views for Dashboard Analytics, Students CRUD, Rooms Visual Grid & Allocation,
 * Fee Management, Attendance Marking, Complaint Triage, and Notice Publishing.
 */

class AdminPortalController {
    constructor() {
        this.currentUser = window.aanganAuth.getCurrentUser();
    }

    init() {
        if (!window.aanganAuth.requireAuth("ADMIN")) return;
        this.setupNavigation();
        this.renderActivePage();
    }

    setupNavigation() {
        const toggleBtn = document.querySelector(".mobile-menu-btn");
        const sidebar = document.querySelector(".app-sidebar");
        if (toggleBtn && sidebar) {
            toggleBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
        }
    }

    showToast(message, type = "info") {
        let container = document.getElementById("toastContainer");
        if (!container) {
            container = document.createElement("div");
            container.id = "toastContainer";
            document.body.appendChild(container);
        }
        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span> <div>${message}</div>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    renderActivePage() {
        const path = window.location.pathname.toLowerCase();

        // DOM-element check first (100% reliable across Vercel cleanUrls, rewrite rules, and direct links)
        if (document.getElementById("studentsTableBody") || path.includes("students")) {
            this.initStudents();
        } else if (document.getElementById("adminRoomsVisualGrid") || path.includes("rooms")) {
            this.initRooms();
        } else if (document.getElementById("adminFeeLedgerTbody") || path.includes("fees")) {
            this.initFees();
        } else if (document.getElementById("attendanceTableBody") || path.includes("attendance")) {
            this.initAttendance();
        } else if (document.getElementById("complaintsContainer") || path.includes("complaints")) {
            this.initComplaints();
        } else if (document.getElementById("adminNoticesList") || path.includes("notices")) {
            this.initNotices();
        } else if (document.getElementById("hostelSettingsForm") || path.includes("settings")) {
            this.initSettings();
        } else if (document.getElementById("adminStatStudents") || path.includes("dashboard")) {
            this.initDashboard();
        }
    }

    // --- Admin Dashboard View ---
    async initDashboard() {
        const stats = await window.aanganApi.getAdminStats();

        const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setEl("adminStatStudents", stats.totalStudents);
        setEl("adminStatRooms", `${stats.totalRooms} Rooms`);
        setEl("adminStatOccupancy", `${stats.occupiedBeds} / ${stats.totalCapacity}`);
        setEl("adminStatAvailableBeds", stats.availableBeds);
        setEl("adminStatFeeCollected", `₹${stats.totalFeeCollected.toLocaleString()}`);
        setEl("adminStatFeePending", `₹${stats.totalFeePending.toLocaleString()}`);
        setEl("adminStatComplaints", stats.openComplaints);

        // Donut Occupancy Percentage & Dynamic SVG Arch
        const occRate = stats.totalCapacity > 0 ? Math.round((stats.occupiedBeds / stats.totalCapacity) * 100) : 0;
        const donutPct = document.getElementById("donutOccupancyPct");
        if (donutPct) donutPct.textContent = `${occRate}%`;

        // Update Legend Counters
        const legOcc = document.getElementById("legendOccupiedBeds");
        if (legOcc) legOcc.textContent = `${stats.occupiedBeds} Beds`;
        const legAvail = document.getElementById("legendAvailableBeds");
        if (legAvail) legAvail.textContent = `${stats.availableBeds} Beds`;
        const legTot = document.getElementById("legendTotalBeds");
        if (legTot) legTot.textContent = `${stats.totalCapacity} Total`;

        // Circumference of r=62 is 2 * PI * 62 = ~389.5
        const donutSvgOcc = document.getElementById("donutSvgOccupied");
        if (donutSvgOcc) {
            const circ = 389.5;
            const occDash = (occRate / 100) * circ;
            donutSvgOcc.setAttribute("stroke-dasharray", `${occDash} ${circ}`);
        }

        // Recent Students Table
        const store = window.aanganStore.data;
        const recentStudentsTbody = document.getElementById("recentStudentsTbody");
        if (recentStudentsTbody) {
            recentStudentsTbody.innerHTML = store.students.slice(0, 4).map(s => `
                <tr>
                    <td><strong>${s.fullName}</strong></td>
                    <td>${s.usn}</td>
                    <td>${s.department}</td>
                    <td><span class="badge badge-burgundy">${s.roomNumber || 'Not Allocated'}</span></td>
                    <td>${s.admissionDate}</td>
                </tr>
            `).join("");
        }

        // Recent Complaints Table
        const recentComplaintsTbody = document.getElementById("recentComplaintsTbody");
        if (recentComplaintsTbody) {
            recentComplaintsTbody.innerHTML = store.complaints.slice(0, 4).map(c => `
                <tr>
                    <td><code>${c.code}</code></td>
                    <td><strong>${c.studentName}</strong></td>
                    <td>${c.title}</td>
                    <td><span class="badge ${c.status === 'RESOLVED' ? 'badge-success' : c.status === 'IN_PROGRESS' ? 'badge-gold' : 'badge-warning'}">${c.status.replace('_', ' ')}</span></td>
                    <td>${c.submissionDate.split(" ")[0]}</td>
                </tr>
            `).join("");
        }
    }

    // --- Students Management View (CRUD) ---
    async initStudents() {
        const searchInput = document.getElementById("studentSearchInput");
        const deptFilter = document.getElementById("studentDeptFilter");
        const yearFilter = document.getElementById("studentYearFilter");

        const renderTable = async () => {
            const query = searchInput ? searchInput.value : "";
            const dept = deptFilter ? deptFilter.value : "ALL";
            const year = yearFilter ? yearFilter.value : "";
            const students = await window.aanganApi.getStudents(query, dept, year);
            const store = window.aanganStore.data;

            const tbody = document.getElementById("studentsTableBody");
            if (!tbody) return;

            if (students.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--subtle-grey);">No student records found matching filters.</td></tr>`;
                return;
            }

            tbody.innerHTML = students.map(s => {
                const fee = store.feeRecords.find(f => f.studentId === s.id);
                const feeStatus = fee ? fee.status : "PENDING";
                return `
                    <tr>
                        <td>
                            <div style="font-weight:600; color:var(--burgundy-dark);">${s.fullName}</div>
                            <div style="font-size:0.78rem; color:var(--subtle-grey);">${s.email}</div>
                        </td>
                        <td><code>${s.usn}</code></td>
                        <td>${s.department} (Yr ${s.yearOfStudy})</td>
                        <td>${s.phone}</td>
                        <td>
                            <span class="badge ${s.roomNumber ? 'badge-burgundy' : 'badge-warning'}">
                                ${s.roomNumber ? `${s.roomNumber} (Bed ${s.bedNumber || 1})` : 'Unallocated'}
                            </span>
                        </td>
                        <td>
                            <span class="badge ${feeStatus === 'PAID' ? 'badge-success' : feeStatus === 'OVERDUE' ? 'badge-danger' : 'badge-warning'}">
                                ${feeStatus}
                            </span>
                        </td>
                        <td>
                            <div class="action-btn-group">
                                <button class="btn-icon edit-student-btn" data-id="${s.id}" title="Edit Student">✎</button>
                                <button class="btn-icon danger delete-student-btn" data-id="${s.id}" title="Delete Student">🗑</button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join("");

            // Attach listeners
            document.querySelectorAll(".edit-student-btn").forEach(btn => {
                btn.addEventListener("click", () => this.openEditStudentModal(btn.dataset.id));
            });
            document.querySelectorAll(".delete-student-btn").forEach(btn => {
                btn.addEventListener("click", () => this.handleDeleteStudent(btn.dataset.id));
            });
        };

        if (searchInput) searchInput.addEventListener("input", renderTable);
        if (deptFilter) deptFilter.addEventListener("change", renderTable);
        if (yearFilter) yearFilter.addEventListener("change", renderTable);

        // Add Student Modal Setup
        const addBtn = document.getElementById("openAddStudentModalBtn");
        const modal = document.getElementById("studentModal");
        const closeBtn = document.getElementById("closeStudentModal");
        const form = document.getElementById("studentForm");

        if (addBtn && modal) {
            addBtn.addEventListener("click", () => {
                if (form) form.reset();
                const hiddenId = document.getElementById("studentIdHidden");
                if (hiddenId) hiddenId.value = "";
                const titleEl = document.getElementById("studentModalTitle");
                if (titleEl) titleEl.textContent = "Register New Student";
                modal.classList.add("active");
                // Focus first input
                setTimeout(() => {
                    const firstInput = document.getElementById("studentNameInput");
                    if (firstInput) firstInput.focus();
                }, 50);
            });
        }
        if (closeBtn && modal) {
            closeBtn.addEventListener("click", () => modal.classList.remove("active"));
        }
        if (modal) {
            modal.addEventListener("click", (e) => {
                if (e.target === modal) modal.classList.remove("active");
            });
        }
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal && modal.classList.contains("active")) {
                modal.classList.remove("active");
            }
        });

        // Auto-open modal if requested via URL param (e.g. from dashboard button)
        if (window.location.search.includes("action=register") || window.location.hash === "#register") {
            if (addBtn) {
                setTimeout(() => addBtn.click(), 100);
            }
        }
        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const studentId = document.getElementById("studentIdHidden").value;
                const payload = {
                    id: studentId ? parseInt(studentId) : null,
                    fullName: document.getElementById("studentNameInput").value,
                    usn: document.getElementById("studentUsnInput").value,
                    email: document.getElementById("studentEmailInput").value,
                    phone: document.getElementById("studentPhoneInput").value,
                    department: document.getElementById("studentDeptSelect").value,
                    course: document.getElementById("studentCourseInput").value || "B.Tech",
                    yearOfStudy: parseInt(document.getElementById("studentYearSelect").value),
                    gender: document.getElementById("studentGenderSelect").value,
                    address: document.getElementById("studentAddressInput").value,
                    guardianName: document.getElementById("studentGuardianInput").value,
                    guardianPhone: document.getElementById("studentGuardianPhoneInput").value
                };

                const res = await window.aanganApi.saveStudent(payload);
                if (res.success) {
                    modal.classList.remove("active");
                    this.showToast(res.message, "success");
                    renderTable();
                }
            });
        }

        renderTable();
    }

    openEditStudentModal(studentId) {
        const student = window.aanganStore.data.students.find(s => s.id === parseInt(studentId));
        if (!student) return;

        const modal = document.getElementById("studentModal");
        document.getElementById("studentModalTitle").textContent = "Edit Student Profile";
        document.getElementById("studentIdHidden").value = student.id;
        document.getElementById("studentNameInput").value = student.fullName;
        document.getElementById("studentUsnInput").value = student.usn;
        document.getElementById("studentEmailInput").value = student.email;
        document.getElementById("studentPhoneInput").value = student.phone;
        document.getElementById("studentDeptSelect").value = student.department;
        document.getElementById("studentCourseInput").value = student.course;
        document.getElementById("studentYearSelect").value = student.yearOfStudy;
        document.getElementById("studentGenderSelect").value = student.gender;
        document.getElementById("studentAddressInput").value = student.address;
        document.getElementById("studentGuardianInput").value = student.guardianName;
        document.getElementById("studentGuardianPhoneInput").value = student.guardianPhone;

        modal.classList.add("active");
    }

    async handleDeleteStudent(studentId) {
        const student = window.aanganStore.data.students.find(s => s.id === parseInt(studentId));
        if (!student) return;

        if (confirm(`Are you sure you want to delete student "${student.fullName}" (${student.usn})? This will vacate their allocated bed.`)) {
            await window.aanganApi.deleteStudent(studentId);
            this.showToast("Student deleted and bed freed.", "info");
            this.initStudents();
        }
    }

    // --- Rooms Management View (Visual Grid & Allocation) ---
    async initRooms() {
        const rooms = await window.aanganApi.getRooms();
        const container = document.getElementById("adminRoomsVisualGrid");
        if (!container) return;

        container.innerHTML = rooms.map(r => {
            const occPct = r.capacity > 0 ? Math.round((r.occupiedBeds / r.capacity) * 100) : 0;
            const statusClass = r.status === "AVAILABLE" ? "status-available" : r.status === "PARTIALLY_OCCUPIED" ? "status-partial" : "status-full";
            const fillClass = r.status === "AVAILABLE" ? "green" : r.status === "PARTIALLY_OCCUPIED" ? "gold" : "burgundy";

            return `
                <div class="room-admin-card ${statusClass}">
                    <div>
                        <div class="room-card-top">
                            <div>
                                <div class="room-card-number">Room ${r.roomNumber}</div>
                                <div class="room-card-type">Floor ${r.floorNumber} • ${r.roomType.replace('_', ' ')}</div>
                            </div>
                            <span class="badge ${r.status === 'AVAILABLE' ? 'badge-success' : r.status === 'PARTIALLY_OCCUPIED' ? 'badge-gold' : 'badge-burgundy'}">
                                ${r.status.replace('_', ' ')}
                            </span>
                        </div>
                        <div class="occupancy-meter">
                            <div class="meter-labels">
                                <span>Occupancy:</span>
                                <strong>${r.occupiedBeds} / ${r.capacity} Beds</strong>
                            </div>
                            <div class="meter-track">
                                <div class="meter-fill ${fillClass}" style="width: ${occPct}%;"></div>
                            </div>
                        </div>
                        <p style="font-size:0.8rem; color:var(--subtle-grey);">${r.amenities}</p>
                        <p style="font-size:0.85rem; font-weight:700; color:var(--burgundy-dark); margin-top:6px;">₹${r.baseFee.toLocaleString()} / year</p>
                    </div>
                    <div class="room-card-actions">
                        ${r.occupiedBeds < r.capacity ? `
                            <button class="btn btn-secondary allocate-bed-btn" data-room-id="${r.id}" data-room-no="${r.roomNumber}" style="padding:6px 14px; font-size:0.8rem; flex:1;">
                                + Allocate Bed
                            </button>
                        ` : `
                            <button class="btn btn-secondary" disabled style="padding:6px 14px; font-size:0.8rem; flex:1; opacity:0.6; cursor:not-allowed;">
                                Full Capacity
                            </button>
                        `}
                    </div>
                </div>
            `;
        }).join("");

        // Bed Allocation Modal
        const allocateModal = document.getElementById("allocateBedModal");
        const closeAlloc = document.getElementById("closeAllocateModal");
        const allocForm = document.getElementById("allocateBedForm");

        document.querySelectorAll(".allocate-bed-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const roomId = btn.dataset.roomId;
                const roomNo = btn.dataset.roomNo;
                document.getElementById("allocRoomIdHidden").value = roomId;
                document.getElementById("allocRoomNumberDisplay").textContent = `Room ${roomNo}`;

                // Populate unallocated or all students into select
                const studentSelect = document.getElementById("allocStudentSelect");
                const students = window.aanganStore.data.students;
                studentSelect.innerHTML = students.map(s => `
                    <option value="${s.id}">${s.fullName} (${s.usn}) - Currently: ${s.roomNumber || 'None'}</option>
                `).join("");

                allocateModal.classList.add("active");
            });
        });

        if (closeAlloc && allocateModal) {
            closeAlloc.addEventListener("click", () => allocateModal.classList.remove("active"));
        }

        if (allocForm) {
            allocForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const roomId = document.getElementById("allocRoomIdHidden").value;
                const studentId = document.getElementById("allocStudentSelect").value;
                try {
                    await window.aanganApi.allocateBed(roomId, studentId);
                    allocateModal.classList.remove("active");
                    this.showToast("Bed successfully allocated to student!", "success");
                    this.initRooms();
                } catch (err) {
                    alert(err.message);
                }
            });
        }

        // Add Room Modal Setup
        const addRoomBtn = document.getElementById("openAddRoomModalBtn");
        const roomModal = document.getElementById("addRoomModal");
        const closeRoomModal = document.getElementById("closeAddRoomModal");
        const addRoomForm = document.getElementById("addRoomForm");

        if (addRoomBtn && roomModal) {
            addRoomBtn.addEventListener("click", () => roomModal.classList.add("active"));
        }
        if (closeRoomModal && roomModal) {
            closeRoomModal.addEventListener("click", () => roomModal.classList.remove("active"));
        }
        if (addRoomForm) {
            addRoomForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const roomData = {
                    roomNumber: document.getElementById("newRoomNumber").value,
                    floorNumber: document.getElementById("newRoomFloor").value,
                    roomType: document.getElementById("newRoomType").value,
                    capacity: document.getElementById("newRoomCapacity").value,
                    baseFee: document.getElementById("newRoomFee").value,
                    amenities: document.getElementById("newRoomAmenities").value
                };
                await window.aanganApi.saveRoom(roomData);
                roomModal.classList.remove("active");
                addRoomForm.reset();
                this.showToast("New room added to hostel inventory!", "success");
                this.initRooms();
            });
        }
    }

    // --- Fee Management View ---
    async initFees() {
        const fees = await window.aanganApi.getFeeRecords();
        const searchInput = document.getElementById("feeSearchInput");
        const statusFilter = document.getElementById("feeStatusFilter");

        const renderTable = () => {
            const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
            const status = statusFilter ? statusFilter.value : "ALL";

            let filtered = fees;
            if (q) {
                filtered = filtered.filter(f => f.studentName.toLowerCase().includes(q) || f.studentUsn.toLowerCase().includes(q));
            }
            if (status !== "ALL") {
                filtered = filtered.filter(f => f.status === status);
            }

            const tbody = document.getElementById("feesTableBody");
            if (!tbody) return;

            tbody.innerHTML = filtered.map(f => `
                <tr>
                    <td><strong>${f.studentName}</strong></td>
                    <td><code>${f.studentUsn}</code></td>
                    <td>₹${f.totalFee.toLocaleString()}</td>
                    <td>₹${f.amountPaid.toLocaleString()}</td>
                    <td style="font-weight:700; color: ${f.balance > 0 ? 'var(--status-amber)' : 'var(--status-green)'};">
                        ₹${f.balance.toLocaleString()}
                    </td>
                    <td>${f.dueDate}</td>
                    <td><span class="badge ${f.status === 'PAID' ? 'badge-success' : f.status === 'OVERDUE' ? 'badge-danger' : 'badge-warning'}">${f.status}</span></td>
                    <td>
                        ${f.balance > 0 ? `
                            <button class="btn btn-secondary record-payment-btn" data-student-id="${f.studentId}" data-name="${f.studentName}" data-balance="${f.balance}" style="padding:4px 10px; font-size:0.8rem;">
                                Record Payment
                            </button>
                        ` : `
                            <span style="font-size:0.8rem; color:var(--status-green);">✓ Settled</span>
                        `}
                    </td>
                </tr>
            `).join("");

            document.querySelectorAll(".record-payment-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    const studentId = btn.dataset.studentId;
                    const name = btn.dataset.name;
                    const balance = btn.dataset.balance;
                    
                    document.getElementById("recStudentIdHidden").value = studentId;
                    document.getElementById("recStudentNameDisplay").textContent = name;
                    document.getElementById("recAmountInput").value = balance;
                    document.getElementById("recordPaymentModal").classList.add("active");
                });
            });
        };

        if (searchInput) searchInput.addEventListener("input", renderTable);
        if (statusFilter) statusFilter.addEventListener("change", renderTable);

        // Record payment modal
        const payModal = document.getElementById("recordPaymentModal");
        const closePayModal = document.getElementById("closeRecordPaymentModal");
        const payForm = document.getElementById("adminPaymentForm");

        if (closePayModal && payModal) {
            closePayModal.addEventListener("click", () => payModal.classList.remove("active"));
        }
        if (payForm) {
            payForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const studentId = document.getElementById("recStudentIdHidden").value;
                const amt = document.getElementById("recAmountInput").value;
                const method = document.getElementById("recMethodSelect").value;
                const notes = document.getElementById("recNotesInput").value;

                await window.aanganApi.recordPayment(studentId, amt, method, notes);
                payModal.classList.remove("active");
                this.showToast("Payment recorded successfully in ledger!", "success");
                this.initFees();
            });
        }

        renderTable();
    }

    // --- Daily Attendance Management View ---
    async initAttendance() {
        const dateInput = document.getElementById("attendanceDateInput");
        if (dateInput && !dateInput.value) {
            dateInput.value = "2026-11-22"; // default system date
        }

        const renderRoster = () => {
            const date = dateInput ? dateInput.value : "2026-11-22";
            const store = window.aanganStore.data;
            const students = store.students;
            const tbody = document.getElementById("attendanceRosterTbody");
            if (!tbody) return;

            tbody.innerHTML = students.map(s => {
                const rec = store.attendance.find(a => a.studentId === s.id && a.date === date);
                const currentStatus = rec ? rec.status : "PRESENT";
                return `
                    <tr data-student-id="${s.id}">
                        <td><strong>${s.fullName}</strong></td>
                        <td><code>${s.usn}</code></td>
                        <td>${s.roomNumber || 'N/A'}</td>
                        <td>
                            <div class="attendance-toggle-group" style="display:flex; gap:8px;">
                                <button type="button" class="btn att-status-btn ${currentStatus === 'PRESENT' ? 'btn-primary' : 'btn-secondary'}" data-status="PRESENT" style="padding:6px 12px; font-size:0.8rem;">
                                    Present
                                </button>
                                <button type="button" class="btn att-status-btn ${currentStatus === 'ABSENT' ? 'btn-primary' : 'btn-secondary'}" data-status="ABSENT" style="padding:6px 12px; font-size:0.8rem;">
                                    Absent
                                </button>
                                <button type="button" class="btn att-status-btn ${currentStatus === 'LEAVE' ? 'btn-primary' : 'btn-secondary'}" data-status="LEAVE" style="padding:6px 12px; font-size:0.8rem;">
                                    On Leave
                                </button>
                            </div>
                        </td>
                        <td>
                            <input type="text" class="form-input att-remarks-input" placeholder="Remarks (optional)" value="${rec ? (rec.remarks || '') : ''}" style="padding:6px 10px; font-size:0.85rem;">
                        </td>
                    </tr>
                `;
            }).join("");

            // Attach toggle handlers
            document.querySelectorAll(".att-status-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    const parent = btn.parentElement;
                    parent.querySelectorAll(".att-status-btn").forEach(b => {
                        b.classList.remove("btn-primary");
                        b.classList.add("btn-secondary");
                    });
                    btn.classList.remove("btn-secondary");
                    btn.classList.add("btn-primary");
                });
            });
        };

        if (dateInput) dateInput.addEventListener("change", renderRoster);

        // Mark All Present Shortcut
        const markAllBtn = document.getElementById("markAllPresentBtn");
        if (markAllBtn) {
            markAllBtn.addEventListener("click", () => {
                document.querySelectorAll(".attendance-toggle-group").forEach(group => {
                    group.querySelectorAll(".att-status-btn").forEach(b => {
                        if (b.dataset.status === "PRESENT") {
                            b.classList.remove("btn-secondary");
                            b.classList.add("btn-primary");
                        } else {
                            b.classList.remove("btn-primary");
                            b.classList.add("btn-secondary");
                        }
                    });
                });
                this.showToast("All students marked Present for selected date.", "info");
            });
        }

        // Save Attendance Button
        const saveBtn = document.getElementById("saveAttendanceBtn");
        if (saveBtn) {
            saveBtn.addEventListener("click", async () => {
                const date = dateInput.value;
                const rows = document.querySelectorAll("#attendanceRosterTbody tr");
                const records = [];

                rows.forEach(row => {
                    const studentId = parseInt(row.dataset.studentId);
                    const activeBtn = row.querySelector(".att-status-btn.btn-primary");
                    const status = activeBtn ? activeBtn.dataset.status : "PRESENT";
                    const remarks = row.querySelector(".att-remarks-input").value;
                    const student = window.aanganStore.data.students.find(s => s.id === studentId);

                    records.push({
                        studentId,
                        studentName: student ? student.fullName : "",
                        studentUsn: student ? student.usn : "",
                        date,
                        status,
                        remarks
                    });
                });

                await window.aanganApi.markAttendance(records);
                this.showToast(`Attendance records saved for date ${date}!`, "success");
            });
        }

        renderRoster();
    }

    // --- Complaint Management & Triage ---
    async initComplaints() {
        const complaints = await window.aanganApi.getComplaints();
        const container = document.getElementById("adminComplaintsTbody");
        if (!container) return;

        container.innerHTML = complaints.map(c => `
            <tr>
                <td><code>${c.code}</code></td>
                <td><strong>${c.studentName}</strong></td>
                <td>${c.roomNumber}</td>
                <td><span class="badge badge-burgundy">${c.category.replace('_', ' ')}</span></td>
                <td><strong>${c.title}</strong></td>
                <td><span class="badge ${c.priority === 'HIGH' || c.priority === 'URGENT' ? 'badge-danger' : 'badge-gold'}">${c.priority}</span></td>
                <td><span class="badge ${c.status === 'RESOLVED' ? 'badge-success' : c.status === 'IN_PROGRESS' ? 'badge-gold' : 'badge-warning'}">${c.status.replace('_', ' ')}</span></td>
                <td>
                    <button class="btn btn-secondary open-complaint-btn" data-id="${c.id}" style="padding:6px 12px; font-size:0.8rem;">
                        View / Resolve
                    </button>
                </td>
            </tr>
        `).join("");

        // Modal for complaint triage
        const modal = document.getElementById("adminComplaintModal");
        const closeBtn = document.getElementById("closeAdminComplaintModal");
        const form = document.getElementById("adminComplaintForm");

        document.querySelectorAll(".open-complaint-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const c = complaints.find(comp => comp.id === parseInt(btn.dataset.id));
                if (!c) return;

                document.getElementById("cmpIdHidden").value = c.id;
                document.getElementById("cmpModalCode").textContent = c.code;
                document.getElementById("cmpModalStudent").textContent = `${c.studentName} (${c.studentUsn}) - Room ${c.roomNumber}`;
                document.getElementById("cmpModalTitle").textContent = c.title;
                document.getElementById("cmpModalDesc").textContent = c.description;
                document.getElementById("cmpStatusSelect").value = c.status;
                document.getElementById("cmpResponseText").value = c.responses && c.responses.length > 0 ? c.responses[0].text : "";

                modal.classList.add("active");
            });
        });

        if (closeBtn && modal) {
            closeBtn.addEventListener("click", () => modal.classList.remove("active"));
        }

        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const id = document.getElementById("cmpIdHidden").value;
                const status = document.getElementById("cmpStatusSelect").value;
                const response = document.getElementById("cmpResponseText").value;

                await window.aanganApi.updateComplaintStatus(id, status, response, this.currentUser.displayName);
                modal.classList.remove("active");
                this.showToast("Complaint status updated and student notified!", "success");
                this.initComplaints();
            });
        }
    }

    // --- Notice Management View ---
    async initNotices() {
        const notices = await window.aanganApi.getNotices();
        const container = document.getElementById("adminNoticesList");
        if (!container) return;

        container.innerHTML = notices.map(n => `
            <div class="card-panel" style="margin-bottom:18px; display:flex; justify-content:space-between; align-items:flex-start;">
                <div style="flex:1;">
                    <div style="display:flex; gap:10px; align-items:center; margin-bottom:8px;">
                        <span class="badge ${n.priority === 'URGENT' ? 'badge-danger' : n.priority === 'IMPORTANT' ? 'badge-gold' : 'badge-burgundy'}">${n.category}</span>
                        <span style="font-size:0.8rem; color:var(--subtle-grey);">${n.publishedDate}</span>
                    </div>
                    <h3 style="font-size:1.2rem; color:var(--burgundy-dark); margin-bottom:6px;">${n.title}</h3>
                    <p style="font-size:0.9rem; color:var(--text-charcoal); line-height:1.5;">${n.description}</p>
                </div>
                <button class="btn-icon danger delete-notice-btn" data-id="${n.id}" title="Delete Notice" style="margin-left:20px;">🗑</button>
            </div>
        `).join("");

        document.querySelectorAll(".delete-notice-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (confirm("Delete this notice announcement?")) {
                    await window.aanganApi.deleteNotice(btn.dataset.id);
                    this.showToast("Notice removed.", "info");
                    this.initNotices();
                }
            });
        });

        // Add notice modal
        const addBtn = document.getElementById("openAddNoticeModalBtn");
        const modal = document.getElementById("addNoticeModal");
        const closeBtn = document.getElementById("closeAddNoticeModal");
        const form = document.getElementById("addNoticeForm");

        if (addBtn && modal) {
            addBtn.addEventListener("click", () => modal.classList.add("active"));
        }
        if (closeBtn && modal) {
            closeBtn.addEventListener("click", () => modal.classList.remove("active"));
        }
        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const payload = {
                    title: document.getElementById("noticeTitleInput").value,
                    description: document.getElementById("noticeDescInput").value,
                    category: document.getElementById("noticeCatSelect").value,
                    priority: document.getElementById("noticePrioritySelect").value,
                    publishedBy: this.currentUser.displayName || "Dr. Rajeshwar Sharma"
                };

                await window.aanganApi.publishNotice(payload);
                modal.classList.remove("active");
                form.reset();
                this.showToast("Notice published immediately to student portals!", "success");
                this.initNotices();
            });
        }
    }

    // --- Settings View ---
    async initSettings() {
        const settingsForm = document.getElementById("hostelSettingsForm");
        if (settingsForm) {
            settingsForm.addEventListener("submit", (e) => {
                e.preventDefault();
                this.showToast("Hostel administration settings updated successfully!", "success");
            });
        }
    }
}

// Instantiate on load
document.addEventListener("DOMContentLoaded", () => {
    window.adminPortal = new AdminPortalController();
    window.adminPortal.init();
});
