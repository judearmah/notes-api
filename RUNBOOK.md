# Notes App Runbook

## 1. Service Overview
- **Frontend:** React + Vite SPA (`src/`), deployed on Vercel. Talks to `notes-api` via `VITE_API_URL` with a 15-second Axios timeout and `getWithRetry` on `GET` requests for the notes list only (`POST`/`PATCH`/`DELETE` are never retried).
- **Backend (`notes-api`):** Express + Mongoose API (`notes-api/server.js`), deployed on Render (`Root Directory: notes-api`).
- **Database:** MongoDB Atlas (`notes-prod` database).
- **Key Middleware:**
  - `logger` (`notes-api/middleware/logger.js`): logs `METHOD /path STATUS - DURATIONms`.
  - `requireDb` (`notes-api/middleware/requireDb.js`): returns `503` if `mongoose.connection.readyState !== 1`.
  - `errorHandler` (`notes-api/middleware/errorHandlers.js`): maps Mongoose `ValidationError` (400), `CastError` (400), duplicate key `11000` (409), JWT errors (401), and returns a generic sentence for `500`s when `NODE_ENV=production`.

## 2. Environment Variables (Names Only)
Never store actual values in git or this runbook. Configure values in Render / Vercel dashboards.

**Backend (`notes-api` on Render):**
- `PORT` — server listen port (set automatically by Render; defaults to `4000` locally)
- `MONGO_URI` — MongoDB connection string (required; server exits on startup if missing or unreachable)
- `JWT_SECRET` — signing secret for auth tokens (required; server exits on startup if missing)
- `CLIENT_URL` — allowed CORS origin for the frontend (e.g., Vercel production URL)
- `NODE_ENV` — set to `production` on Render

**Frontend (Vercel):**
- `VITE_API_URL` — base URL of the deployed `notes-api` service

## 3. Health Checks & Monitoring
- **Health endpoint:** `GET /health`
  - **Healthy (`200`):** `{ "status": "ok", "db": "connected", "readyState": 1 }`
  - **Degraded (`503`):** `{ "status": "error", "db": "disconnected", "readyState": <0|2|3> }`
- **Request stats:** `GET /stats`
- **Logs (Render Dashboard -> Logs):**
  - Startup success: `MongoDB connected: <host>` and `notes-api running on http://localhost:<PORT>`
  - Startup failure: `Startup failed: MONGO_URI is not set...`, `Startup failed: Could not connect to MongoDB...`, or `Startup failed: JWT_SECRET is not set...`
  - Request logs: `<METHOD> <URL> <STATUS> - <DURATION>ms`
  - Server errors: `[error] <METHOD> <URL>: ...`

## 4. Common Failures & Fixes
1. **Service crashes on boot (Exit status 1)**
   - *Symptom:* Render deploy fails; logs show `Startup failed: MONGO_URI is not set` or `Startup failed: JWT_SECRET is not set` or `Could not connect to MongoDB`.
   - *Fix:* Verify `MONGO_URI` and `JWT_SECRET` exist in Render -> Environment. If `MONGO_URI` is present, check MongoDB Atlas Network Access allows Render IPs (`0.0.0.0/0` or Render outbound IPs) and database user credentials are valid. Redeploy.
2. **All API routes return `503 Database unavailable`**
   - *Symptom:* `GET /health` returns `503` (`db: "disconnected"`); API requests return `503`; UI shows service unavailable with **Try again** button.
   - *Fix:* Check MongoDB Atlas cluster status and connection string (`MONGO_URI`). Restart the Render service once Atlas is healthy.
3. **CORS errors in browser console**
   - *Symptom:* Browser blocks requests from Vercel URL; network tab shows CORS failure.
   - *Fix:* Set `CLIENT_URL` in Render to the exact Vercel origin (no trailing slash), then redeploy `notes-api`.
4. **`401 Invalid or expired token` on valid logins**
   - *Symptom:* Users are logged out immediately or cannot access `/notes`.
   - *Fix:* Confirm `JWT_SECRET` is set and wasn't rotated unexpectedly; have the user sign in again.
5. **Frontend `15-second timeout` error**
   - *Symptom:* UI displays `"The request timed out after 15 seconds. Please try again."`
   - *Fix:* Render free tier cold-start or slow DB query. Wait a few seconds and click **Try again**. Check Render logs for slow request durations (`- <DURATION>ms`).

## 5. Deployment & Rollback
- **Deploy Backend (`notes-api`):**
  1. Push changes to the connected GitHub branch.
  2. Render builds (`npm install`) and starts (`npm start`) automatically, or click **Manual Deploy -> Deploy latest commit**.
  3. Seed initial tags if needed on a fresh DB: `npm run seed` in `notes-api`.
  4. Verify `GET /health` returns `200`.
- **Deploy Frontend (Vercel):**
  1. Push changes to GitHub (auto-deploys) or run `vercel --prod`.
  2. Verify `VITE_API_URL` in Vercel Environment Variables points to the live `notes-api` URL.
- **Rollback:**
  1. In Render -> **Events / Deploys**, select the last known good deploy and click **Rollback** (or revert the commit in GitHub and push).
  2. In Vercel -> **Deployments**, promote the previous working deployment to Production.
