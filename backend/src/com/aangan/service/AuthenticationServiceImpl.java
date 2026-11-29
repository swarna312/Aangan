package com.aangan.service;

import com.aangan.dao.DataRepository;
import com.aangan.model.User;

public class AuthenticationServiceImpl implements AuthenticationService {
    private final DataRepository repository;

    public AuthenticationServiceImpl() {
        this.repository = DataRepository.getInstance();
    }

    @Override
    public String getServiceName() {
        return "AanganAuthenticationService";
    }

    @Override
    public boolean isHealthy() {
        return true;
    }

    @Override
    public User authenticate(String identifier, String password, String expectedRole) throws AuthenticationException {
        if (identifier == null || identifier.trim().isEmpty()) {
            throw new AuthenticationException("Username, USN or Email is required.");
        }
        if (password == null || password.trim().isEmpty()) {
            throw new AuthenticationException("Password is required.");
        }

        User user = repository.findUserByUsernameOrEmail(identifier.trim());
        if (user == null) {
            throw new AuthenticationException("No account found matching '" + identifier + "'. Please check your credentials.");
        }

        // Demo password check: accept 'admin123' for admin, 'student123' for student, or matching passwordHash
        boolean passwordMatches = password.equals(user.getPasswordHash())
                || ("ADMIN".equalsIgnoreCase(user.getRole()) && password.equals("admin123"))
                || ("STUDENT".equalsIgnoreCase(user.getRole()) && password.equals("student123"));

        if (!passwordMatches) {
            throw new AuthenticationException("Invalid password. Please try again.");
        }

        if (expectedRole != null && !expectedRole.equalsIgnoreCase(user.getRole())) {
            throw new AuthenticationException("Access Denied: This portal is reserved for " + expectedRole + " accounts.");
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new AuthenticationException("This account is currently inactive or suspended. Please contact hostel admin.");
        }

        return user;
    }

    @Override
    public boolean validateSession(String token) {
        return token != null && !token.trim().isEmpty();
    }
}
