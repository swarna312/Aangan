package com.aangan.service;

import com.aangan.dao.DataRepository;
import com.aangan.model.Room;
import com.aangan.model.Student;
import java.util.List;

public class RoomServiceImpl implements RoomService {
    private final DataRepository repository;

    public RoomServiceImpl() {
        this.repository = DataRepository.getInstance();
    }

    @Override
    public String getServiceName() {
        return "AanganRoomService";
    }

    @Override
    public boolean isHealthy() {
        return true;
    }

    @Override
    public List<Room> getAllRooms() {
        return repository.getAllRooms();
    }

    @Override
    public Room getRoomById(int id) {
        return repository.getRoomById(id);
    }

    @Override
    public Room createRoom(Room room) throws ValidationException {
        if (room == null || room.getRoomNumber() == null || room.getRoomNumber().trim().isEmpty()) {
            throw new ValidationException("Room number is required.");
        }
        if (room.getCapacity() <= 0) {
            throw new ValidationException("Room capacity must be at least 1.");
        }
        for (Room r : repository.getAllRooms()) {
            if (r.getRoomNumber().equalsIgnoreCase(room.getRoomNumber())) {
                throw new ValidationException("Room number " + room.getRoomNumber() + " already exists.");
            }
        }
        return repository.saveRoom(room);
    }

    @Override
    public Room updateRoom(Room room) throws ValidationException {
        if (room.getId() <= 0) {
            throw new ValidationException("Room ID is required.");
        }
        if (room.getCapacity() < room.getOccupiedBeds()) {
            throw new ValidationException("Capacity cannot be reduced below current occupants (" + room.getOccupiedBeds() + ").");
        }
        return repository.saveRoom(room);
    }

    @Override
    public boolean allocateBed(int roomId, int studentId) throws AllocationException {
        Room room = repository.getRoomById(roomId);
        if (room == null) {
            throw new AllocationException("Room not found with ID " + roomId);
        }
        if (!room.hasAvailableBed()) {
            throw new AllocationException("Room " + room.getRoomNumber() + " is already at maximum capacity.");
        }

        Student student = repository.getStudentById(studentId);
        if (student == null) {
            throw new AllocationException("Student not found with ID " + studentId);
        }

        // If previously allocated to another room, decrement previous room occupancy
        if (student.getRoomId() != null && student.getRoomId() != roomId) {
            Room oldRoom = repository.getRoomById(student.getRoomId());
            if (oldRoom != null) {
                oldRoom.setOccupiedBeds(Math.max(0, oldRoom.getOccupiedBeds() - 1));
            }
        }

        room.setOccupiedBeds(room.getOccupiedBeds() + 1);
        student.setRoomId(room.getId());
        student.setRoomNumber(room.getRoomNumber());
        student.setBedNumber(room.getOccupiedBeds());
        return true;
    }

    @Override
    public boolean deallocateBed(int roomId, int studentId) {
        Room room = repository.getRoomById(roomId);
        Student student = repository.getStudentById(studentId);
        if (room != null) {
            room.setOccupiedBeds(Math.max(0, room.getOccupiedBeds() - 1));
        }
        if (student != null) {
            student.setRoomId(null);
            student.setRoomNumber(null);
            student.setBedNumber(null);
        }
        return true;
    }

    @Override
    public boolean deleteRoom(int id) throws ValidationException {
        try {
            return repository.deleteRoom(id);
        } catch (IllegalStateException e) {
            throw new ValidationException(e.getMessage());
        }
    }
}
