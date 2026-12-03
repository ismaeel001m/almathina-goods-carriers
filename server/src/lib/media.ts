import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, usesSupabase } from '../env.js';

/**
 * Uploaded photos, videos and documents. With Supabase configured they live in
 * the media bucket, so a redeploy on Render no longer loses them; without it they
 * stay in `server/.data/media` for local work. Either way the row keeps a
 * `/media/<name>` URL and this API serves it, so the site and old rows are
 * unchanged. The bucket is private, so objects are read with the service key
 * rather than exposed as public URLs.
 */
let client: SupabaseClient | null = null;

function storage(): SupabaseClient {
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

function diskDir(): string {
  return path.join(env.dataDir, 'media');
}

/** Where the next upload will go, for the health line and the README. */
export const mediaBackend = usesSupabase ? `supabase:${env.mediaBucket}` : 'disk';

export async function putMedia(name: string, body: Buffer, contentType: string): Promise<void> {
  if (usesSupabase) {
    const { error } = await storage()
      .storage.from(env.mediaBucket)
      .upload(name, body, { contentType, upsert: false });
    if (error) throw new Error(`Supabase storage upload failed: ${error.message}`);
    return;
  }
  fs.mkdirSync(diskDir(), { recursive: true });
  fs.writeFileSync(path.join(diskDir(), name), body);
}

export async function readMedia(name: string): Promise<{ body: Buffer; contentType: string } | null> {
  if (usesSupabase) {
    const { data, error } = await storage().storage.from(env.mediaBucket).download(name);
    if (error) {
      // A missing object is a 404, not a server fault. Anything else is real.
      if (/not found|does not exist/i.test(error.message)) return null;
      throw new Error(`Supabase storage download failed: ${error.message}`);
    }
    if (!data) return null;
    return {
      body: Buffer.from(await data.arrayBuffer()),
      contentType: data.type || contentTypeFor(name),
    };
  }

  const file = path.join(diskDir(), name);
  if (!fs.existsSync(file)) return null;
  return { body: fs.readFileSync(file), contentType: contentTypeFor(name) };
}

export async function removeMedia(name: string): Promise<void> {
  if (usesSupabase) {
    const { error } = await storage().storage.from(env.mediaBucket).remove([name]);
    if (error) throw new Error(`Supabase storage delete failed: ${error.message}`);
    return;
  }
  fs.rmSync(path.join(diskDir(), name), { force: true });
}

function contentTypeFor(name: string): string {
  switch (path.extname(name).toLowerCase()) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    case '.webp':
      return 'image/webp';
    case '.mp4':
      return 'video/mp4';
    case '.webm':
      return 'video/webm';
    case '.pdf':
      return 'application/pdf';
    default:
      return 'application/octet-stream';
  }
}
