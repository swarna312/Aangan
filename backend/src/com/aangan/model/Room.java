package com.aangan.model;

import java.io.Serializable;

/**
 * Encapsulated Room entity representing hostel accommodation units.
 */
public class Room implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private String roomNumber;
    private int floorNumber;
    private String roomType; // "SINGLE", "DOUBLE", "TRIPLE", "FOUR_SHARING"
    private int capacity;
    private int occupiedBeds;
    private double baseFee;
    private String status; // "AVAILABLE", "PARTIALLY_OCCUPIED", "FULL", "MAINTENANCE"
    private String amenities;

    public Room() {}

    public Room(int id, String roomNumber, int floorNumber, String roomType, int capacity, int occupiedBeds, double baseFee, String status, String amenities) {
        this.id = id;
        this.roomNumber = roomNumber;
        this.floorNumber = floorNumber;
        this.roomType = roomType;
        this.capacity = capacity;
        this.occupiedBeds = occupiedBeds;
        this.baseFee = baseFee;
        this.status = status;
        this.amenities = amenities;
        updateStatus();
    }

    public void updateStatus() {
        if ("MAINTENANCE".equalsIgnoreCase(this.status)) return;
        if (occupiedBeds >= capacity) {
            this.status = "FULL";
        } else if (occupiedBeds > 0) {
            this.status = "PARTIALLY_OCCUPIED";
        } else {
            this.status = "AVAILABLE";
        }
    }

    public boolean hasAvailableBed() {
        return occupiedBeds < capacity && !"MAINTENANCE".equalsIgnoreCase(status);
    }

    public int getAvailableBeds() {
        return Math.max(0, capacity - occupiedBeds);
    }

    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public int getFloorNumber() { return floorNumber; }
    public void setFloorNumber(int floorNumber) { this.floorNumber = floorNumber; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; updateStatus(); }

    public int getOccupiedBeds() { return occupiedBeds; }
    public void setOccupiedBeds(int occupiedBeds) { this.occupiedBeds = occupiedBeds; updateStatus(); }

    public double getBaseFee() { return baseFee; }
    public void setBaseFee(double baseFee) { this.baseFee = baseFee; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAmenities() { return amenities; }
    public void setAmenities(String amenities) { this.amenities = amenities; }
}
