import axios from 'axios';

const API_BASE_URL = 'https://mimounasuite.com/wp-json/mimouna/v1';

// Create axios instance
export const apiService = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiService.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const login = async (username: string, password: string) => {
  const response = await apiService.post('/auth/login', { username, password });
  return response.data;
};

// Profile API
export const getProfile = async () => {
  const response = await apiService.get('/profile');
  return response.data;
};

export const updateProfile = async (profileData: any) => {
  const response = await apiService.put('/profile', profileData);
  return response.data;
};

export const changePassword = async (passwordData: { current_password: string; new_password: string }) => {
  const response = await apiService.post('/profile/change-password', passwordData);
  return response.data;
};

// Reservations API
export const getReservations = async (from?: string, to?: string) => {
  // Set default date range if not provided (current month)
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  const fromDate = from || startOfMonth.toISOString().split('T')[0];
  const toDate = to || endOfMonth.toISOString().split('T')[0];
  
  const response = await apiService.get(`/reservations/calendar?from=${fromDate}&to=${toDate}`);
  return response.data;
};

export const createReservation = async (reservationData: any) => {
  const response = await apiService.post('/reservations', reservationData);
  return response.data;
};

export const deleteReservation = async (id: string) => {
  const response = await apiService.delete(`/reservations/${id}`);
  return response.data;
};

export const updateReservation = async (id: string, reservationData: any) => {
  const response = await apiService.put(`/reservations/${id}`, reservationData);
  return response.data;
};

// Rooms API
export const getRooms = async () => {
  const response = await apiService.get('/rooms');
  return response.data;
};

export const getRoomAvailability = async (roomId: number, from: string, to: string) => {
  const response = await apiService.get(`/rooms/${roomId}/availability?from=${from}&to=${to}`);
  return response.data;
};

export const calculatePrice = async (roomId: number, checkIn: string, checkOut: string, adults: number, children: number = 0, rooms: number = 1) => {
  const response = await apiService.post('/calculate-price', {
    room_id: roomId,
    check_in: checkIn,
    check_out: checkOut,
    adults,
    children,
    rooms
  });
  return response.data;
};