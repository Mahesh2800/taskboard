const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all tasks (requires authentication)
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Query database to get all tasks with assigned user info
    const result = await pool.query(
      `SELECT t.*, u.email as assigned_user_email
       FROM tasks t
       LEFT JOIN users u ON t.assigned_user_id = u.id
       ORDER BY t.created_at DESC`
    );

    // Format the tasks to include assigned user object
    const tasks = result.rows.map(task => ({
      ...task,
      assigned_user: task.assigned_user_email ? {
        id: task.assigned_user_id,
        email: task.assigned_user_email
      } : null
    }));

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new task (requires authentication)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, status, assigned_user_id, due_date } = req.body;

    // Validate that title is provided
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // Insert new task into database
    const result = await pool.query(
      `INSERT INTO tasks (title, description, status, assigned_user_id, due_date, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title,
        description || null,
        status || 'todo', // Default to 'todo' if not specified
        assigned_user_id || null,
        due_date || null,
        req.user.id // The user who created the task
      ]
    );

    const task = result.rows[0];

    // If task has an assigned user, get their details
    if (task.assigned_user_id) {
      const userResult = await pool.query(
        'SELECT id, email FROM users WHERE id = $1',
        [task.assigned_user_id]
      );
      task.assigned_user = userResult.rows[0];
    }

    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update task
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, assigned_user_id, due_date } = req.body;

    // Check if task exists
    const checkResult = await pool.query(
      'SELECT * FROM tasks WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const existingTask = checkResult.rows[0];

    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3, assigned_user_id = $4, due_date = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        title !== undefined ? title : existingTask.title,
        description !== undefined ? description : existingTask.description,
        status !== undefined ? status : existingTask.status,
        assigned_user_id !== undefined ? assigned_user_id : existingTask.assigned_user_id,
        due_date !== undefined ? due_date : existingTask.due_date,
        id
      ]
    );

    const task = result.rows[0];

    // Get assigned user if exists
    if (task.assigned_user_id) {
      const userResult = await pool.query(
        'SELECT id, email FROM users WHERE id = $1',
        [task.assigned_user_id]
      );
      task.assigned_user = userResult.rows[0];
    }

    res.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete task
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if task exists and belongs to user
    const checkResult = await pool.query(
      'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await pool.query('DELETE FROM tasks WHERE id = $1', [id]);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
