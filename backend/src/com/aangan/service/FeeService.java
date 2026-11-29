package com.aangan.service;

import com.aangan.model.FeeRecord;
import com.aangan.model.Payment;
import java.util.List;

public interface FeeService extends HostelService {
    List<FeeRecord> getAllFeeRecords();
    FeeRecord getFeeRecordByStudentId(int studentId);
    Payment processPayment(int studentId, double amount, String method, String notes) throws PaymentException;
    List<Payment> getPaymentHistory(int studentId);

    class PaymentException extends Exception {
        public PaymentException(String message) {
            super(message);
        }
    }
}
