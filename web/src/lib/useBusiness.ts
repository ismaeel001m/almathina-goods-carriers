import { useEffect, useState } from 'react';
import { FALLBACK_BUSINESS } from '../data/fallback';
import { api } from './api';
import type { BusinessPayload } from './types';

interface State {
  data: BusinessPayload;
  loading: boolean;
  live: boolean;
}

function isBusinessPayload(value: unknown): value is BusinessPayload {
  if (!value || typeof value !== 'object') return false;
  const payload = value as Partial<BusinessPayload>;
  return Boolean(
    payload.profile &&
      typeof payload.profile === 'object' &&
      Array.isArray(payload.vehicles) &&
      Array.isArray(payload.rates) &&
      Array.isArray(payload.services) &&
      Array.isArray(payload.media),
  );
}

export function useBusiness(): State {
  const [state, setState] = useState<State>({ data: FALLBACK_BUSINESS, loading: true, live: false });

  useEffect(() => {
    let cancelled = false;
    api
      .business()
      .then((payload) => {
        if (cancelled) return;
        if (isBusinessPayload(payload)) {
          setState({ data: payload, loading: false, live: true });
          return;
        }
        // A missing API URL makes Vercel return index.html here. Keep the site usable.
        setState({ data: FALLBACK_BUSINESS, loading: false, live: false });
      })
      .catch(() => {
        if (!cancelled) setState({ data: FALLBACK_BUSINESS, loading: false, live: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export function phoneHref(phone: string): string {
  return `tel:+91${phone.replace(/[^\d]/g, '').slice(-10)}`;
}

export function whatsappHref(phone: string, message?: string): string {
  const digits = phone.replace(/[^\d]/g, '').slice(-10);
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/91${digits}${text}`;
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '').slice(-10);
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function rupees(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}
