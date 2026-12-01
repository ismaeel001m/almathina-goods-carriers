export interface ServiceCopy {
  slug: string;
  titleTa: string;
  titleEn: string;
  summaryTa: string;
  summaryEn: string;
  movesTa: string[];
  movesEn: string[];
}

/**
 * Copy for the eight service pages. The database can override the title and body
 * from /admin/business; this file is what the site falls back to and what
 * generates the routes and the nav.
 */
export const SERVICES: ServiceCopy[] = [
  {
    slug: 'house-shifting',
    titleTa: 'வீடு இடமாற்றம்',
    titleEn: 'House shifting',
    summaryTa: 'ஒரு அறை முதல் மூன்று அறை வரை, பேக்கிங், ஏற்றுதல், இறக்குதல் மற்றும் சரியான இடத்தில் வைப்பது வரை.',
    summaryEn: 'One room to three bedrooms: packing, loading, unloading and placing it in the right room.',
    movesTa: ['சோபா மற்றும் இருக்கைகள்', 'படுக்கை, மெத்தை', 'பிரிட்ஜ், வாஷிங் மெஷின்', 'கண்ணாடி பொருட்கள், கிரில்'],
    movesEn: ['Sofas and chairs', 'Beds and mattresses', 'Fridge and washing machine', 'Glassware and grills'],
  },
  {
    slug: 'office-shifting',
    titleTa: 'அலுவலக இடமாற்றம்',
    titleEn: 'Office shifting',
    summaryTa: 'வேலை நேரம் முடிந்த பிறகு அல்லது விடுமுறை நாளில், கணினி மற்றும் ஃபைல்கள் எண்ணிக்கையுடன்.',
    summaryEn: 'After working hours or on a holiday, with computers and files counted against a list.',
    movesTa: ['மேசை, நாற்காலி', 'ஃபைலிங் கேபினெட்', 'கணினி, திரை, சர்வர்', 'போர்டு மற்றும் பேனர்'],
    movesEn: ['Desks and chairs', 'Filing cabinets', 'Computers, monitors, servers', 'Boards and signage'],
  },
  {
    slug: 'gym-shifting',
    titleTa: 'ஜிம் இடமாற்றம்',
    titleEn: 'Gym shifting',
    summaryTa: 'எடை அதிகம் என்பதால் வாகனம் மற்றும் ஏற்றும் முறை முதலில் திட்டமிடப்படும்.',
    summaryEn: 'Weight is the constraint, so the vehicle and the loading plan are decided first.',
    movesTa: ['டிரெட்மில்', 'வெயிட் பிளேட், டம்மல்', 'பெஞ்ச் மற்றும் ரேக்', 'இயந்திரங்கள்'],
    movesEn: ['Treadmills', 'Weight plates and dumbbells', 'Benches and racks', 'Machines'],
  },
  {
    slug: 'godown-shifting',
    titleTa: 'குடோன் இடமாற்றம்',
    titleEn: 'Godown shifting',
    summaryTa: 'பங்கு இருப்பு மற்றும் ரேக், எண்ணிக்கை பட்டியலுடன். முழு குடோனுக்கு 407 அல்லது 14 அடி.',
    summaryEn: 'Stock and racks against a counted list. A full godown takes the 407 or a 14 ft body.',
    movesTa: ['கார்ட்டன், பங்கு இருப்பு', 'ரேக், தட்டு', 'மூலப்பொருள் மூட்டைகள்', 'பில்லிங் கவுண்டர்'],
    movesEn: ['Cartons and stock', 'Racks and pallets', 'Raw material sacks', 'Billing counters'],
  },
  {
    slug: 'part-load',
    titleTa: 'பார்ட் லோடு',
    titleEn: 'Part load',
    summaryTa: 'நூறு கிலோ முதல் ஒரு டன் வரை. முழு வாகனத்திற்கு பணம் செலவு செய்ய வேண்டாம்.',
    summaryEn: 'From 100 kg to a tonne. You do not pay for a whole body when you have half a load.',
    movesTa: ['சில பெட்டிகள்', 'ஒரு பிரிட்ஜ்', 'இருசக்கர வாகனம்', 'சிறிய இயந்திரம்'],
    movesEn: ['A few boxes', 'One fridge', 'A two wheeler', 'Small machinery'],
  },
  {
    slug: 'mini-truck',
    titleTa: 'மினி டிரக்',
    titleEn: 'Mini truck',
    summaryTa: 'நகருக்குள் சிறிய சரக்கு. பழைய நகரின் குறுகிய தெருக்களுக்கும் செல்லும்.',
    summaryEn: 'Small loads inside the city, including the narrow streets of the old town.',
    movesTa: ['கடை சரக்கு', 'வீட்டு உபகரணங்கள்', 'ஒரு அறை இடமாற்றம்', 'இணைய விற்பனை பொருட்கள்'],
    movesEn: ['Shop stock', 'Home appliances', 'One room shifting', 'Online order stock'],
  },
  {
    slug: 'long-distance',
    titleTa: 'நீண்ட தூரம்',
    titleEn: 'Long distance',
    summaryTa: 'மதுரையிலிருந்து தமிழ்நாடு மற்றும் அருகிய மாநிலங்கள். ஓட்டுநர், எரிபொருள், அனுமதி ஒரே விலை.',
    summaryEn: 'Madurai to the rest of Tamil Nadu and neighbouring states. Driver, fuel and permits in one price.',
    movesTa: ['முழு வீடு', 'குடோன் மாற்றம்', 'இயந்திரங்கள்', 'வணிக சரக்கு'],
    movesEn: ['A full house', 'Godown relocation', 'Machinery', 'Commercial consignments'],
  },
  {
    slug: 'ecommerce-distribution',
    titleTa: 'மின்னணு வணிக விநியோகம்',
    titleEn: 'E-commerce distribution',
    summaryTa: 'மதுரை மற்றும் சுற்றுவட்டாரத்தில் ஒரே நாளில் பல நிறுத்தங்கள், ஒவ்வொன்றும் எண்ணப்பட்டு ஒப்படைக்கப்படும்.',
    summaryEn: 'Many stops in one day across Madurai and nearby towns, each counted and signed for.',
    movesTa: ['பார்சல் மூட்டைகள்', 'திரும்பப் பெறப்பட்ட பொருட்கள்', 'கடைக்கு விநியோகம்', 'மாதிரி பொருட்கள்'],
    movesEn: ['Parcel bags', 'Return pickups', 'Store replenishment', 'Sample stock'],
  },
];

export function serviceBySlug(slug: string): ServiceCopy | undefined {
  return SERVICES.find((service) => service.slug === slug);
}
