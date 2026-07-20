const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const normalizePayload = (body) => {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    throw new ApiError(400, 'Title is required');
  }
  return {
    title,
    description: typeof body.description === 'string' ? body.description.trim() : '',
    dueDate: body.dueDate || null,
    completed: typeof body.completed === 'boolean' ? body.completed : false
  };
};

app.get('/api/tasks', (req, res, next) => {
  try {
    const tasks = db.getAllTasks();
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
});

app.post('/api/tasks', (req, res, next) => {
  try {
    const payload = normalizePayload(req.body);
    const task = db.createTask(payload);
    res.status(201).json({ task });
  } catch (error) {
    next(error);
  }
});

app.put('/api/tasks/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      throw new ApiError(400, 'Invalid task id');
    }
    const payload = normalizePayload(req.body);
    payload.id = id;
    const updated = db.updateTask(payload);
    if (!updated) {
      throw new ApiError(404, 'Task not found');
    }
    res.json({ task: updated });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/tasks/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      throw new ApiError(400, 'Invalid task id');
    }
    const deleted = db.deleteTask(id);
    if (!deleted) {
      throw new ApiError(404, 'Task not found');
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`Todo API listening on http://localhost:${PORT}`);
});
