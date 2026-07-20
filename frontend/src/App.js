import { useEffect, useMemo, useState } from 'react';
import TaskForm from './components/TaskForm';
import './App.css';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

const FILTERS = [
  { key: 'all', label: 'All Tasks' },
  { key: 'active', label: 'Pending' },
  { key: 'completed', label: 'Completed' }
];

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState(() => localStorage.getItem('todo-filter') || 'all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    localStorage.setItem('todo-filter', filter);
  }, [filter]);

  const showStatus = (message) => {
    setStatusMessage(message);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE}/api/tasks`);
      if (!response.ok) {
        throw new Error('Unable to load tasks. Try refreshing.');
      }
      const payload = await response.json();
      setTasks(payload.tasks || []);
    } catch (err) {
      setError(err.message || 'Unexpected error while loading tasks.');
    } finally {
      setLoading(false);
    }
  };

  const upsertTask = async (payload) => {
    try {
      setLoading(true);
      setError('');
      const { id, title, description, dueDate, completed } = payload;
      const response = await fetch(`${API_BASE}/api/tasks${id ? `/${id}` : ''}`, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description?.trim() || '',
          dueDate: dueDate || null,
          completed: typeof completed === 'boolean' ? completed : false
        })
      });
      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.message || 'Unable to save task.');
      }
      await fetchTasks();
      setEditingTask(null);
      showStatus(`Task ${id ? 'updated' : 'added'} successfully`);
    } catch (err) {
      setError(err.message || 'Unable to save task.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCompletion = async (task) => {
    await upsertTask({ ...task, completed: !task.completed });
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) {
      return;
    }
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${API_BASE}/api/tasks/${taskId}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Unable to delete task.');
      }
      await fetchTasks();
      showStatus('Task deleted');
    } catch (err) {
      setError(err.message || 'Unable to delete task.');
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filter === 'active') return !task.completed;
      if (filter === 'completed') return task.completed;
      return true;
    });
  }, [tasks, filter]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    return {
      total: tasks.length,
      completed,
      pending: tasks.length - completed
    };
  }, [tasks]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Full-stack Todo List</p>
          <h1>Stay focused, finish tasks.</h1>
        </div>
        <div className="stats">
          <span>Total: {stats.total}</span>
          <span>Pending: {stats.pending}</span>
          <span>Completed: {stats.completed}</span>
        </div>
      </header>

      {statusMessage && <div className="status-chip success">{statusMessage}</div>}
      {error && <div className="status-chip error">{error}</div>}

      <TaskForm editingTask={editingTask} onSave={upsertTask} onCancel={() => setEditingTask(null)} />

      <section className="filter-bar" aria-label="task filters">
        {FILTERS.map((F) => (
          <button key={F.key} type="button" className={filter === F.key ? 'active' : ''} onClick={() => setFilter(F.key)}>
            {F.label}
          </button>
        ))}
      </section>

      {loading ? (
        <div className="loading">Loading tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <p className="empty-state">No tasks found. Create your first task above.</p>
      ) : (
        <section className="task-grid">
          {filteredTasks.map((task) => (
            <article key={task.id} className="task-card">
              <header>
                <h2>{task.title}</h2>
                <div className="task-meta">
                  <span className={`pill ${task.completed ? 'pill-completed' : ''}`}>
                    {task.completed ? 'Completed' : 'Pending'}
                  </span>
                  {task.dueDate && (
                    <span className="pill pill-secondary">Due {new Date(task.dueDate).toLocaleDateString()}</span>
                  )}
                </div>
              </header>
              {task.description && <p className="task-desc">{task.description}</p>}
              <footer className="task-actions">
                <button type="button" onClick={() => handleToggleCompletion(task)}>
                  {task.completed ? 'Mark Active' : 'Mark Done'}
                </button>
                <button type="button" onClick={() => setEditingTask(task)}>
                  Edit
                </button>
                <button type="button" className="ghost" onClick={() => handleDelete(task.id)}>
                  Delete
                </button>
              </footer>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

export default App;
