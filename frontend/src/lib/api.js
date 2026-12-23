const API_BASE = '/api/v1'
const TOKEN_KEY = 'nexusrag_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = { ...(options.headers || {}) }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  let data = null
  const text = await res.text()
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { detail: text || 'Unexpected server response' }
  }

  if (!res.ok) {
    const err = new Error(
      typeof data?.detail === 'string'
        ? data.detail
        : data?.message || `Request failed (${res.status})`
    )
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export const api = {
  // Auth
  signup: (payload) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  listTeam: () => request('/auth/team'),
  inviteMember: (payload) =>
    request('/auth/team/invite', { method: 'POST', body: JSON.stringify(payload) }),
  removeMember: (userId) =>
    request(`/auth/team/${userId}`, { method: 'DELETE' }),

  // Billing
  getPlans: () => request('/billing/plans'),
  getSubscription: () => request('/billing/subscription'),
  checkout: (payload) =>
    request('/billing/checkout', { method: 'POST', body: JSON.stringify(payload) }),
  cancelSubscription: () => request('/billing/cancel', { method: 'POST' }),
  getInvoices: () => request('/billing/invoices'),

  // Connectors & Documents
  getCatalog: () => request('/connectors/catalog'),
  listConnectors: () => request('/connectors'),
  connectSource: (payload) =>
    request('/connectors/connect', { method: 'POST', body: JSON.stringify(payload) }),
  syncConnector: (id) => request(`/connectors/${id}/sync`, { method: 'POST' }),
  disconnectSource: (id) => request(`/connectors/${id}`, { method: 'DELETE' }),
  listDocuments: () => request('/documents'),
  uploadDocuments: (formData) =>
    request('/documents/upload', { method: 'POST', body: formData }),
  addNote: (payload) =>
    request('/documents/note', { method: 'POST', body: JSON.stringify(payload) }),
  updateDocAccess: (id, payload) =>
    request(`/documents/${id}/access`, { method: 'POST', body: JSON.stringify(payload) }),
  deleteDocument: (id) => request(`/documents/${id}`, { method: 'DELETE' }),

  // Workspace
  getStats: () => request('/workspace/stats'),
  getHistory: () => request('/workspace/history'),
  chat: (payload) =>
    request('/workspace/chat', { method: 'POST', body: JSON.stringify(payload) }),
  health: () => request('/health'),
}
