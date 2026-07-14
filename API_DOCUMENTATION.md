# Doctor-Patient Consultation Platform - API Documentation

This document describes the API specifications for HTTP REST endpoints and Socket.io real-time events.

---

## 🔐 Base Headers & Conventions

* **Base URL**: `http://localhost:5000/api`
* **Content-Type**: `application/json`
* **Authorization**: `Bearer <token>` (for protected endpoints)
* **Response format**: All responses are JSON payloads:
  * **Success**: `{ "success": true, "statusCode": 2xx, "message": "Optional details", "data": { ... } }`
  * **Error**: `{ "success": false, "statusCode": 4xx/5xx, "message": "Error details" }`

---

## 👤 Authentication Module

### 1. Register User
Creates a Patient or Doctor account. For Doctors, a transaction automatically inserts linked profile records.
* **Route**: `POST /auth/register`
* **Authentication**: None
* **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "password": "Password123!",
    "role": "PATIENT"
  }
  ```
  *For Doctor registration, include specialization and years of experience:*
  ```json
  {
    "name": "Dr. Sarah Connor",
    "email": "sarah.connor@example.com",
    "password": "Password123!",
    "role": "DOCTOR",
    "specialization": "Cardiology",
    "yearsOfExperience": 8
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "statusCode": 201,
    "message": "User registered successfully",
    "data": {
      "id": "2b6040d8-11f8-45e3-99b3-5ab4f18f8e0b",
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "role": "PATIENT",
      "createdAt": "2026-07-15T01:13:24.000Z"
    }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Validation failure (invalid email format, weak password, or missing doctor fields).
  * `409 Conflict`: Email is already registered.

### 2. Login User
Authenticates credentials and issues tokens.
* **Route**: `POST /auth/login`
* **Authentication**: None
* **Request Body**:
  ```json
  {
    "email": "jane.doe@example.com",
    "password": "Password123!"
  }
  ```
* **Success Response (200 OK)**:
  * *Set-Cookie*: `refreshToken=<token>; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800`
  * *Body*:
    ```json
    {
      "success": true,
      "statusCode": 200,
      "message": "Login successful",
      "data": {
        "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "user": {
          "id": "2b6040d8-11f8-45e3-99b3-5ab4f18f8e0b",
          "name": "Jane Doe",
          "email": "jane.doe@example.com",
          "role": "PATIENT"
        }
      }
    }
    ```
* **Error Responses**:
  * `401 Unauthorized`: Invalid email or password.

### 3. Refresh Access Token
Uses the refresh token cookie to issue a new short-lived access token.
* **Route**: `POST /auth/refresh`
* **Authentication**: Expects `refreshToken` cookie.
* **Success Response (200 OK)**:
  * *Set-Cookie*: Sets rotated `refreshToken` cookie.
  * *Body*:
    ```json
    {
      "success": true,
      "statusCode": 200,
      "message": "Token refreshed successfully",
      "data": {
        "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
      }
    }
    ```
* **Error Responses**:
  * `401 Unauthorized`: Missing or expired refresh session.

### 4. Logout User
Invalidates the current session by deleting the refresh token from the database.
* **Route**: `POST /auth/logout`
* **Authentication**: Expects `refreshToken` cookie.
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "message": "Logout successful"
  }
  ```

### 5. Fetch Profile
Retrieves detailed profile information for the authenticated user.
* **Route**: `GET /auth/profile`
* **Authentication**: Bearer JWT required
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "id": "2b6040d8-11f8-45e3-99b3-5ab4f18f8e0b",
      "name": "Dr. Sarah Connor",
      "email": "sarah.connor@example.com",
      "role": "DOCTOR",
      "doctorProfile": {
        "id": "8c35d947-fcf8-4d51-9efb-3375c328dbf6",
        "specialization": "Cardiology",
        "yearsOfExperience": 8
      }
    }
  }
  ```

---

## 🩺 Doctor Module

### 1. Browse Doctors
Returns a paginated list of doctors with support for sorting and filtering.
* **Route**: `GET /doctors`
* **Authentication**: None (Public)
* **Query Parameters**:
  * `page` (default: `1`): Page number
  * `limit` (default: `10`): Items per page (max 100)
  * `specialization`: Case-insensitive filter string
  * `sortBy` (default: `yearsOfExperience`): Options: `yearsOfExperience`, `name`, `createdAt`
  * `sortOrder` (default: `desc`): `asc` or `desc`
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "doctors": [
        {
          "id": "8c35d947-fcf8-4d51-9efb-3375c328dbf6",
          "specialization": "Cardiology",
          "yearsOfExperience": 8,
          "createdAt": "2026-07-15T01:13:24.000Z",
          "user": {
            "name": "Dr. Sarah Connor",
            "email": "sarah.connor@example.com"
          }
        }
      ],
      "meta": {
        "total": 1,
        "page": 1,
        "limit": 10,
        "totalPages": 1
      }
    }
  }
  ```

### 2. View Doctor Details
Retrieves details for a specific doctor by ID.
* **Route**: `GET /doctors/:id`
* **Authentication**: None (Public)
* **URL Params**: `:id` must be a valid UUID.
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "id": "8c35d947-fcf8-4d51-9efb-3375c328dbf6",
      "specialization": "Cardiology",
      "yearsOfExperience": 8,
      "createdAt": "2026-07-15T01:13:24.000Z",
      "user": {
        "name": "Dr. Sarah Connor",
        "email": "sarah.connor@example.com"
      }
    }
  }
  ```
* **Error Responses**:
  * `404 Not Found`: Profile not found.

---

## 📅 Consultation Module

### 1. Book Consultation
Creates a new consultation booking in the `PENDING` state.
* **Route**: `POST /consultations`
* **Authentication**: Bearer JWT required (Patients only)
* **Request Body**:
  ```json
  {
    "doctorId": "8c35d947-fcf8-4d51-9efb-3375c328dbf6"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "statusCode": 201,
    "message": "Consultation booking created successfully",
    "data": {
      "id": "dcf3bbcd-90db-432d-bd09-e85d9b626f21",
      "patientId": "91a61351-4034-4b53-b09e-711756598c1a",
      "doctorId": "8c35d947-fcf8-4d51-9efb-3375c328dbf6",
      "status": "PENDING",
      "createdAt": "2026-07-15T01:15:00.000Z"
    }
  }
  ```
* **Error Responses**:
  * `403 Forbidden`: Authenticated user is not a patient.
  * `404 Not Found`: Doctor not found.

### 2. List Consultations
Lists consultations associated with the authenticated user.
* **Route**: `GET /consultations`
* **Authentication**: Bearer JWT required
* **Query Parameters**:
  * `page` (default: `1`), `limit` (default: `10`)
  * `status`: Filter by status (`PENDING`, `ACTIVE`, `COMPLETED`)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "consultations": [
        {
          "id": "dcf3bbcd-90db-432d-bd09-e85d9b626f21",
          "status": "PENDING",
          "createdAt": "2026-07-15T01:15:00.000Z",
          "patient": {
            "id": "91a61351-4034-4b53-b09e-711756598c1a",
            "name": "Jane Doe"
          },
          "doctor": {
            "id": "8c35d947-fcf8-4d51-9efb-3375c328dbf6",
            "specialization": "Cardiology",
            "user": {
              "name": "Dr. Sarah Connor"
            }
          }
        }
      ],
      "meta": {
        "total": 1,
        "page": 1,
        "limit": 10,
        "totalPages": 1
      }
    }
  }
  ```

### 3. View Consultation Detail
Retrieves detailed information for a specific consultation.
* **Route**: `GET /consultations/:id`
* **Authentication**: Bearer JWT required (assigned patient or doctor only)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "id": "dcf3bbcd-90db-432d-bd09-e85d9b626f21",
      "status": "PENDING",
      "createdAt": "2026-07-15T01:15:00.000Z",
      "patientId": "91a61351-4034-4b53-b09e-711756598c1a",
      "doctorId": "8c35d947-fcf8-4d51-9efb-3375c328dbf6"
    }
  }
  ```
* **Error Responses**:
  * `403 Forbidden`: User is not a participant of this consultation.
  * `404 Not Found`: Consultation not found.

### 4. Update Consultation Status
Updates the status of a consultation.
* **Route**: `PATCH /consultations/:id/status`
* **Authentication**: Bearer JWT required (assigned doctor only)
* **Request Body**:
  ```json
  {
    "status": "ACTIVE"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "message": "Consultation status updated to ACTIVE",
    "data": {
      "id": "dcf3bbcd-90db-432d-bd09-e85d9b626f21",
      "status": "ACTIVE",
      "updatedAt": "2026-07-15T01:20:00.000Z"
    }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Invalid transition (e.g. attempting to move a `COMPLETED` consultation back to another state).
  * `403 Forbidden`: Authenticated user is not the doctor assigned to this consultation.

---

## 💬 Chat Message Module

### 1. Send Message
Sends a text message within a consultation.
* **Route**: `POST /consultations/:id/messages`
* **Authentication**: Bearer JWT required (associated patient or doctor only)
* **Workflow constraint**: Consultation status must be `ACTIVE`. Messages are blocked if status is `PENDING` or `COMPLETED`.
* **Request Body**:
  ```json
  {
    "message": "Hello Doctor, I have uploaded my blood report."
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "success": true,
    "statusCode": 201,
    "data": {
      "id": "f5e927c8-ee13-43ef-8898-1e42bfae1e07",
      "consultationId": "dcf3bbcd-90db-432d-bd09-e85d9b626f21",
      "senderId": "91a61351-4034-4b53-b09e-711756598c1a",
      "message": "Hello Doctor, I have uploaded my blood report.",
      "timestamp": "2026-07-15T01:22:00.000Z"
    }
  }
  ```
* **Error Responses**:
  * `400 Bad Request`: Consultation is not active (`PENDING` or `COMPLETED`).
  * `403 Forbidden`: User is not a participant of this consultation.

### 2. Fetch Message History
Fetches chat history for a specific consultation.
* **Route**: `GET /consultations/:id/messages`
* **Authentication**: Bearer JWT required (associated patient or doctor only)
* **Query Parameters**:
  * `page` (default: `1`): Page offset
  * `limit` (default: `50`): Maximum logs per page (max 200)
* **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "data": {
      "messages": [
        {
          "id": "f5e927c8-ee13-43ef-8898-1e42bfae1e07",
          "senderId": "91a61351-4034-4b53-b09e-711756598c1a",
          "message": "Hello Doctor, I have uploaded my blood report.",
          "timestamp": "2026-07-15T01:22:00.000Z",
          "sender": {
            "id": "91a61351-4034-4b53-b09e-711756598c1a",
            "name": "Jane Doe",
            "role": "PATIENT"
          }
        }
      ],
      "meta": {
        "total": 1,
        "page": 1,
        "limit": 50,
        "totalPages": 1
      }
    }
  }
  ```

---

## 🔌 Socket.io Real-Time Interface

Socket.io enables real-time message delivery.

### 1. Connection & Handshake
* Authenticates connection using the JWT access token.
* Pass the access token in the `auth` parameters or the `Authorization` header:
  ```javascript
  const socket = io("http://localhost:5000", {
    auth: {
      token: "Bearer <accessToken>"
    }
  });
  ```

### 2. Events

#### Join Consultation Room (`join_room`)
Instructs the server to join the channel for a consultation. The server verifies that the user is authorized to access the consultation.
* **Client emits**:
  ```json
  {
    "consultationId": "dcf3bbcd-90db-432d-bd09-e85d9b626f21"
  }
  ```
* **Server responds (if successful)**:
  ```json
  {
    "room": "consultation_dcf3bbcd-90db-432d-bd09-e85d9b626f21"
  }
  ```
* **Server responds (if unauthorized)**:
  `error` event: `{ "message": "Forbidden" }`

#### Message Received Broadcast (`message:received`)
Broadcast to all sockets connected to the consultation room when a message is successfully sent.
* **Server emits**:
  ```json
  {
    "id": "f5e927c8-ee13-43ef-8898-1e42bfae1e07",
    "consultationId": "dcf3bbcd-90db-432d-bd09-e85d9b626f21",
    "senderId": "91a61351-4034-4b53-b09e-711756598c1a",
    "message": "Hello Doctor, I have uploaded my blood report.",
    "timestamp": "2026-07-15T01:22:00.000Z"
  }
  ```
