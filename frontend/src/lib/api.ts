import type {
  SampleCourier,
  SampleRequest,
  SampleStatus,
  SpiceCommodity,
  StaffDepartment,
  StaffUser,
  Supply,
  SupplyStatus,
} from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const TOKEN_STORAGE_KEY = 'ryco_ops_access_token';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

async function request<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {},
): Promise<T> {
  const { skipAuth = false, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(customHeaders as Record<string, string>),
  };

  if (!skipAuth) {
    const token = getStoredToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    if (response.status === 429) {
      throw new ApiError(
        'Terlalu banyak percobaan login (HTTP 429). Tunggu 60 detik lalu coba kembali.',
        429,
      );
    }

    if (response.status === 401 && !skipAuth && unauthorizedHandler) {
      clearStoredToken();
      unauthorizedHandler();
    }

    const rawMessage = data?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : `Permintaan gagal (HTTP ${response.status})`;

    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const authApi = {
  register(payload: {
    name: string;
    email: string;
    password: string;
    department: StaffDepartment;
  }) {
    return request<{ message: string; user: StaffUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  },

  login(payload: { email: string; password: string }) {
    return request<{ accessToken: string; user: StaffUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  },

  me() {
    return request<StaffUser>('/auth/me');
  },
};

export interface SupplyPayload {
  batchCode: string;
  commodity: SpiceCommodity;
  grade: string;
  origin: string;
  farmerGroup: string;
  quantityKg: number;
  packaging?: string;
  moisturePct?: number | null;
  port?: string;
  status?: SupplyStatus;
  etaDate?: string | null;
  notes?: string | null;
}

export const suppliesApi = {
  list(params?: { commodity?: string; status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.commodity) query.set('commodity', params.commodity);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return request<Supply[]>(`/supplies${suffix}`);
  },

  create(payload: SupplyPayload) {
    return request<Supply>('/supplies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: Partial<SupplyPayload>) {
    return request<Supply>(`/supplies/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  remove(id: string) {
    return request<{ message: string }>(`/supplies/${id}`, {
      method: 'DELETE',
    });
  },
};

export interface SampleRequestPayload {
  buyerName: string;
  companyName: string;
  country: string;
  buyerEmail: string;
  whatsapp?: string | null;
  commodity: SpiceCommodity;
  grade: string;
  sampleWeightGrams?: number;
  estMonthlyVolumeKg?: number | null;
  courier?: SampleCourier;
  trackingNumber?: string | null;
  status?: SampleStatus;
  notes?: string | null;
}

export const sampleRequestsApi = {
  list(params?: { commodity?: string; status?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.commodity) query.set('commodity', params.commodity);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return request<SampleRequest[]>(`/sample-requests${suffix}`);
  },

  create(payload: SampleRequestPayload) {
    return request<SampleRequest>('/sample-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: Partial<SampleRequestPayload>) {
    return request<SampleRequest>(`/sample-requests/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  remove(id: string) {
    return request<{ message: string }>(`/sample-requests/${id}`, {
      method: 'DELETE',
    });
  },
};
