# PWA-NeonDB-Demo

A simple installable React PWA with a customer view and an admin CRUD dashboard, backed by Express and Neon PostgreSQL.

## Requirements
- Node.js 20+
- A NeonDB PostgreSQL database
- Android Chrome and/or iPhone Safari for device testing

## 1. Configure NeonDB and backend

1. Open `backend`.
2. Copy `.env.example` to `.env`.
3. Replace `DATABASE_URL` with your Neon connection string.
4. Change `JWT_SECRET` to a long random secret.
5. Set a private admin username and password.
6. Install and run:

```bash
cd backend
npm install
npm run dev
```

The backend creates `pwa_table` automatically and inserts four sample records if the table is empty. API: `http://localhost:5000`.

Neon connection strings normally include `sslmode=require`. Keep this URL only in the backend `.env`. Never put it in the frontend environment.

## 2. Configure and run frontend

Open a second terminal:

```bash
cd frontend
```

Copy `.env.example` to `.env` and leave the local API URL as:

```env
VITE_API_URL=http://localhost:5000/api
```

Then:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

- Customer page: `/`
- Admin page: `/admin`

Use the username/password configured in `backend/.env`.

## 3. Test on Android and iPhone

A PWA must be served over HTTPS to be installable on phones (localhost is a development exception). For device testing, deploy the frontend and backend to HTTPS hosting, or use a secure HTTPS tunnel to your local development server.

- Android: open the HTTPS frontend URL in Chrome, then use the browser's Install app / Add to Home screen option.
- iPhone: open the HTTPS frontend URL in Safari, tap Share, then Add to Home Screen.

The frontend API URL must point to the publicly reachable HTTPS backend, not `localhost`. Set the backend `CLIENT_ORIGIN` to the frontend origin. Configure your host's environment variables rather than uploading `.env` files.

## 4. Database table

```sql
CREATE TABLE IF NOT EXISTS pwa_table (
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  category VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## API endpoints
- `GET /api/health`
- `GET /api/records`
- `POST /api/admin/login`
- `POST /api/records` (admin token required)
- `PUT /api/records/:id` (admin token required)
- `DELETE /api/records/:id` (admin token required)

## Notes
- The admin token is stored in `sessionStorage` for this demo and expires after four hours.
- This is a learning/demo starter, not a production-ready security implementation. Before production, add rate limiting, stronger validation, secure deployment configuration, robust authorization, logging, backups, and a suitable authentication/session strategy.
- The PWA service worker caches the app shell; this starter does not implement offline database data or background synchronization.
- Replace the included PWA icon placeholders with real 192x192 and 512x512 PNG icons before deployment.
