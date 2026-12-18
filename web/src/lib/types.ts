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

export type PaymentStatus = 'unpaid' | 'created' | 'paid' | 'failed' | 'refunded';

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
  advanceAmount: number;
  advancePercent: number;
  paymentsEnabled: boolean;
}

export interface PaymentOrder {
  keyId: string;
  orderId: string;
  amount: number;
  currency: string;
  ref: string;
  name: string;
  description: string;
  prefill: { name: string; contact: string; email: string };
}

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export type ShipmentStatus = 'booked' | 'loading' | 'in_transit' | 'delivered' | 'declined';

export interface ShipmentEvent {
  status: ShipmentStatus;
  at: string;
  note: string | null;
}

export interface Shipment {
  id: string;
  ref: string;
  vehicleId: string;
  plate: string;
  status: ShipmentStatus;
  pickupCity: string;
  dropCity: string;
  scheduledFor: string;
  events: ShipmentEvent[];
}

export interface AdminQuote {
  id: string;
  ref: string;
  createdAt: string;
  customerName: string;
  phone: string;
  pickupPincode: string;
  pickupCity: string;
  dropCity: string;
  vehicleId: string;
  goodsCategory: string;
  weightKg: number;
  total: number;
  status: 'new' | 'contacted' | 'booked' | 'declined';
  pickupDate: string | null;
}

export interface JobsResponse {
  quotes: AdminQuote[];
  shipments: Shipment[];
}

export interface TrackResponse {
  ref: string;
  kind: 'shipment' | 'quote';
  status: string;
  vehicleClass: string | null;
  plateMasked: string | null;
  /** Null when the pin code does not settle it and the owner has not set it yet. */
  pickupCity: string | null;
  dropCity: string;
  scheduledFor: string | null;
  paymentStatus: PaymentStatus;
  advanceAmount: number | null;
  events: ShipmentEvent[];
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
  paymentStatus?: PaymentStatus;
  advanceAmount?: number | null;
  refundId?: string | null;
  verifiedByOwner?: boolean;
  deletedAt?: string | null;
  deleteReason?: string | null;
  /** What the console pre-ticks on the removal panel: does the contact look genuine? */
  notifyByDefault?: boolean;
}

export interface CustomerBooking {
  ref: string;
  createdAt: string;
  customerName: string;
  dropCity: string;
  goodsCategory: string;
  weightKg: number;
  total: number;
  status: string;
  paymentStatus: PaymentStatus;
  advanceAmount: number | null;
  verifiedByOwner: boolean;
  deletedAt: string | null;
  deleteReason: string | null;
}

/** Everything one phone number has booked, including the bookings removed as spam. */
export interface CustomerRecord {
  phone: string;
  names: string[];
  email: string | null;
  /** Newest first. */
  bookings: CustomerBooking[];
  bookingCount: number;
  removedCount: number;
  paidCount: number;
  totalBilled: number;
  totalAdvances: number;
  firstBookingAt: string;
  lastBookingAt: string;
}

export interface NotificationRow {
  id: string;
  ref: string | null;
  channel: 'whatsapp' | 'email';
  to: string;
  subject: string;
  body: string;
  status: 'queued' | 'sent' | 'failed' | 'skipped';
  error: string | null;
  createdAt: string;
  sentAt: string | null;
}

export interface ReviewRow {
  id: string;
  ref: string;
  rating: number;
  comment: string;
  customerName: string;
  createdAt: string;
}

export interface ReviewInfo {
  ref: string;
  canReview: boolean;
  alreadyReviewed: boolean;
  review: ReviewRow | null;
}

export interface MeResponse {
  signedIn: boolean;
  role: 'owner' | 'staff' | 'customer' | null;
  email: string | null;
  adapter: string;
  ownerCodeLogin?: boolean;
}

export interface GoodsPhotoPreset {
  id: string;
  labelEn: string;
  labelTa: string;
  hintEn: string;
  hintTa: string;
  prompt: string;
}

export interface GoodsPhotoPresetsResponse {
  configured: boolean;
  presets: GoodsPhotoPreset[];
}

export interface GoodsPhotoDescription {
  description: string;
  presetId: string;
}
