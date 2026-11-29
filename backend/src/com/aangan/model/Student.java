package com.aangan.model;

/**
 * Student entity inheriting from User.
 * Demonstrates Inheritance and Polymorphic method overrides.
 */
public class Student extends User {
    private static final long serialVersionUID = 1L;

    private String usn;
    private String fullName;
    private String department;
    private String course;
    private int yearOfStudy;
    private String phone;
    private String gender;
    private String address;
    private String guardianName;
    private String guardianPhone;
    private Integer roomId;
    private String roomNumber;
    private Integer bedNumber;
    private String admissionDate;

    public Student() {
        super();
        setRole("STUDENT");
    }

    public Student(int id, String username, String email, String passwordHash, String usn, String fullName) {
        super(id, username, email, passwordHash, "STUDENT");
        this.usn = usn;
        this.fullName = fullName;
    }

    @Override
    public String getDisplayName() {
        return this.fullName != null && !this.fullName.isEmpty() ? this.fullName : getUsername();
    }

    @Override
    public String getRoleBadge() {
        return "Student (" + this.usn + ")";
    }

    @Override
    public boolean hasAdminPrivileges() {
        return false;
    }

    // Encapsulated Getters and Setters
    public String getUsn() { return usn; }
    public void setUsn(String usn) { this.usn = usn; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getCourse() { return course; }
    public void setCourse(String course) { this.course = course; }

    public int getYearOfStudy() { return yearOfStudy; }
    public void setYearOfStudy(int yearOfStudy) { this.yearOfStudy = yearOfStudy; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getGuardianName() { return guardianName; }
    public void setGuardianName(String guardianName) { this.guardianName = guardianName; }

    public String getGuardianPhone() { return guardianPhone; }
    public void setGuardianPhone(String guardianPhone) { this.guardianPhone = guardianPhone; }

    public Integer getRoomId() { return roomId; }
    public void setRoomId(Integer roomId) { this.roomId = roomId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getBedNumber() { return bedNumber; }
    public void setBedNumber(Integer bedNumber) { this.bedNumber = bedNumber; }

    public String getAdmissionDate() { return admissionDate; }
    public void setAdmissionDate(String admissionDate) { this.admissionDate = admissionDate; }
}
