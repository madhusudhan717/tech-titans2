import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`Response from ${response.config.url}:`, response.data);
    return response;
  },
  (error) => {
    console.error('Response error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Patient API functions
export const patientAPI = {
  // Get all patients
  getAllPatients: () => api.get('/patients'),
  
  // Get patient by ID
  getPatient: (patientId) => api.get(`/patients/${patientId}`),
  
  // Create new patient
  createPatient: (patientData) => api.post('/patients', patientData),
  
  // Update patient
  updatePatient: (patientId, patientData) => api.put(`/patients/${patientId}`, patientData),
  
  // Delete patient
  deletePatient: (patientId) => api.delete(`/patients/${patientId}`),
};

// Doctor API functions
export const doctorAPI = {
  // Get all doctors
  getAllDoctors: () => api.get('/doctors'),
  
  // Get doctor by ID
  getDoctor: (doctorId) => api.get(`/doctors/${doctorId}`),
  
  // Check doctor availability
  checkAvailability: (doctorId, day, time) => 
    api.get(`/doctors/${doctorId}/availability?day=${day}&time=${time}`),
  
  // Get available doctors
  getAvailableDoctors: (day, time) => 
    api.get(`/doctors/available?day=${day}&time=${time}`),
  
  // Get doctor schedule
  getDoctorSchedule: (doctorId) => api.get(`/doctors/${doctorId}/schedule`),
};

// Appointment API functions
export const appointmentAPI = {
  // Book appointment
  bookAppointment: (appointmentData) => api.post('/appointments', appointmentData),
};

// Hospital Digital Twin specific API
export const hospitalAPI = {
  // Check visit (main feature)
  checkVisit: (patientId, department) => 
    api.post('/check-visit', { patient_id: patientId, department }),
  
  // Get departments
  getDepartments: () => api.get('/departments'),
};

// Health check
export const healthCheck = () => api.get('/');

export default api;
