import { useState, useEffect } from 'react';
import { tasksAPI } from '../lib/api';
import './TaskModal.css';

function TaskModal({ task, users, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setAssignedUserId(task.assigned_user_id ? String(task.assigned_user_id) : '');
      setDueDate(task.due_date ? task.due_date.split('T')[0] : '');
    } else {
      // Reset form for new task
      setTitle('');
      setDescription('');
      setAssignedUserId('');
      setDueDate('');
    }
  }, [task]);

  // Handle form submission (create or update task)
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page refresh
    setLoading(true);
    setError('');

    try {
      // Prepare task data
      const taskData = {
        title,
        description,
        assigned_user_id: assignedUserId ? parseInt(assignedUserId) : null,
        due_date: dueDate || null,
      };

      // If editing existing task, update it. Otherwise, create new one
      if (task) {
        await tasksAPI.update(task.id, taskData);
      } else {
        taskData.status = 'todo'; // New tasks start in "To Do" column
        await tasksAPI.create(taskData);
      }

      onSave(); // Refresh the task list
    } catch (error) {
      console.error('Error saving task:', error);
      setError(error.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'Create New Task'}</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Enter task title"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter task description"
              rows="4"
            />
          </div>

          <div className="form-group">
            <label htmlFor="assigned_user">Assign To</label>
            <select
              id="assigned_user"
              value={assignedUserId}
              onChange={(e) => setAssignedUserId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user.id} value={String(user.id)}>
                  {user.email}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="due_date">Due Date</label>
            <input
              id="due_date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-actions">
            <button
              type="button"
              onClick={onClose}
              className="cancel-button"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="save-button"
              disabled={loading}
            >
              {loading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskModal

