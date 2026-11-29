package com.aangan.model;

import java.io.Serializable;
import java.time.LocalDate;

public class RoomAllocation implements Serializable {
    private static final long serialVersionUID = 1L;

    private int id;
    private int studentId;
    private int roomId;
    private int bedNumber;
    private LocalDate allocatedDate;
    private LocalDate vacatedDate;
    private String status; // "ACTIVE", "TRANSFERRED", "VACATED"

    public RoomAllocation() {
        this.allocatedDate = LocalDate.now();
        this.status = "ACTIVE";
    }

    public RoomAllocation(int id, int studentId, int roomId, int bedNumber, LocalDate allocatedDate, String status) {
        this.id = id;
        this.studentId = studentId;
        this.roomId = roomId;
        this.bedNumber = bedNumber;
        this.allocatedDate = allocatedDate;
        this.status = status;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getStudentId() { return studentId; }
    public void setStudentId(int studentId) { this.studentId = studentId; }

    public int getRoomId() { return roomId; }
    public void setRoomId(int roomId) { this.roomId = roomId; }

    public int getBedNumber() { return bedNumber; }
    public void setBedNumber(int bedNumber) { this.bedNumber = bedNumber; }

    public LocalDate getAllocatedDate() { return allocatedDate; }
    public void setAllocatedDate(LocalDate allocatedDate) { this.allocatedDate = allocatedDate; }

    public LocalDate getVacatedDate() { return vacatedDate; }
    public void setVacatedDate(LocalDate vacatedDate) { this.vacatedDate = vacatedDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
