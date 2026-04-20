# Smart Parking Finder Web App

A beginner-friendly MERN stack project for finding nearby parking spots with support for cars, bikes, availability status, map view, and real-time updates.

## Project structure

- `backend/` — Node.js + Express + MongoDB + Socket.io
- `frontend/` — React app with Axios, React Router, Mapbox map view, and JWT auth

## Setup Instructions

### 1. Backend

1. Open terminal in `backend`.
2. Copy `.env.example` to `.env` and update values.
3. Install dependencies:
   ```powershell
   cd backend
   npm install
   ```
4. Start the server:
   ```powershell
   npm run dev
   ```4. To load sample parking data:
   ```powershell
   npm run seed
   ```5. Defaults:
   - `PORT=5000`
   - `MONGO_URI` should point to your MongoDB cluster
   - `JWT_SECRET` should be a secure random string

### 2. Frontend

1. Open terminal in `frontend`.
2. Copy `.env.example` to `.env` and set `REACT_APP_MAPBOX_TOKEN`.
3. Install dependencies:
   ```powershell
   cd frontend
   npm install
   ```
4. Start the React app:
   ```powershell
   npm start
   ```

### 3. Usage

- Register a new user.
- Login and browse parking spots.
- Use the dashboard to see availability and nearest parking.
- Use Vehicle Entry / Exit pages to update slot counts.
- View nearby locations on the map.

## Notes

- The frontend uses `proxy` to forward API requests to backend.
- Real-time updates use Socket.io and refresh parking availability instantly.
- Replace the Mapbox token in `frontend/.env` to enable map view.
