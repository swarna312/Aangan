package com.aangan.service;

import com.aangan.model.Complaint;
import java.util.List;

public interface ComplaintService extends HostelService {
    List<Complaint> getAllComplaints();
    List<Complaint> getComplaintsByStudent(int studentId);
    Complaint fileComplaint(int studentId, String category, String title, String description, String priority) throws ValidationException;
    Complaint resolveOrUpdateComplaint(int complaintId, String status, String adminResponse, int adminId, String adminName);

    class ValidationException extends Exception {
        public ValidationException(String message) {
            super(message);
        }
    }
}
