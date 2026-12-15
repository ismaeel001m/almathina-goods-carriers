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
  NotificationRow,
  Quote,
  RateCard,
  Repo,
  ReviewRow,
  ServiceRow,
  QuoteStatus,
  Shipment,
  ShipmentStatus,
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
    shipments: (parsed.shipments ?? seed.shipments).map((shipment) => ({
      ...shipment,
      events:
        shipment.events && shipment.events.length > 0
          ? shipment.events
          : [{ status: shipment.status, at: shipment.scheduledFor, note: null }],
    })),
    incidents: parsed.incidents ?? [],
    audit: parsed.audit ?? [],
    paymentEvents: parsed.paymentEvents ?? [],
    notifications: parsed.notifications ?? [],
    reviews: parsed.reviews ?? [],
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
    .filter(
      (s) => s.status !== 'delivered' && s.status !== 'declined' && new Date(s.scheduledFor).getTime() >= now,
    )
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
        media: db.media.filter((m) => m.kind !== 'document' && m.published && m.publiclyVisible),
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

    async listShipments(): Promise<Shipment[]> {
      return read().shipments.slice().sort((a, b) => b.scheduledFor.localeCompare(a.scheduledFor));
    },

    async createShipment(shipment: Shipment): Promise<Shipment> {
      const db = read();
      db.shipments.push(shipment);
      write(db);
      return shipment;
    },

    async updateShipmentStatus(
      ref: string,
      status: ShipmentStatus,
      changedBy: string,
      note: string | null,
    ): Promise<Shipment | null> {
      const db = read();
      const index = db.shipments.findIndex((s) => s.ref === ref);
      if (index === -1) return null;
      const before = db.shipments[index];
      const at = new Date().toISOString();
      const next: Shipment = {
        ...before,
        status,
        events: [...before.events, { status, at, note }],
      };
      db.shipments[index] = next;
      db.audit.push(
        auditEntry('shipments', before.id, 'status', { status: before.status }, { status, note }, changedBy),
      );
      write(db);
      return next;
    },

    async createNotification(row: NotificationRow): Promise<NotificationRow> {
      const db = read();
      db.notifications.push(row);
      write(db);
      return row;
    },

    async listNotifications(limit: number): Promise<NotificationRow[]> {
      return read()
        .notifications.slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit);
    },

    async notificationsForRef(ref: string): Promise<NotificationRow[]> {
      return read()
        .notifications.filter((row) => row.ref === ref)
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async createReview(review: ReviewRow): Promise<boolean> {
      const db = read();
      if (db.reviews.some((row) => row.ref === review.ref)) return false;
      db.reviews.push(review);
      write(db);
      return true;
    },

    async findReviewByRef(ref: string): Promise<ReviewRow | null> {
      return read().reviews.find((row) => row.ref === ref) ?? null;
    },

    async listReviews(): Promise<ReviewRow[]> {
      return read()
        .reviews.slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async updateNotification(id: string, patch: Partial<NotificationRow>): Promise<NotificationRow | null> {
      const db = read();
      const index = db.notifications.findIndex((row) => row.id === id);
      if (index === -1) return null;
      const next: NotificationRow = { ...db.notifications[index], ...patch, id };
      db.notifications[index] = next;
      write(db);
      return next;
    },

    async updateQuotePayment(ref: string, patch: Partial<Quote>): Promise<Quote | null> {
      const db = read();
      const index = db.quotes.findIndex((q) => q.ref === ref);
      if (index === -1) return null;
      const next: Quote = { ...db.quotes[index], ...patch, id: db.quotes[index].id, ref };
      db.quotes[index] = next;
      write(db);
      return next;
    },

    async findQuoteByOrderId(orderId: string): Promise<Quote | null> {
      return read().quotes.find((q) => q.razorpayOrderId === orderId) ?? null;
    },

    async recordPaymentEvent(eventId: string, type: string, payload: unknown): Promise<boolean> {
      const db = read();
      if (db.paymentEvents.some((event) => event.id === eventId)) return false;
      db.paymentEvents.push({ id: eventId, type, payload, createdAt: new Date().toISOString() });
      write(db);
      return true;
    },

    async setQuoteStatus(ref: string, status: QuoteStatus, changedBy: string): Promise<Quote | null> {
      const db = read();
      const index = db.quotes.findIndex((q) => q.ref === ref);
      if (index === -1) return null;
      const before = db.quotes[index];
      const next: Quote = { ...before, status };
      db.quotes[index] = next;
      db.audit.push(auditEntry('quotes', before.id, 'status', { status: before.status }, { status }, changedBy));
      write(db);
      return next;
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

    async allMedia(): Promise<MediaRow[]> {
      return read()
        .media.slice()
        .sort((a, b) => a.sort - b.sort);
    },

    async mediaById(mediaId: string): Promise<MediaRow | null> {
      return read().media.find((m) => m.id === mediaId) ?? null;
    },

    async deleteMedia(mediaId: string): Promise<boolean> {
      const db = read();
      const next = db.media.filter((m) => m.id !== mediaId);
      if (next.length === db.media.length) return false;
      db.media = next;
      write(db);
      return true;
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
