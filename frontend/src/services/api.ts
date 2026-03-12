import axios from 'axios';
import { AuthResponse, LoginRequest, RegisterRequest } from '../types/supabase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
};

export const dashboardAPI = {
  getData: async () => {
    const response = await api.get('/dashboard');
    return response.data;
  },
};

export const activityAPI = {
  createAnnualPlan: async (data: any) => {
    const response = await api.post('/activities/annual-plans', data);
    return response.data;
  },

  getAnnualPlans: async () => {
    const response = await api.get('/activities/annual-plans');
    return response.data;
  },

  createQuarterlyPlan: async (data: any) => {
    const response = await api.post('/activities/quarterly-plans', data);
    return response.data;
  },

  getQuarterlyPlans: async (year?: number) => {
    const response = await api.get('/activities/quarterly-plans', { params: { year } });
    return response.data;
  },

  createActivity: async (data: any) => {
    const response = await api.post('/activities/activities', data);
    return response.data;
  },

  getActivities: async (params?: any) => {
    const response = await api.get('/activities/activities', { params });
    return response.data;
  },

  getActivityById: async (id: string) => {
    const response = await api.get(`/activities/activities/${id}`);
    return response.data;
  },

  updateActivity: async (id: string, data: any) => {
    const response = await api.put(`/activities/activities/${id}`, data);
    return response.data;
  },

  assignChannelPartner: async (id: string, channelPartnerId: string) => {
    const response = await api.put(`/activities/activities/${id}/assign`, { channelPartnerId });
    return response.data;
  },

  submitApplication: async (id: string) => {
    const response = await api.put(`/activities/activities/${id}/apply`);
    return response.data;
  },

  approveActivity: async (id: string, data: any) => {
    const response = await api.put(`/activities/activities/${id}/approve`, data);
    return response.data;
  },

  startActivity: async (id: string, data: any) => {
    const response = await api.put(`/activities/activities/${id}/start`, data);
    return response.data;
  },

  completeActivity: async (id: string) => {
    const response = await api.put(`/activities/activities/${id}/complete`);
    return response.data;
  },
};

export const leadAPI = {
  createLead: async (data: any) => {
    const response = await api.post('/leads/leads', data);
    return response.data;
  },

  getLeads: async (params?: any) => {
    const response = await api.get('/leads/leads', { params });
    return response.data;
  },

  getLeadById: async (id: string) => {
    const response = await api.get(`/leads/leads/${id}`);
    return response.data;
  },

  updateLead: async (id: string, data: any) => {
    const response = await api.put(`/leads/leads/${id}`, data);
    return response.data;
  },

  deleteLead: async (id: string) => {
    const response = await api.delete(`/leads/leads/${id}`);
    return response.data;
  },

  createFollowUp: async (data: any) => {
    const response = await api.post('/leads/follow-ups', data);
    return response.data;
  },

  getFollowUps: async (leadId?: string) => {
    const response = await api.get('/leads/follow-ups', { params: { leadId } });
    return response.data;
  },

  getAnalytics: async () => {
    const response = await api.get('/leads/analytics');
    return response.data;
  },
};

export default api;