package com.aangan.model;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class Complaint implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String complaintCode;
    private int studentId;
    private String studentName;
    private String studentUsn;
    private String roomNumber;
    private String category; // "ROOM_MAINTENANCE", "PLUMBING", "ELECTRICAL", "CLEANING", "FOOD", "WIFI", "OTHER"
    private String title;
    private String description;
    private String priority; // "LOW", "MEDIUM", "HIGH", "URGENT"
    private String status; // "SUBMITTED", "PENDING", "IN_PROGRESS", "RESOLVED"
    private String attachmentUrl;
    private LocalDateTime submissionDate;
    private LocalDateTime resolvedDate;
    private List<ComplaintResponse> responses;

    public Complaint() {
        this.submissionDate = LocalDateTime.now();
        this.status = "SUBMITTED";
        this.priority = "MEDIUM";
        this.responses = new ArrayList<>();
    }

    public Complaint(int id, String complaintCode, int studentId, String category, String title, String description, String priority) {
        this.id = id;
        this.complaintCode = complaintCode;
        this.studentId = studentId;
        this.category = category;
        this.title = title;
        this.description = description;
        this.priority = priority;
        this.status = "SUBMITTED";
        this.submissionDate = LocalDateTime.now();
        this.responses = new ArrayList<>();
    }

    public void addResponse(ComplaintResponse response) {
        if (responses == null) responses = new ArrayList<>();
        responses.add(response);
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getComplaintCode() { return complaintCode; }
    public void setComplaintCode(String complaintCode) { this.complaintCode = complaintCode; }

    public int getStudentId() { return studentId; }
    public void setStudentId(int studentId) { this.studentId = studentId; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentUsn() { return studentUsn; }
    public void setStudentUsn(String studentUsn) { this.studentUsn = studentUsn; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAttachmentUrl() { return attachmentUrl; }
    public void setAttachmentUrl(String attachmentUrl) { this.attachmentUrl = attachmentUrl; }

    public LocalDateTime getSubmissionDate() { return submissionDate; }
    public void setSubmissionDate(LocalDateTime submissionDate) { this.submissionDate = submissionDate; }

    public LocalDateTime getResolvedDate() { return resolvedDate; }
    public void setResolvedDate(LocalDateTime resolvedDate) { this.resolvedDate = resolvedDate; }

    public List<ComplaintResponse> getResponses() { return responses; }
    public void setResponses(List<ComplaintResponse> responses) { this.responses = responses; }
}
