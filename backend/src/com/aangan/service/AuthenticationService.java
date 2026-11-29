package com.aangan.service;

import com.aangan.model.User;

public interface AuthenticationService extends HostelService {
    User authenticate(String identifier, String password, String expectedRole) throws AuthenticationException;
    boolean validateSession(String token);

    class AuthenticationException extends Exception {
        public AuthenticationException(String message) {
            super(message);
        }
    }
}
