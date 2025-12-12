import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  updatePassword: (data) => api.put('/auth/password', data),
};

export const userAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

export const dashboardAPI = {
  getAdminDashboard: () => api.get('/dashboard/admin'),
  getEmployeeDashboard: () => api.get('/dashboard/employee'),
};

export const projectAPI = {
  getProjects: (params) => api.get('/projects', { params }),
  getProject: (id) => api.get(`/projects/${id}`),
  createProject: (data) => api.post('/projects', data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/projects/${id}`),
};

export const taskAPI = {
  getTasks: (params) => api.get('/tasks', { params }),
  getTask: (id) => api.get(`/tasks/${id}`),
  createTask: (data) => api.post('/tasks', data),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
  getMyTasks: () => api.get('/tasks/my'),
};

export const leaveAPI = {
  applyLeave: (data) => api.post('/leave', data),
  getMyLeaves: (params) => api.get('/leave/my', { params }),
  getAllLeaves: (params) => api.get('/leave/all', { params }),
  reviewLeave: (id, data) => api.put(`/leave/${id}/review`, data),
  getLeaveBalance: () => api.get('/leave/balance'),
};

export const timesheetAPI = {
  createTimesheet: (data) => api.post('/timesheet', data),
  getTimesheets: (params) => api.get('/timesheet', { params }),
  getAllTimesheets: (params) => api.get('/timesheet/all', { params }),
  updateTimesheet: (id, data) => api.put(`/timesheet/${id}`, data),
  submitTimesheet: (id) => api.put(`/timesheet/${id}/submit`),
  reviewTimesheet: (id, data) => api.put(`/timesheet/${id}/review`, data),
};

export const timeTrackingAPI = {
  startTimer: (data) => api.post('/time-tracking/start', data),
  stopTimer: () => api.post('/time-tracking/stop'),
  getTimeEntries: (params) => api.get('/time-tracking/entries', { params }),
  getActiveTimer: () => api.get('/time-tracking/active'),
};

export const meetingAPI = {
  createMeeting: (data) => api.post('/meetings', data),
  getMeetings: (params) => api.get('/meetings', { params }),
  getMeeting: (id) => api.get(`/meetings/${id}`),
  updateMeeting: (id, data) => api.put(`/meetings/${id}`, data),
  deleteMeeting: (id) => api.delete(`/meetings/${id}`),
  joinMeeting: (id) => api.post(`/meetings/${id}/join`),
};

export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

export const menuAPI = {
  getMenuItems: () => api.get('/menu'),
};

export default api;