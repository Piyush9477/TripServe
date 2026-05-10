import axios from 'axios';

// Base URL comes from .env — set to your deployed backend URL
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('tripserve_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const customerSignup = (data) => API.post('/auth/customer/signup', data);
export const verifyOTP = (data) => API.post('/auth/customer/verify-otp', data);
export const login = (data) => API.post('/auth/login', data);
export const vendorSignup = (data) => API.post('/auth/vendor/signup', data);
export const getMe = () => API.get('/auth/me');

// Customer booking endpoints
export const createBooking = (data) => API.post('/bookings', data);
export const getMyBookings = () => API.get('/bookings/my');

// Vendor endpoints
export const getVendorDashboard = () => API.get('/vendor/bookings');
export const acceptBooking = (id) => API.put(`/vendor/bookings/${id}/accept`);
export const deliverBooking = (id) => API.put(`/vendor/bookings/${id}/deliver`);

export default API;
