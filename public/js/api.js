// js/api.js
// Todo lo que habla con el backend de EcoRuta vive acá.
const API_BASE = 'http://localhost:4000/api';

// Usaremos siempre estas constantes para no equivocarnos de nombre
const SESSION_TOKEN_KEY = 'ecoruta_token';
const SESSION_USER_KEY = 'ecoruta_user';

function getToken() {
  return localStorage.getItem(SESSION_TOKEN_KEY);
}

function getUser() {
  try {
    const userStr = localStorage.getItem(SESSION_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error("Error leyendo el usuario, limpiando memoria...");
    localStorage.removeItem(SESSION_USER_KEY);
    return null;
  }
}

function setSession(token, user) {
  // Ahora usamos las constantes oficiales para guardar
  if (token) localStorage.setItem(SESSION_TOKEN_KEY, token);

  if (user) {
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_TOKEN_KEY);
  localStorage.removeItem(SESSION_USER_KEY);
}

async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (networkError) {
    throw new Error('No se pudo conectar con el servidor. ¿Está corriendo en http://localhost:4000?');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.message || data.error || `Error inesperado (${response.status})`;
    throw new Error(message);
  }

  return data;
}

const Api = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),

  // Agregamos auth: true por si tu backend protege esta ruta, y
  // envolvemos la respuesta en { data } para que app.js la lea perfecto.
  getRecyclePoints: async () => {
    const res = await apiRequest('/recycle-points', { auth: true });
    return res.data ? res : { data: res };
  },

  createContribution: (payload) => apiRequest('/contributions', { method: 'POST', body: payload, auth: true }),

  // Envolvemos la respuesta de igual manera para evitar errores en el historial
  getMyContributions: async () => {
    const res = await apiRequest('/users/me/contributions', { auth: true });
    return res.data ? res : { data: res };
  },

  // Escalera completa de premios (pública, no requiere sesión)
  getRewardTiers: async () => {
    const res = await apiRequest('/rewards/tiers');
    return res.data ? res : { data: res };
  }
};
