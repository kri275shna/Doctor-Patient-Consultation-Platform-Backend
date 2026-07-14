# System Architecture Design

This document details the architectural design and design choices for the Doctor-Patient Consultation Platform Backend.

---

## 🏗️ Layered Architecture Pattern

The system enforces a clean separation of concerns using the **Enterprise Layered Architecture** pattern:

```
+-------------------------------------------------------------+
| Presentation Layer                                          |
| (Routes, Controllers, WebSockets Event Listeners)           |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
| Middleware Layer                                            |
| (Rate Limiter, Auth Guard, Role Guard, Input Validator)     |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
| Service Layer                                               |
| (Business logic, status state checks, transaction orchestr.)|
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
| Repository Layer                                            |
| (SQL data access logic, fully encapsulating Prisma queries) |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
| Database Layer                                              |
| (PostgreSQL schema tables, foreign key cascades, index structures)|
+-------------------------------------------------------------+
```

### Architectural Enforcement rules:
* **No Database access in Controllers/Services**: All SQL queries via Prisma Client are encapsulated inside Repositories (`UserRepository`, `DoctorRepository`, etc.). This isolates SQL modifications and makes swapping databases or mocking tests easy.
* **Controller Simplification**: Controllers only parse headers/cookies, extract request details, trigger services, and return JSON responses.
* **Isolation of Business Logic**: The service layer holds all state transition rules, authorization constraints, and transaction handlers.

---

## 🔐 Authentication & Session Authorization Flow

Authentication utilizes standard **JSON Web Tokens (JWT)** with **Refresh Token Rotation (RTR)**:

1. **Tokens**:
   * **Access Token**: Short-lived (15 minutes), stateless JWT containing the user ID, email, and role.
   * **Refresh Token**: Long-lived (7 days), secure cryptographically random hex token stored in the database and issued via an `HttpOnly`, `SameSite=Strict`, `Secure` cookie.
2. **Access Protection**:
   * The `requireAuth` middleware verifies the access token's signature, decodes the payload, and attaches `req.user`.
   * The `requireRole([Role.DOCTOR])` or `requireRole([Role.PATIENT])` checks role authorization.
3. **Rotation & Revocation**:
   * Requesting `/auth/refresh` rotates the refresh token. If a token reuse attempt is detected, the session is cleared (improving security).
   * Requesting `/auth/logout` deletes the database session token, invalidating it immediately.

---

## 💬 Real-Time Synchronization Engine

Real-time chat messaging is powered by **Socket.io** utilizing namespace rooms:

1. **Authentication Handshake**: Clients connect to Socket.io sending the JWT access token. The socket connection is rejected if the token is invalid.
2. **Scope Isolation**: Users join a Room called `consultation_<consultationId>`. The system validates that the socket user is either the patient or the doctor assigned to the consultation.
3. **Data Sync**:
   * Clients send messages via a standard REST endpoint `POST /api/consultations/:id/messages`.
   * The controller delegates to `MessageService`, which validates that the consultation is `ACTIVE` and saves the message to the database.
   * `MessageService` then triggers `SocketService.sendMessageToRoom()`, which broadcasts the new message payload to all sockets in the consultation room.
   * This design handles scale: message persistence is offloaded from socket connections, allowing horizontal scaling using a Redis adapter.
