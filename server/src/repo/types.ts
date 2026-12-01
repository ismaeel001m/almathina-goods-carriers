export const GOODS_CATEGORIES = [
  'household',
  'office',
  'gym',
  'godown',
  'shop_stock',
  'pharma',
  'industrial',
  'machinery',
  'e_waste',
  'other',
  'narcotics',
  'explosives',
  'firearms',
  'petroleum_bulk',
  'wildlife',
  'antiquities',
  'forest_produce',
  'counterfeit',
  'human_remains',
  'obscene',
  'hazardous_waste',
  'livestock',
] as const;

export type GoodsCategory = (typeof GOODS_CATEGORIES)[number];

export type BodyType = 'open' | 'high_side' | 'covered' | 'container';

export interface BusinessProfile {
  id: string;
  tamilName: string;
  englishName: string;
  proprietorTa: string;
  proprietorEn: string;
  phone1: string;
  phone2: string;
  whatsapp: string;
  email: string;
  addressTa: string;
  addressEn: string;
  pincode: string;
  city: string;
  mapUrl: string | null;
  justdialUrl: string | null;
  gstin: string | null;
  legalEntityName: string | null;
  sacCode: string | null;
  grievanceOfficerName: string | null;
  grievanceOfficerPhone: string | null;
  udyamNo: string | null;
  hoursTa: string;
  hoursEn: string;
  taglineTa: string;
  taglineEn: string;
  published: boolean;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  class: string;
  model: string;
  plate: string;
  body: BodyType;
  capacityKg: number | null;
  lengthFt: number | null;
  capacityCbm: number | null;
  rateClass: string | null;
  photoUrl: string | null;
  suitsTa: string;
  suitsEn: string;
  allowedCategories: GoodsCategory[];
  permitNo: string | null;
  permitExpiry: string | null;
  fitnessExpiry: string | null;
  insuranceExpiry: string | null;
  published: boolean;
  active: boolean;
  sort: number;
  createdAt: string;
}

export interface RateCard {
  id: string;
  rateClass: string;
  minCharge: number;
  perKm: number;
  labourCharge: number;
  sort: number;
  active: boolean;
}

export interface ServiceRow {
  id: string;
  slug: string;
  sort: number;
  published: boolean;
  titleTa: string | null;
  titleEn: string | null;
  bodyTa: string | null;
  bodyEn: string | null;
}

export type MediaKind = 'photo' | 'video' | 'document' | 'embed';

export interface MediaRow {
  id: string;
  url: string;
  kind: MediaKind;
  section: string;
  altTa: string;
  altEn: string;
  publiclyVisible: boolean;
  published: boolean;
  sort: number;
  createdAt: string;
}

export type QuoteStatus = 'new' | 'contacted' | 'booked' | 'declined';

export interface Quote {
  id: string;
  ref: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string | null;
  company: string | null;
  customerGstin: string | null;
  pickupPincode: string;
  dropCity: string;
  vehicleId: string;
  goodsCategory: GoodsCategory;
  description: string;
  weightKg: number;
  distanceKm: number;
  pickupDate: string | null;
  loadingHelp: boolean;
  insured: boolean;
  declaredValue: number | null;
  ewayBillNo: string | null;
  drugLicenceNo: string | null;
  licenceRef: string | null;
  freight: number;
  labour: number;
  subtotal: number;
  gst: number;
  total: number;
  status: QuoteStatus;
  declarationAcceptedAt: string;
  declarationVersion: string;
  declarationIpHash: string;
}

export interface Shipment {
  id: string;
  ref: string;
  vehicleId: string;
  plate: string;
  status: 'booked' | 'loading' | 'in_transit' | 'delivered';
  pickupCity: string;
  dropCity: string;
  scheduledFor: string;
}

export interface IncidentRow {
  id: string;
  ref: string | null;
  kind: string;
  description: string;
  policeComplaintNo: string | null;
  actionTaken: string | null;
  createdAt: string;
}

export interface AuditRow {
  id: string;
  tableName: string;
  rowId: string;
  action: string;
  oldValue: unknown;
  newValue: unknown;
  changedBy: string;
  changedAt: string;
}

export interface BusinessPayload {
  profile: BusinessProfile;
  vehicles: Vehicle[];
  rates: RateCard[];
  services: ServiceRow[];
  media: MediaRow[];
  busy: { vehicleId: string; date: string }[];
}

export interface Repo {
  business(): Promise<BusinessPayload>;
  allVehicles(): Promise<Vehicle[]>;
  vehicleById(id: string): Promise<Vehicle | null>;
  createVehicle(vehicle: Vehicle): Promise<Vehicle>;
  updateVehicle(id: string, patch: Partial<Vehicle>): Promise<Vehicle | null>;
  createQuote(quote: Quote): Promise<Quote>;
  listQuotes(): Promise<Quote[]>;
  findQuote(ref: string): Promise<Quote | null>;
  findShipment(ref: string): Promise<Shipment | null>;
  updateProfile(patch: Partial<BusinessProfile>, changedBy: string): Promise<BusinessProfile>;
  updateRate(rateClass: string, patch: Partial<RateCard>, changedBy: string): Promise<RateCard | null>;
  updateService(slug: string, patch: Partial<ServiceRow>, changedBy: string): Promise<ServiceRow | null>;
  createMedia(media: MediaRow, changedBy: string): Promise<MediaRow>;
  updateMedia(id: string, patch: Partial<MediaRow>, changedBy: string): Promise<MediaRow | null>;
  audit(row: Omit<AuditRow, 'id' | 'changedAt'>): Promise<void>;
}
