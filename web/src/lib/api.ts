import type {
  AdminQuoteRow,
  BusinessPayload,
  EstimateResponse,
  GoodsCategory,
  MeResponse,
  QuoteResponse,
  TrackResponse,
  Vehicle,
} from './types';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  code: string;
  status: number;
  details: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  });

  const text = await response.text();
  const payload: unknown = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const error = (payload as { error?: { code?: string; message?: string; details?: unknown } } | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? 'request_failed',
      error?.message ?? 'The request could not be completed.',
      error?.details,
    );
  }

  return payload as T;
}

export interface EstimatePayload {
  pickupPincode: string;
  dropCity: string;
  vehicleId: string;
  weightKg: number;
  loadingHelp: boolean;
}

export interface QuotePayload extends EstimatePayload {
  customerName: string;
  phone: string;
  email?: string;
  company?: string;
  customerGstin?: string;
  goodsCategory: GoodsCategory;
  description: string;
  pickupDate?: string;
  insured: boolean;
  declaredValue?: number;
  ewayBillNo?: string;
  drugLicenceNo?: string;
  licenceRef?: string;
  declarationAccepted: true;
  honeypot?: string;
}

export const api = {
  business: () => request<BusinessPayload>('/api/business'),
  estimate: (payload: EstimatePayload) =>
    request<EstimateResponse>('/api/estimate', { method: 'POST', body: JSON.stringify(payload) }),
  quote: (payload: QuotePayload) =>
    request<QuoteResponse>('/api/quote', { method: 'POST', body: JSON.stringify(payload) }),
  track: (ref: string) => request<TrackResponse>(`/api/track/${encodeURIComponent(ref)}`),
  me: () => request<MeResponse>('/api/me'),
  adminQuotes: () => request<{ quotes: AdminQuoteRow[] }>('/api/admin/quotes'),
  adminVehicles: () => request<{ vehicles: Vehicle[] }>('/api/admin/vehicles'),
  saveProfile: (patch: Record<string, unknown>) =>
    request<{ profile: unknown }>('/api/admin/business', { method: 'PATCH', body: JSON.stringify(patch) }),
  createVehicle: (vehicle: Record<string, unknown>) =>
    request<{ vehicle: unknown }>('/api/admin/vehicles', { method: 'POST', body: JSON.stringify(vehicle) }),
  updateVehicle: (id: string, patch: Record<string, unknown>) =>
    request<{ vehicle: unknown }>(`/api/admin/vehicles/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  retireVehicle: (id: string) => request<{ vehicle: unknown }>(`/api/admin/vehicles/${id}`, { method: 'DELETE' }),
  updateRate: (rateClass: string, patch: Record<string, unknown>) =>
    request<{ rate: unknown }>(`/api/admin/rates/${encodeURIComponent(rateClass)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  updateService: (slug: string, patch: Record<string, unknown>) =>
    request<{ service: unknown }>(`/api/admin/services/${slug}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  createMedia: (media: Record<string, unknown>) =>
    request<{ media: unknown }>('/api/admin/media', { method: 'POST', body: JSON.stringify(media) }),
  uploadMedia: async (file: File) => {
    const body = new FormData();
    body.append('file', file);
    const response = await fetch(`${BASE}/api/admin/media/upload`, { method: 'POST', body });
    const payload = (await response.json()) as { media?: unknown; error?: { message?: string } };
    if (!response.ok) throw new ApiError(response.status, 'upload_failed', payload.error?.message ?? 'Upload failed.');
    return payload as { media: unknown };
  },
  publish: () => request<{ profile: unknown }>('/api/admin/publish', { method: 'POST', body: JSON.stringify({}) }),
};
