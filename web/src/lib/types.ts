export type Lang = 'ta' | 'en';

export type BodyType = 'open' | 'high_side' | 'covered' | 'container';

export type GoodsCategory =
  | 'household'
  | 'office'
  | 'gym'
  | 'godown'
  | 'shop_stock'
  | 'pharma'
  | 'industrial'
  | 'machinery'
  | 'e_waste'
  | 'other';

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
  allowedCategories: string[];
  permitNo?: string | null;
  permitExpiry?: string | null;
  fitnessExpiry?: string | null;
  insuranceExpiry?: string | null;
  published: boolean;
  active: boolean;
  sort: number;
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

export interface MediaRow {
  id: string;
  url: string;
  kind: 'photo' | 'video' | 'document' | 'embed';
  section: string;
  altTa: string;
  altEn: string;
  published: boolean;
  sort: number;
}

export interface BusinessPayload {
  profile: BusinessProfile;
  vehicles: Vehicle[];
  rates: RateCard[];
  services: ServiceRow[];
  media: MediaRow[];
  busy: { vehicleId: string; date: string }[];
}

export interface EstimateResponse {
  vehicleId: string;
  vehicleClass: string;
  plateMasked: string;
  distanceKm: number;
  distanceBasis: 'lane_table' | 'local';
  laneKnown: boolean;
  freight: number;
  labour: number;
  subtotal: number;
  gst: number;
  gstRate: number;
  total: number;
  gstRegistered: boolean;
}

export interface QuoteResponse {
  ref: string;
  total: number;
  freight: number;
  labour: number;
  gst: number;
  distanceKm: number;
  vehicleClass: string;
  plateMasked: string;
  declarationVersion: string;
  whatsapp: string;
}

export interface TrackResponse {
  ref: string;
  kind: 'shipment' | 'quote';
  status: string;
  vehicleClass: string | null;
  plateMasked: string | null;
  pickupCity: string;
  dropCity: string;
  scheduledFor: string | null;
}

export interface AdminQuoteRow {
  id: string;
  ref: string;
  createdAt: string;
  customerName: string;
  phone: string;
  dropCity: string;
  goodsCategory: string;
  weightKg: number;
  total: number;
  status: string;
}

export interface MeResponse {
  signedIn: boolean;
  role: 'owner' | 'staff' | 'customer' | null;
  email: string | null;
  adapter: string;
}
