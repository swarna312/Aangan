package com.aangan.service;

import com.aangan.dao.DataRepository;
import com.aangan.model.Student;
import java.util.List;
import java.util.stream.Collectors;

public class StudentServiceImpl implements StudentService {
    private final DataRepository repository;

    public StudentServiceImpl() {
        this.repository = DataRepository.getInstance();
    }

    @Override
    public String getServiceName() {
        return "AanganStudentService";
    }

    @Override
    public boolean isHealthy() {
        return true;
    }

    @Override
    public List<Student> getAllStudents() {
        return repository.getAllStudents();
    }

    @Override
    public Student getStudentById(int id) {
        return repository.getStudentById(id);
    }

    @Override
    public Student registerStudent(Student student) throws ValidationException {
        validateStudentData(student, true);
        return repository.saveStudent(student);
    }

    @Override
    public Student updateStudent(Student student) throws ValidationException {
        if (student.getId() <= 0) {
            throw new ValidationException("Student ID is required for updating record.");
        }
        validateStudentData(student, false);
        return repository.saveStudent(student);
    }

    @Override
    public boolean removeStudent(int id) {
        return repository.deleteStudent(id);
    }

    @Override
    public List<Student> searchStudents(String query, String department, Integer year) {
        return repository.getAllStudents().stream()
                .filter(s -> {
                    boolean matchesQuery = true;
                    if (query != null && !query.trim().isEmpty()) {
                        String q = query.toLowerCase().trim();
                        matchesQuery = (s.getFullName() != null && s.getFullName().toLowerCase().contains(q))
                                || (s.getUsn() != null && s.getUsn().toLowerCase().contains(q))
                                || (s.getEmail() != null && s.getEmail().toLowerCase().contains(q))
                                || (s.getRoomNumber() != null && s.getRoomNumber().toLowerCase().contains(q));
                    }
                    boolean matchesDept = true;
                    if (department != null && !department.trim().isEmpty() && !"ALL".equalsIgnoreCase(department)) {
                        matchesDept = department.equalsIgnoreCase(s.getDepartment());
                    }
                    boolean matchesYear = true;
                    if (year != null && year > 0) {
                        matchesYear = (s.getYearOfStudy() == year);
                    }
                    return matchesQuery && matchesDept && matchesYear;
                })
                .collect(Collectors.toList());
    }

    private void validateStudentData(Student student, boolean isNew) throws ValidationException {
        if (student == null) {
            throw new ValidationException("Student data cannot be empty.");
        }
        if (student.getFullName() == null || student.getFullName().trim().isEmpty()) {
            throw new ValidationException("Student full name is required.");
        }
        if (student.getUsn() == null || student.getUsn().trim().isEmpty()) {
            throw new ValidationException("University Seat Number (USN) is required.");
        }
        if (student.getEmail() == null || !student.getEmail().contains("@")) {
            throw new ValidationException("Valid institutional email address is required.");
        }

        // Duplicate check on registration
        if (isNew) {
            for (Student existing : repository.getAllStudents()) {
                if (existing.getUsn().equalsIgnoreCase(student.getUsn())) {
                    throw new ValidationException("A student with USN " + student.getUsn() + " already exists.");
                }
                if (existing.getEmail().equalsIgnoreCase(student.getEmail())) {
                    throw new ValidationException("A student with email " + student.getEmail() + " already exists.");
                }
            }
        }
    }
}
