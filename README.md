# Project Task Board

A simple Kanban-style task board application built with React, Express.js, and PostgreSQL. Perfect for beginners to learn full-stack development.

## Features

✅ **Task Management**
- Create tasks in columns: To Do, In Progress, Done
- Move tasks between columns with drag-and-drop
- Assign tasks to users
- Add task details (title, description)
- Set due dates

✅ **Simple Features**
- Clean board view with three columns
- Task count per column
- User assignment
- Due date tracking with overdue warnings
- Smooth drag-and-drop functionality

## Tech Stack

- **React** - Frontend with drag-and-drop
- **Express.js** - Simple backend API
- **PostgreSQL** - Database
- **JWT** - Authentication

## Prerequisites

Before you begin, make sure you have:
- Node.js (v18 or higher) installed
- PostgreSQL (v12 or higher) installed
- Basic knowledge of JavaScript, React, and SQL

## Installation & Setup

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Set Up PostgreSQL Database

**Create the database:**
```bash
createdb taskboard
```

**Or using psql:**
```sql
CREATE DATABASE taskboard;
```

**Run the schema:**
```bash
psql -d taskboard -f database/schema.sql
```

This creates the `users` and `tasks` tables with proper relationships.

### Step 3: Configure Environment Variables

Create a `.env` file in the project root:

```env
PORT=3001

DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskboard
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your-random-secret-key-here

VITE_API_URL=http://localhost:3001/api
```

**Important:** 
- Replace `your_postgres_password` with your actual PostgreSQL password
- Replace `your-random-secret-key-here` with a random string (for security)

### Step 4: Start the Backend Server

Open Terminal 1:

```bash
npm run server
```

You should see:
```
Server running on http://localhost:3001
Connected to PostgreSQL database
```

### Step 5: Start the Frontend

Open Terminal 2:

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## How to Use

1. **Sign Up** - Create a new account with your email and password (minimum 6 characters)
2. **Create Task** - Click the "+ Create Task" button
   - Enter task title (required)
   - Add description (optional)
   - Assign to a user (optional)
   - Set due date (optional)
3. **Move Tasks** - Click and drag tasks between columns (To Do → In Progress → Done)
4. **Edit Task** - Click the ✏️ button on any task card
5. **Delete Task** - Click the × button on any task card
6. **View Details** - See assigned user and due date on each task card
7. **Overdue Tasks** - Tasks past their due date show a red warning ⚠️

## Project Structure

```
taskboard/
├── server/                 # Backend (Express.js)
│   ├── index.js           # Main server file
│   ├── db.js              # Database connection
│   ├── middleware/
│   │   └── auth.js        # JWT authentication
│   └── routes/
│       ├── auth.js        # Login/signup routes
│       ├── tasks.js       # Task CRUD routes
│       └── users.js       # User routes
├── database/
│   └── schema.sql         # Database schema
├── src/                   # Frontend (React)
│   ├── components/
│   │   ├── Login.jsx      # Login/signup form
│   │   ├── TaskBoard.jsx  # Main board with columns
│   │   └── TaskModal.jsx  # Create/edit task form
│   ├── lib/
│   │   └── api.js         # API helper functions
│   ├── App.jsx            # Main app component
│   └── main.jsx           # Entry point
└── package.json           # Dependencies
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login
- `GET /api/auth/verify` - Verify JWT token

### Tasks
- `GET /api/tasks` - Get all tasks (requires authentication)
- `POST /api/tasks` - Create new task (requires authentication)
- `PUT /api/tasks/:id` - Update task (requires authentication)
- `DELETE /api/tasks/:id` - Delete task (requires authentication)

### Users
- `GET /api/users` - Get all users (requires authentication)

## Code Explanation for Beginners

### Frontend (React)

**TaskBoard.jsx** - Main component that displays the Kanban board
- Uses `useState` to manage tasks and users
- Uses `useEffect` to fetch data when component loads
- `handleDragEnd` - Updates task status when dragged to new column
- `getTasksByStatus` - Filters tasks by column (todo, inProgress, done)

**TaskModal.jsx** - Form for creating/editing tasks
- Uses controlled inputs (value + onChange)
- Validates required fields
- Sends data to backend API

**api.js** - Helper functions for API calls
- `apiRequest` - Makes HTTP requests with authentication token
- Stores JWT token in localStorage

### Backend (Express.js)

**routes/tasks.js** - Task management routes
- GET - Fetch all tasks from database
- POST - Create new task
- PUT - Update existing task
- DELETE - Remove task

**middleware/auth.js** - Authentication middleware
- Verifies JWT token from request header
- Protects routes that require login

**db.js** - Database connection
- Uses `pg` library to connect to PostgreSQL
- Creates connection pool for efficient queries

## Troubleshooting

### Database Connection Error
- Make sure PostgreSQL is running
- Check your `.env` file has correct credentials
- Verify database `taskboard` exists

### Port Already in Use
- Change `PORT` in `.env` to a different number
- Or stop the process using port 3001

### Drag and Drop Not Working
- Make sure you're clicking and holding on the task card (not buttons)
- Try refreshing the page
- Check browser console for errors

### Can't Sign Up or Login
- Check backend server is running
- Verify database connection
- Check browser console for error messages

## Development Tips

1. **Backend Development**: Use `npm run dev:server` for auto-reload
2. **Frontend Development**: Vite auto-reloads on file changes
3. **Database Queries**: Use `psql -d taskboard` to query database directly
4. **Debugging**: Check browser console (F12) and terminal for errors

## Next Steps

Once you understand the basics, try:
- Adding task priorities
- Adding task comments
- Adding file attachments
- Adding task filters/search
- Adding user profiles
- Adding task history/activity log

## License

This project is open source and available for learning purposes.
