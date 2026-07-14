# Doctor-Patient Consultation Platform Backend

Production-grade, highly secure REST & WebSockets backend for a Doctor-Patient Consultation Platform, built using **Node.js**, **Express**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**.

---

## 🛠️ Technology Stack

* **Runtime**: Node.js 20+
* **Language**: TypeScript
* **Web Framework**: Express.js
* **Database Access**: Prisma ORM
* **Database**: PostgreSQL (highly normalized schema)
* **Real-time Engine**: Socket.io
* **Validation**: Zod schema validation
* **Authentication**: JWT access token + Database-backed stateful Refresh Tokens (with rotation)
* **Testing**: Jest + Supertest

---

## 🚀 Quick Start

### 1. Prerequisites
* [Node.js](https://nodejs.org/en) (v20+)
* [PostgreSQL](https://www.postgresql.org/) database
* Alternatively, Docker (with Compose) for containerized local run

### 2. Configuration
Copy `.env.example` to `.env` and configure your credentials:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/consultation_db?schema=public"
JWT_SECRET="generate_a_random_secret_at_least_32_characters"
JWT_REFRESH_SECRET="generate_another_random_secret_at_least_32_characters"
CORS_ORIGIN="*"
```

### 3. Installation
Install dependencies:
```bash
npm install
```

### 4. Database Initialization
Compile the Prisma schema and run migrations:
```bash
# Generate Prisma Client
npm run prisma:generate

# Execute DB push or migrations
npm run db:push
```

### 5. Running the Application
* **Development Mode (Hot Reloading)**:
  ```bash
  npm run dev
  ```
* **Build & Run Production Bundle**:
  ```bash
  npm run build
  npm start
  ```

---

## 🩺 API Documentation

API endpoints are fully documented via OpenAPI v3 specifications. Run the server and visit:
👉 **[http://localhost:5000/api-docs](http://localhost:5000/api-docs)**

---

## 🧪 Testing

We use Jest and Supertest. To execute testing suites:
```bash
# Run unit and integration tests
npm test

# Generate coverage reports
npm run test:coverage
```
For more testing details, see [TESTING.md](file:///c:/Users/Asus/Desktop/Doctor–Patient Consultation Platform Backend/TESTING.md).
