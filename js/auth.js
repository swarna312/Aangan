/**
 * AANGAN - Authentication & Route Guard Manager
 * Manages user sessions, credentials validation, and role-based access control.
 */

class AanganAuth {
    constructor() {
        this.sessionKey = "aangan_current_session";
    }

    getCurrentUser() {
        const session = localStorage.getItem(this.sessionKey) || sessionStorage.getItem(this.sessionKey);
        if (session) {
            try {
                return JSON.parse(session);
            } catch (e) {
                console.error("Failed to parse user session", e);
            }
        }
        return null;
    }

    setCurrentUser(user, rememberMe = true) {
        const payload = JSON.stringify(user);
        if (rememberMe) {
            localStorage.setItem(this.sessionKey, payload);
        } else {
            sessionStorage.setItem(this.sessionKey, payload);
        }
    }

    logout() {
        localStorage.removeItem(this.sessionKey);
        sessionStorage.removeItem(this.sessionKey);
        // Determine root relative path to login
        const currentPath = window.location.pathname;
        if (currentPath.includes("/student/") || currentPath.includes("/admin/")) {
            window.location.href = "../login.html";
        } else {
            window.location.href = "login.html";
        }
    }

    requireAuth(requiredRole = null) {
        const user = this.getCurrentUser();
        const currentPath = window.location.pathname;
        const isInSubfolder = currentPath.includes("/student/") || currentPath.includes("/admin/");
        const loginUrl = isInSubfolder ? "../login.html" : "login.html";
        const studentHome = isInSubfolder ? "../student/dashboard.html" : "student/dashboard.html";
        const adminHome = isInSubfolder ? "../admin/dashboard.html" : "admin/dashboard.html";

        if (!user) {
            console.warn("Unauthenticated access detected, redirecting to login...");
            window.location.href = loginUrl;
            return false;
        }

        if (requiredRole && user.role !== requiredRole) {
            console.warn(`Role mismatch: Expected ${requiredRole}, got ${user.role}`);
            if (user.role === "STUDENT") {
                window.location.href = studentHome;
            } else if (user.role === "ADMIN") {
                window.location.href = adminHome;
            } else {
                window.location.href = loginUrl;
            }
            return false;
        }

        return true;
    }

    populateUserInfoUI() {
        const user = this.getCurrentUser();
        if (!user) return;

        // Update elements with data attributes
        document.querySelectorAll("[data-user-name]").forEach(el => {
            el.textContent = user.displayName || user.username;
        });

        document.querySelectorAll("[data-user-role]").forEach(el => {
            el.textContent = user.roleBadge || (user.role === "ADMIN" ? "Hostel Administrator" : `Student (${user.usn || ""})`);
        });

        document.querySelectorAll("[data-user-email]").forEach(el => {
            el.textContent = user.email || "";
        });

        document.querySelectorAll("[data-user-usn]").forEach(el => {
            el.textContent = user.usn || "";
        });

        document.querySelectorAll("[data-user-room]").forEach(el => {
            el.textContent = user.roomNumber || "Not Allocated";
        });

        document.querySelectorAll("[data-user-avatar]").forEach(el => {
            const initials = (user.displayName || user.username || "AS")
                .split(" ")
                .map(n => n[0])
                .join("")
                .substring(0, 2)
                .toUpperCase();
            el.textContent = initials;
            if (el.tagName === 'IMG') {
                el.style.display = 'none';
            }
        });
    }
}

// Global Auth instance
window.aanganAuth = new AanganAuth();

// Automatically update backend status pill and user info when DOM loads
document.addEventListener("DOMContentLoaded", () => {
    if (window.aanganApi) {
        window.aanganApi.updateBackendStatusBadge();
    }
    if (window.aanganAuth) {
        window.aanganAuth.populateUserInfoUI();
    }

    // Attach global logout triggers
    document.querySelectorAll(".logout-trigger, [data-action='logout']").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            if (confirm("Are you sure you want to log out of AANGAN?")) {
                window.aanganAuth.logout();
            }
        });
    });
});
