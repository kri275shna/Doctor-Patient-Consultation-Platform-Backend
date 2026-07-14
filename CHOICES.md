# Technology Choices & Design Justification

This document details the choices made during the backend system design.

---

## 1. Prisma ORM
Prisma was selected over other ORMs (like Sequelize, TypeORM) or raw SQL:
* **Type Safety**: Prisma generates TypeScript definitions based on `schema.prisma`. It prevents query runtime issues by checking queries at compile time.
* **Relations**: Prisma handles nested relation queries (e.g. fetching doctors including users details) seamlessly.
* **Migrations**: Prisma Migrations (`prisma migrate`) provides reproducible schema changes with a history trail.

---

## 2. Stateless Access Tokens with DB-Backed Refresh Tokens
We balanced statelesness and session control:
* **Access Tokens**: Short-lived JWTs allow APIs to verify authentication without querying the database for every request, improving performance.
* **Refresh Tokens**: Stored in a database table. This allows immediate logout and token revocation in case of session hijacking, which is critical for healthcare compliance.
* **Refresh Token Rotation (RTR)**: Rotating refresh tokens protects against token interception.

---

## 3. Zod validation
Zod is chosen for runtime schema validation:
* **TypeScript Support**: Zod structures can automatically infer TypeScript types (`z.infer<typeof schema>`), eliminating duplicate interfaces.
* **Conditional Validation**: Zod's `refine` API allows complex refinements, such as requiring specialization and years of experience only when the role is `DOCTOR`.

---

## 4. Winston logger
Standard console output lacks searchability in production. Winston:
* Generates structured JSON logs, enabling easy ingestion by collectors like ELK, Datadog, or Grafana Loki.
* Handles request correlation IDs (`ReqID`), making it easy to track individual request logs.

---

## 5. Normalized 1-to-1 Doctor Profile Table
Instead of placing specialization fields in the base `users` table:
* Patients do not have specializations, so keeping these fields in a separate table avoids empty/null fields.
* Extensibility is preserved; if patients require profiles later, a `patient_profiles` table can be added without altering the core `users` schema.
