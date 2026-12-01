import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../env.js';
import type {
  BusinessPayload,
  BusinessProfile,
  GoodsCategory,
  MediaRow,
  Quote,
  RateCard,
  Repo,
  ServiceRow,
  Shipment,
  Vehicle,
} from './types.js';

type Row = Record<string, unknown>;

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
    declarationAcceptedAt: text(row.declaration_accepted_at),
    declarationVersion: text(row.declaration_version),
    declarationIpHash: text(row.declaration_ip_hash),
  };
}

function toShipment(row: Row): Shipment {
  return {
    id: text(row.id),
    ref: text(row.ref),
    vehicleId: text(row.vehicle_id),
    plate: text(row.plate),
    status: text(row.status, 'booked') as Shipment['status'],
    pickupCity: text(row.pickup_city),
    dropCity: text(row.drop_city),
    scheduledFor: text(row.scheduled_for),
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
        media: media.map(toMedia).filter((m) => m.published && m.publiclyVisible),
        busy: shipments
          .map(toShipment)
          .filter((s) => s.status !== 'delivered' && new Date(s.scheduledFor).getTime() >= now)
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
      if (error) throw new Error(error.message);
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
      if (error) throw new Error(error.message);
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
        declaration_accepted_at: quote.declarationAcceptedAt,
        declaration_version: quote.declarationVersion,
        declaration_ip_hash: quote.declarationIpHash,
      });
      if (error) throw new Error(error.message);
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
      return data ? toShipment(data as Row) : null;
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
