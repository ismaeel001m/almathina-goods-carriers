import { usesSupabase } from '../env.js';
import { createLocalRepo } from './local.js';
import { createSupabaseRepo } from './supabase.js';
import type { Repo } from './types.js';

let cached: Repo | null = null;

export function repo(): Repo {
  if (!cached) {
    cached = usesSupabase ? createSupabaseRepo() : createLocalRepo();
  }
  return cached;
}

export const adapterName = usesSupabase ? 'supabase' : 'local-file';

export type {
  BusinessPayload,
  BusinessProfile,
  GoodsCategory,
  MediaRow,
  Quote,
  RateCard,
  ServiceRow,
  Shipment,
  Vehicle,
} from './types.js';
export { GOODS_CATEGORIES } from './types.js';
