import type { Bilingual } from './restrictedGoods';

/**
 * Every answer here restates something published on this site: the rate card,
 * the goods list in code, the terms, or the tracking rules. Nothing is invented,
 * and nothing is quoted that the owner has not set. A question that matches
 * nothing gets a short list of nearby topics first; the phone number appears
 * only when the visitor asks for a person or misses twice in a row.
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
    keywords: [
      'price',
      'rate',
      'cost',
      'fare',
      'charge',
      'amount',
      'how much',
      'rate for',
      'price for',
      'cost for',
      'estimate',
      'quote',
      'quotation',
      'கட்டணம்',
      'விலை',
      'செலவு',
      'ரேட்',
      'எவ்வளவு',
      'மதிப்பீடு',
      'கணக்கு',
    ],
    answer: {
      ta: 'வாகனம், எடை, தூரம் ஆகியவற்றின் அடிப்படையில் கணக்கிடப்படுகிறது. தளம் வழங்கும் மதிப்பீடு வழக்கமான வேலைநேரத்திற்கானது. இரவு, ஞாயிறு, அல்லது கூடுதல் காத்திருப்பு இருந்தால் உரிமையாளர் முன்பே சொல்லிவிடுவார். எரிபொருள் கட்டணம் தனியாக இல்லை.',
      en: 'By vehicle, weight and distance. The estimate on this site is for normal working hours. If the job falls at night, on a Sunday, or needs extra waiting, the owner tells you before confirming. There is no separate fuel surcharge.',
    },
  },
  {
    id: 'coverage',
    label: { ta: 'எங்கெல்லாம் சேவை?', en: 'Where do you go?' },
    keywords: [
      'where',
      'area',
      'city',
      'district',
      'coverage',
      'deliver',
      'interstate',
      'other state',
      'chennai',
      'coimbatore',
      'bangalore',
      'bengaluru',
      'kerala',
      'karnataka',
      'andhra',
      'எங்க',
      'ஊர்',
      'மாவட்டம்',
      'எல்லை',
      'எங்கெல்லாம்',
      'சென்னை',
      'கோவை',
      'பெங்களூரு',
      'வெளியூர்',
      'மாநிலம்',
    ],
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
    keywords: [
      'advance',
      'payment',
      'pay',
      'online',
      'upi',
      'gpay',
      'phonepe',
      'card',
      'cash',
      'how to pay',
      'முன்பணம்',
      'பணம்',
      'கட்டணம் செலுத்த',
      'கேஷ்',
    ],
    answer: {
      ta: 'மொத்தத் தொகையில் இருபது சதவீதம் முன்பணம், மீதி பொருள் சேரும் இடத்தில். இணையக் கட்டணம் இயக்கப்பட்டிருந்தால் அந்த முன்பணத்தை இங்கேயே செலுத்தலாம், இல்லையெனில் போனில் செலுத்தலாம். முன்பணம் செலுத்தியதும் முன்பதிவில் பதிவாகும்.',
      en: 'Twenty percent of the total in advance, the balance on delivery. Where online payment is switched on you can pay that advance here; otherwise it is paid by phone. Either way it is recorded against the booking.',
    },
    link: { to: '/refunds', label: { ta: 'திரும்பப் பெறுதல்', en: 'Refunds' } },
  },
  {
    id: 'cancel',
    label: { ta: 'முன்பதிவை ரத்து செய்யலாமா?', en: 'Can I cancel?' },
    keywords: ['cancel', 'cancellation', 'refund', 'cancel booking', 'after booking', 'ரத்து', 'திரும்ப'],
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
    keywords: ['call', 'phone', 'contact', 'hours', 'open', 'whatsapp', 'அழை', 'அழைக்கலாம்', 'எப்போது அழைக்கலாம்', 'நேரம்', 'தொடர்பு'],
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
  {
    id: 'booking',
    label: { ta: 'முன்பதிவு எப்படி செய்வது?', en: 'How do I book?' },
    keywords: ['book', 'booking', 'reserve', 'how do i book', 'முன்பதிவு', 'பதிவு', 'புக்'],
    answer: {
      ta: 'நான்கு படிகளில் விலையை கணக்கிடுங்கள்: வழி, எடை, வாகனம், தொடர்பு. முடிவில் முன்பதிவு எண் கிடைக்கும், ஓட்டுநர் நேரத்தை உரிமையாளர் உறுதி செய்வார். அந்த எண்ணை வைத்தே நிலையை பார்க்கலாம்.',
      en: 'Work through the four step estimate: route, weight, vehicle and contact. You get a booking number at the end and the owner confirms the driver time. That number is what the tracking page asks for.',
    },
    link: { to: '/quote', label: { ta: 'விலை கணக்கிடு', en: 'Estimate the job' } },
  },
  {
    id: 'timing',
    label: { ta: 'எப்போது வாகனம் வரும்?', en: 'When will the vehicle come?' },
    keywords: ['same day', 'today', 'tomorrow', 'urgent', 'how long', 'how soon', 'when will', 'date', 'இன்று', 'நாளை', 'அவசர', 'எப்போது', 'எப்போது வரும்', 'எத்தனை நேரம்', 'தேதி'],
    answer: {
      ta: 'மதுரை நகருக்குள் பெரும்பாலும் அதே நாளில் முடியும்; காலையில் அழைத்தால் மதியம் முன்பு வாகனம் வரும். வெளியூர் வேலைக்கு தேதியை முன்பே சொல்லுங்கள், உரிமையாளர் நேரத்தை உறுதி செய்வார்.',
      en: 'Inside Madurai usually the same day: a morning call normally gets a vehicle before noon. For another town give the date when you book and the owner confirms the time.',
    },
  },
  {
    id: 'loading',
    label: { ta: 'ஏற்ற இறக்க உதவி உண்டா?', en: 'Do you help with loading?' },
    keywords: ['loading', 'load', 'loads', 'unload', 'unloading', 'labour', 'labor', 'workers', 'helpers', 'detention', 'ஏற்ற', 'இறக்க', 'ஆள்', 'கூலி', 'காத்திருப்பு'],
    answer: {
      ta: 'ஏற்றும் உதவி தேவைப்பட்டால் முன்பதிவின் போதே சொல்லுங்கள்; இரண்டு ஆட்கள் ஏற்பாடு செய்யப்படும், அது தனிக் கட்டணம். இறக்க இரண்டு மணி நேரம் இலவசம், அதற்கு மேல் மணிக்கு ₹500 காத்திருப்புக் கட்டணம்.',
      en: 'Say at booking if you want loading help: two people are arranged and it is charged separately. Unloading gets two free hours, after that detention is ₹500 an hour.',
    },
  },
  {
    id: 'documents',
    label: { ta: 'என்ன ஆவணங்கள் தேவை?', en: 'What papers are needed?' },
    keywords: ['eway', 'e way', 'documents', 'document', 'papers', 'gstin', 'declaration', 'goods receipt', 'ஆவணம்', 'ஆவணங்கள்', 'இ வே', 'ரசீது', 'அறிவிப்பு'],
    answer: {
      ta: '₹50,000க்கு மேல் மதிப்புள்ள சரக்குக்கு இ-வே பில் எண் கட்டாயம்; இல்லையெனில் சரக்கு ஏற்றப்படாது. ஒவ்வொரு வேலைக்கும் மூன்று பிரதி சரக்கு பெறுசீட்டு தரப்படும்; அதில் விவரம், எண்ணிக்கை மற்றும் அறிவித்த மதிப்பு இருக்கும். காப்பீட்டு மதிப்பை ஏற்றும் முன்பே எழுதிக் கொடுக்க வேண்டும்.',
      en: 'Above ₹50,000 in value an e-way bill number is required; without it the load is not picked up. Every job gets a goods receipt in triplicate carrying the description, quantity and declared value. An insured value has to be written down before loading.',
    },
    link: { to: '/restricted-goods', label: { ta: 'சரக்கு விதிகள்', en: 'Goods rules' } },
  },
  {
    id: 'shifting',
    label: { ta: 'வீடு இடமாற்றம் செய்வீர்களா?', en: 'Do you shift a house?' },
    keywords: ['house', 'home', 'shift', 'shifting', 'move', 'moving', 'relocation', 'office', 'godown', 'gym', 'fridge', 'sofa', 'bed', 'washing machine', 'வீடு', 'இடமாற்றம்', 'அலுவலகம்', 'குடோன்', 'ஜிம்', 'சோபா', 'பிரிட்ஜ்'],
    answer: {
      ta: 'வீடு, அலுவலகம், குடோன், ஜிம் என நான்கு வகை இடமாற்றம் உண்டு. ஒரு அறை முதல் மூன்று அறை வரை பேக்கிங், ஏற்றுதல், இறக்குதல் மற்றும் சரியான இடத்தில் வைப்பது வரை. அலுவலக வேலை வேலை நேரம் முடிந்த பிறகு அல்லது விடுமுறை நாளில் செய்யப்படும்.',
      en: 'House, office, godown and gym shifting. One room to three bedrooms includes packing, loading, unloading and placing things in the right room. Office work is done after working hours or on a holiday.',
    },
    link: { to: '/services', label: { ta: 'சேவைகள்', en: 'Services' } },
  },
  {
    id: 'coldChain',
    label: { ta: 'குளிர்பதன வாகனம் உண்டா?', en: 'Is there a refrigerated vehicle?' },
    keywords: ['refrigerated', 'refrigerator truck', 'frozen', 'cold chain', 'perishable', 'milk', 'ice cream', 'குளிர்பதன', 'குளிர்பதன வாகனம்', 'ஐஸ்', 'பால்'],
    answer: {
      ta: 'குளிர்பதன வாகனம் எங்களிடம் இல்லை. கெட்டுப்போகும் பொருள் அதே நாளில், திறந்த அல்லது காற்றோட்டமான உடலில் மட்டுமே அனுப்பப்படும்.',
      en: 'There is no refrigerated vehicle. Perishable goods travel the same day only, in an open or ventilated body.',
    },
    link: { to: '/restricted-goods', label: { ta: 'சரக்கு விதிகள்', en: 'Goods rules' } },
  },
  {
    id: 'twoWheeler',
    label: { ta: 'பைக் எடுத்துச் செல்வீர்களா?', en: 'Can you move a two wheeler?' },
    keywords: ['bike', 'two wheeler', 'twowheeler', 'scooter', 'motorcycle', 'car transport', 'பைக்', 'இருசக்கர', 'ஸ்கூட்டர்'],
    answer: {
      ta: 'இருசக்கர வாகனம் பார்ட் லோடு அல்லது மினி டிரக்கில் ஏற்றப்படும்; முன்பதிவின் போதே சொன்னால் அதற்கேற்ற வாகனம் தேர்ந்தெடுக்கப்படும்.',
      en: 'A two wheeler travels as a part load or in the mini truck. Say so at booking and the right vehicle is chosen for it.',
    },
    link: { to: '/services/part-load', label: { ta: 'பார்ட் லோடு', en: 'Part load' } },
  },
  {
    id: 'overload',
    label: { ta: 'எடை அதிகமாக இருந்தால்?', en: 'What if the load is heavy?' },
    keywords: ['overload', 'too heavy', 'above capacity', 'ton', 'tons', '2500 kg', 'அதிக எடை', 'அதிகமான எடை'],
    answer: {
      ta: 'வாகனத்தின் அனுமதிக்கப்பட்ட எடைக்கு மேல் ஏற்றப்படாது; அதிகமானால் இரண்டு பயணமாக பிரிக்கப்படும் அல்லது பெரிய வாகனம் தேர்ந்தெடுக்கப்படும். அதிக எடை ஏற்றினால் காப்பீட்டு கோரிக்கை செல்லாது.',
      en: 'Nothing goes above the vehicle rated capacity. A heavier load is split into two trips or moved to a larger vehicle. Overloading voids an insurance claim.',
    },
    link: { to: '/fleet', label: { ta: 'வாகனங்கள்', en: 'Fleet' } },
  },
  {
    id: 'shortage',
    label: { ta: 'பொருள் குறைவாக வந்தால்?', en: 'What if an item is missing?' },
    keywords: ['short', 'shortage', 'missing item', 'item missing', 'item is missing', 'missing at delivery', 'fewer items', 'குறைவு', 'குறைவாக', 'பொருள் காணவில்லை', 'எண்ணிக்கை'],
    answer: {
      ta: 'ஏற்றும் போது பொருட்கள் பட்டியலுடன் எண்ணப்படும். ஒப்படைக்கும் போது குறைவு தெரிந்தால் உடனே சொல்லுங்கள்; சரக்கு பெறுசீட்டு மற்றும் ஏற்றும் போட்டோக்களுடன் பார்க்கப்படும்.',
      en: 'Goods are counted against a list at loading. If something is short at delivery, say so then: it is checked against the goods receipt and the loading photographs.',
    },
  },
  {
    id: 'about',
    label: { ta: 'நிறுவனம் பற்றி', en: 'About the company' },
    keywords: ['about', 'company', 'who are you', 'experience', 'years', 'owner', 'நிறுவனம்', 'ஆண்டு', 'யார்', 'உங்களை பற்றி'],
    answer: {
      ta: 'அல்மாதினா குட்ஸ் கேரியர்ஸ், மதுரையைச் சேர்ந்தது. சொந்தப் பெயரில் ஆறு வாகனங்கள்: ஒரு Super Carry, ஒரு Ace, ஒரு Dost, இரண்டு 407 மற்றும் ஒரு LCV. வாகனத்தை நீங்கள் தேர்ந்தெடுக்கலாம், அல்லது எடையைச் சொன்னால் நாங்கள் பரிந்துரைப்போம்.',
      en: 'Almathina Goods Carriers is based in Madurai. Six vehicles are in our own name: a Super Carry, an Ace, a Dost, two 407s and an LCV. Choose the vehicle yourself, or tell us the weight and we recommend one.',
    },
    link: { to: '/about', label: { ta: 'எங்களை பற்றி', en: 'About us' } },
  },
  {
    id: 'privacy',
    label: { ta: 'என் தகவல் எங்கே சேமிக்கப்படுகிறது?', en: 'What data do you keep?' },
    keywords: ['privacy', 'data', 'personal information', 'my details', 'delete my', 'அந்தரங்கம்', 'தனித் தகவல்', 'என் தகவல்', 'தகவல் சேமிக்கப்படுகிறது', 'தகவல்'],
    answer: {
      ta: 'பெயர், கைபேசி, மின்னஞ்சல், முகவரிகள், சரக்கு விவரம் மற்றும் எடை, பில் விவரம், GSTIN, ஏற்றும் மற்றும் ஒப்படைப்பு போட்டோக்கள் மட்டுமே சேமிக்கப்படும். பில் மற்றும் பயணப் பதிவுகள் எட்டு ஆண்டுகள், போட்டோக்கள் இரண்டு ஆண்டுகள், முன்பதிவாகாத விசாரணை ஒரு ஆண்டு.',
      en: 'Only your name, mobile, email, addresses, goods description and weight, invoice details, GSTIN, loading and delivery photographs are stored. Invoices and trip records stay eight years, photographs two years, and an enquiry that did not become a booking one year.',
    },
    link: { to: '/privacy', label: { ta: 'தனியுரிமை', en: 'Privacy' } },
  },
];

/** Shown when nothing matches. No phone number here: the visitor picks a nearby topic first. */
export const ASSISTANT_FALLBACK: Bilingual = {
  ta: 'இந்தக் கேள்விக்கான பதில் என்னிடம் நேரடியாக இல்லை. கட்டணம், வாகனம், சேவை பகுதி, முன்பதிவு, ஆவணங்கள், முன்பணம், ரத்து, பேக்கிங், ஏற்றுதல், நேரம் பற்றி கேட்கலாம். கீழே உள்ள தலைப்புகளில் ஒன்றை தேர்ந்தெடுங்கள்.',
  en: 'I could not match that one to what the owner has published. I can answer on price, vehicles, coverage, booking, documents, the advance, cancellation, packing, loading and timings. Pick a topic below.',
};

/** Offered only when the visitor asks for a person, or misses twice in a row. */
export const ASSISTANT_ESCALATE: Bilingual = {
  ta: 'இதற்கு ஒரு நபரிடம் கேட்பதே சரி. நேரடியாக அழைக்கலாம்: 97900 51777 அல்லது 91597 08500, காலை ஏழு முதல் இரவு ஒன்பது வரை.',
  en: 'That one needs a person. Call 97900 51777 or 91597 08500, seven in the morning to nine at night.',
};

function normalise(value: string): string {
  // \p{M} keeps Tamil vowel signs: without it "பேக்" and "பைக்" collapse to the same word.
  return value.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

/** Whole words only, so "rate" is not found inside "refrigerated". */
function containsWord(text: string, needle: string): boolean {
  return ` ${text} `.includes(` ${needle} `);
}

/** Nearby topics for a question that did not match, by shared words. */
export function suggestTopics(question: string, limit = 3): AssistantTopic[] {
  const words = new Set(normalise(question).split(' ').filter((word) => word.length > 2));
  if (words.size === 0) return [];

  return ASSISTANT_TOPICS.map((topic) => {
    let score = 0;
    for (const keyword of topic.keywords) {
      for (const word of normalise(keyword).split(' ')) {
        if (word.length > 2 && words.has(word)) score += 1;
      }
    }
    return { topic, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.topic);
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
      if (!needle || !containsWord(text, needle)) continue;
      // A phrase is a stronger signal than a lone word, and a longer word is
      // less likely to be a coincidence than a short one.
      score += needle.includes(' ') ? 4 : 2 + Math.min(needle.length, 8) / 10;
    }
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : null;
}
