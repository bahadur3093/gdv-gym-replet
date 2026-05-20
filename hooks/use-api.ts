import { useAuth } from './use-auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export function useApi() {
  const { token, logout } = useAuth();

  const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      logout();
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  };

  return {
    // Auth
    login: (email: string, password: string) =>
      fetchApi('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (data: { email: string; password: string; name: string; phone?: string }) =>
      fetchApi('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getProfile: () => fetchApi('/api/auth/profile'),

    // Gym
    checkIn: (notes?: string) =>
      fetchApi('/api/gym/check-in', {
        method: 'POST',
        body: JSON.stringify({ notes }),
      }),
    checkOut: () =>
      fetchApi('/api/gym/check-out', {
        method: 'POST',
      }),
    getGymStatus: () => fetchApi('/api/gym/status'),
    getGymEntries: (period?: string) =>
      fetchApi(`/api/gym/entries${period ? `?period=${period}` : ''}`),

    // Dashboard
    getDashboardStats: () => fetchApi('/api/dashboard/stats'),

    // Maintenance
    getPayments: () => fetchApi('/api/maintenance/payments'),
    createPayment: (data: {
      amount: number;
      paymentMonth: string;
      paymentMethod?: string;
      notes?: string;
    }) =>
      fetchApi('/api/maintenance/payments', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    // Sessions
    getSessions: () => fetchApi('/api/sessions'),
    createSession: (data: {
      name: string;
      description?: string;
      exercises: any[];
      durationMinutes?: number;
      difficulty?: string;
    }) =>
      fetchApi('/api/sessions', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    generateWorkout: (difficulty: string, focus?: string) =>
      fetchApi('/api/sessions/generate', {
        method: 'POST',
        body: JSON.stringify({ difficulty, focus }),
      }),
  };
}