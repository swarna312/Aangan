package com.aangan.server;

import com.aangan.dao.DataRepository;
import com.aangan.model.*;
import com.aangan.service.*;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.*;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * AANGAN Standalone Java HTTP Server and REST API.
 * Uses native Java JDK HTTP server (zero external dependencies required).
 */
public class AanganServer {
    private static final int PORT = 8080;
    private static final String BASE_WEB_DIR = ".";

    private final AuthenticationService authService = new AuthenticationServiceImpl();
    private final StudentService studentService = new StudentServiceImpl();
    private final RoomService roomService = new RoomServiceImpl();
    private final FeeService feeService = new FeeServiceImpl();
    private final ComplaintService complaintService = new ComplaintServiceImpl();
    private final NoticeService noticeService = new NoticeServiceImpl();
    private final DataRepository repository = DataRepository.getInstance();

    public static void main(String[] args) {
        try {
            AanganServer server = new AanganServer();
            server.start();
        } catch (Exception e) {
            System.err.println("Failed to start AANGAN Server: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public void start() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // API Endpoints
        server.createContext("/api/health", new HealthHandler());
        server.createContext("/api/auth/login", new AuthHandler());
        server.createContext("/api/students", new StudentHandler());
        server.createContext("/api/rooms", new RoomHandler());
        server.createContext("/api/fees", new FeeHandler());
        server.createContext("/api/attendance", new AttendanceHandler());
        server.createContext("/api/complaints", new ComplaintHandler());
        server.createContext("/api/notices", new NoticeHandler());
        server.createContext("/api/stats", new StatsHandler());

        // Static Web Files Server
        server.createContext("/", new StaticFileHandler());

        server.setExecutor(null); // default executor
        server.start();

        System.out.println("==========================================================");
        System.out.println("  AANGAN - Hostel Management System");
        System.out.println("  \"A Better Place to Call Home.\"");
        System.out.println("==========================================================");
        System.out.println("  REST API & Static Web Server running at:");
        System.out.println("  >>> http://localhost:" + PORT + "/ <<<");
        System.out.println("  Health Check: http://localhost:" + PORT + "/api/health");
        System.out.println("==========================================================");
    }

    // --- Helper Methods ---

    private static void enableCORS(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
    }

    private static void sendJsonResponse(HttpExchange exchange, int statusCode, String json) throws IOException {
        enableCORS(exchange);
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String readRequestBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody();
             BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            return reader.lines().collect(Collectors.joining("\n"));
        }
    }

    private static Map<String, String> parseQueryParams(String query) {
        Map<String, String> params = new HashMap<>();
        if (query == null || query.isEmpty()) return params;
        for (String param : query.split("&")) {
            String[] pair = param.split("=", 2);
            if (pair.length > 0) {
                String key = URLDecoder.decode(pair[0], StandardCharsets.UTF_8);
                String val = pair.length > 1 ? URLDecoder.decode(pair[1], StandardCharsets.UTF_8) : "";
                params.put(key, val);
            }
        }
        return params;
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\b", "\\b")
                .replace("\f", "\\f")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    // --- Handlers ---

    private class HealthHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            String json = "{\"status\":\"UP\",\"name\":\"AANGAN Hostel Management\",\"version\":\"2.0.0\",\"serverTime\":\""
                    + LocalDateTime.now() + "\"}";
            sendJsonResponse(exchange, 200, json);
        }
    }

    private class AuthHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJsonResponse(exchange, 405, "{\"error\":\"Method Not Allowed\"}");
                return;
            }

            String body = readRequestBody(exchange);
            // Parse simple JSON or query parameters
            String username = extractJsonField(body, "username");
            String password = extractJsonField(body, "password");
            String role = extractJsonField(body, "role");

            try {
                User user = authService.authenticate(username, password, role);
                StringBuilder sb = new StringBuilder();
                sb.append("{")
                        .append("\"success\":true,")
                        .append("\"token\":\"demo-session-token-").append(System.currentTimeMillis()).append("\",")
                        .append("\"user\":{")
                        .append("\"id\":").append(user.getId()).append(",")
                        .append("\"username\":\"").append(escapeJson(user.getUsername())).append("\",")
                        .append("\"email\":\"").append(escapeJson(user.getEmail())).append("\",")
                        .append("\"role\":\"").append(user.getRole()).append("\",")
                        .append("\"displayName\":\"").append(escapeJson(user.getDisplayName())).append("\",")
                        .append("\"roleBadge\":\"").append(escapeJson(user.getRoleBadge())).append("\"");

                if (user instanceof Student) {
                    Student s = (Student) user;
                    sb.append(",\"usn\":\"").append(escapeJson(s.getUsn())).append("\"")
                            .append(",\"department\":\"").append(escapeJson(s.getDepartment())).append("\"")
                            .append(",\"roomNumber\":\"").append(escapeJson(s.getRoomNumber())).append("\"")
                            .append(",\"bedNumber\":").append(s.getBedNumber() != null ? s.getBedNumber() : 1);
                } else if (user instanceof Admin) {
                    Admin a = (Admin) user;
                    sb.append(",\"adminCode\":\"").append(escapeJson(a.getAdminCode())).append("\"")
                            .append(",\"designation\":\"").append(escapeJson(a.getDesignation())).append("\"");
                }
                sb.append("}}");
                sendJsonResponse(exchange, 200, sb.toString());
            } catch (AuthenticationService.AuthenticationException e) {
                sendJsonResponse(exchange, 401, "{\"success\":false,\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            }
        }
    }

    private class StudentHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String method = exchange.getRequestMethod();
            if ("GET".equalsIgnoreCase(method)) {
                Map<String, String> q = parseQueryParams(exchange.getRequestURI().getQuery());
                String search = q.get("query");
                String dept = q.get("department");
                Integer year = q.containsKey("year") ? Integer.parseInt(q.get("year")) : null;

                List<Student> list = studentService.searchStudents(search, dept, year);
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    Student s = list.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(s.getId()).append(",")
                            .append("\"usn\":\"").append(escapeJson(s.getUsn())).append("\",")
                            .append("\"fullName\":\"").append(escapeJson(s.getFullName())).append("\",")
                            .append("\"email\":\"").append(escapeJson(s.getEmail())).append("\",")
                            .append("\"phone\":\"").append(escapeJson(s.getPhone())).append("\",")
                            .append("\"department\":\"").append(escapeJson(s.getDepartment())).append("\",")
                            .append("\"course\":\"").append(escapeJson(s.getCourse())).append("\",")
                            .append("\"yearOfStudy\":").append(s.getYearOfStudy()).append(",")
                            .append("\"gender\":\"").append(escapeJson(s.getGender())).append("\",")
                            .append("\"address\":\"").append(escapeJson(s.getAddress())).append("\",")
                            .append("\"guardianName\":\"").append(escapeJson(s.getGuardianName())).append("\",")
                            .append("\"guardianPhone\":\"").append(escapeJson(s.getGuardianPhone())).append("\",")
                            .append("\"roomNumber\":\"").append(escapeJson(s.getRoomNumber())).append("\",")
                            .append("\"bedNumber\":").append(s.getBedNumber() != null ? s.getBedNumber() : "null").append(",")
                            .append("\"roomId\":").append(s.getRoomId() != null ? s.getRoomId() : "null")
                            .append("}");
                }
                sb.append("]");
                sendJsonResponse(exchange, 200, sb.toString());
            } else if ("POST".equalsIgnoreCase(method)) {
                String body = readRequestBody(exchange);
                Student s = new Student();
                s.setFullName(extractJsonField(body, "fullName"));
                s.setUsn(extractJsonField(body, "usn"));
                s.setEmail(extractJsonField(body, "email"));
                s.setPhone(extractJsonField(body, "phone"));
                s.setDepartment(extractJsonField(body, "department"));
                s.setCourse(extractJsonField(body, "course"));
                String yr = extractJsonField(body, "yearOfStudy");
                s.setYearOfStudy(yr.isEmpty() ? 1 : Integer.parseInt(yr));
                s.setGender(extractJsonField(body, "gender"));
                s.setAddress(extractJsonField(body, "address"));
                s.setGuardianName(extractJsonField(body, "guardianName"));
                s.setGuardianPhone(extractJsonField(body, "guardianPhone"));
                s.setUsername(s.getUsn().toLowerCase());
                s.setPasswordHash("student123");

                try {
                    Student created = studentService.registerStudent(s);
                    sendJsonResponse(exchange, 201, "{\"success\":true,\"id\":" + created.getId() + ",\"message\":\"Student registered successfully.\"}");
                } catch (StudentService.ValidationException e) {
                    sendJsonResponse(exchange, 400, "{\"success\":false,\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
                }
            } else if ("DELETE".equalsIgnoreCase(method)) {
                Map<String, String> q = parseQueryParams(exchange.getRequestURI().getQuery());
                int id = Integer.parseInt(q.getOrDefault("id", "0"));
                boolean ok = studentService.removeStudent(id);
                sendJsonResponse(exchange, ok ? 200 : 404, "{\"success\":" + ok + "}");
            }
        }
    }

    private class RoomHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String method = exchange.getRequestMethod();
            if ("GET".equalsIgnoreCase(method)) {
                List<Room> list = roomService.getAllRooms();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    Room r = list.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(r.getId()).append(",")
                            .append("\"roomNumber\":\"").append(escapeJson(r.getRoomNumber())).append("\",")
                            .append("\"floorNumber\":").append(r.getFloorNumber()).append(",")
                            .append("\"roomType\":\"").append(r.getRoomType()).append("\",")
                            .append("\"capacity\":").append(r.getCapacity()).append(",")
                            .append("\"occupiedBeds\":").append(r.getOccupiedBeds()).append(",")
                            .append("\"availableBeds\":").append(r.getAvailableBeds()).append(",")
                            .append("\"baseFee\":").append(r.getBaseFee()).append(",")
                            .append("\"status\":\"").append(r.getStatus()).append("\",")
                            .append("\"amenities\":\"").append(escapeJson(r.getAmenities())).append("\"")
                            .append("}");
                }
                sb.append("]");
                sendJsonResponse(exchange, 200, sb.toString());
            } else if ("POST".equalsIgnoreCase(method)) {
                String body = readRequestBody(exchange);
                Room r = new Room();
                r.setRoomNumber(extractJsonField(body, "roomNumber"));
                r.setFloorNumber(Integer.parseInt(extractJsonField(body, "floorNumber")));
                r.setRoomType(extractJsonField(body, "roomType"));
                r.setCapacity(Integer.parseInt(extractJsonField(body, "capacity")));
                r.setBaseFee(Double.parseDouble(extractJsonField(body, "baseFee")));
                r.setAmenities(extractJsonField(body, "amenities"));

                try {
                    Room created = roomService.createRoom(r);
                    sendJsonResponse(exchange, 201, "{\"success\":true,\"id\":" + created.getId() + ",\"message\":\"Room added successfully.\"}");
                } catch (RoomService.ValidationException e) {
                    sendJsonResponse(exchange, 400, "{\"success\":false,\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
                }
            }
        }
    }

    private class FeeHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String path = exchange.getRequestURI().getPath();
            if ("POST".equalsIgnoreCase(exchange.getRequestMethod()) && path.endsWith("/pay")) {
                String body = readRequestBody(exchange);
                int studentId = Integer.parseInt(extractJsonField(body, "studentId"));
                double amount = Double.parseDouble(extractJsonField(body, "amount"));
                String method = extractJsonField(body, "paymentMethod");
                String notes = extractJsonField(body, "notes");

                try {
                    Payment p = feeService.processPayment(studentId, amount, method, notes);
                    sendJsonResponse(exchange, 200, "{\"success\":true,\"receiptNumber\":\"" + p.getReceiptNumber()
                            + "\",\"transactionRef\":\"" + p.getTransactionRef() + "\",\"amount\":" + p.getAmount() + "}");
                } catch (FeeService.PaymentException e) {
                    sendJsonResponse(exchange, 400, "{\"success\":false,\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
                }
            } else {
                List<FeeRecord> list = feeService.getAllFeeRecords();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    FeeRecord f = list.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(f.getId()).append(",")
                            .append("\"studentId\":").append(f.getStudentId()).append(",")
                            .append("\"studentName\":\"").append(escapeJson(f.getStudentName())).append("\",")
                            .append("\"studentUsn\":\"").append(escapeJson(f.getStudentUsn())).append("\",")
                            .append("\"totalFee\":").append(f.getTotalFee()).append(",")
                            .append("\"amountPaid\":").append(f.getAmountPaid()).append(",")
                            .append("\"balance\":").append(f.getBalance()).append(",")
                            .append("\"status\":\"").append(f.getStatus()).append("\",")
                            .append("\"dueDate\":\"").append(f.getDueDate()).append("\"")
                            .append("}");
                }
                sb.append("]");
                sendJsonResponse(exchange, 200, sb.toString());
            }
        }
    }

    private class AttendanceHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                String body = readRequestBody(exchange);
                int studentId = Integer.parseInt(extractJsonField(body, "studentId"));
                String dateStr = extractJsonField(body, "date");
                LocalDate d = dateStr.isEmpty() ? LocalDate.now() : LocalDate.parse(dateStr);
                String status = extractJsonField(body, "status");
                String remarks = extractJsonField(body, "remarks");

                AttendanceRecord rec = repository.markAttendance(studentId, d, status, remarks);
                sendJsonResponse(exchange, 200, "{\"success\":true,\"id\":" + rec.getId() + "}");
            } else {
                Map<String, String> q = parseQueryParams(exchange.getRequestURI().getQuery());
                List<AttendanceRecord> list;
                if (q.containsKey("studentId")) {
                    list = repository.getAttendanceByStudent(Integer.parseInt(q.get("studentId")));
                } else if (q.containsKey("date")) {
                    list = repository.getAttendanceByDate(LocalDate.parse(q.get("date")));
                } else {
                    list = repository.getAttendanceByStudent(1);
                }

                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    AttendanceRecord a = list.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(a.getId()).append(",")
                            .append("\"studentId\":").append(a.getStudentId()).append(",")
                            .append("\"date\":\"").append(a.getDate()).append("\",")
                            .append("\"status\":\"").append(a.getStatus()).append("\",")
                            .append("\"remarks\":\"").append(escapeJson(a.getRemarks())).append("\"")
                            .append("}");
                }
                sb.append("]");
                sendJsonResponse(exchange, 200, sb.toString());
            }
        }
    }

    private class ComplaintHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String method = exchange.getRequestMethod();
            if ("POST".equalsIgnoreCase(method)) {
                String body = readRequestBody(exchange);
                int studentId = Integer.parseInt(extractJsonField(body, "studentId"));
                String category = extractJsonField(body, "category");
                String title = extractJsonField(body, "title");
                String desc = extractJsonField(body, "description");
                String priority = extractJsonField(body, "priority");

                try {
                    Complaint c = complaintService.fileComplaint(studentId, category, title, desc, priority);
                    sendJsonResponse(exchange, 201, "{\"success\":true,\"complaintCode\":\"" + c.getComplaintCode() + "\"}");
                } catch (ComplaintService.ValidationException e) {
                    sendJsonResponse(exchange, 400, "{\"success\":false,\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
                }
            } else if ("PUT".equalsIgnoreCase(method)) {
                String body = readRequestBody(exchange);
                int id = Integer.parseInt(extractJsonField(body, "id"));
                String status = extractJsonField(body, "status");
                String resp = extractJsonField(body, "response");
                Complaint c = complaintService.resolveOrUpdateComplaint(id, status, resp, 1, "Dr. Rajeshwar Sharma");
                sendJsonResponse(exchange, 200, "{\"success\":true,\"id\":" + c.getId() + ",\"status\":\"" + c.getStatus() + "\"}");
            } else {
                List<Complaint> list = complaintService.getAllComplaints();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    Complaint c = list.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(c.getId()).append(",")
                            .append("\"code\":\"").append(escapeJson(c.getComplaintCode())).append("\",")
                            .append("\"studentId\":").append(c.getStudentId()).append(",")
                            .append("\"studentName\":\"").append(escapeJson(c.getStudentName())).append("\",")
                            .append("\"studentUsn\":\"").append(escapeJson(c.getStudentUsn())).append("\",")
                            .append("\"roomNumber\":\"").append(escapeJson(c.getRoomNumber())).append("\",")
                            .append("\"category\":\"").append(escapeJson(c.getCategory())).append("\",")
                            .append("\"title\":\"").append(escapeJson(c.getTitle())).append("\",")
                            .append("\"description\":\"").append(escapeJson(c.getDescription())).append("\",")
                            .append("\"priority\":\"").append(c.getPriority()).append("\",")
                            .append("\"status\":\"").append(c.getStatus()).append("\",")
                            .append("\"submissionDate\":\"").append(c.getSubmissionDate()).append("\"")
                            .append("}");
                }
                sb.append("]");
                sendJsonResponse(exchange, 200, sb.toString());
            }
        }
    }

    private class NoticeHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                String body = readRequestBody(exchange);
                Notice n = new Notice();
                n.setTitle(extractJsonField(body, "title"));
                n.setDescription(extractJsonField(body, "description"));
                n.setCategory(extractJsonField(body, "category"));
                n.setPriority(extractJsonField(body, "priority"));
                n.setPublishedByName("Dr. Rajeshwar Sharma");
                n.setPublishedDate(LocalDate.now());

                Notice saved = noticeService.publishNotice(n);
                sendJsonResponse(exchange, 201, "{\"success\":true,\"id\":" + saved.getId() + "}");
            } else if ("DELETE".equalsIgnoreCase(exchange.getRequestMethod())) {
                Map<String, String> q = parseQueryParams(exchange.getRequestURI().getQuery());
                int id = Integer.parseInt(q.getOrDefault("id", "0"));
                boolean ok = noticeService.deleteNotice(id);
                sendJsonResponse(exchange, ok ? 200 : 404, "{\"success\":" + ok + "}");
            } else {
                List<Notice> list = noticeService.getAllNotices();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < list.size(); i++) {
                    Notice n = list.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(n.getId()).append(",")
                            .append("\"title\":\"").append(escapeJson(n.getTitle())).append("\",")
                            .append("\"description\":\"").append(escapeJson(n.getDescription())).append("\",")
                            .append("\"category\":\"").append(n.getCategory()).append("\",")
                            .append("\"priority\":\"").append(n.getPriority()).append("\",")
                            .append("\"publishedBy\":\"").append(escapeJson(n.getPublishedByName())).append("\",")
                            .append("\"publishedDate\":\"").append(n.getPublishedDate()).append("\"")
                            .append("}");
                }
                sb.append("]");
                sendJsonResponse(exchange, 200, sb.toString());
            }
        }
    }

    private class StatsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                enableCORS(exchange);
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            int totalStudents = repository.getAllStudents().size();
            List<Room> rooms = repository.getAllRooms();
            int totalRooms = rooms.size();
            int totalCapacity = rooms.stream().mapToInt(Room::getCapacity).sum();
            int occupiedBeds = rooms.stream().mapToInt(Room::getOccupiedBeds).sum();
            int availableBeds = Math.max(0, totalCapacity - occupiedBeds);

            List<FeeRecord> fees = repository.getAllFeeRecords();
            double totalFeeCollected = fees.stream().mapToDouble(FeeRecord::getAmountPaid).sum();
            double totalFeePending = fees.stream().mapToDouble(FeeRecord::getBalance).sum();

            List<Complaint> comps = repository.getAllComplaints();
            long openComplaints = comps.stream().filter(c -> !"RESOLVED".equalsIgnoreCase(c.getStatus())).count();

            String json = "{"
                    + "\"totalStudents\":" + totalStudents + ","
                    + "\"totalRooms\":" + totalRooms + ","
                    + "\"totalCapacity\":" + totalCapacity + ","
                    + "\"occupiedBeds\":" + occupiedBeds + ","
                    + "\"availableBeds\":" + availableBeds + ","
                    + "\"totalFeeCollected\":" + totalFeeCollected + ","
                    + "\"totalFeePending\":" + totalFeePending + ","
                    + "\"openComplaints\":" + openComplaints
                    + "}";

            sendJsonResponse(exchange, 200, json);
        }
    }

    private class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if (path == null || path.equals("/") || path.isEmpty()) {
                path = "/index.html";
            }

            // Map URL path to local file path
            Path filePath = Paths.get(BASE_WEB_DIR, path.replace('/', File.separatorChar));

            if (!Files.exists(filePath) || Files.isDirectory(filePath)) {
                // If directory, check for index.html inside
                if (Files.isDirectory(filePath)) {
                    Path innerIndex = filePath.resolve("index.html");
                    if (Files.exists(innerIndex)) {
                        filePath = innerIndex;
                    } else {
                        String notFound = "<h1>404 Not Found - AANGAN Hostel Platform</h1>";
                        exchange.sendResponseHeaders(404, notFound.length());
                        exchange.getResponseBody().write(notFound.getBytes());
                        exchange.getResponseBody().close();
                        return;
                    }
                } else {
                    String notFound = "<h1>404 Not Found - AANGAN Hostel Platform</h1>";
                    exchange.sendResponseHeaders(404, notFound.length());
                    exchange.getResponseBody().write(notFound.getBytes());
                    exchange.getResponseBody().close();
                    return;
                }
            }

            String contentType = determineContentType(filePath.toString());
            byte[] fileBytes = Files.readAllBytes(filePath);

            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.getResponseHeaders().set("Cache-Control", "no-cache");
            exchange.sendResponseHeaders(200, fileBytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(fileBytes);
            }
        }
    }

    private static String determineContentType(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html; charset=UTF-8";
        if (lower.endsWith(".css")) return "text/css; charset=UTF-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=UTF-8";
        if (lower.endsWith(".json")) return "application/json; charset=UTF-8";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".ico")) return "image/x-icon";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".woff")) return "font/woff";
        if (lower.endsWith(".ttf")) return "font/ttf";
        return "application/octet-stream";
    }

    private static String extractJsonField(String json, String field) {
        if (json == null || json.isEmpty()) return "";
        String search = "\"" + field + "\"";
        int idx = json.indexOf(search);
        if (idx == -1) return "";
        int colon = json.indexOf(":", idx + search.length());
        if (colon == -1) return "";
        int start = colon + 1;
        while (start < json.length() && Character.isWhitespace(json.charAt(start))) {
            start++;
        }
        if (start >= json.length()) return "";

        if (json.charAt(start) == '\"') {
            int end = start + 1;
            while (end < json.length() && (json.charAt(end) != '\"' || json.charAt(end - 1) == '\\')) {
                end++;
            }
            return json.substring(start + 1, Math.min(end, json.length()));
        } else {
            int end = start;
            while (end < json.length() && json.charAt(end) != ',' && json.charAt(end) != '}' && json.charAt(end) != ']') {
                end++;
            }
            return json.substring(start, end).trim();
        }
    }
}
