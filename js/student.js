/**
 * AANGAN - Student Portal Controller
 * Manages views for Dashboard, Profile, Room, Fees, Attendance, Complaints, Notices, and Support.
 */

class StudentPortalController {
    constructor() {
        this.currentUser = window.aanganAuth.getCurrentUser();
    }

    init() {
        if (!window.aanganAuth.requireAuth("STUDENT")) return;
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

        // DOM-element check first (guarantees execution across Vercel cleanUrls, rewrite rules, and direct links)
        if (document.getElementById("profileName") || path.includes("profile")) {
            this.initProfile();
        } else if (document.getElementById("roomNoDisplay") || path.includes("room")) {
            this.initRoom();
        } else if (document.getElementById("openPaymentModalBtn") || document.getElementById("feeTotal") || path.includes("fees")) {
            this.initFees();
        } else if (document.getElementById("attendanceCalendar") || path.includes("attendance")) {
            this.initAttendance();
        } else if (document.getElementById("complaintsListContainer") || path.includes("complaints")) {
            this.initComplaints();
        } else if (document.getElementById("studentNoticesGrid") || path.includes("notices")) {
            this.initNotices();
        } else if (document.getElementById("supportTicketForm") || path.includes("support")) {
            this.initSupport();
        } else if (document.getElementById("statRoomNumber") || document.getElementById("studentGreeting") || path.includes("dashboard")) {
            this.initDashboard();
        }
    }

    // --- Student Dashboard View ---
    async initDashboard() {
        const store = window.aanganStore.data;
        const student = store.students.find(s => 
            this.currentUser && (s.usn === this.currentUser.usn || s.id === this.currentUser.id || s.email === this.currentUser.email)
        ) || store.students[0];
        const studentId = student.id;

        // 1. Personalized Greeting
        const greetingEl = document.getElementById("studentGreeting");
        if (greetingEl) {
            const hour = new Date().getHours();
            const timeGreeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
            const firstName = (student.fullName || "Aarav").split(" ")[0];
            greetingEl.textContent = `${timeGreeting}, ${firstName}!`;
        }

        // 2. Summary Cards
        const roomStat = document.getElementById("statRoomNumber");
        if (roomStat) roomStat.textContent = student.roomNumber || "Unassigned";

        const feeData = store.feeRecords.find(f => f.studentId === studentId) || store.feeRecords[0];
        const feeStat = document.getElementById("statFeeStatus");
        if (feeStat) {
            feeStat.textContent = feeData.status === "PAID" ? "All Paid" : `₹${feeData.balance.toLocaleString()} Due`;
            feeStat.style.color = feeData.status === "PAID" ? "var(--status-green)" : "var(--status-amber)";
        }

        const attendanceList = store.attendance.filter(a => a.studentId === studentId);
        const presentCount = attendanceList.filter(a => a.status === "PRESENT").length;
        const totalDays = attendanceList.length || 1;
        const attPct = Math.round((presentCount / totalDays) * 100);
        const attStat = document.getElementById("statAttendancePct");
        if (attStat) attStat.textContent = `${attPct}%`;

        const pendingComplaints = store.complaints.filter(c => c.studentId === studentId && c.status !== "RESOLVED").length;
        const compStat = document.getElementById("statPendingComplaints");
        if (compStat) compStat.textContent = pendingComplaints;

        // 3. Recent Notices
        const noticesContainer = document.getElementById("recentNoticesContainer");
        if (noticesContainer) {
            const recent = store.notices.slice(0, 3);
            noticesContainer.innerHTML = recent.map(n => {
                let catClass = 'badge-event';
                if (n.category === 'MAINTENANCE' || n.priority === 'URGENT') catClass = 'badge-maint';
                else if (n.category === 'MESS') catClass = 'badge-mess';
                return `
                    <div class="notice-summary-item" style="padding:16px 0; border-bottom:1px solid rgba(100, 29, 50, 0.08);">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                            <span class="notice-cat-pill ${catClass}">${n.category}</span>
                            <span style="font-size:0.75rem; color:var(--subtle-grey);">${n.publishedDate}</span>
                        </div>
                        <h4 style="font-size:0.95rem; font-family:var(--font-heading); color:var(--burgundy-dark); margin-bottom:4px; font-weight:700;">${n.title}</h4>
                        <p style="font-size:0.82rem; color:var(--subtle-grey); line-height:1.5;">${n.description.substring(0, 95)}...</p>
                    </div>
                `;
            }).join("");
        }
    }

    // --- Profile View ---
    async initProfile() {
        const store = window.aanganStore.data;
        const student = store.students.find(s => 
            this.currentUser && (s.usn === this.currentUser.usn || s.id === this.currentUser.id || s.email === this.currentUser.email)
        ) || store.students[0];

        // Populate fields
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val || "N/A";
        };
        const setInput = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val || "";
        };

        setVal("profileName", student.fullName);
        setVal("profileUsn", student.usn);
        setVal("profileDept", student.department);
        setVal("profileCourse", student.course);
        setVal("profileYear", `Year ${student.yearOfStudy}`);
        setVal("profileEmail", student.email);
        setVal("profilePhone", student.phone);
        setVal("profileAddress", student.address);
        setVal("profileGuardian", student.guardianName);
        setVal("profileGuardianPhone", student.guardianPhone);
        setVal("profileRoom", student.roomNumber);

        // Edit Profile Modal
        const editBtn = document.getElementById("editProfileBtn");
        const modal = document.getElementById("editProfileModal");
        const closeBtn = document.getElementById("closeEditProfileModal");
        const form = document.getElementById("editProfileForm");

        if (editBtn && modal) {
            editBtn.addEventListener("click", () => {
                setInput("editPhone", student.phone);
                setInput("editAddress", student.address);
                setInput("editGuardianPhone", student.guardianPhone);
                modal.classList.add("active");
            });
        }
        if (closeBtn && modal) {
            closeBtn.addEventListener("click", () => modal.classList.remove("active"));
        }
        if (form) {
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                student.phone = document.getElementById("editPhone").value;
                student.address = document.getElementById("editAddress").value;
                student.guardianPhone = document.getElementById("editGuardianPhone").value;
                window.aanganStore.saveData();
                this.showToast("Profile details updated successfully!", "success");
                modal.classList.remove("active");
                this.initProfile();
            });
        }
    }

    // --- Room Details View ---
    async initRoom() {
        const store = window.aanganStore.data;
        const student = store.students.find(s => 
            this.currentUser && (s.usn === this.currentUser.usn || s.id === this.currentUser.id || s.email === this.currentUser.email)
        ) || store.students[0];
        const room = store.rooms.find(r => r.roomNumber === student.roomNumber) || store.rooms[0];

        // Room details summary
        const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setEl("roomNoDisplay", room.roomNumber);
        setEl("roomFloorDisplay", `Floor ${room.floorNumber}`);
        setEl("roomTypeDisplay", room.roomType.replace("_", " "));
        setEl("roomCapacityDisplay", `${room.occupiedBeds} / ${room.capacity} Beds Occupied`);
        setEl("roomFeeDisplay", `₹${room.baseFee.toLocaleString()} / year`);
        setEl("roomStatusBadge", "FULL");

        // Amenities
        const amenitiesWrap = document.getElementById("roomAmenitiesList");
        if (amenitiesWrap) {
            const list = room.amenities.split(", ");
            amenitiesWrap.innerHTML = list.map(item => `
                <span class="amenity-pill">${item}</span>
            `).join("");
        }

        // Roommates
        const roommates = store.students.filter(s => s.roomNumber === room.roomNumber && s.id !== student.id);
        const rmContainer = document.getElementById("roommatesListContainer");
        if (rmContainer) {
            if (roommates.length === 0) {
                rmContainer.innerHTML = `<div style="padding:20px; text-align:center; color:var(--subtle-grey);"><p>No other roommates currently assigned to this room.</p></div>`;
            } else {
                rmContainer.innerHTML = roommates.map(rm => {
                    return `
                        <div class="roommate-item">
                            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" alt="${rm.fullName}" style="width:44px; height:44px; border-radius:50%; object-fit:cover; flex-shrink:0;">
                            <div style="flex:1;">
                                <h4 style="font-size:0.95rem; color:var(--burgundy-dark); font-weight:700;">${rm.fullName}</h4>
                                <p style="font-size:0.82rem; color:var(--subtle-grey); margin-top:2px;">${rm.department} • Year ${rm.yearOfStudy} • Bed ${rm.bedNumber || 2}</p>
                            </div>
                        </div>
                    `;
                }).join("");
            }
        }
    }

    // --- Fee Details View & Payment Simulator ---
    async initFees() {
        const studentId = this.currentUser.id || 1;
        const { fee, payments } = await window.aanganApi.getStudentFee(studentId);

        const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setEl("feeTotal", `₹${fee.totalFee.toLocaleString()}`);
        setEl("feePaid", `₹${fee.amountPaid.toLocaleString()}`);
        setEl("feeBalance", `₹${fee.balance.toLocaleString()}`);
        setEl("feeDueDate", fee.dueDate);
        
        const badge = document.getElementById("feeStatusBadge");
        if (badge) {
            badge.textContent = fee.status;
            badge.className = `badge ${fee.status === 'PAID' ? 'badge-success' : fee.status === 'OVERDUE' ? 'badge-danger' : 'badge-warning'}`;
        }

        const pct = Math.min(100, Math.round((fee.amountPaid / fee.totalFee) * 100));
        const fill = document.getElementById("feeProgressFill");
        const pctLabel = document.getElementById("feeProgressPct");
        if (fill) fill.style.width = `${pct}%`;
        if (pctLabel) pctLabel.textContent = `${pct}% Paid`;

        // Payment History Table
        const tbody = document.getElementById("paymentHistoryTbody");
        if (tbody) {
            if (payments.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px; color:var(--subtle-grey);">No payments recorded yet.</td></tr>`;
            } else {
                tbody.innerHTML = payments.map(p => `
                    <tr>
                        <td style="font-weight:600;">${p.receiptNumber}</td>
                        <td style="font-family:monospace; font-size:0.85rem;">${p.transactionRef}</td>
                        <td>₹${p.amount.toLocaleString()}</td>
                        <td>${p.paymentMethod.replace(/_/g, " ")}</td>
                        <td>${p.paymentDate}</td>
                        <td><span class="badge badge-success">Success</span></td>
                    </tr>
                `).join("");
            }
        }

        // Demo Payment Simulator Modal
        const payBtn = document.getElementById("openPaymentModalBtn");
        const payModal = document.getElementById("paymentModal");
        const closePay = document.getElementById("closePaymentModal");
        const payForm = document.getElementById("demoPaymentForm");

        if (payBtn && payModal) {
            payBtn.addEventListener("click", () => {
                if (fee.balance <= 0) {
                    alert("Your hostel fees are completely paid! No outstanding balance.");
                    return;
                }
                const payAmtInput = document.getElementById("payAmountInput");
                if (payAmtInput) payAmtInput.value = fee.balance;
                payModal.classList.add("active");
            });
        }
        if (closePay && payModal) {
            closePay.addEventListener("click", () => payModal.classList.remove("active"));
        }
        if (payForm) {
            payForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const amt = parseFloat(document.getElementById("payAmountInput").value);
                const method = document.getElementById("payMethodSelect").value;
                const notes = document.getElementById("payNotesInput").value;

                try {
                    const res = await window.aanganApi.recordPayment(studentId, amt, method, notes);
                    payModal.classList.remove("active");
                    this.showReceiptModal(res.payment);
                    this.initFees();
                    this.showToast("Payment recorded successfully (Demo Simulation)!", "success");
                } catch (err) {
                    alert(err.message);
                }
            });
        }
    }

    showReceiptModal(payment) {
        let modal = document.getElementById("receiptModal");
        if (!modal) {
            modal = document.createElement("div");
            modal.id = "receiptModal";
            modal.className = "aangan-modal";
            document.body.appendChild(modal);
        }
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="receipt-box">
                    <div style="font-size:2rem; color:var(--soft-gold); margin-bottom:8px;">★</div>
                    <div class="receipt-header">
                        <h2>AANGAN HOSTEL</h2>
                        <p style="font-size:0.85rem; color:var(--subtle-grey); letter-spacing:1px; text-transform:uppercase;">Official Fee Receipt (Simulation)</p>
                    </div>
                    <div class="receipt-items">
                        <div class="receipt-row"><span>Receipt No:</span><strong>${payment.receiptNumber}</strong></div>
                        <div class="receipt-row"><span>Transaction ID:</span><span style="font-family:monospace;">${payment.transactionRef}</span></div>
                        <div class="receipt-row"><span>Student Name:</span><strong>${this.currentUser.displayName}</strong></div>
                        <div class="receipt-row"><span>USN:</span><strong>${this.currentUser.usn}</strong></div>
                        <div class="receipt-row"><span>Amount Paid:</span><strong style="color:var(--burgundy-deep); font-size:1.1rem;">₹${payment.amount.toLocaleString()}</strong></div>
                        <div class="receipt-row"><span>Payment Mode:</span><span>${payment.paymentMethod}</span></div>
                        <div class="receipt-row"><span>Date & Time:</span><span>${payment.paymentDate}</span></div>
                        <div class="receipt-row"><span>Status:</span><span class="badge badge-success">CLEARED / VERIFIED</span></div>
                    </div>
                    <p style="font-size:0.75rem; color:var(--subtle-grey); margin-bottom:20px;">* This is a functional college project demo transaction record.</p>
                    <button class="btn btn-primary" onclick="document.getElementById('receiptModal').classList.remove('active')">Done / Close</button>
                </div>
            </div>
        `;
        modal.classList.add("active");
    }

    // --- Attendance View ---
    async initAttendance() {
        const studentId = this.currentUser.id || 1;
        const records = await window.aanganApi.getAttendance(studentId);

        const totalWorkingDays = records.length;
        const presentDays = records.filter(r => r.status === "PRESENT").length;
        const absentDays = records.filter(r => r.status === "ABSENT").length;
        const leaveDays = records.filter(r => r.status === "LEAVE").length;
        const percentage = totalWorkingDays > 0 ? Math.round((presentDays / totalWorkingDays) * 100) : 100;

        const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        setEl("attWorkingDays", totalWorkingDays);
        setEl("attPresentDays", presentDays);
        setEl("attAbsentDays", absentDays);
        setEl("attLeaveDays", leaveDays);
        setEl("attPercentage", `${percentage}%`);

        // Render Calendar Grid (Days 1 to 30 for November)
        const grid = document.getElementById("attendanceCalendar");
        if (grid) {
            grid.innerHTML = "";
            for (let day = 1; day <= 30; day++) {
                const dateStr = `2026-11-${String(day).padStart(2, "0")}`;
                const rec = records.find(r => r.date === dateStr);
                const status = rec ? rec.status.toLowerCase() : day > 22 ? "future" : "holiday";
                
                const cell = document.createElement("div");
                cell.className = `calendar-cell ${status}`;
                cell.title = rec ? `${rec.date}: ${rec.status} (${rec.remarks || ''})` : `Nov ${day}`;
                cell.innerHTML = `
                    <span>${day}</span>
                    <span class="calendar-cell-dot"></span>
                `;
                grid.appendChild(cell);
            }
        }
    }

    // --- Complaints View ---
    async initComplaints() {
        const studentId = this.currentUser.id || 1;
        const complaints = await window.aanganApi.getComplaints(studentId);

        const container = document.getElementById("complaintsListContainer");
        if (container) {
            if (complaints.length === 0) {
                container.innerHTML = `
                    <div style="text-align:center; padding:40px; background:var(--pure-white); border-radius:var(--radius-md);">
                        <p style="color:var(--subtle-grey);">No complaints filed yet. Everything is peaceful!</p>
                    </div>
                `;
            } else {
                container.innerHTML = complaints.map(c => `
                    <div class="complaint-card">
                        <div class="complaint-card-header">
                            <div>
                                <span class="complaint-code">${c.code}</span>
                                <span class="badge ${c.status === 'RESOLVED' ? 'badge-success' : c.status === 'IN_PROGRESS' ? 'badge-gold' : 'badge-warning'}" style="margin-left:8px;">${c.status.replace('_', ' ')}</span>
                            </div>
                            <span style="font-size:0.8rem; color:var(--subtle-grey);">${c.submissionDate}</span>
                        </div>
                        <h4 style="font-size:1.15rem; color:var(--burgundy-dark); margin-bottom:6px;">${c.title}</h4>
                        <p style="font-size:0.9rem; color:var(--text-charcoal); line-height:1.6;">${c.description}</p>
                        <div style="margin-top:10px; font-size:0.8rem; color:var(--subtle-grey);">
                            <strong>Category:</strong> ${c.category.replace('_', ' ')} | <strong>Priority:</strong> ${c.priority}
                        </div>
                        ${c.responses && c.responses.length > 0 ? `
                            <div class="complaint-response-box">
                                <div style="font-size:0.8rem; font-weight:700; color:var(--burgundy-deep); margin-bottom:4px;">
                                    Admin Response (${c.responses[0].adminName}) • <span style="font-weight:normal; color:var(--subtle-grey);">${c.responses[0].date}</span>
                                </div>
                                <p>${c.responses[0].text}</p>
                            </div>
                        ` : ''}
                    </div>
                `).join("");
            }
        }

        // Complaint Submission Form Modal
        const openBtn = document.getElementById("openComplaintModalBtn");
        const modal = document.getElementById("complaintModal");
        const closeBtn = document.getElementById("closeComplaintModal");
        const form = document.getElementById("newComplaintForm");

        if (openBtn && modal) {
            openBtn.addEventListener("click", () => modal.classList.add("active"));
        }
        if (closeBtn && modal) {
            closeBtn.addEventListener("click", () => modal.classList.remove("active"));
        }
        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const payload = {
                    studentId: studentId,
                    studentName: this.currentUser.displayName,
                    studentUsn: this.currentUser.usn,
                    roomNumber: this.currentUser.roomNumber,
                    category: document.getElementById("complaintCategory").value,
                    priority: document.getElementById("complaintPriority").value,
                    title: document.getElementById("complaintTitle").value,
                    description: document.getElementById("complaintDescription").value
                };

                try {
                    await window.aanganApi.submitComplaint(payload);
                    modal.classList.remove("active");
                    form.reset();
                    this.showToast("Complaint registered successfully. Ticket generated!", "success");
                    this.initComplaints();
                } catch (err) {
                    alert(err.message);
                }
            });
        }
    }

    // --- Notices View ---
    async initNotices() {
        const notices = await window.aanganApi.getNotices();
        const container = document.getElementById("studentNoticesGrid");
        if (container) {
            container.innerHTML = notices.map(n => `
                <div class="card-panel" style="margin-bottom:20px; border-left: 5px solid ${n.priority === 'URGENT' ? 'var(--status-red)' : n.priority === 'IMPORTANT' ? 'var(--soft-gold)' : 'var(--burgundy-deep)'};">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <span class="badge ${n.priority === 'URGENT' ? 'badge-danger' : n.priority === 'IMPORTANT' ? 'badge-gold' : 'badge-burgundy'}">${n.category}</span>
                        <span style="font-size:0.8rem; color:var(--subtle-grey);">${n.publishedDate}</span>
                    </div>
                    <h3 style="font-size:1.25rem; color:var(--burgundy-dark); margin-bottom:10px;">${n.title}</h3>
                    <p style="font-size:0.92rem; color:var(--text-charcoal); line-height:1.6; margin-bottom:14px;">${n.description}</p>
                    <div style="font-size:0.8rem; color:var(--subtle-grey); border-top:1px solid var(--light-border); padding-top:10px;">
                        Published by: <strong>${n.publishedBy}</strong>
                    </div>
                </div>
            `).join("");
        }
    }

    // --- Support & FAQs View ---
    async initSupport() {
        // Support accordion
        document.querySelectorAll(".faq-question").forEach(q => {
            q.addEventListener("click", () => {
                const answer = q.nextElementSibling;
                answer.style.display = (answer.style.display === "block") ? "none" : "block";
            });
        });

        const supportForm = document.getElementById("supportTicketForm");
        if (supportForm) {
            supportForm.addEventListener("submit", (e) => {
                e.preventDefault();
                this.showToast("Support request submitted to Hostel Warden desk.", "success");
                supportForm.reset();
            });
        }
    }
}

// Instantiate on load
document.addEventListener("DOMContentLoaded", () => {
    window.studentPortal = new StudentPortalController();
    window.studentPortal.init();
});
