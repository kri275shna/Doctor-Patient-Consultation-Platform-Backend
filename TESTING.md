# Testing Strategy & Execution

The testing suite utilizes **Jest** as the runner and **Supertest** for testing HTTP endpoints.

---

## 🧪 Testing Categories

### 1. Unit Tests (`tests/unit`)
Unit tests focus on the business logic inside the Service Layer. External dependencies (such as the database repositories) are mocked to isolate service tests.
* **Scope**: `AuthService`, `ConsultationService`, `MessageService`.

### 2. Integration Tests (`tests/integration`)
Integration tests verify end-to-end flows, including routes, controller actions, validation schemas, database schema rules, and error middleware.
* **Scope**: HTTP REST endpoints under `/api/auth`, `/api/doctors`, `/api/consultations`.
* **Database Setup**: Running integration tests requires a test database (configured via `DATABASE_URL` in env). Tests clean up records or run inside database transactions to ensure isolation.

---

## 🏃 Executing Tests

To run the test suite, run:

```bash
# Run all tests
npm test

# Run tests and watch for file modifications
npm run test:watch

# Execute tests and output code coverage HTML/Console report
npm run test:coverage
```

---

## 📈 Coverage Targets

Our CI pipelines enforce a minimum code coverage threshold of **70%**:
* **Services**: 90%+
* **Controllers & Routes**: 80%+
* **Middlewares**: 90%+
* **Repositories**: 60%+
