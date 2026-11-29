package com.aangan.model;

import java.io.Serializable;
import java.time.LocalDate;

public class FeeRecord implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private int studentId;
    private String studentName;
    private String studentUsn;
    private String academicYear;
    private int semester;
    private double totalFee;
    private double amountPaid;
    private double balance;
    private LocalDate dueDate;
    private String status; // "PAID", "PENDING", "OVERDUE"

    public FeeRecord() {}

    public FeeRecord(int id, int studentId, String academicYear, int semester, double totalFee, double amountPaid, LocalDate dueDate) {
        this.id = id;
        this.studentId = studentId;
        this.academicYear = academicYear;
        this.semester = semester;
        this.totalFee = totalFee;
        this.amountPaid = amountPaid;
        this.balance = Math.max(0, totalFee - amountPaid);
        this.dueDate = dueDate;
        updateStatus();
    }

    public void updateStatus() {
        this.balance = Math.max(0, totalFee - amountPaid);
        if (balance <= 0) {
            this.status = "PAID";
        } else if (dueDate != null && dueDate.isBefore(LocalDate.now())) {
            this.status = "OVERDUE";
        } else {
            this.status = "PENDING";
        }
    }

    public double getPaymentProgressPercentage() {
        if (totalFee <= 0) return 100.0;
        return Math.min(100.0, (amountPaid / totalFee) * 100.0);
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getStudentId() { return studentId; }
    public void setStudentId(int studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentUsn() { return studentUsn; }
    public void setStudentUsn(String studentUsn) { this.studentUsn = studentUsn; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public int getSemester() { return semester; }
    public void setSemester(int semester) { this.semester = semester; }

    public double getTotalFee() { return totalFee; }
    public void setTotalFee(double totalFee) { this.totalFee = totalFee; updateStatus(); }

    public double getAmountPaid() { return amountPaid; }
    public void setAmountPaid(double amountPaid) { this.amountPaid = amountPaid; updateStatus(); }

    public double getBalance() { return balance; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; updateStatus(); }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
