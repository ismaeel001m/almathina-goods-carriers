import type {
  AdminQuoteRow,
  BusinessPayload,
  CustomerRecord,
  EstimateResponse,
  GoodsCategory,
  GoodsPhotoDescription,
  GoodsPhotoPresetsResponse,
  JobsResponse,
  MediaRow,
  MeResponse,
  NotificationRow,
  PaymentOrder,
  QuoteResponse,
  RazorpaySuccess,
  ReviewInfo,
  ReviewRow,
  Shipment,
  ShipmentStatus,
  TrackResponse,
  Vehicle,
} from './types';
import { accessToken } from './supabase';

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

async function authHeaders(): Promise<Record<string, string>> {
  const token = await accessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function parseJson(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    // A proxy or gateway page is not JSON. Callers show a plain error message.
    return null;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(await authHeaders()),
      ...(init?.headers ?? {}),
    },
  });

  const payload: unknown = parseJson(await response.text());

  if (!response.ok) {
    const error = (payload as { error?: { code?: string; message?: string; details?: unknown } } | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? 'request_failed',
      error?.message ?? 'The request could not be completed.',
      error?.details,
    );
  }

  if (payload === null) {
    // An HTML page or an empty body is not a valid API response.
    throw new ApiError(502, 'bad_response', 'The server returned an unexpected response.');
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
  // Read fresh: an owner who uploads a photo or changes a rate must see it on
  // the next load, not up to a minute later from the browser cache.
  business: () => request<BusinessPayload>('/api/business', { cache: 'no-store' }),
  estimate: (payload: EstimatePayload) =>
    request<EstimateResponse>('/api/estimate', { method: 'POST', body: JSON.stringify(payload) }),
  quote: (payload: QuotePayload) =>
    request<QuoteResponse>('/api/quote', { method: 'POST', body: JSON.stringify(payload) }),
  track: (ref: string) => request<TrackResponse>(`/api/track/${encodeURIComponent(ref)}`),
  createPaymentOrder: (ref: string) =>
    request<PaymentOrder>('/api/payments/order', { method: 'POST', body: JSON.stringify({ ref }) }),
  verifyPayment: (payload: RazorpaySuccess) =>
    request<{ ok: boolean; ref: string; paymentStatus: string }>('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  refundQuote: (ref: string, amount?: number) =>
    request<{ quote: unknown; refund: { id: string; amount: number; status: string } }>(
      `/api/admin/quotes/${encodeURIComponent(ref)}/refund`,
      { method: 'POST', body: JSON.stringify(amount ? { amount } : {}) },
    ),
  verifyQuote: (ref: string) =>
    request<{ quote: AdminQuoteRow }>(`/api/admin/quotes/${encodeURIComponent(ref)}/verify`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  deleteQuote: (ref: string, reason: string, notify?: boolean) =>
    request<{ quote: AdminQuoteRow; notifications: NotificationRow[]; notified: boolean }>(
      `/api/admin/quotes/${encodeURIComponent(ref)}/delete`,
      { method: 'POST', body: JSON.stringify(notify === undefined ? { reason } : { reason, notify }) },
    ),
  notifications: () => request<{ notifications: NotificationRow[] }>('/api/admin/notifications', { cache: 'no-store' }),
  retryNotification: (id: string) =>
    request<{ notification: NotificationRow | null }>(`/api/admin/notifications/${encodeURIComponent(id)}/retry`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  me: () => request<MeResponse>('/api/me', { cache: 'no-store' }),
  ownerLogin: (email: string, code: string) =>
    request<{ token: string; email: string; role: 'owner'; expiresAt: string }>('/api/auth/owner', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    }),
  adminQuotes: () => request<{ quotes: AdminQuoteRow[] }>('/api/admin/quotes'),
  customers: () => request<{ customers: CustomerRecord[] }>('/api/admin/customers', { cache: 'no-store' }),
  emailCustomersCsv: () =>
    request<{ sent: boolean; to: string; rows: number }>('/api/admin/customers/email', {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  sendBill: (ref: string) =>
    request<{ sent: boolean; to: string }>(`/api/admin/quotes/${encodeURIComponent(ref)}/bill`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),
  adminReviews: () => request<{ reviews: ReviewRow[] }>('/api/admin/reviews', { cache: 'no-store' }),
  reviewInfo: (ref: string, token: string) =>
    request<ReviewInfo>(`/api/reviews/${encodeURIComponent(ref)}?t=${encodeURIComponent(token)}`),
  submitReview: (payload: { ref: string; token: string; rating: number; comment?: string; name?: string }) =>
    request<{ review: ReviewRow }>('/api/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  adminJobs: () => request<JobsResponse>('/api/admin/jobs', { cache: 'no-store' }),
  createJob: (payload: { ref: string; vehicleId?: string; pickupCity: string; scheduledFor: string; note?: string }) =>
    request<{ shipment: Shipment }>('/api/admin/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  setJobStatus: (ref: string, status: ShipmentStatus) =>
    request<{ shipment: Shipment }>(`/api/admin/jobs/${encodeURIComponent(ref)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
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
  updateMedia: (mediaId: string, patch: Record<string, unknown>) =>
    request<{ media: unknown }>(`/api/admin/media/${encodeURIComponent(mediaId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  uploadMedia: async (file: File) => {
    const body = new FormData();
    body.append('file', file);
    const response = await fetch(`${BASE}/api/admin/media/upload`, {
      method: 'POST',
      body,
      headers: await authHeaders(),
    });
    const payload = parseJson(await response.text()) as { media?: unknown; error?: { message?: string } } | null;
    if (!response.ok) throw new ApiError(response.status, 'upload_failed', payload?.error?.message ?? 'Upload failed.');
    return payload as { media: unknown };
  },
  adminMedia: () => request<{ media: MediaRow[] }>('/api/admin/media', { cache: 'no-store' }),
  goodsPhotoPresets: () =>
    request<GoodsPhotoPresetsResponse>('/api/admin/goods-photo/presets', { cache: 'no-store' }),
  describeGoodsPhoto: async (presetId: string, file: File) => {
    const body = new FormData();
    body.append('presetId', presetId);
    body.append('file', file);
    const response = await fetch(`${BASE}/api/admin/goods-photo`, {
      method: 'POST',
      body,
      headers: await authHeaders(),
    });
    const payload = parseJson(await response.text()) as
      | { description?: string; presetId?: string; error?: { message?: string } }
      | null;
    if (!response.ok) {
      throw new ApiError(
        response.status,
        'goods_photo_failed',
        payload?.error?.message ?? 'The photo could not be described.',
      );
    }
    return payload as GoodsPhotoDescription;
  },
  deleteMedia: (mediaId: string) =>
    request<{ removed: string }>(`/api/admin/media/${encodeURIComponent(mediaId)}`, { method: 'DELETE' }),
  // Documents need the session token, so a plain link cannot fetch them: pull the
  // bytes and hand the browser a local file instead.
  downloadDocument: async (url: string) => {
    const response = await fetch(`${BASE}${url}`, { headers: await authHeaders() });
    if (!response.ok) {
      throw new ApiError(response.status, 'download_failed', 'The document could not be downloaded.');
    }
    const href = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = href;
    link.download = url.split('/').pop() ?? 'document.pdf';
    link.click();
    // Revoking in the same tick can cancel a download the browser has only just
    // started, so the object URL outlives the click for a minute.
    window.setTimeout(() => URL.revokeObjectURL(href), 60_000);
  },
  uploadVehiclePhoto: async (vehicleId: string, file: File) => {
    const body = new FormData();
    body.append('file', file);
    const response = await fetch(`${BASE}/api/admin/vehicles/${encodeURIComponent(vehicleId)}/photo`, {
      method: 'POST',
      body,
      headers: await authHeaders(),
    });
    const payload = parseJson(await response.text()) as { vehicle?: unknown; error?: { message?: string } } | null;
    if (!response.ok) {
      throw new ApiError(response.status, 'upload_failed', payload?.error?.message ?? 'Upload failed.');
    }
    return payload as { vehicle: unknown };
  },
  publish: () => request<{ profile: unknown }>('/api/admin/publish', { method: 'POST', body: JSON.stringify({}) }),
};
