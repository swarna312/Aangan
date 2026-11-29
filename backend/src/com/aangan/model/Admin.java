package com.aangan.model;

/**
 * Admin entity inheriting from User.
 * Demonstrates Inheritance and Polymorphic method overrides.
 */
public class Admin extends User {
    private static final long serialVersionUID = 1L;

    private String adminCode;
    private String fullName;
    private String designation;
    private String department;
    private String phone;

    public Admin() {
        super();
        setRole("ADMIN");
    }

    public Admin(int id, String username, String email, String passwordHash, String adminCode, String fullName) {
        super(id, username, email, passwordHash, "ADMIN");
        this.adminCode = adminCode;
        this.fullName = fullName;
    }

    @Override
    public String getDisplayName() {
        return this.fullName != null && !this.fullName.isEmpty() ? this.fullName : getUsername();
    }

    @Override
    public String getRoleBadge() {
        return "Hostel Administrator (" + (designation != null ? designation : "Admin") + ")";
    }

    @Override
    public boolean hasAdminPrivileges() {
        return true;
    }

    public String getAdminCode() { return adminCode; }
    public void setAdminCode(String adminCode) { this.adminCode = adminCode; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
}
