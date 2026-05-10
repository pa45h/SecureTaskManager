# Secure Task Manager

A full-stack task management app with JWT authentication, role-based access, API versioning, Swagger documentation, and a React dashboard.

## Stack

- Backend: Node.js, Express, TypeScript, Prisma
- Database: PostgreSQL
- Frontend: React + Vite + TypeScript
- Docs: Swagger UI at `/api-docs`

## Features

- User registration and login with password hashing
- JWT session handling with secure httpOnly cookies
- Role-based access for `USER` and `ADMIN`
- CRUD APIs for tasks
- Versioned REST routes under `/api/v1`
- Request validation and centralized error handling
- Simple frontend dashboard to test the APIs
- Seeded admin account for role-based testing

## Project Structure

- `backend/` API, Prisma schema, migrations, Swagger
- `frontend/` React dashboard
- `docker-compose.yml` PostgreSQL container

## Prerequisites

- Node.js 20+
- PostgreSQL 16+

## Environment Variables

Copy `.env.example` to `.env` and update it if needed.

Backend variables:

- `DATABASE_URL`
- `JWT_SECRET`
- `CLIENT_ORIGIN`
- `PORT`

Frontend variable:

- `VITE_API_URL`

## Setup

1. Start PostgreSQL:

```bash
docker compose up -d postgres
```

2. Install dependencies:

```bash
npm install
```

3. Prepare the database:

```bash
npm run prisma:generate -w backend
npm run prisma:migrate -w backend -- --name init
npm run db:seed
```

4. Run the apps:

```bash
npm run dev
```

Backend runs on `http://localhost:4000`

Frontend runs on `http://localhost:5173`

## API Overview

Base path: `/api/v1`

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`
- `GET /tasks`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `GET /admin/stats`

Swagger UI:

- `http://localhost:4000/api-docs`

## Demo Accounts

- Admin: `admin@demo.com`
- Password: `Admin123!`

## Scalability Note

The backend is organized by route, controller, service, and middleware layers, which makes it easy to split into feature modules later. For larger traffic, the next steps would be adding Redis for caching/rate limiting, moving auth into a dedicated service, and placing the API behind a load balancer with stateless containers.
