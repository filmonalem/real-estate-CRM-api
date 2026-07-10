# Real Estate CRM & Property Management System

A full-featured Real Estate CRM and Property Management backend built with NestJS, TypeORM, and PostgreSQL.

## Tech Stack

- **Backend:** NestJS + TypeScript
- **Database:** PostgreSQL + TypeORM
- **Auth:** JWT (Access + Refresh Tokens)
- **Docs:** Swagger at `/api/docs`
- **Testing:** Jest
- **Upload:** Multer + Sharp (image compression)
- **Rate Limiting:** NestJS Throttler (20 req/min)

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your DB credentials and JWT secrets
```

### 3. Start PostgreSQL and run
```bash
# Development
npm run start:dev

# Production build
npm run build && npm run start:prod
```

### Using Docker
```bash
docker-compose up -d
```

App: http://localhost:3000  
Swagger: http://localhost:3000/api/docs

---

## API Modules

| Module | Endpoints | Roles |
|--------|-----------|-------|
| Auth | POST /auth/register, /login, /logout, /refresh, GET /profile | Public / Any |
| Users | GET/PATCH/DELETE /users | Admin |
| Customers | CRUD + notes, interests, assign-agent | Admin, Agent |
| Properties | CRUD + search | Public (read), Admin/Agent (write) |
| Reservations | CRUD | Admin, Agent |
| Transactions | CRUD + revenue report | Admin, Agent |
| Dashboard | stats, revenue, occupancy, activity | Admin, Agent |
| Uploads | POST /uploads/property-image/:id | Admin, Agent |
| Activity Logs | GET /activity-logs | Admin |

---

## User Roles

- **ADMIN** – Full access to everything
- **AGENT** – Manage customers, properties, reservations, transactions
- **CUSTOMER** – View properties and own reservations

---

## Customer Workflow

```
LEAD → CONTACTED → QUALIFIED → NEGOTIATING → CLOSED
                                     ↓
                          Reservation → Transaction → SOLD/RENTED
```

---

## Running Tests

```bash
# Unit tests
npm run test

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | App port | 3000 |
| DB_HOST | Postgres host | localhost |
| DB_PORT | Postgres port | 5432 |
| DB_USERNAME | Postgres user | postgres |
| DB_PASSWORD | Postgres password | — |
| DB_DATABASE | Database name | real_estate_crm |
| JWT_SECRET | JWT signing secret | — |
| JWT_EXPIRES_IN | Access token TTL | 15m |
| JWT_REFRESH_SECRET | Refresh token secret | — |
| JWT_REFRESH_EXPIRES_IN | Refresh token TTL | 7d |

---

## Project Structure

```
src/
├── auth/              # JWT auth, login, register, refresh
├── users/             # User management (Admin)
├── customers/         # CRM: leads, notes, interests
├── properties/        # Property CRUD + search
├── reservations/      # Property reservations
├── transactions/      # Sales & rentals
├── dashboard/         # Analytics & stats
├── uploads/           # Image upload & compression
├── activity-logs/     # Audit trail
└── common/            # Enums, guards, decorators, DTOs
```
# real-estate-CRM-api
