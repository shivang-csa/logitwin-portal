import axios from 'axios';

const API_BASE = 'http://172.20.41.144:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('logitwin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── AUTH ────────────────────────────────────────────────────────────────────────
export const login = async (email, password) => {
  const form = new URLSearchParams();
  form.append('username', email);
  form.append('password', password);
  const res = await api.post('/auth/token', form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return res.data;
};

// ── SUPERADMIN ──────────────────────────────────────────────────────────────────
export const getCompanies      = async () => (await api.get('/superadmin/companies')).data;
export const createCompany     = async (data) => (await api.post('/superadmin/companies', data)).data;
export const createCompanyUser = async (companyId, data) =>
  (await api.post(`/superadmin/companies/${companyId}/users`, data)).data;
export const getCompanyUsers   = async (companyId) =>
  (await api.get(`/superadmin/companies/${companyId}/users`)).data;

// ── USERS ───────────────────────────────────────────────────────────────────────
export const getMyUsers = async () => (await api.get('/users/')).data;
export const createUser = async (data) => (await api.post('/users/', data)).data;
export const deleteUser = async (userId) => (await api.delete(`/users/${userId}`)).data;

// ── SUPPLY CHAIN — returns plain arrays, we normalize here ──────────────────────
export const getSuppliers = async () => {
  const data = (await api.get('/ingest/suppliers')).data;
  return Array.isArray(data) ? data : (data.suppliers || []);
};
export const getFactories = async () => {
  const data = (await api.get('/ingest/factories')).data;
  return Array.isArray(data) ? data : (data.factories || []);
};
export const getPorts = async () => {
  const data = (await api.get('/ingest/ports')).data;
  return Array.isArray(data) ? data : (data.ports || []);
};

export const createSupplier = async (data) => (await api.post('/ingest/supplier', data)).data;
export const createFactory  = async (data) => (await api.post('/ingest/factory', data)).data;
export const createPort     = async (data) => (await api.post('/ingest/port', data)).data;

// ── SIMULATIONS ─────────────────────────────────────────────────────────────────
export const runSimulation = async (data) => (await api.post("/simulation/run", data)).data;
export const getSimulationStatus = async (taskId) => (await api.get(`/simulation/status/${taskId}`)).data;
export const getEvents           = async () => {
  const data = (await api.get('/simulation/events')).data;
  return Array.isArray(data) ? data : (data.events || []);
};

// ── MITIGATION ──────────────────────────────────────────────────────────────────
export const getMitigationOptions = async (eventId) =>
  (await api.get(`/mitigation/options/${eventId}`)).data;
export const executeMitigation = async (eventId, data) =>
  (await api.post(`/mitigation/execute/${eventId}`, data)).data;

export default api;
