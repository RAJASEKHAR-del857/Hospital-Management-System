const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Thrown for any non-2xx response so callers can read err.message / err.status
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Core request helper. Attaches the JWT (if present) to every call,
// parses JSON, and auto-logs-out on a 403 (invalid/expired token) --
// same behavior the old axios interceptor had, just fetch-based.
const request = async (path, { method = 'GET', body, headers = {} } = {}) => {
  const token = localStorage.getItem('token');

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (response.status === 403) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new ApiError('Session expired. Please log in again.', 403);
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(data?.message || 'Something went wrong.', response.status);
  }

  return data;
};

export const apiGet = (path) => request(path);
export const apiPost = (path, body) => request(path, { method: 'POST', body });
export const apiPut = (path, body) => request(path, { method: 'PUT', body });
export const apiPatch = (path, body) => request(path, { method: 'PATCH', body });
export const apiDelete = (path) => request(path, { method: 'DELETE' });
