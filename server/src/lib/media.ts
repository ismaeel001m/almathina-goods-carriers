import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, usesSupabase } from '../env.js';

/**
 * Uploaded files live in two stores. Photos and videos are the shopfront, served
 * at `/media/<name>` with a long public cache. Documents are the owner's papers
 * (permits, licences, invoices): they sit in their own private bucket and are
 * only ever handed out by the owner-only attachment route, so a PDF can never be
 * reached from the public site or the public business payload.
 *
 * With Supabase configured both stores are buckets, so a redeploy on Render no
 * longer loses them; without it they stay under `server/.data` for local work.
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

interface Store {
  bucket: string;
  dir: string;
}

const publicStore: Store = { bucket: env.mediaBucket, dir: path.join(env.dataDir, 'media') };
const documentStore: Store = { bucket: env.docsBucket, dir: path.join(env.dataDir, 'documents') };

/** Where the next upload will go, for the health line and the README. */
export const mediaBackend = usesSupabase ? `supabase:${publicStore.bucket}` : 'disk';
export const documentBackend = usesSupabase ? `supabase:${documentStore.bucket}` : 'disk';

async function put(store: Store, name: string, body: Buffer, contentType: string): Promise<void> {
  if (usesSupabase) {
    const { error } = await storage()
      .storage.from(store.bucket)
      .upload(name, body, { contentType, upsert: false });
    if (error) throw new Error(`Supabase storage upload failed: ${error.message}`);
    return;
  }
  fs.mkdirSync(store.dir, { recursive: true });
  fs.writeFileSync(path.join(store.dir, name), body);
}

async function read(store: Store, name: string): Promise<{ body: Buffer; contentType: string } | null> {
  if (usesSupabase) {
    const { data, error } = await storage().storage.from(store.bucket).download(name);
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

  const file = path.join(store.dir, name);
  if (!fs.existsSync(file)) return null;
  return { body: fs.readFileSync(file), contentType: contentTypeFor(name) };
}

async function remove(store: Store, name: string): Promise<void> {
  if (usesSupabase) {
    const { error } = await storage().storage.from(store.bucket).remove([name]);
    if (error) throw new Error(`Supabase storage delete failed: ${error.message}`);
    return;
  }
  fs.rmSync(path.join(store.dir, name), { force: true });
}

// Photos and videos: the public side of the site.
export async function putMedia(name: string, body: Buffer, contentType: string): Promise<void> {
  await put(publicStore, name, body, contentType);
}

export function readMedia(name: string): Promise<{ body: Buffer; contentType: string } | null> {
  return read(publicStore, name);
}

export function removeMedia(name: string): Promise<void> {
  return remove(publicStore, name);
}

// Documents: owner-only, never served from a public URL.
export async function putDocument(name: string, body: Buffer, contentType: string): Promise<void> {
  await put(documentStore, name, body, contentType);
}

export function readDocument(name: string): Promise<{ body: Buffer; contentType: string } | null> {
  return read(documentStore, name);
}

export function removeDocument(name: string): Promise<void> {
  return remove(documentStore, name);
}

/**
 * Whether a stored file belongs in the public store at all. Only images and
 * videos do; a PDF found there is left over from before the split and must not
 * be served inline from the public site while it is still around.
 */
export function isPublicMediaType(contentType: string): boolean {
  return /^(image|video)\//.test(contentType);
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
