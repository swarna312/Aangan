package com.aangan.model;

import java.io.Serializable;
import java.time.LocalDateTime;

public class ComplaintResponse implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private int complaintId;
    private int adminId;
    private String adminName;
    private String responseText;
    private LocalDateTime createdAt;

    public ComplaintResponse() {
        this.createdAt = LocalDateTime.now();
    }

    public ComplaintResponse(int id, int complaintId, int adminId, String adminName, String responseText) {
        this.id = id;
        this.complaintId = complaintId;
        this.adminId = adminId;
        this.adminName = adminName;
        this.responseText = responseText;
        this.createdAt = LocalDateTime.now();
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getComplaintId() { return complaintId; }
    public void setComplaintId(int complaintId) { this.complaintId = complaintId; }

    public int getAdminId() { return adminId; }
    public void setAdminId(int adminId) { this.adminId = adminId; }

    public String getAdminName() { return adminName; }
    public void setAdminName(String adminName) { this.adminName = adminName; }

    public String getResponseText() { return responseText; }
    public void setResponseText(String responseText) { this.responseText = responseText; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
