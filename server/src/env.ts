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
  // Documents are kept apart from photos so they never sit behind the public
  // media route or the public business payload.
  docsBucket: process.env.SUPABASE_DOCS_BUCKET?.trim() || 'business-documents',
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
  // Gemini photo descriptions for the owner console. Empty keeps the tool off
  // and the prompts still show as copyable text.
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() ?? '',
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
  dataDir: path.resolve(process.cwd(), process.env.DATA_DIR?.trim() || '.data'),
  termsVersion: process.env.TERMS_VERSION?.trim() || '2026-12-01',
  // Signs the public review link. Without it in production no review request is sent.
  reviewSecret: process.env.REVIEW_SECRET?.trim() || (isProd ? '' : 'dev-review-secret'),
  // Base URL used in customer emails and WhatsApp messages, for example https://almathina.in
  publicSiteUrl: (process.env.PUBLIC_SITE_URL?.trim() || 'http://127.0.0.1:5173').replace(/\/$/, ''),
  // The only address that can hold the owner role. A verified Supabase token for
  // any other address is downgraded to customer in middleware/auth.ts.
  ownerEmail: (process.env.OWNER_EMAIL?.trim() || 'almathinatransportation@gmail.com').toLowerCase(),
  // Sign in without Supabase: the owner enters the owner email and this code.
  // Empty disables the code form; the Supabase sign in still works when set.
  ownerSignInCode: process.env.OWNER_SIGN_IN_CODE?.trim() ?? '',
  // Signs the local owner session token. Falls back to the review secret in dev.
  sessionSecret:
    process.env.SESSION_SECRET?.trim() ||
    process.env.REVIEW_SECRET?.trim() ||
    (isProd ? '' : 'dev-session-secret'),
  devOwner: process.env.DEV_OWNER === 'true' && !isProd,
  devRoleSwitch: process.env.DEV_ROLE_SWITCH === 'true' && !isProd,
};

export const usesSupabase = env.supabaseUrl.length > 0 && env.supabaseServiceKey.length > 0;
/** True when the console can sign the owner in with an email and access code. */
export const ownerCodeLogin = env.ownerSignInCode.length > 0 && env.sessionSecret.length > 0;

/**
 * The role a Supabase key carries, or an empty string when it cannot be told.
 * The legacy keys are JWTs whose payload says `role: "service_role"` or
 * `"anon"`; the newer ones say it in the prefix.
 */
function keyRole(key: string): 'service_role' | 'anon' | 'publishable' | 'secret' | '' {
  if (key.startsWith('sb_secret_')) return 'secret';
  if (key.startsWith('sb_publishable_')) return 'publishable';
  const parts = key.split('.');
  if (parts.length !== 3) return '';
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as {
      role?: unknown;
    };
    return payload.role === 'service_role' || payload.role === 'anon' ? payload.role : '';
  } catch {
    return '';
  }
}

/**
 * Why the API cannot use Supabase, or an empty string when it can. Checked at
 * startup because the fall back is silent: without both values the repo and the
 * media store quietly run on the local disk, which Render wipes on every deploy.
 */
export function supabaseProblem(): string {
  if (!env.supabaseUrl && !env.supabaseServiceKey) {
    return 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are both empty';
  }
  if (!env.supabaseUrl) return 'SUPABASE_URL is empty';
  if (!env.supabaseServiceKey) return 'SUPABASE_SERVICE_ROLE_KEY is empty';
  if (!/^https?:\/\//i.test(env.supabaseUrl)) return 'SUPABASE_URL is not an http(s) URL';
  const role = keyRole(env.supabaseServiceKey);
  if (role === 'anon' || role === 'publishable') {
    return 'SUPABASE_SERVICE_ROLE_KEY holds the anon/public key, not the service role key';
  }
  return '';
}

/**
 * False when the service key is not in any shape Supabase issues, so it may well
 * be a typo. A format this build does not recognise is not fatal, but a key that
 * cannot work fails on the first query, so production warns about it.
 */
export const supabaseKeyShapeKnown =
  env.supabaseServiceKey.length > 0 && keyRole(env.supabaseServiceKey) !== '';
