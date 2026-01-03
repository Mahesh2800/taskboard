import { useState, useEffect } from 'react';
import { authAPI } from './lib/api';
import Login from './components/Login';
import TaskBoard from './components/TaskBoard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const data = await authAPI.verify();
      setUser(data.user);
    } catch (error) {
      console.error('Auth check failed:', error);
      authAPI.logout();
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    authAPI.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="app">
      {!user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <TaskBoard user={user} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;

