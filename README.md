# Workflow Requests REST API

Backend-focused Node.js REST API for managing document/workflow requests with:

- CRUD endpoints
- status transition rules
- request validation
- relational database integration (PostgreSQL + Sequelize)
- basic authentication + role-based access logic

## Tech Stack

- Node.js + Express
- Sequelize ORM
- PostgreSQL database
- Zod for request validation
- Basic auth middleware

## Roles

- `user`: creates and owns requests
- `reviewer`: reviews assigned requests
- `admin`: full access

## Default Seeded Users

- `alice` / `alice123` (user)
- `rachel` / `review123` (reviewer)
- `admin` / `admin123` (admin)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a PostgreSQL database:

```sql
CREATE DATABASE workflow_api;
```

Alternative (Docker Compose):

```bash
docker compose up -d
```

3. Set environment variables (PowerShell example):

```powershell
$env:DB_HOST="127.0.0.1"
$env:DB_PORT="5432"
$env:DB_NAME="workflow_api"
$env:DB_USER="postgres"
$env:DB_PASSWORD="postgres"
```

4. Start the server:

```bash
npm run dev
```

If you used Docker Compose, stop database with:

```bash
docker compose down
```

5. API base URL:

```text
http://localhost:3000
```

## Authentication

All `/api/requests/*` endpoints require Basic auth:

```bash
curl -u alice:alice123 http://localhost:3000/api/requests
```

## Endpoints

### Health

- `GET /health`
- `GET /health/db`

### Workflow Requests

- `POST /api/requests`
- `GET /api/requests`
- `GET /api/requests/:id`
- `PATCH /api/requests/:id`
- `PATCH /api/requests/:id/status`
- `DELETE /api/requests/:id`

## Example Requests

Create a request (as `alice`):

```bash
curl -u alice:alice123 -X POST http://localhost:3000/api/requests \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Vendor Contract",
    "description": "Requesting legal and finance review for vendor onboarding.",
    "reviewerId": 2
  }'
```

Submit request (as owner):

```bash
curl -u alice:alice123 -X PATCH http://localhost:3000/api/requests/1/status \
  -H "Content-Type: application/json" \
  -d '{"nextStatus":"submitted"}'
```

Move to in-review (as assigned reviewer):

```bash
curl -u rachel:review123 -X PATCH http://localhost:3000/api/requests/1/status \
  -H "Content-Type: application/json" \
  -d '{"nextStatus":"in_review"}'
```

Approve (as assigned reviewer):

```bash
curl -u rachel:review123 -X PATCH http://localhost:3000/api/requests/1/status \
  -H "Content-Type: application/json" \
  -d '{"nextStatus":"approved"}'
```

## Status Flow

- `draft -> submitted -> in_review -> approved/rejected -> archived`
- allowed direct archive from `draft` or `submitted`
- invalid transitions return HTTP 400

## Notes

- Tables and seed users are created automatically on startup.
- Default connection values are used if env vars are not set:
  - DB_HOST=127.0.0.1
  - DB_PORT=5432
  - DB_NAME=workflow_api
  - DB_USER=postgres
  - DB_PASSWORD=postgres
- Optional startup retry values:
  - DB_CONNECT_RETRIES=10
  - DB_CONNECT_RETRY_DELAY_MS=3000
