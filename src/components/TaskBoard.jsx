import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { tasksAPI, usersAPI } from '../lib/api';
import TaskModal from './TaskModal';
import './TaskBoard.css';

const COLUMNS = {
  todo: { id: 'todo', title: 'To Do' },
  inProgress: { id: 'inProgress', title: 'In Progress' },
  done: { id: 'done', title: 'Done' },
}

function TaskBoard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, [user]);

  const fetchTasks = async () => {
    try {
      const data = await tasksAPI.getAll();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await usersAPI.getAll();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  // Handle when user drops a task in a new column
  const handleDragEnd = async (result) => {
    // If task wasn't dropped anywhere, do nothing
    if (!result.destination) return;

    // Get the task ID and the new column it was dropped in
    const taskId = parseInt(result.draggableId);
    const newStatus = result.destination.droppableId;

    // Update the UI immediately (optimistic update)
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );

    // Save the change to the database
    try {
      await tasksAPI.update(taskId, { status: newStatus });
    } catch (error) {
      console.error('Error updating task status:', error);
      // If save failed, reload tasks to revert the change
      fetchTasks();
      alert('Failed to move task. Please try again.');
    }
  };

  const handleLogout = () => {
    onLogout();
  };

  const openCreateModal = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
  };

  const handleTaskSaved = () => {
    fetchTasks();
    closeModal();
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await tasksAPI.delete(taskId);
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Failed to delete task. Please try again.');
    }
  };

  // Get all tasks that belong to a specific column
  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status);
  };

  // Count how many tasks are in a column
  const getTaskCount = (status) => {
    return getTasksByStatus(status).length;
  };

  // Check if a task's due date has passed
  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today; // Return true if due date is before today
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="task-board-container">
        <header className="board-header">
          <h1>Project Task Board</h1>
          <div className="header-actions">
            <button onClick={openCreateModal} className="create-task-button">
              + Create Task
            </button>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </header>

        <div className="board-columns">
          {Object.values(COLUMNS).map((column) => (
            <div key={column.id} className="column">
              <div className="column-header">
                <h2>{column.title}</h2>
                <span className="task-count">{getTaskCount(column.id)}</span>
              </div>
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`task-list ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                  >
                    {getTasksByStatus(column.id).length === 0 ? (
                      <div className="empty-column">
                        <p>No tasks</p>
                      </div>
                    ) : (
                      getTasksByStatus(column.id).map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={String(task.id)}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
                              style={{
                                ...provided.draggableProps.style,
                              }}
                            >
                              <div className="task-content">
                                <div className="task-title">{task.title}</div>
                                {task.description && (
                                  <div className="task-description">
                                    {task.description}
                                  </div>
                                )}
                                <div className="task-footer">
                                  {task.assigned_user && (
                                    <div className="task-assigned">
                                      👤 {task.assigned_user.email}
                                    </div>
                                  )}
                                  {task.due_date && (
                                    <div
                                      className={`task-due-date ${
                                        isOverdue(task.due_date) ? 'overdue' : ''
                                      }`}
                                    >
                                      📅 {new Date(task.due_date).toLocaleDateString()}
                                      {isOverdue(task.due_date) && ' ⚠️'}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="task-actions">
                                <button
                                  className="edit-task-button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    openEditModal(task);
                                  }}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  title="Edit task"
                                >
                                  ✏️
                                </button>
                                <button
                                  className="delete-task-button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleDeleteTask(task.id);
                                  }}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  title="Delete task"
                                >
                                  ×
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>

        {isModalOpen && (
          <TaskModal
            task={selectedTask}
            users={users}
            onClose={closeModal}
            onSave={handleTaskSaved}
          />
        )}
      </div>
    </DragDropContext>
  )
}

export default TaskBoard
