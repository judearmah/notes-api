# Notes API (`notes-api`)

## Overview

1. **What it is:** A RESTful API for creating, reading, updating, pinning, tagging, and deleting personal and shared notes, backed by MongoDB and JWT authentication.
2. **Who it's for:** Learners and developers building or testing the Week 23 Notes App frontend, or anyone needing a simple authenticated notes backend.
3. **Tech stack:** Node.js (`>=20`), Express 5, Mongoose (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`, Vitest, Supertest, ESLint, and Prettier.
4. **Prerequisites:**
   - [Node.js](https://nodejs.org/) v20 or higher and `npm`
   - A running [MongoDB](https://www.mongodb.com/) instance (local `mongod` on `127.0.0.1:27017` or a MongoDB Atlas connection string)
   - Git
5. **Live links:**
   - **Frontend (Client):** `https://your-notes-app.vercel.app` *(replace with your deployed Vercel URL)*
   - **Notes API (Server):** `https://your-notes-api.onrender.com` *(replace with your deployed Render URL)*
   - **Health check:** `https://your-notes-api.onrender.com/health`

---

## Setup Steps

### Server (`backend/notes-api`)

1. Clone the repository and enter the `backend/notes-api` folder:
   ```bash
   git clone https://github.com/judearmah/CodeQuality.git
   cd CodeQuality/Week_23_Notes_App/backend/notes-api
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from `.env.example` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
4. Make sure MongoDB is running (or set `MONGO_URI` in `.env` to your MongoDB Atlas URI) and set a non-empty `JWT_SECRET` in `.env`.
5. *(Optional)* Seed the default tags (`Work`, `Personal`, `Urgent`):
   ```bash
   npm run seed
   ```
6. Start the API server:
   ```bash
   npm run dev
   ```
   The server will listen on `http://localhost:4000` (or the `PORT` in `.env`).
7. Verify it is running by visiting or curling the health endpoint:
   ```bash
   curl http://localhost:4000/health
   ```
   Expected response (`200 OK`):
   ```json
   { "status": "ok", "db": "connected", "readyState": 1 }
   ```

### Client (`frontend`)

1. Open a new terminal in the `frontend` folder (`Week_23_Notes_App/frontend`):
   ```bash
   cd Week_23_Notes_App/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
4. Confirm `VITE_API_URL` in `.env` points to your running `notes-api` URL (default: `http://localhost:4000`).
5. Start the Vite development server:
   ```bash
   npm run dev
   ```
6. Open the URL printed in the terminal (default: `http://localhost:5173`).

---

## Environment Variables

Both folders include a `.env.example` with fake/local values:

- **Server (`notes-api/.env.example`):**
  - `PORT` — Port for Express to listen on (default: `4000`)
  - `CLIENT_URL` — Allowed CORS origin for the frontend (default: `http://localhost:5173`)
  - `JWT_SECRET` — Secret key for signing JWT tokens (required; server exits if missing)
  - `MONGO_URI` — MongoDB connection string (required; server exits if missing or unreachable)
- **Client (`.env.example`):**
  - `VITE_API_URL` — Base URL of `notes-api` (default: `http://localhost:4000`)
  - `VITE_TEAM_API_URL` — Base URL of `team-directory-api` (default: `http://localhost:4001`)

---

## Endpoints

| Method | Path | Who | Result |
| --- | --- | --- | --- |
| `GET` | `/health` | Anyone | `200` with `{ status: "ok", db: "connected", readyState: 1 }` (or `503` if DB is disconnected) |
| `GET` | `/stats` | Anyone | `200` with total request count and breakdown by HTTP method |
| `POST` | `/auth/register` | Anyone | `201` creates a new user account and returns `{ id, email }` |
| `POST` | `/auth/login` | Anyone | `200` verifies credentials and returns `{ token }` (JWT, 1h expiry) |
| `GET` | `/auth/me` | Authenticated user | `200` returns the signed-in user's `{ id, email }` |
| `GET` | `/notes` | Anyone | `200` lists notes (supports `?pinned=`, `?search=`, `?q=`, `?tag=`, and `?page=`) |
| `GET` | `/notes/mine` | Authenticated user | `200` lists only notes owned by the signed-in user |
| `GET` | `/notes/:id` | Anyone | `200` returns a single note by ID (`404` if not found) |
| `POST` | `/notes` | Authenticated user | `201` creates a new note owned by the signed-in user |
| `PATCH` | `/notes/:id/pin` | Note owner | `200` toggles the `pinned` status of the note |
| `PATCH` | `/notes/:id` | Note owner | `200` updates `title`, `body`, `pinned`, `category`, or `tags` |
| `DELETE` | `/notes/:id` | Note owner | `204` deletes the note |
| `GET` | `/tags` | Anyone | `200` lists all available tags sorted by name |

---

## Request and Reply Example: `POST /notes`

### Request

```http
POST /notes HTTP/1.1
Host: localhost:4000
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "title": "Read Week 23 Docs",
  "body": "Test the README on a fresh clone with no help.",
  "pinned": true,
  "category": "Study",
  "tags": []
}
```

### Reply (`201 Created`)

```json
{
  "_id": "67a1b2c3d4e5f67890123456",
  "title": "Read Week 23 Docs",
  "body": "Test the README on a fresh clone with no help.",
  "pinned": true,
  "category": "Study",
  "ownerId": "67a1b2c3d4e5f67890123400",
  "tags": [],
  "createdAt": "2026-12-06T15:30:00.000Z",
  "updatedAt": "2026-12-06T15:30:00.000Z",
  "__v": 0,
  "owner": {
    "_id": "67a1b2c3d4e5f67890123400",
    "email": "ada@example.com"
  },
  "id": "67a1b2c3d4e5f67890123456"
}
```

---

## Running Tests & Quality Checks

```bash
npm test
npm run lint
```
