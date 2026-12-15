import { createClient, type PostgrestError, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../env.js';
import { AppError } from '../middleware/errors.js';
import type {
  BusinessPayload,
  BusinessProfile,
  GoodsCategory,
  MediaRow,
  NotificationRow,
  Quote,
  QuoteStatus,
  RateCard,
  Repo,
  ReviewRow,
  ServiceRow,
  Shipment,
  ShipmentEvent,
  ShipmentStatus,
  Vehicle,
} from './types.js';

type Row = Record<string, unknown>;

function toReview(row: Row): ReviewRow {
  return {
    id: text(row.id),
    ref: text(row.ref),
    rating: num(row.rating),
    comment: text(row.comment),
    customerName: text(row.customer_name),
    createdAt: text(row.created_at),
  };
}

const text = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;
const nullableText = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null;
const num = (value: unknown): number => (typeof value === 'number' ? value : Number(value ?? 0));
const nullableNum = (value: unknown): number | null =>
  typeof value === 'number' ? value : value === null || value === undefined ? null : Number(value);
const bool = (value: unknown): boolean => value === true;

function toProfile(row: Row): BusinessProfile {
  return {
    id: text(row.id, 'primary'),
    tamilName: text(row.tamil_name),
    englishName: text(row.english_name),
    proprietorTa: text(row.proprietor_ta),
    proprietorEn: text(row.proprietor_en),
    phone1: text(row.phone1),
    phone2: text(row.phone2),
    whatsapp: text(row.whatsapp),
    email: text(row.email),
    addressTa: text(row.address_ta),
    addressEn: text(row.address_en),
    pincode: text(row.pincode),
    city: text(row.city),
    mapUrl: nullableText(row.map_url),
    justdialUrl: nullableText(row.justdial_url),
    gstin: nullableText(row.gstin),
    legalEntityName: nullableText(row.legal_entity_name),
    sacCode: nullableText(row.sac_code),
    grievanceOfficerName: nullableText(row.grievance_officer_name),
    grievanceOfficerPhone: nullableText(row.grievance_officer_phone),
    udyamNo: nullableText(row.udyam_no),
    hoursTa: text(row.hours_ta),
    hoursEn: text(row.hours_en),
    taglineTa: text(row.tagline_ta),
    taglineEn: text(row.tagline_en),
    published: bool(row.published),
    updatedAt: text(row.updated_at, new Date().toISOString()),
  };
}

function toVehicle(row: Row): Vehicle {
  return {
    id: text(row.id),
    class: text(row.class),
    model: text(row.model),
    plate: text(row.plate),
    body: (text(row.body, 'open') as Vehicle['body']),
    capacityKg: nullableNum(row.capacity_kg),
    lengthFt: nullableNum(row.length_ft),
    capacityCbm: nullableNum(row.capacity_cbm),
    rateClass: nullableText(row.rate_class),
    photoUrl: nullableText(row.photo_url),
    suitsTa: text(row.suits_ta),
    suitsEn: text(row.suits_en),
    allowedCategories: Array.isArray(row.allowed_categories)
      ? (row.allowed_categories as GoodsCategory[])
      : [],
    permitNo: nullableText(row.permit_no),
    permitExpiry: nullableText(row.permit_expiry),
    fitnessExpiry: nullableText(row.fitness_expiry),
    insuranceExpiry: nullableText(row.insurance_expiry),
    published: bool(row.published),
    active: bool(row.active),
    sort: num(row.sort),
    createdAt: text(row.created_at, new Date().toISOString()),
  };
}

function toRate(row: Row): RateCard {
  return {
    id: text(row.id),
    rateClass: text(row.rate_class),
    minCharge: num(row.min_charge),
    perKm: num(row.per_km),
    labourCharge: num(row.labour_charge),
    sort: num(row.sort),
    active: bool(row.active),
  };
}

function toService(row: Row): ServiceRow {
  return {
    id: text(row.id),
    slug: text(row.slug),
    sort: num(row.sort),
    published: bool(row.published),
    titleTa: nullableText(row.title_ta),
    titleEn: nullableText(row.title_en),
    bodyTa: nullableText(row.body_ta),
    bodyEn: nullableText(row.body_en),
  };
}

function toMedia(row: Row): MediaRow {
  return {
    id: text(row.id),
    url: text(row.url),
    kind: text(row.kind, 'photo') as MediaRow['kind'],
    section: text(row.section, 'gallery'),
    altTa: text(row.alt_ta),
    altEn: text(row.alt_en),
    publiclyVisible: bool(row.publicly_visible),
    published: bool(row.published),
    sort: num(row.sort),
    createdAt: text(row.created_at, new Date().toISOString()),
  };
}

function toQuote(row: Row): Quote {
  return {
    id: text(row.id),
    ref: text(row.ref),
    createdAt: text(row.created_at),
    customerName: text(row.customer_name),
    phone: text(row.phone),
    email: nullableText(row.email),
    company: nullableText(row.company),
    customerGstin: nullableText(row.customer_gstin),
    pickupPincode: text(row.pickup_pincode),
    pickupCity: nullableText(row.pickup_city) ?? '',
    dropCity: text(row.drop_city),
    vehicleId: text(row.vehicle_id),
    goodsCategory: text(row.goods_category, 'other') as Quote['goodsCategory'],
    description: text(row.description),
    weightKg: num(row.weight_kg),
    distanceKm: num(row.distance_km),
    pickupDate: nullableText(row.pickup_date),
    loadingHelp: bool(row.loading_help),
    insured: bool(row.insured),
    declaredValue: nullableNum(row.declared_value),
    ewayBillNo: nullableText(row.eway_bill_no),
    drugLicenceNo: nullableText(row.drug_licence_no),
    licenceRef: nullableText(row.licence_ref),
    freight: num(row.freight),
    labour: num(row.labour),
    subtotal: num(row.subtotal),
    gst: num(row.gst),
    total: num(row.total),
    status: text(row.status, 'new') as Quote['status'],
    paymentStatus: text(row.payment_status, 'unpaid') as Quote['paymentStatus'],
    advanceAmount: nullableNum(row.advance_amount),
    razorpayOrderId: nullableText(row.razorpay_order_id),
    razorpayPaymentId: nullableText(row.razorpay_payment_id),
    paidAt: nullableText(row.paid_at),
    refundId: nullableText(row.refund_id),
    refundedAt: nullableText(row.refunded_at),
    verifiedByOwner: bool(row.verified_by_owner),
    verifiedAt: nullableText(row.verified_at),
    deletedAt: nullableText(row.deleted_at),
    deleteReason: nullableText(row.delete_reason),
    declarationAcceptedAt: text(row.declaration_accepted_at),
    declarationVersion: text(row.declaration_version),
    declarationIpHash: text(row.declaration_ip_hash),
  };
}

function toShipment(row: Row, events: ShipmentEvent[] = []): Shipment {
  return {
    id: text(row.id),
    ref: text(row.ref),
    vehicleId: text(row.vehicle_id),
    plate: text(row.plate),
    status: text(row.status, 'booked') as Shipment['status'],
    pickupCity: text(row.pickup_city),
    dropCity: text(row.drop_city),
    scheduledFor: text(row.scheduled_for),
    events,
  };
}

function vehicleColumns(vehicle: Vehicle): Row {
  return {
    id: vehicle.id,
    class: vehicle.class,
    model: vehicle.model,
    plate: vehicle.plate,
    body: vehicle.body,
    capacity_kg: vehicle.capacityKg,
    length_ft: vehicle.lengthFt,
    capacity_cbm: vehicle.capacityCbm,
    rate_class: vehicle.rateClass,
    photo_url: vehicle.photoUrl,
    suits_ta: vehicle.suitsTa,
    suits_en: vehicle.suitsEn,
    allowed_categories: vehicle.allowedCategories,
    permit_no: vehicle.permitNo,
    permit_expiry: vehicle.permitExpiry,
    fitness_expiry: vehicle.fitnessExpiry,
    insurance_expiry: vehicle.insuranceExpiry,
    published: vehicle.published,
    active: vehicle.active,
    sort: vehicle.sort,
  };
}

const PROFILE_COLUMNS: Record<keyof BusinessProfile, string> = {
  id: 'id',
  tamilName: 'tamil_name',
  englishName: 'english_name',
  proprietorTa: 'proprietor_ta',
  proprietorEn: 'proprietor_en',
  phone1: 'phone1',
  phone2: 'phone2',
  whatsapp: 'whatsapp',
  email: 'email',
  addressTa: 'address_ta',
  addressEn: 'address_en',
  pincode: 'pincode',
  city: 'city',
  mapUrl: 'map_url',
  justdialUrl: 'justdial_url',
  gstin: 'gstin',
  legalEntityName: 'legal_entity_name',
  sacCode: 'sac_code',
  grievanceOfficerName: 'grievance_officer_name',
  grievanceOfficerPhone: 'grievance_officer_phone',
  udyamNo: 'udyam_no',
  hoursTa: 'hours_ta',
  hoursEn: 'hours_en',
  taglineTa: 'tagline_ta',
  taglineEn: 'tagline_en',
  published: 'published',
  updatedAt: 'updated_at',
};

const RATE_COLUMNS: Record<keyof RateCard, string> = {
  id: 'id',
  rateClass: 'rate_class',
  minCharge: 'min_charge',
  perKm: 'per_km',
  labourCharge: 'labour_charge',
  sort: 'sort',
  active: 'active',
};

const SERVICE_COLUMNS: Record<keyof ServiceRow, string> = {
  id: 'id',
  slug: 'slug',
  sort: 'sort',
  published: 'published',
  titleTa: 'title_ta',
  titleEn: 'title_en',
  bodyTa: 'body_ta',
  bodyEn: 'body_en',
};

const MEDIA_COLUMNS: Record<keyof MediaRow, string> = {
  id: 'id',
  url: 'url',
  kind: 'kind',
  section: 'section',
  altTa: 'alt_ta',
  altEn: 'alt_en',
  publiclyVisible: 'publicly_visible',
  published: 'published',
  sort: 'sort',
  createdAt: 'created_at',
};

/**
 * Every quote field the API patches after creation. A key missing here is
 * dropped without an error, so the owner action it belongs to would silently do
 * nothing: verification and spam removal both go through updateQuotePayment.
 */
const QUOTE_PATCH_COLUMNS: Record<string, string> = {
  status: 'status',
  paymentStatus: 'payment_status',
  advanceAmount: 'advance_amount',
  razorpayOrderId: 'razorpay_order_id',
  razorpayPaymentId: 'razorpay_payment_id',
  paidAt: 'paid_at',
  refundId: 'refund_id',
  refundedAt: 'refunded_at',
  verifiedByOwner: 'verified_by_owner',
  verifiedAt: 'verified_at',
  deletedAt: 'deleted_at',
  deleteReason: 'delete_reason',
};

/**
 * A write Postgres refused on a constraint the owner can fix. Supabase reports a
 * unique collision as 23505 and a missing foreign key row as 23503; on their own
 * they reach the generic handler as a 500, which tells the owner to call instead of
 * what to change.
 */
function constraintFailure(error: PostgrestError, subject: 'vehicle' | 'quote'): Error {
  const said = `${error.message} ${error.details ?? ''}`;
  if (error.code === '23505' && /plate/i.test(said)) {
    return new AppError(
      400,
      'duplicate_plate',
      'That registration is already on the fleet. Every vehicle needs its own plate.',
    );
  }
  if (error.code === '23503' && /rate_class|rate_cards/i.test(said)) {
    return new AppError(
      400,
      'unknown_rate_class',
      'That rate class has no rate card. Pick one from the rates on the pricing tab.',
    );
  }
  if (error.code === '23505' && /ref/i.test(said)) {
    return new AppError(
      400,
      'ref_collision',
      'That booking number was just used. Please send the form once more.',
    );
  }
  return new Error(`${subject}: ${error.message}`);
}

function camelPatch<T extends object>(patch: Partial<T>, columns: Record<string, string>): Row {
  const out: Row = {};
  for (const [key, value] of Object.entries(patch)) {
    const column = columns[key];
    if (column && value !== undefined) out[column] = value;
  }
  return out;
}

export function createSupabaseRepo(): Repo {
  const client: SupabaseClient = createClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const select = async (table: string): Promise<Row[]> => {
    const { data, error } = await client.from(table).select('*');
    if (error) throw new Error(`${table}: ${error.message}`);
    return (data ?? []) as Row[];
  };

  /** Status history for a set of shipments, grouped by ref and oldest first. */
  const loadEvents = async (refs: string[]): Promise<Map<string, ShipmentEvent[]>> => {
    const grouped = new Map<string, ShipmentEvent[]>();
    if (refs.length === 0) return grouped;
    const { data, error } = await client
      .from('shipment_events')
      .select('*')
      .in('shipment_ref', refs)
      .order('created_at', { ascending: true });
    if (error) throw new Error(`shipment_events: ${error.message}`);
    for (const row of (data ?? []) as Row[]) {
      const ref = text(row.shipment_ref);
      const list = grouped.get(ref) ?? [];
      list.push({
        status: text(row.status, 'booked') as ShipmentStatus,
        at: text(row.created_at),
        note: nullableText(row.note),
      });
      grouped.set(ref, list);
    }
    return grouped;
  };

  return {
    async business(): Promise<BusinessPayload> {
      const [profiles, vehicles, rates, services, media, shipments] = await Promise.all([
        select('business_profile'),
        select('vehicles'),
        select('rate_cards'),
        select('services'),
        select('media'),
        select('shipments'),
      ]);

      const profileRow = profiles[0];
      if (!profileRow) throw new Error('business_profile is empty');
      const now = Date.now();

      return {
        profile: toProfile(profileRow),
        vehicles: vehicles.map(toVehicle).filter((v) => v.published && v.active).sort((a, b) => a.sort - b.sort),
        rates: rates.map(toRate).filter((r) => r.active).sort((a, b) => a.sort - b.sort),
        services: services.map(toService).filter((s) => s.published).sort((a, b) => a.sort - b.sort),
        // Documents are private papers, never part of the public feed.
        media: media.map(toMedia).filter((m) => m.kind !== 'document' && m.published && m.publiclyVisible),
        busy: shipments
          .map((row) => toShipment(row))
          .filter(
            (s) =>
              s.status !== 'delivered' && s.status !== 'declined' && new Date(s.scheduledFor).getTime() >= now,
          )
          .map((s) => ({ vehicleId: s.vehicleId, date: s.scheduledFor.slice(0, 10) })),
      };
    },

    async allVehicles(): Promise<Vehicle[]> {
      return (await select('vehicles')).map(toVehicle).sort((a, b) => a.sort - b.sort);
    },

    async vehicleById(vehicleId: string): Promise<Vehicle | null> {
      const { data, error } = await client.from('vehicles').select('*').eq('id', vehicleId).maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toVehicle(data as Row) : null;
    },

    async createVehicle(vehicle: Vehicle): Promise<Vehicle> {
      const { error } = await client.from('vehicles').insert(vehicleColumns(vehicle));
      if (error) throw constraintFailure(error, 'vehicle');
      return vehicle;
    },

    async updateVehicle(vehicleId: string, patch: Partial<Vehicle>): Promise<Vehicle | null> {
      const columns = camelPatch(patch, {
        class: 'class',
        model: 'model',
        plate: 'plate',
        body: 'body',
        capacityKg: 'capacity_kg',
        lengthFt: 'length_ft',
        capacityCbm: 'capacity_cbm',
        rateClass: 'rate_class',
        photoUrl: 'photo_url',
        suitsTa: 'suits_ta',
        suitsEn: 'suits_en',
        allowedCategories: 'allowed_categories',
        permitNo: 'permit_no',
        permitExpiry: 'permit_expiry',
        fitnessExpiry: 'fitness_expiry',
        insuranceExpiry: 'insurance_expiry',
        published: 'published',
        active: 'active',
        sort: 'sort',
      });
      const { data, error } = await client
        .from('vehicles')
        .update(columns)
        .eq('id', vehicleId)
        .select('*')
        .maybeSingle();
      if (error) throw constraintFailure(error, 'vehicle');
      return data ? toVehicle(data as Row) : null;
    },

    async createQuote(quote: Quote): Promise<Quote> {
      const { error } = await client.from('quotes').insert({
        id: quote.id,
        ref: quote.ref,
        customer_name: quote.customerName,
        phone: quote.phone,
        email: quote.email,
        company: quote.company,
        customer_gstin: quote.customerGstin,
        pickup_pincode: quote.pickupPincode,
        pickup_city: quote.pickupCity || null,
        drop_city: quote.dropCity,
        vehicle_id: quote.vehicleId,
        goods_category: quote.goodsCategory,
        description: quote.description,
        weight_kg: quote.weightKg,
        distance_km: quote.distanceKm,
        pickup_date: quote.pickupDate,
        loading_help: quote.loadingHelp,
        insured: quote.insured,
        declared_value: quote.declaredValue,
        eway_bill_no: quote.ewayBillNo,
        drug_licence_no: quote.drugLicenceNo,
        licence_ref: quote.licenceRef,
        freight: quote.freight,
        labour: quote.labour,
        subtotal: quote.subtotal,
        gst: quote.gst,
        total: quote.total,
        status: quote.status,
        payment_status: quote.paymentStatus,
        advance_amount: quote.advanceAmount,
        verified_by_owner: quote.verifiedByOwner,
        deleted_at: quote.deletedAt,
        delete_reason: quote.deleteReason,
        declaration_accepted_at: quote.declarationAcceptedAt,
        declaration_version: quote.declarationVersion,
        declaration_ip_hash: quote.declarationIpHash,
      });
      if (error) throw constraintFailure(error, 'quote');
      return quote;
    },

    async listQuotes(): Promise<Quote[]> {
      const { data, error } = await client
        .from('quotes')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return ((data ?? []) as Row[]).map(toQuote);
    },

    async findQuote(ref: string): Promise<Quote | null> {
      const { data, error } = await client.from('quotes').select('*').eq('ref', ref).maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toQuote(data as Row) : null;
    },

    async findShipment(ref: string): Promise<Shipment | null> {
      const { data, error } = await client.from('shipments').select('*').eq('ref', ref).maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      const events = await loadEvents([ref]);
      return toShipment(data as Row, events.get(ref) ?? []);
    },

    async listShipments(): Promise<Shipment[]> {
      const { data, error } = await client
        .from('shipments')
        .select('*')
        .order('scheduled_for', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      const rows = (data ?? []) as Row[];
      const events = await loadEvents(rows.map((row) => text(row.ref)));
      return rows.map((row) => toShipment(row, events.get(text(row.ref)) ?? []));
    },

    async createShipment(shipment: Shipment): Promise<Shipment> {
      const { error } = await client.from('shipments').insert({
        id: shipment.id,
        ref: shipment.ref,
        vehicle_id: shipment.vehicleId,
        plate: shipment.plate,
        status: shipment.status,
        pickup_city: shipment.pickupCity,
        drop_city: shipment.dropCity,
        scheduled_for: shipment.scheduledFor,
      });
      if (error) throw new Error(error.message);
      if (shipment.events.length > 0) {
        const { error: eventError } = await client.from('shipment_events').insert(
          shipment.events.map((event) => ({
            shipment_ref: shipment.ref,
            status: event.status,
            note: event.note,
            created_at: event.at,
          })),
        );
        if (eventError) throw new Error(eventError.message);
      }
      return shipment;
    },

    async updateShipmentStatus(
      ref: string,
      status: ShipmentStatus,
      changedBy: string,
      note: string | null,
    ): Promise<Shipment | null> {
      const { data, error } = await client
        .from('shipments')
        .update({ status })
        .eq('ref', ref)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      const { error: eventError } = await client.from('shipment_events').insert({
        shipment_ref: ref,
        status,
        note,
        changed_by: changedBy,
      });
      if (eventError) throw new Error(eventError.message);
      const events = await loadEvents([ref]);
      return toShipment(data as Row, events.get(ref) ?? []);
    },

    async createNotification(row: NotificationRow): Promise<NotificationRow> {
      const { error } = await client.from('notifications').insert({
        id: row.id,
        ref: row.ref,
        channel: row.channel,
        recipient: row.to,
        subject: row.subject,
        body: row.body,
        status: row.status,
        error: row.error,
        sent_at: row.sentAt,
      });
      if (error) throw new Error(error.message);
      return row;
    },

    async listNotifications(limit: number): Promise<NotificationRow[]> {
      const { data, error } = await client
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw new Error(error.message);
      return ((data ?? []) as Row[]).map((row) => ({
        id: text(row.id),
        ref: nullableText(row.ref),
        channel: text(row.channel, 'email') as NotificationRow['channel'],
        to: text(row.recipient),
        subject: text(row.subject),
        body: text(row.body),
        status: text(row.status, 'queued') as NotificationRow['status'],
        error: nullableText(row.error),
        createdAt: text(row.created_at),
        sentAt: nullableText(row.sent_at),
      }));
    },

    async notificationsForRef(ref: string): Promise<NotificationRow[]> {
      const { data, error } = await client
        .from('notifications')
        .select('*')
        .eq('ref', ref)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return ((data ?? []) as Row[]).map((row) => ({
        id: text(row.id),
        ref: nullableText(row.ref),
        channel: text(row.channel, 'email') as NotificationRow['channel'],
        to: text(row.recipient),
        subject: text(row.subject),
        body: text(row.body),
        status: text(row.status, 'queued') as NotificationRow['status'],
        error: nullableText(row.error),
        createdAt: text(row.created_at),
        sentAt: nullableText(row.sent_at),
      }));
    },

    async createReview(review: ReviewRow): Promise<boolean> {
      const { error } = await client.from('reviews').insert({
        id: review.id,
        ref: review.ref,
        rating: review.rating,
        comment: review.comment,
        customer_name: review.customerName,
        created_at: review.createdAt,
      });
      if (error) {
        // 23505 means this booking already has a review.
        if (error.code === '23505') return false;
        throw new Error(error.message);
      }
      return true;
    },

    async findReviewByRef(ref: string): Promise<ReviewRow | null> {
      const { data, error } = await client.from('reviews').select('*').eq('ref', ref).maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toReview(data as Row) : null;
    },

    async listReviews(): Promise<ReviewRow[]> {
      const { data, error } = await client
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return ((data ?? []) as Row[]).map(toReview);
    },

    async updateNotification(id: string, patch: Partial<NotificationRow>): Promise<NotificationRow | null> {
      const columns: Row = {};
      if (patch.status !== undefined) columns.status = patch.status;
      if (patch.error !== undefined) columns.error = patch.error;
      if (patch.sentAt !== undefined) columns.sent_at = patch.sentAt;
      const { data, error } = await client
        .from('notifications')
        .update(columns)
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      const row = data as Row;
      return {
        id: text(row.id),
        ref: nullableText(row.ref),
        channel: text(row.channel, 'email') as NotificationRow['channel'],
        to: text(row.recipient),
        subject: text(row.subject),
        body: text(row.body),
        status: text(row.status, 'queued') as NotificationRow['status'],
        error: nullableText(row.error),
        createdAt: text(row.created_at),
        sentAt: nullableText(row.sent_at),
      };
    },

    async updateQuotePayment(ref: string, patch: Partial<Quote>): Promise<Quote | null> {
      // An unmapped field used to be dropped here without an error, so verification
      // and spam removal wrote nothing. Fail loudly instead of losing the change.
      const unmapped = Object.keys(patch).filter((key) => !(key in QUOTE_PATCH_COLUMNS));
      if (unmapped.length > 0) {
        throw new Error(`updateQuotePayment cannot store: ${unmapped.join(', ')}`);
      }
      const { data, error } = await client
        .from('quotes')
        .update(camelPatch(patch, QUOTE_PATCH_COLUMNS))
        .eq('ref', ref)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toQuote(data as Row) : null;
    },

    async findQuoteByOrderId(orderId: string): Promise<Quote | null> {
      const { data, error } = await client
        .from('quotes')
        .select('*')
        .eq('razorpay_order_id', orderId)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toQuote(data as Row) : null;
    },

    async recordPaymentEvent(eventId: string, type: string, payload: unknown): Promise<boolean> {
      const { error } = await client.from('payment_events').insert({ id: eventId, type, payload });
      if (error) {
        // 23505 is the primary key collision: the event was already applied.
        if (error.code === '23505') return false;
        throw new Error(error.message);
      }
      return true;
    },

    async setQuoteStatus(ref: string, status: QuoteStatus): Promise<Quote | null> {
      const { data, error } = await client
        .from('quotes')
        .update({ status })
        .eq('ref', ref)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toQuote(data as Row) : null;
    },

    async updateProfile(patch: Partial<BusinessProfile>): Promise<BusinessProfile> {
      const columns = camelPatch(patch, PROFILE_COLUMNS);
      columns.updated_at = new Date().toISOString();
      const { data, error } = await client
        .from('business_profile')
        .update(columns)
        .eq('id', patch.id ?? 'primary')
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) throw new Error('business_profile row missing');
      return toProfile(data as Row);
    },

    async updateRate(rateClass: string, patch: Partial<RateCard>): Promise<RateCard | null> {
      const columns = camelPatch(patch, RATE_COLUMNS);
      const { data, error } = await client
        .from('rate_cards')
        .update(columns)
        .eq('rate_class', rateClass)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toRate(data as Row) : null;
    },

    async updateService(slug: string, patch: Partial<ServiceRow>): Promise<ServiceRow | null> {
      const columns = camelPatch(patch, SERVICE_COLUMNS);
      const { data, error } = await client
        .from('services')
        .update(columns)
        .eq('slug', slug)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toService(data as Row) : null;
    },

    async createMedia(media: MediaRow): Promise<MediaRow> {
      const columns = camelPatch(media, MEDIA_COLUMNS);
      const { error } = await client.from('media').insert(columns);
      if (error) throw new Error(error.message);
      return media;
    },

    async updateMedia(mediaId: string, patch: Partial<MediaRow>): Promise<MediaRow | null> {
      const columns = camelPatch(patch, MEDIA_COLUMNS);
      const { data, error } = await client
        .from('media')
        .update(columns)
        .eq('id', mediaId)
        .select('*')
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toMedia(data as Row) : null;
    },

    async allMedia(): Promise<MediaRow[]> {
      const { data, error } = await client.from('media').select('*').order('sort', { ascending: true });
      if (error) throw new Error(error.message);
      return ((data ?? []) as Row[]).map(toMedia);
    },

    async mediaById(mediaId: string): Promise<MediaRow | null> {
      const { data, error } = await client.from('media').select('*').eq('id', mediaId).maybeSingle();
      if (error) throw new Error(error.message);
      return data ? toMedia(data as Row) : null;
    },

    async deleteMedia(mediaId: string): Promise<boolean> {
      const { data, error } = await client.from('media').delete().eq('id', mediaId).select('id');
      if (error) throw new Error(error.message);
      return ((data ?? []) as Row[]).length > 0;
    },

    async audit(row): Promise<void> {
      const { error } = await client.from('content_audit').insert({
        table_name: row.tableName,
        row_id: row.rowId,
        action: row.action,
        old_value: row.oldValue,
        new_value: row.newValue,
        changed_by: row.changedBy,
      });
      if (error) throw new Error(error.message);
    },
  };
}
