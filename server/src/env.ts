import 'dotenv/config';
import path from 'node:path';

const isProd = process.env.NODE_ENV === 'production';

function list(value: string | undefined, fallback: string[]): string[] {
  const raw = value && value.trim().length > 0 ? value : fallback.join(',');
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export const env = {
  isProd,
  port: Number(process.env.PORT?.trim() || 8787) || 8787,
  corsOrigins: list(process.env.CORS_ORIGIN, [
    'http://127.0.0.1:5173',
    'http://localhost:5173',
  ]),
  supabaseUrl: process.env.SUPABASE_URL?.trim() ?? '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '',
  mediaBucket: process.env.SUPABASE_MEDIA_BUCKET?.trim() || 'business-media',
  // Razorpay. Leave empty to keep online payment switched off; the site then
  // says the advance is collected by phone, which is how it works today.
  razorpayKeyId: process.env.RAZORPAY_KEY_ID?.trim() ?? '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET?.trim() ?? '',
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? '',
  advancePercent: Math.min(100, Math.max(1, Number(process.env.ADVANCE_PERCENT?.trim() || 20) || 20)),
  // Customer messages. Empty means the notice is recorded as skipped, never lost.
  resendApiKey: process.env.RESEND_API_KEY?.trim() ?? '',
  mailFrom: process.env.MAIL_FROM?.trim() ?? '',
  whatsappToken: process.env.WHATSAPP_TOKEN?.trim() ?? '',
  whatsappPhoneId: process.env.WHATSAPP_PHONE_ID?.trim() ?? '',
  dataDir: path.resolve(process.cwd(), process.env.DATA_DIR?.trim() || '.data'),
  termsVersion: process.env.TERMS_VERSION?.trim() || '2026-12-01',
  // The only address that can hold the owner role. A verified Supabase token for
  // any other address is downgraded to customer in middleware/auth.ts.
  ownerEmail: (process.env.OWNER_EMAIL?.trim() || 'almathinatransportation@gmail.com').toLowerCase(),
  devOwner: process.env.DEV_OWNER === 'true' && !isProd,
  devRoleSwitch: process.env.DEV_ROLE_SWITCH === 'true' && !isProd,
};

export const usesSupabase = env.supabaseUrl.length > 0 && env.supabaseServiceKey.length > 0;
