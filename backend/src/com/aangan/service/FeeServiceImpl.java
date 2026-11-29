package com.aangan.service;

import com.aangan.dao.DataRepository;
import com.aangan.model.FeeRecord;
import com.aangan.model.Payment;
import java.util.List;

public class FeeServiceImpl implements FeeService {
    private final DataRepository repository;

    public FeeServiceImpl() {
        this.repository = DataRepository.getInstance();
    }

    @Override
    public String getServiceName() {
        return "AanganFeeService";
    }

    @Override
    public boolean isHealthy() {
        return true;
    }

    @Override
    public List<FeeRecord> getAllFeeRecords() {
        return repository.getAllFeeRecords();
    }

    @Override
    public FeeRecord getFeeRecordByStudentId(int studentId) {
        return repository.getFeeRecordByStudentId(studentId);
    }

    @Override
    public Payment processPayment(int studentId, double amount, String method, String notes) throws PaymentException {
        if (amount <= 0) {
            throw new PaymentException("Payment amount must be greater than zero.");
        }
        try {
            return repository.recordPayment(studentId, amount, method, notes);
        } catch (Exception e) {
            throw new PaymentException(e.getMessage());
        }
    }

    @Override
    public List<Payment> getPaymentHistory(int studentId) {
        return repository.getPaymentsByStudentId(studentId);
    }
}
