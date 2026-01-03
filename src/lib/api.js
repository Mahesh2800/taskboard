const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Helper function to get auth token
const getToken = () => {
  return localStorage.getItem('token');
};

// Helper function to set auth token
export const setToken = (token) => {
  localStorage.setItem('token', token);
};

// Helper function to remove auth token
export const removeToken = () => {
  localStorage.removeItem('token');
};

// Helper function to make API requests to the backend
const apiRequest = async (endpoint, options = {}) => {
  // Get the authentication token from localStorage
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add authentication token to request header if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Make the HTTP request
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // If request failed, throw an error
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  // Return the response data as JSON
  return response.json();
};

// Auth API
export const authAPI = {
  signup: async (email, password) => {
    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  login: async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  verify: async () => {
    return apiRequest('/auth/verify');
  },

  logout: () => {
    removeToken();
  },
};

// Tasks API
export const tasksAPI = {
  getAll: async () => {
    return apiRequest('/tasks');
  },

  create: async (taskData) => {
    return apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  update: async (id, taskData) => {
    return apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    });
  },

  delete: async (id) => {
    return apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },
};

// Users API
export const usersAPI = {
  getAll: async () => {
    return apiRequest('/users');
  },
};

