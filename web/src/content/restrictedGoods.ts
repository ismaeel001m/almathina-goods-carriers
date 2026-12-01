export interface Bilingual {
  ta: string;
  en: string;
}

export interface ProhibitedItem extends Bilingual {
  law: string;
  note: Bilingual;
}

/**
 * Tier 1. This is statute, not marketing, so it is versioned code rather than a
 * database row. The server enforces the same list in server/src/lib/goods.ts.
 */
export const NEVER_CARRIED: ProhibitedItem[] = [
  {
    ta: 'போதைப்பொருள் மற்றும் மனோவியக்க மருந்துகள்',
    en: 'Narcotic drugs and psychotropic substances',
    law: 'NDPS Act 1985, s.8(c)',
    note: {
      ta: 'கஞ்சா, சரசு, அபின், ஹெராயின், கோகேன், MDMA, உரிமம் இல்லாத டிராமடால். மருத்துவ அல்லது அறிவியல் உரிமம் இருந்தாலும் நாங்கள் கொண்டு செல்ல மாட்டோம். ஓட்டுநர் மீது தனிப்பட்ட பொறுப்பு வரும்.',
      en: 'Ganja, charas, opium, heroin, cocaine, MDMA, unlicensed tramadol. We do not carry these even for a licensed consignor, because possession is personal for the driver.',
    },
  },
  {
    ta: 'வெடிபொருட்கள்',
    en: 'Explosives',
    law: 'Explosives Act 1884, Explosives Rules 2008',
    note: {
      ta: 'டைனமைட், ஜெலட்டின் குச்சிகள், டெட்டனேட்டர், அளவுக்கு மீறிய பட்டாசு. இதற்கு LE-7 உரிமம் பெற்ற சிறப்பு வாகனம் தேவை, எங்களிடம் இல்லை.',
      en: 'Dynamite, gelatine sticks, detonators and firecrackers in quantity. These need an LE-7 licensed explosive van, which we do not run.',
    },
  },
  {
    ta: 'துப்பாக்கி மற்றும் வெடிமருந்து',
    en: 'Firearms and ammunition',
    law: 'Arms Act 1959',
    note: {
      ta: 'துப்பாக்கி, தோட்டா, வெடிபொருள், பாகங்கள். எந்த உரிமத்திலும் கொண்டு செல்லப்படுவதில்லை.',
      en: 'Guns, cartridges, propellant and parts. Not carried under any licence.',
    },
  },
  {
    ta: 'மொத்த பெட்ரோல், டீசல் மற்றும் கரைப்பான்கள்',
    en: 'Petrol, diesel and solvents in bulk',
    law: 'Petroleum Rules 2002, r.75',
    note: {
      ta: 'டேங்கர் அல்லது பெரிய டிரம்மில் எரிபொருள். இதற்கு Form XI உரிமம் தேவை. வாகனத்தின் சொந்த டேங்க் மட்டுமே அனுமதி; கேன் நிரப்பி வந்தால் சரக்கு என்று கணக்கிடப்படும், மறுக்கப்படும்.',
      en: 'Fuel in tankers or large drums needs a Form XI licence. The only fuel we carry is the fuel in the vehicle own tank. A filled jerry can is cargo and is refused.',
    },
  },
  {
    ta: 'வனவிலங்குகள் மற்றும் அவற்றின் பொருட்கள்',
    en: 'Wildlife and wildlife products',
    law: 'Wild Life (Protection) Act 1972, s.39',
    note: {
      ta: 'விலங்கு, பறவை, ஊர்வன, தந்தம், தோல், கொம்பு. அரசின் சொத்து, கொண்டு செல்ல முடியாது.',
      en: 'Animals, birds, reptiles, ivory, skins and antlers. These are state property and are not carried.',
    },
  },
  {
    ta: 'பழங்காலப் பொருட்கள்',
    en: 'Antiquities and art treasures',
    law: 'Antiquities and Art Treasures Act 1972',
    note: {
      ta: 'சிலைகள், பழைய நாணயங்கள், கையெழுத்துப் பிரதிகள். தொல்லியல் துறை அனுமதி இல்லாமல் மறுக்கப்படும்.',
      en: 'Sculptures, old coins and manuscripts. Refused without an Archaeological Survey permit, which we do not handle.',
    },
  },
  {
    ta: 'அனுமதி இல்லாத மரம், மணல், கருங்கல்',
    en: 'Timber, sand and granite without a permit',
    law: 'Indian Forest Act 1927, Tamil Nadu Forest Act',
    note: {
      ta: 'அனுமதிச் சீட்டு அனுப்புநர் பெயரில் இருக்க வேண்டும், ஏற்றுவதற்கு முன் பார்க்கப்படும்.',
      en: 'A valid transit permit in the consignor name is checked before loading. Without it the load stays on the ground.',
    },
  },
  {
    ta: 'கள்ளச்சரக்கு, கடத்தல் அல்லது திருட்டுப் பொருட்கள்',
    en: 'Counterfeit, smuggled or stolen goods',
    law: 'Trade Marks Act 1999, Customs Act 1962',
    note: {
      ta: 'உரிய ஆவணம் இல்லாத சரக்கு மறுக்கப்படும், தேவைப்பட்டால் போலீஸில் தெரிவிக்கப்படும்.',
      en: 'Any consignment whose ownership documents are missing is refused and, where the law requires it, reported.',
    },
  },
  {
    ta: 'மனித உடல், உறுப்புகள், ரத்தப் பொருட்கள்',
    en: 'Human remains, organs and blood products',
    law: 'Transplantation of Human Organs Act 1994',
    note: {
      ta: 'அதிகாரம் பெற்ற மருத்துவ நடைமுறை இல்லாமல் கொண்டு செல்லப்படுவதில்லை.',
      en: 'Not carried outside an authorised medical protocol.',
    },
  },
  {
    ta: 'ஆபாசப் பொருட்கள்',
    en: 'Obscene or pornographic material',
    law: 'IT Act 2000, s.67',
    note: { ta: 'கொண்டு செல்லப்படுவதில்லை.', en: 'Not carried.' },
  },
  {
    ta: 'ரசாயன, மருத்துவ, மின்னணுக் கழிவுகள்',
    en: 'Chemical, bio-medical and electronic waste',
    law: 'Hazardous and Other Wastes Rules 2016',
    note: {
      ta: 'அதிகாரம் பெற்ற கழிவு நிறுவனங்கள் மட்டுமே இதை எடுத்துச் செல்ல முடியும்.',
      en: 'Only authorised waste operators may move this. A general goods carrier may not.',
    },
  },
  {
    ta: 'கால்நடை மற்றும் கோழி',
    en: 'Livestock and live poultry',
    law: 'Prevention of Cruelty to Animals Act 1960',
    note: {
      ta: 'எங்கள் வாகனங்கள் விலங்குகளுக்காக கட்டப்பட்டவை அல்ல. மறுக்கப்படும்.',
      en: 'Our bodies are not built or permitted for animals. Refused.',
    },
  },
];

export interface DocumentRule extends Bilingual {
  requirement: Bilingual;
}

/** Tier 2. Lawful, but the document is recorded on the booking first. */
export const WITH_DOCUMENTS: DocumentRule[] = [
  {
    ta: 'உரிமம் பெற்ற விநியோகஸ்தரின் மூடப்பட்ட மருந்து இருப்பு',
    en: 'Sealed pharmaceutical stock from a licensed distributor',
    requirement: {
      ta: 'விலைப்பட்டியல் மற்றும் மருந்து உரிமம் எண் சரக்கு பெறுசீட்டில். தடுப்பூசி, இன்சுலின், குளிர் சங்கிலி பொருட்கள் இல்லை, எங்கள் வாகனங்களில் ஃப்ரிட்ஜ் இல்லை.',
      en: 'Invoice and the drug licence number on the goods receipt. No vaccines, insulin or cold chain stock, because none of our vehicles is refrigerated.',
    },
  },
  {
    ta: 'தொழில்துறை மற்றும் மருத்துவ எரிவாயு சிலிண்டர்',
    en: 'Industrial and medical gas cylinders',
    requirement: {
      ta: 'அனுப்புநர் உரிமம், சிலிண்டர் நேராக நிற்க வேண்டும், வால்வு மூடி இருக்க வேண்டும், மூடப்பட்ட உடலில் மற்ற சரக்குடன் வைக்கப்படாது.',
      en: 'Consignor licence, cylinders upright with valves capped and secured, and never inside a closed body with general goods.',
    },
  },
  {
    ta: 'பயன்படுத்திய இயந்திரம் மற்றும் ஸ்கிராப்',
    en: 'Second hand machinery and scrap',
    requirement: {
      ta: 'சரக்கு சட்டப்படி சொந்தமானது என்ற எழுத்துப்பூர்வ உறுதிமொழி, ஏற்றும் போது போட்டோ.',
      en: 'A written declaration that the goods are lawfully owned, plus photographs at loading.',
    },
  },
  {
    ta: 'இறக்குமதி செய்யப்பட்ட பொருட்கள்',
    en: 'Imported goods',
    requirement: {
      ta: 'பில் ஆஃப் என்ட்ரி அல்லது இறக்குமதியாளர் ஆவணம்.',
      en: 'A bill of entry or the importer documents.',
    },
  },
  {
    ta: '₹50,000 க்கு மேல் மதிப்புள்ள சரக்கு',
    en: 'Any consignment above ₹50,000 in value',
    requirement: {
      ta: 'இ-வே பில் எண் மற்றும் சரக்கு பெறுசீட்டில் அறிவிக்கப்பட்ட மதிப்பு.',
      en: 'An e-way bill number and a declared value on the goods receipt.',
    },
  },
  {
    ta: 'காப்பீடு செய்யப்படும் சரக்கு',
    en: 'Anything you want insured',
    requirement: {
      ta: 'ஏற்றுவதற்கு முன் அறிவிக்கப்பட்ட மதிப்பு. காப்பீடு அந்த மதிப்புக்கு மட்டுமே, அதற்கு மேல் இல்லை.',
      en: 'A declared value written down before loading. Insurance covers that value and nothing above it.',
    },
  },
];

/** Tier 3. Lawful, but we restrict it for insurance and traceability reasons. */
export const COMPANY_CONDITIONS: (Bilingual & { detail: Bilingual })[] = [
  {
    ta: 'பணம், நகை, தங்கம், கடிகாரம்',
    en: 'Cash, jewellery, bullion and watches',
    detail: {
      ta: 'கொண்டு செல்லப்படுவதில்லை. நாங்கள் பணப் பாதுகாப்பு சேவை அல்ல, எந்த காப்பீட்டு நிறுவனமும் அதை அப்படி கருதாது.',
      en: 'Not carried. We are not a cash-in-transit service and no insurer treats us as one.',
    },
  },
  {
    ta: 'விலை உயர்ந்த மின்னணு பொருட்கள்',
    en: 'High value electronics',
    detail: {
      ta: 'அறிவிக்கப்பட்ட மதிப்பு இருந்தால் மட்டும். பேக்கிங் நாங்கள் செய்தால் மட்டுமே அதற்கான கட்டணம் பில்லில் சேர்க்கப்படும்.',
      en: 'Only with a declared value, and only with our packing when packing is charged on the invoice.',
    },
  },
  {
    ta: 'கெட்டுப்போகும் பொருட்கள்',
    en: 'Perishables',
    detail: {
      ta: 'அதே நாளில், திறந்த அல்லது காற்றோட்டமான உடலில் மட்டும். எங்களிடம் குளிர் வாகனம் இல்லை.',
      en: 'Same day only, in an open or ventilated body. We have no refrigerated vehicle.',
    },
  },
  {
    ta: 'அதிக எடை',
    en: 'Overloaded vehicles',
    detail: {
      ta: 'வாகனத்தின் திறனுக்கு மேல் இருந்தால் இரண்டு பயணமாக பிரிக்கப்படும் அல்லது பெரிய வாகனம் தேர்வு செய்யப்படும். அதிக எடை காப்பீட்டை செல்லாததாக்கும்.',
      en: 'A load above the rated capacity is split into two trips or moved up a class. Overloading voids the insurance claim.',
    },
  },
];

export const RESTRICTED_INTRO: Bilingual = {
  ta: 'ஒவ்வொரு சரக்கும் ஒரு உறுதிமொழியுடன் தொடங்குகிறது. பெட்டியில் என்ன இருக்கிறது என்று கேட்கிறோம், திறந்து பார்க்கவும் உரிமை உண்டு. இந்தப் பக்கம் எதை ஒருபோதும் கொண்டு செல்ல மாட்டோம், எதை ஆவணத்துடன் மட்டும் கொண்டு செல்வோம், எதை எங்கள் காப்பீட்டுக் காரணத்திற்காக மறுக்கிறோம் என்பதைத் தெரிவிக்கிறது. இது ஒவ்வொரு வாகனத்திற்கும், ஒவ்வொரு வழிக்கும், ஒவ்வொரு வாடிக்கையாளருக்கும் பொருந்தும்.',
  en: 'Every load begins with a declaration. We ask what is in the boxes and we are entitled to look inside. This page sets out what we will never carry, what we carry with documents, and what we restrict for insurance reasons. It applies to every vehicle, every route and every customer, and it forms part of our freight terms.',
};

export const RIGHT_TO_REFUSE: Bilingual = {
  ta: 'உள்ளே என்ன இருக்கிறது என்று கேட்கலாம், பெட்டியைத் திறக்கலாம், போட்டோ எடுக்கலாம், சரக்கை மறுக்கலாம். ஏற்றிய பிறகு தடை செய்யப்பட்ட பொருள் கண்டால் வாகனம் நிறுத்தப்படும், பாதுகாப்பான இடத்தில் இறக்கப்படும், அனுப்புநருக்கும் போலீஸுக்கும் தெரிவிக்கப்படும், நடந்தது பதிவு செய்யப்படும். தவறான உறுதிமொழியால் ஏற்படும் இழப்பு, வாகன நிறுத்தக் கட்டணம், சட்டச் செலவு ஆகியவை அனுப்புநர் பொறுப்பு. இந்தப் பக்கம் Carriage by Road Act, 2007 இன் கீழ் எங்கள் உரிமைகளைக் குறைக்காது.',
  en: 'We may ask what is inside, open a carton, photograph the load and refuse it. If a prohibited item is found after loading, we stop the vehicle, unload it at the nearest safe place, inform the consignor and the police, and record what happened. The consignor is responsible for the loss, detention charges and legal costs that follow from a false or incomplete declaration, and for any damage to our vehicle. Nothing on this page reduces our rights under the Carriage by Road Act, 2007.',
};

export const DECLARATION: Bilingual = {
  ta: 'இந்த முன்பதிவில் உள்ள பொருட்கள் தடை செய்யப்பட்டவை அல்ல என்றும், விவரம், அளவு, மதிப்பு அனைத்தும் உண்மை என்றும், சட்டப்படி தேவையான அனைத்து ஆவணங்களும் என்னிடம் உள்ளன என்றும் உறுதி அளிக்கிறேன்.',
  en: 'I declare that the goods listed in this booking are not prohibited goods, that the description, quantity and declared value are true, and that I hold every document required for their lawful transport.',
};

export const DECLARATION_NOTE: Bilingual = {
  ta: 'இது Carriage by Road Act, 2007 பிரிவு 8 இன் கீழ் தேவையான சரக்கு அனுப்பும் குறிப்பின் உறுதிமொழி. முன்பதிவு நேரம், ஏற்றுக்கொள்ளப்பட்ட விதிமுறை பதிப்பு மற்றும் முன்பதிவு எண்ணுடன் பதிவு செய்யப்பட்டு, மூன்று பிரதிகளில் வழங்கப்படும் சரக்கு பெறுசீட்டில் அச்சிடப்படும்.',
  en: 'This is the goods forwarding note declaration required by section 8 of the Carriage by Road Act, 2007. It is stored with the time, the version of these terms accepted and the booking reference, and printed on the goods receipt, which is issued in triplicate under section 9.',
};
