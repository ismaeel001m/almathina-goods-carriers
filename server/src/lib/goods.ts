import type { GoodsCategory } from '../repo/types.js';

export interface GoodsRule {
  labelEn: string;
  labelTa: string;
  law: string;
  note: string;
}

/** Tier 1: refused without exception, whatever the consignor holds. */
export const NEVER_CARRIED: Partial<Record<GoodsCategory, GoodsRule>> = {
  narcotics: {
    labelEn: 'Narcotic drugs and psychotropic substances',
    labelTa: 'போதைப்பொருள் மற்றும் மனோவியக்க மருந்துகள்',
    law: 'NDPS Act 1985, s.8(c)',
    note: 'Prohibited for transport except under a medical or scientific licence. We never carry it, even with papers.',
  },
  explosives: {
    labelEn: 'Explosives and detonators',
    labelTa: 'வெடிபொருட்கள்',
    law: 'Explosives Act 1884, Explosives Rules 2008',
    note: 'Requires a licensed explosive van. None of our vehicles is one.',
  },
  firearms: {
    labelEn: 'Firearms and ammunition',
    labelTa: 'துப்பாக்கி மற்றும் வெடிமருந்து',
    law: 'Arms Act 1959',
    note: 'Not carried under any licence.',
  },
  petroleum_bulk: {
    labelEn: 'Petrol, diesel and solvents in bulk',
    labelTa: 'பெட்ரோல், டீசல், கரைப்பான்கள்',
    law: 'Petroleum Rules 2002, r.75',
    note: 'Bulk road transport needs a Form XI licence. A jerry can of fuel is cargo and is refused.',
  },
  wildlife: {
    labelEn: 'Wildlife and wildlife products',
    labelTa: 'வனவிலங்குகள் மற்றும் அவற்றின் பொருட்கள்',
    law: 'Wild Life (Protection) Act 1972, s.39',
    note: 'Live animals, birds, ivory, skins and trophies are refused.',
  },
  antiquities: {
    labelEn: 'Antiquities and art treasures',
    labelTa: 'பழங்காலப் பொருட்கள்',
    law: 'Antiquities and Art Treasures Act 1972',
    note: 'Carried only with the Archaeological Survey permit, which we do not handle.',
  },
  forest_produce: {
    labelEn: 'Timber, sand and granite without a transit permit',
    labelTa: 'அனுமதி இல்லாத மரம், மணல், கருங்கல்',
    law: 'Indian Forest Act 1927, Tamil Nadu Forest Act',
    note: 'A valid transit permit in the consignor name is required before loading.',
  },
  counterfeit: {
    labelEn: 'Counterfeit, smuggled or stolen goods',
    labelTa: 'கள்ளச்சரக்கு, கடத்தல் அல்லது திருட்டுப் பொருட்கள்',
    law: 'Trade Marks Act 1999, Customs Act 1962',
    note: 'Any consignment without documents showing lawful ownership is refused and reported.',
  },
  human_remains: {
    labelEn: 'Human remains, organs and blood products',
    labelTa: 'மனித உடல், உறுப்புகள், ரத்தப் பொருட்கள்',
    law: 'Transplantation of Human Organs Act 1994',
    note: 'Not carried outside an authorised medical protocol.',
  },
  obscene: {
    labelEn: 'Obscene or pornographic material',
    labelTa: 'ஆபாசப் பொருட்கள்',
    law: 'IT Act 2000, s.67',
    note: 'Not carried.',
  },
  hazardous_waste: {
    labelEn: 'Chemical, bio-medical and electronic waste',
    labelTa: 'ரசாயன, மருத்துவ, மின்னணுக் கழிவுகள்',
    law: 'Hazardous and Other Wastes Rules 2016',
    note: 'Handled only by authorised waste operators, not by a general goods carrier.',
  },
  livestock: {
    labelEn: 'Livestock and live poultry',
    labelTa: 'கால்நடை மற்றும் கோழி',
    law: 'Prevention of Cruelty to Animals Act 1960',
    note: 'Our bodies are not built or permitted for animals. Refused.',
  },
};

/** Tier 2: lawful, but the booking needs a document recorded first. */
export interface TierTwoRule {
  requires: string[];
  labelEn: string;
  labelTa: string;
}

export const TIER_TWO: Partial<Record<GoodsCategory, TierTwoRule>> = {
  pharma: {
    requires: ['drugLicenceNo'],
    labelEn: 'Sealed pharmaceutical stock from a licensed distributor',
    labelTa: 'உரிமம் பெற்ற விநியோகஸ்தரின் மூடப்பட்ட மருந்து இருப்பு',
  },
  industrial: {
    requires: ['licenceRef'],
    labelEn: 'Industrial and medical gas cylinders',
    labelTa: 'தொழில்துறை மற்றும் மருத்துவ எரிவாயு சிலிண்டர்கள்',
  },
  machinery: {
    requires: [],
    labelEn: 'Machinery and second hand equipment',
    labelTa: 'இயந்திரங்கள் மற்றும் பயன்படுத்திய உபகரணங்கள்',
  },
  e_waste: {
    requires: ['licenceRef'],
    labelEn: 'Electronic waste and used batteries',
    labelTa: 'மின்னணுக் கழிவு மற்றும் பயன்படுத்திய பேட்டரிகள்',
  },
};

export function isNeverCarried(category: GoodsCategory): boolean {
  return Boolean(NEVER_CARRIED[category]);
}
