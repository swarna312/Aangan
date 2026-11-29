package com.aangan.dao;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * Manages database connection settings for MySQL.
 */
public class DatabaseConfig {
    private static final String URL = "jdbc:mysql://localhost:3306/aangan_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final String USER = "root";
    private static final String PASSWORD = "password";

    private static boolean driverLoaded = false;

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            driverLoaded = true;
        } catch (ClassNotFoundException e) {
            driverLoaded = false;
        }
    }

    public static boolean isDriverAvailable() {
        return driverLoaded;
    }

    public static Connection getConnection() throws SQLException {
        if (!driverLoaded) {
            throw new SQLException("MySQL JDBC Driver not found in classpath. Operating in in-memory repository mode.");
        }
        return DriverManager.getConnection(URL, USER, PASSWORD);
    }
}
