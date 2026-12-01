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
  dataDir: path.resolve(process.cwd(), process.env.DATA_DIR?.trim() || '.data'),
  termsVersion: process.env.TERMS_VERSION?.trim() || '2026-12-01',
  devOwner: process.env.DEV_OWNER === 'true' && !isProd,
  devRoleSwitch: process.env.DEV_ROLE_SWITCH === 'true' && !isProd,
};

export const usesSupabase = env.supabaseUrl.length > 0 && env.supabaseServiceKey.length > 0;
