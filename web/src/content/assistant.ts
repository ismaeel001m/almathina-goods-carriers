import type { Bilingual } from './restrictedGoods';

/**
 * Every answer here restates something published on this site: the rate card,
 * the goods list in code, the terms, or the tracking rules. Nothing is invented,
 * and nothing is quoted that the owner has not set. When no topic matches, the
 * assistant says so and points at the phone instead of guessing.
 */
export interface AssistantTopic {
  id: string;
  label: Bilingual;
  keywords: string[];
  answer: Bilingual;
  link?: { to: string; label: Bilingual };
}

export const ASSISTANT_TOPICS: AssistantTopic[] = [
  {
    id: 'price',
    label: { ta: 'கட்டணம் எப்படி கணக்கிடப்படுகிறது?', en: 'How is the price worked out?' },
    keywords: ['price', 'rate', 'cost', 'fare', 'charge', 'amount', 'கட்டணம்', 'விலை', 'செலவு', 'ரேட்'],
    answer: {
      ta: 'வாகனம், எடை, தூரம் ஆகியவற்றின் அடிப்படையில் கணக்கிடப்படுகிறது. தளம் வழங்கும் மதிப்பீடு வழக்கமான வேலைநேரத்திற்கானது. இரவு, ஞாயிறு, அல்லது கூடுதல் காத்திருப்பு இருந்தால் உரிமையாளர் முன்பே சொல்லிவிடுவார். எரிபொருள் கட்டணம் தனியாக இல்லை.',
      en: 'By vehicle, weight and distance. The estimate on this site is for normal working hours. If the job falls at night, on a Sunday, or needs extra waiting, the owner tells you before confirming. There is no separate fuel surcharge.',
    },
  },
  {
    id: 'coverage',
    label: { ta: 'எங்கெல்லாம் சேவை?', en: 'Where do you go?' },
    keywords: ['where', 'area', 'city', 'district', 'coverage', 'deliver', 'எங்க', 'ஊர்', 'மாவட்டம்', 'எல்லை'],
    answer: {
      ta: 'மதுரையில் இருந்து தமிழ்நாடு முழுவதும், மற்றும் அண்டை மாநிலங்களுக்கும். புறப்படும் ஊரை பின்கோட் மூலம் உறுதி செய்கிறோம். உங்கள் ஊர் பட்டியலில் இல்லை என்று தோன்றினால் போனில் கேளுங்கள்.',
      en: 'From Madurai across Tamil Nadu and into the neighbouring states. The pickup town is confirmed from the pincode you enter. If your town does not look covered, call and ask rather than assume.',
    },
    link: { to: '/services', label: { ta: 'சேவைகள்', en: 'Services' } },
  },
  {
    id: 'vehicle',
    label: { ta: 'எந்த வாகனம் தேவை?', en: 'Which vehicle do I need?' },
    keywords: ['vehicle', 'truck', 'lorry', 'ace', 'dost', '407', 'capacity', 'kg', 'வாகனம்', 'லாரி', 'எடை'],
    answer: {
      ta: 'சிறு சரக்கு: Super Carry அல்லது Ace. நடுத்தரம்: Dost. பெரியது: 407, திறந்த அல்லது மூடிய உடல். 2,500 கிலோ வரை 407 போதும். அதற்கு மேல் இருந்தால் போனில் பேசி இரண்டு வாகனம் அல்லது பெரிய வாகனம் ஏற்பாடு செய்வோம்.',
      en: 'Small loads: Super Carry or Ace. Medium: Dost. Larger: a 407, open or covered body. Up to 2,500 kg a 407 is enough. Above that, call and we arrange two vehicles or a larger one.',
    },
    link: { to: '/fleet', label: { ta: 'வாகனங்கள்', en: 'Fleet' } },
  },
  {
    id: 'restricted',
    label: { ta: 'என்ன சரக்கு எடுக்க முடியாது?', en: 'What will you not carry?' },
    keywords: ['restricted', 'not allowed', 'prohibited', 'banned', 'gas', 'explosive', 'தடை', 'வேண்டாம்', 'எரிவாயு'],
    answer: {
      ta: 'வெடிபொருள், எரியும் திரவம், எரிவாயு சிலிண்டர், போதைப்பொருள், கள்ளச்சாராயம், விலங்கு, மனித எச்சம், மற்றும் சட்டத்திற்கு புறம்பான எதுவும் எடுக்கப்படாது. சந்தேகம் இருந்தால் முன்பே கேளுங்கள்.',
      en: 'No explosives, flammable liquids, gas cylinders, narcotics, illicit liquor, live animals, human waste, or anything unlawful. If you are unsure about an item, ask before booking.',
    },
    link: { to: '/terms', label: { ta: 'விதிமுறைகள்', en: 'Terms' } },
  },
  {
    id: 'track',
    label: { ta: 'என் சரக்கு எங்கே?', en: 'Where is my consignment?' },
    keywords: ['track', 'status', 'where is', 'delivery status', 'டிராக்', 'நிலை', 'எங்கே'],
    answer: {
      ta: 'முன்பதிவு எண்ணை வைத்து நிலை பக்கத்தில் பார்க்கலாம். ஒவ்வொரு மாற்றமும் நேரத்துடன் பதிவாகும். உரிமையாளர் உறுதி செய்த பிறகுதான் வேலை தொடங்கும், அதுவரை நிலை காலியாக இருக்கும்.',
      en: 'Use the booking number on the tracking page. Every change is stamped with its time. A job starts only after the owner confirms it, so nothing shows until then.',
    },
    link: { to: '/track', label: { ta: 'நிலை பார்க்க', en: 'Track a booking' } },
  },
  {
    id: 'advance',
    label: { ta: 'முன்பணம் எவ்வளவு?', en: 'How much advance?' },
    keywords: ['advance', 'payment', 'pay', 'online', 'upi', 'card', 'முன்பணம்', 'பணம்', 'கட்டணம் செலுத்த'],
    answer: {
      ta: 'மொத்தத் தொகையில் இருபது சதவீதம் முன்பணம், மீதி பொருள் சேரும் இடத்தில். இணையக் கட்டணம் இயக்கப்பட்டிருந்தால் அந்த முன்பணத்தை இங்கேயே செலுத்தலாம், இல்லையெனில் போனில் செலுத்தலாம். முன்பணம் செலுத்தியதும் முன்பதிவில் பதிவாகும்.',
      en: 'Twenty percent of the total in advance, the balance on delivery. Where online payment is switched on you can pay that advance here; otherwise it is paid by phone. Either way it is recorded against the booking.',
    },
    link: { to: '/refunds', label: { ta: 'திரும்பப் பெறுதல்', en: 'Refunds' } },
  },
  {
    id: 'cancel',
    label: { ta: 'முன்பதிவை ரத்து செய்யலாமா?', en: 'Can I cancel?' },
    keywords: ['cancel', 'cancellation', 'refund', 'cancel booking', 'ரத்து', 'திரும்ப'],
    answer: {
      ta: 'வாகனம் புறப்படும் முன் ரத்து செய்தால் முன்பணம் முழுமையாக திரும்பும். புறப்பட்ட பிறகு, சென்ற தூரத்திற்கான கட்டணம் பிடித்தம் செய்யப்படும். ரத்தை போனில் சொல்லி உறுதி செய்யுங்கள்.',
      en: 'Cancel before the vehicle leaves and the advance is returned in full. After it has left, the distance already run is deducted. Confirm a cancellation by phone so it is logged.',
    },
    link: { to: '/refunds', label: { ta: 'திரும்பப் பெறுதல்', en: 'Refunds' } },
  },
  {
    id: 'bill',
    label: { ta: 'பில் மற்றும் ஜிஎஸ்டி?', en: 'Bill and GST?' },
    keywords: ['bill', 'invoice', 'gst', 'receipt', 'payslip', 'பில்', 'ஜிஎஸ்டி', 'ரசீது'],
    answer: {
      ta: 'ஒவ்வொரு வேலைக்கும் எண்ணிடப்பட்ட பில் தரப்படும். ஜிஎஸ்டி பதிவு எண்ணை முன்பதிவின் போதே கொடுத்தால் பில் அதன் பெயரில் வரும். பில் தேவைப்பட்டால் போனில் அல்லது வாட்ஸ்அப்பில் கேளுங்கள், அனுப்பி வைக்கப்படும்.',
      en: 'Every job gets a numbered bill. Give your GSTIN at booking and the bill is raised in that name. Ask on the phone or WhatsApp and a copy is sent to you.',
    },
  },
  {
    id: 'packing',
    label: { ta: 'பேக்கிங் செய்வீர்களா?', en: 'Do you pack?' },
    keywords: ['pack', 'packing', 'bubble', 'wrap', 'பேக்', 'பொதி'],
    answer: {
      ta: 'பொருளை சரியாக பேக் செய்வது அனுப்புபவரின் பொறுப்பு. பேக்கிங் தேவைப்பட்டால் முன்பே சொன்னால் ஏற்பாடு செய்யலாம், ஆனால் அது தனிக் கட்டணம்.',
      en: 'Safe packing is the consignor\'s responsibility. If you need packing done, tell us when booking and we arrange it, at a separate charge.',
    },
  },
  {
    id: 'insurance',
    label: { ta: 'காப்பீடு உண்டா?', en: 'Is insurance available?' },
    keywords: ['insure', 'insurance', 'damage', 'lost', 'claim', 'காப்பீடு', 'சேதம்', 'இழப்பு'],
    answer: {
      ta: 'முன்பதிவின் போது காப்பீட்டைத் தேர்ந்தெடுக்கலாம். அதன் கட்டணம் மதிப்பீட்டில் சேர்க்கப்படும். எதையும் உறுதியாக வைத்துக் கொள்ள வேண்டும் என்றால் முன்பே சொல்லுங்கள்.',
      en: 'Insurance can be chosen when booking and its charge appears in the estimate. Say so at booking if the consignment must be declared.',
    },
  },
  {
    id: 'contact',
    label: { ta: 'எப்போது அழைக்கலாம்?', en: 'When can I call?' },
    keywords: ['call', 'phone', 'contact', 'hours', 'open', 'whatsapp', 'அழை', 'நேரம்', 'தொடர்பு'],
    answer: {
      ta: 'காலை ஏழு முதல் இரவு ஒன்பது வரை இரண்டு எண்களிலும் அழைக்கலாம். வேலை நேரத்திற்கு வெளியே புறப்பட வேண்டும் என்றால் முன்பே சொல்லுங்கள்.',
      en: 'Both numbers are answered from seven in the morning to nine at night. If a job must leave outside those hours, tell us in advance.',
    },
    link: { to: '/contact', label: { ta: 'தொடர்பு', en: 'Contact' } },
  },
  {
    id: 'spam',
    label: { ta: 'என் முன்பதிவு காணவில்லை', en: 'My booking has disappeared' },
    keywords: ['disappeared', 'not found', 'missing', 'deleted', 'spam', 'காணவில்லை', 'நீக்க'],
    answer: {
      ta: 'தவறான அல்லது போலியான விவரங்கள் இருந்தால் உரிமையாளர் முன்பதிவை நீக்கலாம். நீங்கள் கொடுத்த எண் அல்லது மின்னஞ்சல் உண்மையானதாகத் தெரிந்தால் அப்போது வாட்ஸ்அப் அல்லது மின்னஞ்சலில் தகவல் செல்லும். நீக்கம் தவறாக இருந்ததாக நினைத்தால் போனில் சொன்னால் மீண்டும் கொண்டு வரப்படும்.',
      en: 'If the details are wrong or fake the owner can remove the booking. Where the number or email you gave looks genuine, you are told by WhatsApp or email when that happens. If the removal was a mistake, call and it is restored.',
    },
  },
];

export const ASSISTANT_FALLBACK: Bilingual = {
  ta: 'இந்தக் கேள்விக்கு என்னிடம் பதில் இல்லை. நேரடியாக அழைப்பதே விரைவு: 97900 51777 அல்லது 91597 08500.',
  en: 'I do not have an answer for that one. Calling is faster: 97900 51777 or 91597 08500.',
};

function normalise(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

export function matchTopic(question: string): AssistantTopic | null {
  const text = normalise(question);
  if (!text) return null;

  let best: AssistantTopic | null = null;
  let bestScore = 0;

  for (const topic of ASSISTANT_TOPICS) {
    let score = 0;
    for (const keyword of topic.keywords) {
      const needle = normalise(keyword);
      if (needle && text.includes(needle)) score += needle.includes(' ') ? 3 : 2;
    }
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : null;
}
