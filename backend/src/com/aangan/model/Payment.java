package com.aangan.model;

import java.io.Serializable;
import java.time.LocalDateTime;

public class Payment implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private int feeRecordId;
    private int studentId;
    private double amount;
    private String paymentMethod; // "ONLINE_NETBANKING", "UPI", "CREDIT_DEBIT_CARD", "CASH", "DEMO_SIMULATION"
    private String transactionRef;
    private String receiptNumber;
    private LocalDateTime paymentDate;
    private String status; // "SUCCESS", "FAILED", "PENDING"
    private String notes;

    public Payment() {
        this.paymentDate = LocalDateTime.now();
        this.status = "SUCCESS";
    }

    public Payment(int id, int feeRecordId, int studentId, double amount, String paymentMethod, String transactionRef, String receiptNumber) {
        this.id = id;
        this.feeRecordId = feeRecordId;
        this.studentId = studentId;
        this.amount = amount;
        this.paymentMethod = paymentMethod;
        this.transactionRef = transactionRef;
        this.receiptNumber = receiptNumber;
        this.paymentDate = LocalDateTime.now();
        this.status = "SUCCESS";
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getFeeRecordId() { return feeRecordId; }
    public void setFeeRecordId(int feeRecordId) { this.feeRecordId = feeRecordId; }

    public int getStudentId() { return studentId; }
    public void setStudentId(int studentId) { this.studentId = studentId; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getTransactionRef() { return transactionRef; }
    public void setTransactionRef(String transactionRef) { this.transactionRef = transactionRef; }

    public String getReceiptNumber() { return receiptNumber; }
    public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }

    public LocalDateTime getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
