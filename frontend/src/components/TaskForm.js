import { useEffect, useState } from 'react';

const emptyForm = {
  title: '',
  description: '',
  dueDate: ''
};

function TaskForm({ editingTask, onSave, onCancel }) {
  const [values, setValues] = useState(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingTask) {
      setValues({
        title: editingTask.title || '',
        description: editingTask.description || '',
        dueDate: editingTask.dueDate || ''
      });
      setError('');
      return;
    }
    setValues(emptyForm);
  }, [editingTask]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!values.title.trim()) {
      setError('Please add a title.');
      return;
    }
    onSave({
      ...values,
      id: editingTask?.id,
      completed: editingTask?.completed
    });
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label>
        Title
        <input
          name="title"
          value={values.title}
          onChange={handleChange}
          placeholder="What needs to get done?"
        />
      </label>
      <label>
        Description
        <textarea
          name="description"
          value={values.description}
          onChange={handleChange}
          rows={2}
          placeholder="Add more context (optional)"
        />
      </label>
      <label>
        Due date
        <input name="dueDate" type="date" value={values.dueDate || ''} onChange={handleChange} />
      </label>
      {error && <p className="field-error">{error}</p>}
      <div className="form-actions">
        <button type="submit">{editingTask ? 'Save changes' : 'Add task'}</button>
        {editingTask && (
          <button type="button" className="ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
