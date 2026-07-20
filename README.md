# Todo List App

This repository holds a full-stack to-do list experience composed of a React frontend and an Express + SQLite backend.

## Structure

- `backend/` – REST API powered by Express communicating with an on-disk SQLite database.
- `frontend/` – Create React App frontend that talks to `/api/tasks` and provides filters, analytics, and inline editing.

## Running locally

1. Start the backend server:
   ```bash
   cd backend
   npm install
   npm start
   ```
2. Start the frontend (in a separate terminal):
   ```bash
   cd frontend
   npm install
   npm start
   ```
3. Optional: set `REACT_APP_API_BASE_URL` before running the frontend if the backend lives on a different host or port.

## Build and deploy

- Backend: already runnable via `npm start`.
- Frontend: `cd frontend && npm run build` which produces an optimized static bundle in `frontend/build/`.

## API summary

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
