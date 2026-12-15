import { env } from '../env.js';
import type { NotificationRow } from '../repo/types.js';

export const emailConfigured = Boolean(env.resendApiKey && env.mailFrom);
export const whatsappConfigured = Boolean(env.whatsappToken && env.whatsappPhoneId);

interface Delivery {
  status: 'sent' | 'failed' | 'skipped';
  error: string | null;
}

export interface DeliverOptions {
  /** HTML body for Resend. The plain text row.body stays as the fallback. */
  html?: string;
  /** Base64 encoded files, for example a CSV report. */
  attachments?: { filename: string; content: string }[];
}

async function sendEmail(row: NotificationRow, options: DeliverOptions): Promise<Delivery> {
  if (!emailConfigured) {
    return { status: 'skipped', error: 'email_not_configured' };
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.mailFrom,
        to: [row.to],
        subject: row.subject,
        text: row.body,
        ...(options.html ? { html: options.html } : {}),
        ...(options.attachments && options.attachments.length > 0 ? { attachments: options.attachments } : {}),
      }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      return { status: 'failed', error: `resend_${response.status}${detail ? `: ${detail.slice(0, 120)}` : ''}` };
    }
    return { status: 'sent', error: null };
  } catch (error) {
    return { status: 'failed', error: error instanceof Error ? error.message : 'email_failed' };
  }
}

/**
 * WhatsApp Cloud API. A business may only message a customer with a free text
 * reply inside the 24 hour window opened by the customer, so these notices are
 * best treated as follow ups to a booking the customer just made. Outside that
 * window WhatsApp requires an approved template, which is why the failure is
 * recorded rather than swallowed.
 */
async function sendWhatsApp(row: NotificationRow): Promise<Delivery> {
  if (!whatsappConfigured) {
    return { status: 'skipped', error: 'whatsapp_not_configured' };
  }
  const to = row.to.replace(/\D/g, '').slice(-10);
  if (!/^[6-9]\d{9}$/.test(to)) {
    return { status: 'skipped', error: 'no_valid_phone' };
  }
  try {
    const response = await fetch(`https://graph.facebook.com/v21.0/${env.whatsappPhoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.whatsappToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: `91${to}`,
        type: 'text',
        text: { body: row.body.slice(0, 3800) },
      }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      return { status: 'failed', error: `whatsapp_${response.status}${detail ? `: ${detail.slice(0, 120)}` : ''}` };
    }
    return { status: 'sent', error: null };
  } catch (error) {
    return { status: 'failed', error: error instanceof Error ? error.message : 'whatsapp_failed' };
  }
}

export function deliver(row: NotificationRow, options: DeliverOptions = {}): Promise<Delivery> {
  return row.channel === 'email' ? sendEmail(row, options) : sendWhatsApp(row);
}
