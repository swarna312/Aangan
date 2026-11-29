package com.aangan.service;

import com.aangan.model.Room;
import java.util.List;

public interface RoomService extends HostelService {
    List<Room> getAllRooms();
    Room getRoomById(int id);
    Room createRoom(Room room) throws ValidationException;
    Room updateRoom(Room room) throws ValidationException;
    boolean allocateBed(int roomId, int studentId) throws AllocationException;
    boolean deallocateBed(int roomId, int studentId);
    boolean deleteRoom(int id) throws ValidationException;

    class ValidationException extends Exception {
        public ValidationException(String message) {
            super(message);
        }
    }

    class AllocationException extends Exception {
        public AllocationException(String message) {
            super(message);
        }
    }
}
