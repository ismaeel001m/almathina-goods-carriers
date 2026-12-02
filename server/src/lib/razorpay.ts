import crypto from 'node:crypto';
import { env } from '../env.js';
import { AppError } from '../middleware/errors.js';

export const paymentsEnabled = Boolean(env.razorpayKeyId && env.razorpayKeySecret);

/**
 * The advance we ask for before the vehicle moves. Never more than the job is
 * worth, and never less than one rupee because that is Razorpay's floor.
 */
export function advanceFor(total: number): number {
  const raw = Math.round((total * env.advancePercent) / 100);
  return Math.max(1, Math.min(total, raw));
}

interface RazorpayError {
  error?: { description?: string; code?: string };
}

/** Minimal REST call: no SDK, so nothing to keep in step with Node upgrades. */
export async function razorpay<T>(path: string, init: { method: string; body?: unknown }): Promise<T> {
  if (!paymentsEnabled) {
    throw new AppError(503, 'payments_not_configured', 'Online payment is not switched on yet.');
  }
  const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64');
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: init.method,
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });

  const payload = (await response.json().catch(() => ({}))) as T & RazorpayError;
  if (!response.ok) {
    throw new AppError(
      502,
      'razorpay_error',
      payload.error?.description ?? 'The payment provider refused that request.',
      { status: response.status, code: payload.error?.code ?? null },
    );
  }
  return payload;
}

export function checkoutSignature(orderId: string, paymentId: string): string {
  return crypto.createHmac('sha256', env.razorpayKeySecret).update(`${orderId}|${paymentId}`).digest('hex');
}

/** Constant time compare so a wrong signature cannot be found by timing. */
export function signatureMatches(expected: string, received: string): boolean {
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(received, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function webhookSignature(raw: Buffer): string {
  return crypto.createHmac('sha256', env.razorpayWebhookSecret).update(raw).digest('hex');
}
