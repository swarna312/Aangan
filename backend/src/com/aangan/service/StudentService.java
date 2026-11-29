package com.aangan.service;

import com.aangan.model.Student;
import java.util.List;

public interface StudentService extends HostelService {
    List<Student> getAllStudents();
    Student getStudentById(int id);
    Student registerStudent(Student student) throws ValidationException;
    Student updateStudent(Student student) throws ValidationException;
    boolean removeStudent(int id);
    List<Student> searchStudents(String query, String department, Integer year);

    class ValidationException extends Exception {
        public ValidationException(String message) {
            super(message);
        }
    }
}
