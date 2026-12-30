export interface LoginResponse {
  token: string;
  adminId: string;
  fullName: string;
  role: string;
}

export interface ArchivalSource {
  id: string;
  title: string;
  sourceType: string;
  institution: string;
  archiveReference?: string;
  originalUrl?: string;
  recordedOrPublishedDate?: string;
  locationRecorded?: string;
  languageCode: string;
  rightsStatus: string;
  attributionText: string;
}

export interface QuotationItem {
  id: string;
  exactQuote: string;
  originalLanguage: string;
  englishTranslation?: string;
  contextualNote?: string;
  pageReference?: string;
  audioUrl?: string;
  clipStartSec?: number;
  clipEndSec?: number;
  status: string;
}

export interface PhotoAssetItem {
  id: string;
  imageUrl: string;
  caption: string;
  locationTaken?: string;
  dateTaken?: string;
  rightsStatus: string;
  attributionText: string;
}

const TOKEN_KEY = 'amrtavani_admin_token';
const USER_KEY = 'amrtavani_admin_user';

export function getStoredSession(): LoginResponse | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as LoginResponse) : null;
}

export function saveSession(session: LoginResponse) {
  localStorage.setItem(TOKEN_KEY, session.token);
  localStorage.setItem(USER_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  if (res.status === 401 || res.status === 403) {
    clearSession();
    window.location.reload();
    throw new Error('Session expired — please sign in again.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/api/v1/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getCategories: () => apiFetch<Array<{ id: number; name: string; sanskritTerm?: string }>>('/api/v1/public/categories'),

  createSource: (payload: Omit<ArchivalSource, 'id'>) =>
    apiFetch<ArchivalSource>('/api/v1/admin/sources', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createQuotation: (payload: Record<string, unknown>) =>
    apiFetch<QuotationItem>('/api/v1/admin/quotations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  transitionQuotation: (id: string, targetStatus: string, notes: string) =>
    apiFetch<QuotationItem>(`/api/v1/admin/quotations/${id}/transition`, {
      method: 'PATCH',
      body: JSON.stringify({ targetStatus, notes }),
    }),

  attachAudioClip: (id: string, payload: { audioUrl: string; clipStartSec?: number; clipEndSec?: number }) =>
    apiFetch<{ id: string; audioUrl: string }>(`/api/v1/admin/quotations/${id}/audio-clip`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  uploadMedia: async (file: File): Promise<{ fileName: string; url: string }> => {
    const token = localStorage.getItem(TOKEN_KEY);
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/v1/admin/media/upload', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (res.status === 401 || res.status === 403) {
      clearSession();
      window.location.reload();
      throw new Error('Session expired — please sign in again.');
    }
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || `Upload failed with status ${res.status}`);
    }
    return res.json() as Promise<{ fileName: string; url: string }>;
  },

  getPhotos: () => apiFetch<PhotoAssetItem[]>('/api/v1/admin/photos'),

  createPhoto: (payload: Omit<PhotoAssetItem, 'id'>) =>
    apiFetch<PhotoAssetItem>('/api/v1/admin/photos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  scheduleDaily: (payload: { scheduleDate: string; quotationId: string; photoId?: string; observanceNote?: string }) =>
    apiFetch<Record<string, unknown>>('/api/v1/admin/schedule', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAuditLogs: () =>
    apiFetch<{ content: Array<{ id: number; entityType: string; action: string; previousState?: string; newState?: string; notes?: string; createdAt: string }> }>(
      '/api/v1/admin/audit-logs'
    ),
};