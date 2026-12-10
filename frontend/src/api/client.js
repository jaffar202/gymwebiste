// API client - fetch-based with JWT auto-attach
const BASE_URL = '/api';

function getToken() {
  return localStorage.getItem('fittrack_token');
}

async function request(method, path, data = null, signal = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts = { method, headers };
  if (signal) opts.signal = signal;
  if (data) opts.body = JSON.stringify(data);

  const res = await fetch(`${BASE_URL}${path}`, opts);

  // 401: clear token and redirect
  if (res.status === 401) {
    localStorage.removeItem('fittrack_token');
    localStorage.removeItem('fittrack_user');
    window.location.href = '/login';
    return;
  }

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(json.message || `Request failed: ${res.status}`);
    err.status = res.status;
    err.data = json;
    throw err;
  }

  return json;
}

export const api = {
  get: (path, signal) => request('GET', path, null, signal),
  post: (path, data) => request('POST', path, data),
  put: (path, data) => request('PUT', path, data),
  patch: (path, data) => request('PATCH', path, data),
  delete: (path) => request('DELETE', path),
};

export default api;

