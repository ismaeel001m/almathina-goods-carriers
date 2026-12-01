import fs from 'node:fs';
import path from 'node:path';
import { env } from '../env.js';
import { createSeed, type Db } from '../data/seed.js';
import { id } from '../lib/ref.js';
import type {
  AuditRow,
  BusinessPayload,
  BusinessProfile,
  MediaRow,
  Quote,
  RateCard,
  Repo,
  ServiceRow,
  Shipment,
  Vehicle,
} from './types.js';

const FILE = path.join(env.dataDir, 'db.json');

function read(): Db {
  if (!fs.existsSync(FILE)) {
    const seeded = createSeed();
    write(seeded);
    return seeded;
  }
  const parsed = JSON.parse(fs.readFileSync(FILE, 'utf8')) as Partial<Db>;
  const seed = createSeed();
  return {
    profile: { ...seed.profile, ...(parsed.profile ?? {}) },
    vehicles: parsed.vehicles ?? seed.vehicles,
    rates: parsed.rates ?? seed.rates,
    services: parsed.services ?? seed.services,
    media: parsed.media ?? [],
    quotes: parsed.quotes ?? [],
    shipments: parsed.shipments ?? seed.shipments,
    incidents: parsed.incidents ?? [],
    audit: parsed.audit ?? [],
  };
}

function write(db: Db): void {
  fs.mkdirSync(env.dataDir, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, FILE);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function busyFrom(shipments: Shipment[]): { vehicleId: string; date: string }[] {
  const now = Date.now();
  return shipments
    .filter((s) => s.status !== 'delivered' && new Date(s.scheduledFor).getTime() >= now)
    .map((s) => ({ vehicleId: s.vehicleId, date: s.scheduledFor.slice(0, 10) }));
}

export function createLocalRepo(): Repo {
  return {
    async business(): Promise<BusinessPayload> {
      const db = read();
      return {
        profile: db.profile,
        vehicles: db.vehicles
          .filter((v) => v.published && v.active)
          .sort((a, b) => a.sort - b.sort),
        rates: db.rates.filter((r) => r.active).sort((a, b) => a.sort - b.sort),
        services: db.services.filter((s) => s.published).sort((a, b) => a.sort - b.sort),
        media: db.media.filter((m) => m.published && m.publiclyVisible),
        busy: busyFrom(db.shipments).filter((b) => b.date >= today()),
      };
    },

    async allVehicles(): Promise<Vehicle[]> {
      return read().vehicles.sort((a, b) => a.sort - b.sort);
    },

    async vehicleById(vehicleId: string): Promise<Vehicle | null> {
      return read().vehicles.find((v) => v.id === vehicleId) ?? null;
    },

    async createVehicle(vehicle: Vehicle): Promise<Vehicle> {
      const db = read();
      db.vehicles.push(vehicle);
      write(db);
      return vehicle;
    },

    async updateVehicle(vehicleId: string, patch: Partial<Vehicle>): Promise<Vehicle | null> {
      const db = read();
      const index = db.vehicles.findIndex((v) => v.id === vehicleId);
      if (index === -1) return null;
      const next = { ...db.vehicles[index], ...patch, id: vehicleId } as Vehicle;
      db.vehicles[index] = next;
      write(db);
      return next;
    },

    async createQuote(quote: Quote): Promise<Quote> {
      const db = read();
      db.quotes.push(quote);
      write(db);
      return quote;
    },

    async listQuotes(): Promise<Quote[]> {
      return read().quotes.slice().reverse();
    },

    async findQuote(ref: string): Promise<Quote | null> {
      return read().quotes.find((q) => q.ref === ref) ?? null;
    },

    async findShipment(ref: string): Promise<Shipment | null> {
      return read().shipments.find((s) => s.ref === ref) ?? null;
    },

    async updateProfile(patch: Partial<BusinessProfile>, changedBy: string): Promise<BusinessProfile> {
      const db = read();
      const before = db.profile;
      const next: BusinessProfile = { ...before, ...patch, id: before.id, updatedAt: new Date().toISOString() };
      db.profile = next;
      void before;
      void changedBy;
      write(db);
      return next;
    },

    async updateRate(rateClass: string, patch: Partial<RateCard>, changedBy: string): Promise<RateCard | null> {
      const db = read();
      const index = db.rates.findIndex((r) => r.rateClass === rateClass);
      if (index === -1) return null;
      const before = db.rates[index];
      const next: RateCard = { ...before, ...patch, rateClass };
      db.rates[index] = next;
      void before;
      void changedBy;
      write(db);
      return next;
    },

    async updateService(slug: string, patch: Partial<ServiceRow>, changedBy: string): Promise<ServiceRow | null> {
      const db = read();
      const index = db.services.findIndex((s) => s.slug === slug);
      if (index === -1) return null;
      const before = db.services[index];
      const next: ServiceRow = { ...before, ...patch, slug };
      db.services[index] = next;
      void before;
      void changedBy;
      write(db);
      return next;
    },

    async createMedia(media: MediaRow, changedBy: string): Promise<MediaRow> {
      const db = read();
      db.media.push(media);
      void changedBy;
      write(db);
      return media;
    },

    async updateMedia(mediaId: string, patch: Partial<MediaRow>, changedBy: string): Promise<MediaRow | null> {
      const db = read();
      const index = db.media.findIndex((m) => m.id === mediaId);
      if (index === -1) return null;
      const before = db.media[index];
      const next: MediaRow = { ...before, ...patch, id: mediaId };
      db.media[index] = next;
      void before;
      void changedBy;
      write(db);
      return next;
    },

    async audit(row: Omit<AuditRow, 'id' | 'changedAt'>): Promise<void> {
      const db = read();
      db.audit.push(auditEntry(row.tableName, row.rowId, row.action, row.oldValue, row.newValue, row.changedBy));
      write(db);
    },
  };
}

function auditEntry(
  tableName: string,
  rowId: string,
  action: string,
  oldValue: unknown,
  newValue: unknown,
  changedBy: string,
): AuditRow {
  return {
    id: id('aud'),
    tableName,
    rowId,
    action,
    oldValue,
    newValue,
    changedBy,
    changedAt: new Date().toISOString(),
  };
}
