# InfoHub — ByteXL Coding Challenge

Single-folder full-stack app (React + Node/Express).
Features:
- Weather lookup (uses Open-Meteo geocoding + forecast)
- Currency conversion (INR → USD/EUR) via exchangerate.host
- Motivational quotes (server-served list + random)

Quickstart (single command):
1. Install dependencies:
   npm run install-all
2. Start in dev:
   npm run dev
   - This runs Vite dev server for frontend and nodemon for backend concurrently.
3. Or build and run production:
   npm run build --prefix client
   npm run start

Server runs on http://localhost:4000
Client runs on http://localhost:5173 (Vite) during dev.

Folder structure:
- client/  (React + Vite)
- server/  (Express APIs)
