package com.aangan.service;

import com.aangan.dao.DataRepository;
import com.aangan.model.Complaint;
import java.util.List;

public class ComplaintServiceImpl implements ComplaintService {
    private final DataRepository repository;

    public ComplaintServiceImpl() {
        this.repository = DataRepository.getInstance();
    }

    @Override
    public String getServiceName() {
        return "AanganComplaintService";
    }

    @Override
    public boolean isHealthy() {
        return true;
    }

    @Override
    public List<Complaint> getAllComplaints() {
        return repository.getAllComplaints();
    }

    @Override
    public List<Complaint> getComplaintsByStudent(int studentId) {
        return repository.getComplaintsByStudent(studentId);
    }

    @Override
    public Complaint fileComplaint(int studentId, String category, String title, String description, String priority) throws ValidationException {
        if (title == null || title.trim().isEmpty()) {
            throw new ValidationException("Complaint title is required.");
        }
        if (category == null || category.trim().isEmpty()) {
            throw new ValidationException("Category is required.");
        }
        if (description == null || description.trim().isEmpty()) {
            throw new ValidationException("Description is required.");
        }
        return repository.createComplaint(studentId, category, title, description, priority != null ? priority : "MEDIUM");
    }

    @Override
    public Complaint resolveOrUpdateComplaint(int complaintId, String status, String adminResponse, int adminId, String adminName) {
        return repository.updateComplaintStatus(complaintId, status, adminResponse, adminId, adminName);
    }
}
