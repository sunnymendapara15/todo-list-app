# Backend

Express API that manages todos against a lightweight SQLite database.

## Run

```bash
cd backend
npm install
npm start
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/tasks` | Read all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

The service listens on port `4000` by default and allows cross-origin access from any origin. Set `CORS_ORIGIN` to restrict allowed origins.
