import { SERVICES } from '../content/services';
import type { BusinessPayload, BusinessProfile, RateCard, ServiceRow, Vehicle } from '../lib/types';

/**
 * Safety net only. If the API is unreachable the page still renders the real
 * business instead of blank sections. Editing happens in the database, never here.
 */
const profile: BusinessProfile = {
  id: 'fallback',
  tamilName: 'அல்மதினா குட்ஸ் கேரியர்ஸ்',
  englishName: 'Almathina Goods Carriers',
  proprietorTa: 'எம். முகமது செய்யது அனீஸ்',
  proprietorEn: 'Mohammed Syed Anees M',
  phone1: '9790051777',
  phone2: '9159708500',
  whatsapp: '9790051777',
  email: 'almathinatransportation@gmail.com',
  addressTa: 'அன்சாரி நகர் 7வது தெரு, மகபூபாளையம், மதுரை 625016',
  addressEn: 'Ansari Nagar 7th Street, Mahaboobpalayam, Madurai 625016',
  pincode: '625016',
  city: 'Madurai',
  mapUrl: 'https://maps.google.com/?q=W4C3%2BWM3+Madurai',
  justdialUrl: null,
  gstin: null,
  legalEntityName: 'Almathina Goods Carriers',
  sacCode: null,
  grievanceOfficerName: 'Mohammed Syed Anees M',
  grievanceOfficerPhone: '9790051777',
  udyamNo: null,
  hoursTa: 'திங்கள் முதல் சனி, காலை 7 மணி முதல் இரவு 9 மணி',
  hoursEn: 'Monday to Saturday, 7 am to 9 pm',
  taglineTa: 'சொந்த வாகனங்கள். ஒரு தொலைபேசி எண்.',
  taglineEn: 'Our own vehicles. One phone number.',
  published: true,
  updatedAt: '2026-12-01T00:00:00.000Z',
};

const rates: RateCard[] = [
  { id: 'rate-ace', rateClass: 'Super Carry / Ace', minCharge: 800, perKm: 16, labourCharge: 600, sort: 1, active: true },
  { id: 'rate-dost', rateClass: 'Dost', minCharge: 1200, perKm: 20, labourCharge: 800, sort: 2, active: true },
  { id: 'rate-407', rateClass: '407', minCharge: 1800, perKm: 26, labourCharge: 1200, sort: 3, active: true },
  { id: 'rate-14ft', rateClass: '14 ft', minCharge: 3000, perKm: 32, labourCharge: 1800, sort: 4, active: true },
];

const vehicle = (
  id: string,
  klass: string,
  model: string,
  plate: string,
  body: Vehicle['body'],
  capacityKg: number | null,
  rateClass: string | null,
  suitsTa: string,
  suitsEn: string,
  sort: number,
): Vehicle => ({
  id,
  class: klass,
  model,
  plate,
  body,
  capacityKg,
  lengthFt: null,
  capacityCbm: null,
  rateClass,
  photoUrl: null,
  suitsTa,
  suitsEn,
  allowedCategories: ['household', 'office', 'shop_stock', 'other'],
  published: true,
  active: true,
  sort,
});

const vehicles: Vehicle[] = [
  vehicle('veh-supercarry', 'Super Carry', 'Maruti Super Carry (CNG)', 'TN 57 W 4805', 'high_side', 750, 'Super Carry / Ace', 'ஒரு அறை சாமான்கள், சிறிய கடை சரக்கு', 'One room of furniture, small shop stock', 1),
  vehicle('veh-ace', 'Ace', 'Tata Ace', 'TN 46 J 7070', 'open', 1000, 'Super Carry / Ace', 'ஒரு அறை, பெட்டிகள், பிரிட்ஜ்', 'Single room, boxes, fridge', 2),
  vehicle('veh-dost', 'Dost', 'Ashok Leyland Dost', 'TN 63 U 6157', 'covered', 1500, 'Dost', 'இரண்டு அறை வீடு, அலுவலகம்', 'Two bedroom house, office', 3),
  vehicle('veh-407-covered', '407', 'Tata 407', 'TN 31 CY 9250', 'covered', 2500, '407', 'இரண்டு அல்லது மூன்று அறை வீடு', 'Two or three bedroom house', 4),
  vehicle('veh-407-open', '407', 'Tata 407', 'TN 64 T 4311', 'high_side', 2500, '407', 'குடோன் சரக்கு, பெரிய பெட்டிகள்', 'Godown stock, bulk cartons', 5),
  vehicle('veh-lcv', '407', 'Tata 407 (blue, tall open sides)', 'TN 31 CV 9250', 'high_side', 2500, '407', 'உயர் பக்கவாட்டுடன் கூடிய திறந்த உடல். குடோன் சரக்கு, பெரிய பெட்டிகள்', 'Tall open sides. Godown stock, bulk cartons', 6),
];

const services: ServiceRow[] = SERVICES.map((service, index) => ({
  id: `fallback-${service.slug}`,
  slug: service.slug,
  sort: index + 1,
  published: true,
  titleTa: service.titleTa,
  titleEn: service.titleEn,
  bodyTa: null,
  bodyEn: null,
}));

export const FALLBACK_BUSINESS: BusinessPayload = {
  profile,
  vehicles,
  rates,
  services,
  media: [],
  busy: [],
};
