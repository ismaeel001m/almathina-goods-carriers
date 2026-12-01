import { useEffect, useState } from 'react';
import { FALLBACK_BUSINESS } from '../data/fallback';
import { api } from './api';
import type { BusinessPayload } from './types';

interface State {
  data: BusinessPayload;
  loading: boolean;
  live: boolean;
}

export function useBusiness(): State {
  const [state, setState] = useState<State>({ data: FALLBACK_BUSINESS, loading: true, live: false });

  useEffect(() => {
    let cancelled = false;
    api
      .business()
      .then((payload) => {
        if (!cancelled) setState({ data: payload, loading: false, live: true });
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
