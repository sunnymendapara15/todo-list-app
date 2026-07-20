const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'todos.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    due_date TEXT,
    completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

const hydrate = (row) => {
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    dueDate: row.due_date,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const getAllTasks = () => {
  const rows = db.prepare('SELECT * FROM tasks ORDER BY id DESC').all();
  return rows.map(hydrate);
};

const getTaskById = (id) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  return hydrate(row);
};

const createTask = ({ title, description, dueDate, completed }) => {
  const stmt = db.prepare(
    `INSERT INTO tasks (title, description, due_date, completed)
     VALUES (@title, @description, @dueDate, @completed)`
  );
  const result = stmt.run({
    title,
    description: description || null,
    dueDate: dueDate || null,
    completed: completed ? 1 : 0
  });
  return getTaskById(result.lastInsertRowid);
};

const updateTask = ({ id, title, description, dueDate, completed }) => {
  const stmt = db.prepare(
    `UPDATE tasks
     SET title = @title,
         description = @description,
         due_date = @dueDate,
         completed = @completed,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = @id`
  );
  const result = stmt.run({
    id,
    title,
    description: description || null,
    dueDate: dueDate || null,
    completed: completed ? 1 : 0
  });
  if (result.changes === 0) {
    return null;
  }
  return getTaskById(id);
};

const deleteTask = (id) => {
  const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
