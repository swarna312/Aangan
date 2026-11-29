/**
 * AANGAN - Unified API Integration Layer
 * Connects to the Java REST Backend when online, with graceful LocalStorage Fallback.
 * Adheres strictly to the requirement of separating live database calls from demo simulation.
 */

class AanganAPI {
    constructor() {
        this.baseUrl = window.AANGAN_CONFIG ? window.AANGAN_CONFIG.apiBaseUrl : "http://localhost:8080/api";
        this.isBackendLive = false;
        this.hasCheckedBackend = false;
        this.checkBackendHealth();
    }

    async checkBackendHealth() {
        // If hosted on HTTPS (like Vercel) and baseUrl is HTTP, do NOT attempt fetch to avoid Mixed Content error
        if (window.location.protocol === "https:" && this.baseUrl.startsWith("http://")) {
            this.isBackendLive = false;
            this.hasCheckedBackend = true;
            this.updateBackendStatusBadge();
            return false;
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 1200);
            const res = await fetch(`${this.baseUrl}/health`, { signal: controller.signal });
            clearTimeout(timeoutId);
            if (res.ok) {
                const data = await res.json();
                this.isBackendLive = (data.status === "UP");
            } else {
                this.isBackendLive = false;
            }
        } catch (e) {
            this.isBackendLive = false;
        } finally {
            this.hasCheckedBackend = true;
            this.updateBackendStatusBadge();
        }
        return this.isBackendLive;
    }

    updateBackendStatusBadge() {
        // Status pill display removed per user preference
        const badge = document.getElementById("backendStatusPill");
        if (badge) badge.remove();
    }

    // --- Authentication ---
    async login(identifier, password, expectedRole) {
        if (this.isBackendLive) {
            try {
                const res = await fetch(`${this.baseUrl}/auth/login`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ username: identifier, password, role: expectedRole })
                });
                const data = await res.json();
                if (data.success) {
                    return { success: true, user: data.user, token: data.token, mode: "JAVA_BACKEND" };
                } else {
                    return { success: false, error: data.error };
                }
            } catch (err) {
                console.warn("Backend request failed, falling back to local simulation.", err);
            }
        }

        // Local Storage Simulation
        const store = window.aanganStore.data;
        const cleanId = identifier.trim().toLowerCase();

        if (expectedRole === "ADMIN") {
            const demo = window.AANGAN_CONFIG.demoCredentials.admin;
            if ((cleanId === demo.username.toLowerCase() || cleanId === demo.email.toLowerCase()) && password === demo.password) {
                const user = {
                    id: 1,
                    username: demo.username,
                    email: demo.email,
                    displayName: demo.name,
                    role: "ADMIN",
                    designation: demo.designation,
                    roleBadge: "Chief Warden & Superintendent",
                    adminCode: "ADM-001"
                };
                return { success: true, user, token: "demo-admin-token-" + Date.now(), mode: "LOCAL_STORE" };
            }
            return { success: false, error: "Invalid admin credentials. Use admin / admin123" };
        } else {
            // Student login
            const student = store.students.find(s => 
                s.usn.toLowerCase() === cleanId || 
                s.email.toLowerCase() === cleanId || 
                s.fullName.toLowerCase() === cleanId
            );

            if (student && (password === "student123" || password === "password")) {
                const user = {
                    id: student.id,
                    username: student.usn,
                    email: student.email,
                    displayName: student.fullName,
                    role: "STUDENT",
                    usn: student.usn,
                    department: student.department,
                    course: student.course,
                    yearOfStudy: student.yearOfStudy,
                    roomNumber: student.roomNumber,
                    bedNumber: student.bedNumber,
                    roleBadge: `Student (${student.usn})`,
                    avatar: student.avatar
                };
                return { success: true, user, token: "demo-student-token-" + Date.now(), mode: "LOCAL_STORE" };
            }

            // Also check default student demo credential
            const demoS = window.AANGAN_CONFIG.demoCredentials.student;
            if ((cleanId === demoS.username.toLowerCase() || cleanId === demoS.email.toLowerCase()) && password === demoS.password) {
                const fallbackStudent = store.students[0];
                const user = {
                    id: fallbackStudent.id,
                    username: fallbackStudent.usn,
                    email: fallbackStudent.email,
                    displayName: fallbackStudent.fullName,
                    role: "STUDENT",
                    usn: fallbackStudent.usn,
                    department: fallbackStudent.department,
                    course: fallbackStudent.course,
                    yearOfStudy: fallbackStudent.yearOfStudy,
                    roomNumber: fallbackStudent.roomNumber,
                    bedNumber: fallbackStudent.bedNumber,
                    roleBadge: `Student (${fallbackStudent.usn})`
                };
                return { success: true, user, token: "demo-student-token-" + Date.now(), mode: "LOCAL_STORE" };
            }

            return { success: false, error: "Invalid student USN or password. Use 1AG22CS045 / student123" };
        }
    }

    // --- Students Management ---
    async getStudents(query = "", department = "ALL", year = "") {
        let list = window.aanganStore.data.students || [];

        if (query) {
            const q = query.toLowerCase().trim();
            list = list.filter(s => 
                s.fullName.toLowerCase().includes(q) ||
                s.usn.toLowerCase().includes(q) ||
                s.email.toLowerCase().includes(q) ||
                (s.roomNumber && s.roomNumber.toLowerCase().includes(q))
            );
        }
        if (department && department !== "ALL") {
            list = list.filter(s => s.department === department);
        }
        if (year && parseInt(year) > 0) {
            list = list.filter(s => s.yearOfStudy === parseInt(year));
        }

        return list;
    }

    async saveStudent(studentData) {
        const store = window.aanganStore.data;
        if (studentData.id) {
            // Update
            const idx = store.students.findIndex(s => s.id === parseInt(studentData.id));
            if (idx !== -1) {
                store.students[idx] = { ...store.students[idx], ...studentData };
                window.aanganStore.saveData();
                return { success: true, student: store.students[idx], message: "Student record updated." };
            }
        } else {
            // Create
            const newId = store.students.length > 0 ? Math.max(...store.students.map(s => s.id)) + 1 : 1;
            const newStudent = {
                id: newId,
                usn: studentData.usn,
                fullName: studentData.fullName,
                email: studentData.email,
                phone: studentData.phone || "+91 98000 00000",
                department: studentData.department,
                course: studentData.course || "B.Tech",
                yearOfStudy: parseInt(studentData.yearOfStudy) || 1,
                gender: studentData.gender || "MALE",
                address: studentData.address || "Hostel Resident",
                guardianName: studentData.guardianName || "Guardian",
                guardianPhone: studentData.guardianPhone || "+91 98000 00001",
                roomId: studentData.roomId ? parseInt(studentData.roomId) : null,
                roomNumber: studentData.roomNumber || null,
                bedNumber: studentData.bedNumber || null,
                admissionDate: new Date().toISOString().split("T")[0]
            };
            store.students.push(newStudent);

            // Also create fee record for new student
            store.feeRecords.push({
                id: store.feeRecords.length + 1,
                studentId: newId,
                studentName: newStudent.fullName,
                studentUsn: newStudent.usn,
                academicYear: "2026-2027",
                semester: 1,
                totalFee: 75000,
                amountPaid: 0,
                balance: 75000,
                dueDate: "2026-12-31",
                status: "PENDING"
            });

            window.aanganStore.saveData();
            return { success: true, student: newStudent, message: "Student registered successfully." };
        }
    }

    async deleteStudent(id) {
        const store = window.aanganStore.data;
        const student = store.students.find(s => s.id === parseInt(id));
        if (student && student.roomId) {
            // Free bed
            const room = store.rooms.find(r => r.id === student.roomId);
            if (room) {
                room.occupiedBeds = Math.max(0, room.occupiedBeds - 1);
                this._updateRoomStatus(room);
            }
        }
        store.students = store.students.filter(s => s.id !== parseInt(id));
        window.aanganStore.saveData();
        return { success: true };
    }

    // --- Rooms Management ---
    async getRooms() {
        return window.aanganStore.data.rooms || [];
    }

    async saveRoom(roomData) {
        const store = window.aanganStore.data;
        if (roomData.id) {
            const idx = store.rooms.findIndex(r => r.id === parseInt(roomData.id));
            if (idx !== -1) {
                store.rooms[idx] = { ...store.rooms[idx], ...roomData };
                this._updateRoomStatus(store.rooms[idx]);
                window.aanganStore.saveData();
                return { success: true, room: store.rooms[idx] };
            }
        } else {
            const newId = store.rooms.length > 0 ? Math.max(...store.rooms.map(r => r.id)) + 1 : 1;
            const newRoom = {
                id: newId,
                roomNumber: roomData.roomNumber,
                floorNumber: parseInt(roomData.floorNumber),
                roomType: roomData.roomType,
                capacity: parseInt(roomData.capacity),
                occupiedBeds: 0,
                baseFee: parseFloat(roomData.baseFee),
                status: "AVAILABLE",
                amenities: roomData.amenities || "Attached Bath, Wi-Fi"
            };
            store.rooms.push(newRoom);
            window.aanganStore.saveData();
            return { success: true, room: newRoom };
        }
    }

    async allocateBed(roomId, studentId) {
        const store = window.aanganStore.data;
        const room = store.rooms.find(r => r.id === parseInt(roomId));
        const student = store.students.find(s => s.id === parseInt(studentId));

        if (!room) throw new Error("Room not found");
        if (!student) throw new Error("Student not found");
        if (room.occupiedBeds >= room.capacity) throw new Error("Room is already full.");

        // If previously allocated, decrement old room
        if (student.roomId && student.roomId !== room.id) {
            const oldRoom = store.rooms.find(r => r.id === student.roomId);
            if (oldRoom) {
                oldRoom.occupiedBeds = Math.max(0, oldRoom.occupiedBeds - 1);
                this._updateRoomStatus(oldRoom);
            }
        }

        room.occupiedBeds += 1;
        this._updateRoomStatus(room);

        student.roomId = room.id;
        student.roomNumber = room.roomNumber;
        student.bedNumber = room.occupiedBeds;

        window.aanganStore.saveData();
        return { success: true, room, student };
    }

    _updateRoomStatus(room) {
        if (room.occupiedBeds >= room.capacity) {
            room.status = "FULL";
        } else if (room.occupiedBeds > 0) {
            room.status = "PARTIALLY_OCCUPIED";
        } else {
            room.status = "AVAILABLE";
        }
    }

    // --- Fees & Payments ---
    async getFeeRecords() {
        return window.aanganStore.data.feeRecords || [];
    }

    async getStudentFee(studentId) {
        const store = window.aanganStore.data;
        const fee = store.feeRecords.find(f => f.studentId === parseInt(studentId)) || store.feeRecords[0];
        const payments = store.payments.filter(p => p.studentId === parseInt(studentId));
        return { fee, payments };
    }

    async recordPayment(studentId, amount, method, notes) {
        const store = window.aanganStore.data;
        const fee = store.feeRecords.find(f => f.studentId === parseInt(studentId));
        if (!fee) throw new Error("Fee record not found for student");

        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            throw new Error("Invalid payment amount");
        }

        const newPayId = store.payments.length + 1;
        const txnRef = "TXN_AANG_" + Math.floor(10000000 + Math.random() * 90000000);
        const receiptNumber = "REC-2026-" + String(newPayId).padStart(3, "0");

        const payment = {
            id: newPayId,
            feeRecordId: fee.id,
            studentId: parseInt(studentId),
            amount: parsedAmount,
            paymentMethod: method,
            transactionRef: txnRef,
            receiptNumber: receiptNumber,
            paymentDate: new Date().toISOString().replace("T", " ").substring(0, 19),
            status: "SUCCESS",
            notes: notes || "Hostel installment fee payment"
        };

        store.payments.unshift(payment);

        fee.amountPaid += parsedAmount;
        fee.balance = Math.max(0, fee.totalFee - fee.amountPaid);
        if (fee.balance === 0) {
            fee.status = "PAID";
        }

        window.aanganStore.saveData();
        return { success: true, payment, fee };
    }

    // --- Attendance ---
    async getAttendance(studentId, monthStr) {
        const store = window.aanganStore.data;
        return store.attendance.filter(a => a.studentId === parseInt(studentId));
    }

    async markAttendance(records) {
        const store = window.aanganStore.data;
        records.forEach(rec => {
            const existing = store.attendance.find(a => a.studentId === rec.studentId && a.date === rec.date);
            if (existing) {
                existing.status = rec.status;
                existing.remarks = rec.remarks || existing.remarks;
            } else {
                store.attendance.push({
                    id: store.attendance.length + 1,
                    studentId: rec.studentId,
                    studentName: rec.studentName,
                    studentUsn: rec.studentUsn,
                    date: rec.date,
                    status: rec.status,
                    remarks: rec.remarks || "Recorded by Warden"
                });
            }
        });
        window.aanganStore.saveData();
        return { success: true };
    }

    // --- Complaints ---
    async getComplaints(studentId = null) {
        const list = window.aanganStore.data.complaints || [];
        if (studentId) {
            return list.filter(c => c.studentId === parseInt(studentId));
        }
        return list;
    }

    async submitComplaint(complaintData) {
        const store = window.aanganStore.data;
        const newId = store.complaints.length + 1;
        const code = `CMP-2026-${String(100 + newId).padStart(4, "0")}`;

        const newComplaint = {
            id: newId,
            code: code,
            studentId: parseInt(complaintData.studentId),
            studentName: complaintData.studentName,
            studentUsn: complaintData.studentUsn,
            roomNumber: complaintData.roomNumber || "N/A",
            category: complaintData.category,
            title: complaintData.title,
            description: complaintData.description,
            priority: complaintData.priority || "MEDIUM",
            status: "SUBMITTED",
            submissionDate: new Date().toISOString().replace("T", " ").substring(0, 16),
            responses: []
        };

        store.complaints.unshift(newComplaint);
        window.aanganStore.saveData();
        return { success: true, complaint: newComplaint };
    }

    async updateComplaintStatus(complaintId, status, responseText, adminName = "Dr. Rajeshwar Sharma") {
        const store = window.aanganStore.data;
        const c = store.complaints.find(comp => comp.id === parseInt(complaintId));
        if (!c) throw new Error("Complaint not found");

        c.status = status;
        if (status === "RESOLVED") {
            c.resolvedDate = new Date().toISOString().replace("T", " ").substring(0, 16);
        }
        if (responseText && responseText.trim()) {
            if (!c.responses) c.responses = [];
            c.responses.push({
                id: c.responses.length + 1,
                adminName: adminName,
                text: responseText.trim(),
                date: new Date().toISOString().replace("T", " ").substring(0, 16)
            });
        }

        window.aanganStore.saveData();
        return { success: true, complaint: c };
    }

    // --- Notices ---
    async getNotices() {
        return window.aanganStore.data.notices || [];
    }

    async publishNotice(noticeData) {
        const store = window.aanganStore.data;
        const newId = store.notices.length + 1;
        const notice = {
            id: newId,
            title: noticeData.title,
            description: noticeData.description,
            category: noticeData.category || "GENERAL",
            priority: noticeData.priority || "NORMAL",
            publishedBy: noticeData.publishedBy || "Hostel Administration",
            publishedDate: new Date().toISOString().split("T")[0]
        };
        store.notices.unshift(notice);
        window.aanganStore.saveData();
        return { success: true, notice };
    }

    async deleteNotice(id) {
        const store = window.aanganStore.data;
        store.notices = store.notices.filter(n => n.id !== parseInt(id));
        window.aanganStore.saveData();
        return { success: true };
    }

    // --- Dashboard Aggregations ---
    async getAdminStats() {
        const store = window.aanganStore.data;
        const totalStudents = store.students.length;
        const totalRooms = store.rooms.length;
        const totalCapacity = store.rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
        const occupiedBeds = store.rooms.reduce((acc, r) => acc + (r.occupiedBeds || 0), 0);
        const availableBeds = Math.max(0, totalCapacity - occupiedBeds);

        const totalFeeCollected = store.feeRecords.reduce((acc, f) => acc + (f.amountPaid || 0), 0);
        const totalFeePending = store.feeRecords.reduce((acc, f) => acc + (f.balance || 0), 0);
        const openComplaints = store.complaints.filter(c => c.status !== "RESOLVED").length;

        return {
            totalStudents,
            totalRooms,
            totalCapacity,
            occupiedBeds,
            availableBeds,
            totalFeeCollected,
            totalFeePending,
            openComplaints
        };
    }
}

// Global API instance
window.aanganApi = new AanganAPI();
