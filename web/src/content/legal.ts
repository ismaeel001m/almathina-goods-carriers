import type { Bilingual } from './restrictedGoods';

export interface LegalSection {
  heading: Bilingual;
  paragraphs: Bilingual[];
  bullets?: Bilingual[];
}

export interface LegalPageContent {
  slug: string;
  title: Bilingual;
  updated: string;
  intro: Bilingual;
  sections: LegalSection[];
}

const p = (ta: string, en: string): Bilingual => ({ ta, en });
const s = (heading: Bilingual, paragraphs: Bilingual[], bullets?: Bilingual[]): LegalSection => ({
  heading,
  paragraphs,
  bullets,
});

export const TERMS: LegalPageContent = {
  slug: 'terms',
  title: p('சரக்கு விதிமுறைகள்', 'Freight terms'),
  updated: '2026-12-01',
  intro: p(
    'இந்த விதிமுறைகள் அல்மதினா குட்ஸ் கேரியர்ஸ் வழங்கும் சரக்கு ஏற்றும் சேவைக்கு பொருந்தும். முன்பதிவு செய்வதன் மூலம் இவற்றை ஏற்றுக்கொள்கிறீர்கள். தமிழ் மற்றும் ஆங்கில பதிப்பில் வேறுபாடு இருந்தால், சட்டப்படி ஆங்கில பதிப்பு முன்னுரிமை பெறும்.',
    'These terms apply to every consignment carried by Almathina Goods Carriers. Booking a job means accepting them. Where the Tamil and English versions differ, the English version prevails in law.',
  ),
  sections: [
    s(p('நிறுவனம்', 'The firm'), [
      p(
        'அல்மதினா குட்ஸ் கேரியர்ஸ், உரிமையாளர் எம். முகமது செய்யது அனீஸ். அன்சாரி நகர் 7வது தெரு, மகபூபாளையம், மதுரை 625016. தொலைபேசி 97900 51777 மற்றும் 91597 08500.',
        'Almathina Goods Carriers, proprietor Mohammed Syed Anees M, Ansari Nagar 7th Street, Mahaboobpalayam, Madurai 625016. Phone 97900 51777 and 91597 08500.',
      ),
    ]),
    s(p('என்ன கொண்டு செல்கிறோம்', 'What we carry'), [
      p(
        'வீடு, அலுவலகம், ஜிம் மற்றும் குடோன் இடமாற்றம், பார்ட் லோடு, மினி டிரக், நீண்ட தூரம் மற்றும் மின்னணு வணிக விநியோகம். ஒவ்வொரு பயணமும் எங்கள் சொந்த வாகனம் அல்லது நேரடியாக நியமிக்கப்பட்ட வாகனத்தில் நடைபெறும்.',
        'House, office, gym and godown shifting, part loads, mini truck work, long distance and e-commerce distribution. Every trip runs on our own vehicle or one we assign directly.',
      ),
      p(
        'தடை செய்யப்பட்ட பொருட்கள் தனி பக்கத்தில் பட்டியலிடப்பட்டுள்ளன. அவை இந்த விதிமுறைகளின் ஒரு பகுதி.',
        'Goods we refuse are listed on the restricted goods page. That list is part of these terms.',
      ),
    ]),
    s(p('விலை மற்றும் அதன் செல்லுபடி', 'Quotations and validity'), [
      p(
        'விலை குறைந்தபட்ச கட்டணம் அல்லது கி.மீ. விகிதம், இரண்டில் அதிகமானது, ஏற்றும் உதவி மற்றும் கூடுதல் செலவுகள் சேர்த்து கணக்கிடப்படும். GST பதிவு இருந்தால் 5% சேர்க்கப்படும்.',
        'A price is the higher of the minimum charge and the per km rate, plus loading help and extras. GST at 5% is added only when a GSTIN is registered.',
      ),
      p(
        'இணையதளத்தில் காட்டப்படும் தூரம் ஒரு வழி அட்டவணையிலிருந்து எடுக்கப்படுகிறது, அது மதிப்பீடு மட்டுமே. பில்லிங்கிற்கு சரக்கு பெறுசீட்டில் எழுதப்பட்ட உண்மையான தூரம் எடுக்கப்படும்.',
        'Distance shown on the website comes from a lane table and is an estimate. The distance written on the goods receipt is the one that is billed.',
      ),
      p(
        'விலை ஏழு நாட்களுக்கு செல்லுபடி, வாகனம் கிடைப்பதைப் பொறுத்தது. காத்திருப்பு, திரும்பும் பயணம், இரவு நேரம், அனுமதி ஆகியவை தனியாக கணக்கிடப்படும்.',
        'A quotation holds for seven days and is subject to vehicle availability. Waiting, return trips, night work and permits are charged separately.',
      ),
    ]),
    s(p('முன்பதிவு மற்றும் சரக்கு பெறுசீட்டு', 'Booking and goods receipt'), [
      p(
        'ஏற்றிய பிறகு மூன்று பிரதிகளில் சரக்கு பெறுசீட்டு வழங்கப்படும், முதல் பிரதி அனுப்புநருக்கு. அதில் சரக்கு விவரம், அளவு, அறிவிக்கப்பட்ட மதிப்பு, காப்பீட்டு நிலை, இ-வே பில் எண் மற்றும் அனுப்புநர் உறுதிமொழி இருக்கும்.',
        'After loading we issue a goods receipt in triplicate, the original to the consignor. It records the goods description, quantity, declared value, insurance status, e-way bill number and the consignor declaration.',
      ),
      p(
        '₹50,000 க்கு மேல் மதிப்புள்ள சரக்குக்கு இ-வே பில் எண் தேவை. இல்லாவிடில் சரக்கு ஏற்றப்படாது.',
        'A consignment above ₹50,000 in value needs an e-way bill number. Without it the load is not picked up.',
      ),
    ]),
    s(p('முன்பதிவு சரிபார்ப்பு மற்றும் நீக்கம்', 'Verification and removal of bookings'), [
      p(
        'இணையதளத்தில் வரும் ஒவ்வொரு முன்பதிவும் உரிமையாளர் பார்த்து உறுதி செய்த பிறகுதான் வேலையாகும். அதுவரை எந்த வாகனமும் ஒதுக்கப்படாது, எந்த நேரமும் உறுதியாகாது.',
        'A booking made on this website becomes a job only after the owner has seen and confirmed it. Until then no vehicle is reserved and no time is promised.',
      ),
      p(
        'தவறான பெயர், பொய்யான தொலைபேசி எண், வேலைக்கு சம்பந்தமில்லாத விவரம், அல்லது ஒரே எண்ணிலிருந்து திரும்பத் திரும்ப வரும் போலி முன்பதிவு என உரிமையாளருக்குத் தோன்றினால், அந்த முன்பதிவை அவர் நீக்கலாம். கொடுக்கப்பட்ட தொலைபேசி எண் அல்லது மின்னஞ்சல் உண்மையானதாகத் தெரிந்தால் மட்டுமே நீக்க அறிவிப்பு வாட்ஸ்அப் அல்லது மின்னஞ்சலில் செல்லும்; போலியாகத் தெரிந்த தொடர்புக்கு எந்த செய்தியும் அனுப்பப்படாது. ஒரு உண்மையான முன்பதிவாக இருந்தால், முன்பதிவு எண்ணுடன் அழைத்தால் போதும்.',
        'Where a booking carries a false name, a phone number that does not answer, details unrelated to the work, or repeats as a fake from the same number, the owner may remove it. A removal notice goes by WhatsApp or email only where the contact given looks genuine; a contact that looks fake is not messaged at all, so a removal never turns into a message to a number typed at random. If a real booking was removed, call with the booking number and it is restored.',
      ),
      p(
        'நீக்கம் தவறாக இருந்ததாக நினைத்தால், முன்பதிவு எண்ணுடன் அழைத்தால் அது மீண்டும் கொண்டு வரப்படும். நீக்கப்பட்ட முன்பதிவின் பதிவு எங்கள் கணக்கில் ஆறு மாதம் வைத்திருக்கப்படும்.',
        'If a removal was a mistake, call with the booking number and it is restored. The record of a removed booking is kept in our accounts for six months.',
      ),
    ]),
    s(p('நாங்கள் அனுப்பும் செய்திகள்', 'Messages we send'), [
      p(
        'முன்பதிவு உறுதி, நீக்க அறிவிப்பு, முன்பண ரசீது மற்றும் பில் ஆகியவை நீங்கள் கொடுத்த வாட்ஸ்அப் எண் அல்லது மின்னஞ்சலுக்கு அனுப்பப்படும். அனுப்பிய செய்தி சென்றதா என்பது எங்கள் பலகையில் பதிவாகும்; தோல்வியடைந்தால் ஊழியர் மீண்டும் அனுப்புவார்.',
        'Booking confirmations, removal notices, advance receipts and bills are sent to the WhatsApp number or email address you give. Whether each message went out is recorded on our console, and staff resend anything that failed.',
      ),
      p(
        'இந்த செய்திகள் வாட்ஸ்அப் அல்லது உங்கள் மின்னஞ்சல் வழங்குநரைச் சார்ந்தவை. அவற்றின் தாமதத்திற்கு நாங்கள் பொறுப்பல்ல, ஆனால் எங்கள் பக்கத்தில் அனுப்பப்பட்டதா என்பதைச் சொல்ல முடியும்.',
        'These messages travel over WhatsApp and your email provider. We are not responsible for their delay, but we can tell you from our own record whether a message was sent.',
      ),
      p(
        'இணையதளத்தில் உள்ள உதவி பலகம் உரிமையாளர் வெளியிட்ட தகவலை மட்டுமே மீண்டும் சொல்லும். அது விலை உறுதிமொழி அல்ல; உறுதியான விலை போனில் உரிமையாளர் சொல்வதே.',
        'The help panel on this site only repeats information the owner has published. It is not a quotation; the price the owner gives on the phone is the one that applies.',
      ),
    ]),
    s(p('ஏற்றுதல், இறக்குதல் மற்றும் காத்திருப்பு', 'Loading, unloading and detention'), [
      p(
        'ஏற்றும் உதவி தனி கட்டணம். இறக்கும்போது இரண்டு மணி நேரம் இலவசம்; அதற்குப் பிறகு மணி நேரத்திற்கு ₹500 காத்திருப்புக் கட்டணம்.',
        'Loading help is charged separately. Two hours of unloading time are free. After that, detention is ₹500 per hour.',
      ),
      p(
        'சரக்கு ஏற்றுவதற்கு முன் போட்டோ எடுக்கப்படும், ஏற்கனவே உள்ள காயங்கள் சரக்கு பெறுசீட்டில் குறிக்கப்படும். அப்போது குறிக்காத பழைய காயம் கோரிக்கைக்கு அடிப்படையாகாது.',
        'Goods are photographed before loading and existing damage is noted on the goods receipt. Damage that was not noted cannot support a claim later.',
      ),
    ]),
    s(p('பொறுப்பு மற்றும் காப்பீடு', 'Liability and insurance'), [
      p(
        'அறிவிக்கப்பட்ட மதிப்பு இல்லாத சரக்கு அனுப்புநர் பொறுப்பில் கொண்டு செல்லப்படும். காப்பீடு வாங்கப்பட்டால், எங்கள் பொறுப்பு அறிவிக்கப்பட்ட மதிப்புக்கு மட்டுமே, அதற்கு மேல் இல்லை.',
        'Goods travel at the consignor\u2019s risk unless a declared value is recorded. Where insurance is taken, our liability is limited to the declared value and not beyond it.',
      ),
      p(
        'இயற்கையான குறைபாடு, தவறான பேக்கிங், அனுப்புநர் ஏற்றியபோது ஏற்பட்ட சேதம், எரிபொருள் தட்டுப்பாடு, வேலைநிறுத்தம், வெள்ளம், புயல் அல்லது அரசு தடை ஆகியவற்றால் ஏற்படும் இழப்புக்கு நாங்கள் பொறுப்பல்ல.',
        'We are not liable for inherent vice, defective packing by the consignor, damage caused during loading by the consignor, fuel shortage, strike, flood, storm or a government restriction.',
      ),
    ]),
    s(p('ரத்து செய்தல்', 'Cancellation'), [
      p(
        'வாகனம் புறப்படுவதற்கு முன் ரத்து செய்தால் கட்டணம் இல்லை. ஏற்றிய பிறகு ரத்து செய்தால் ஏற்றும் உதவி மற்றும் சென்ற தூரத்திற்கான கட்டணம் பிடிக்கப்படும். பயணம் தொடங்கிய பிறகு முன்பணம் திரும்ப வராது.',
        'No charge if the job is cancelled before the vehicle sets out. After loading, loading help and the distance already run are charged. Once transit has started the advance is not refunded.',
      ),
    ]),
    s(p('பணம் செலுத்துதல்', 'Payment'), [
      p(
        'பொருள் ஒப்படைத்த பிறகு பில் வழங்கப்படும், ஏழு நாட்களுக்குள் செலுத்த வேண்டும். தாமதமான தொகைக்கு மாதம் 1.5% வட்டி. ரத்து, UPI மற்றும் வங்கிப் பணப்பரிமாற்றம் ஏற்கப்படும்.',
        'Invoices are issued on delivery and are due within seven days. Overdue amounts carry 1.5% interest per month. Cash, UPI and bank transfer are accepted.',
      ),
      p(
        'GSTIN பதிவு செய்யப்படாத வரை பில்லில் GST வரி காட்டப்படாது, GSTIN மற்றும் SAC வரி பின்னர் சேர்க்கப்படும்.',
        'Until a GSTIN is registered, invoices show no GST line. GSTIN and SAC are added when registration is complete.',
      ),
    ]),
    s(p('கோரிக்கைகள்', 'Claims'), [
      p(
        'ஒப்படைத்த நாளிலிருந்து ஏழு நாட்களுக்குள் எழுத்துப்பூர்வ கோரிக்கை, போட்டோ, சரக்கு பெறுசீட்டு நகல் மற்றும் பில் நகலுடன் அளிக்க வேண்டும். காப்பீட்டு கோரிக்கை அறிவிக்கப்பட்ட மதிப்பை மீறாது.',
        'A claim must be made in writing within seven days of delivery, with photographs, the goods receipt copy and the invoice. An insurance claim cannot exceed the declared value.',
      ),
    ]),
    s(p('சட்டம் மற்றும் அதிகார எல்லை', 'Law and jurisdiction'), [
      p(
        'இந்த விதிமுறைகள் இந்திய சட்டத்திற்கு உட்பட்டவை. Carriage by Road Act, 2007 மற்றும் அதன் கீழ் உள்ள விதிகள் பொருந்தும். தகராறு ஏற்பட்டால் மதுரை நீதிமன்றங்களுக்கு மட்டுமே அதிகாரம் உண்டு.',
        'These terms are governed by Indian law, including the Carriage by Road Act, 2007 and the rules under it. Disputes are subject to the exclusive jurisdiction of the courts at Madurai.',
      ),
    ]),
    s(p('மாற்றங்கள்', 'Changes'), [
      p(
        'இந்த விதிமுறைகள் மாறும்போது இந்தப் பக்கத்தில் புதிய தேதி காட்டப்படும். முன்பதிவு நேரத்தில் ஏற்றுக்கொள்ளப்பட்ட பதிப்பே அந்த முன்பதிவுக்கு பொருந்தும்.',
        'When these terms change, the date on this page changes. The version accepted at the time of booking governs that booking.',
      ),
    ]),
  ],
};

export const PRIVACY: LegalPageContent = {
  slug: 'privacy',
  title: p('தனியுரிமை அறிவிப்பு', 'Privacy notice'),
  updated: '2026-12-01',
  intro: p(
    'இந்த அறிவிப்பு உங்கள் தகவலை எப்படி சேகரிக்கிறோம், ஏன், எவ்வளவு காலம் வைத்திருக்கிறோம், யாருடன் பகிர்கிறோம் என்பதை விளக்குகிறது. இந்திய தனிநபர் தரவு பாதுகாப்பு சட்டம் 2023 மற்றும் அதன் கீழ் வந்த விதிகளின்படி இது எழுதப்பட்டுள்ளது.',
    'This notice explains what personal data we collect, why, how long we keep it and who we share it with. It is written to meet the Digital Personal Data Protection Act, 2023 and the rules under it.',
  ),
  sections: [
    s(p('யார் பொறுப்பு', 'Who is responsible'), [
      p(
        'தரவு பொறுப்பாளர் அல்மதினா குட்ஸ் கேரியர்ஸ். முகவரி அன்சாரி நகர் 7வது தெரு, மகபூபாளையம், மதுரை 625016. மின்னஞ்சல் almathinatransportation@gmail.com. புகார் அதிகாரி எம். முகமது செய்யது அனீஸ், 97900 51777.',
        'The data fiduciary is Almathina Goods Carriers, Ansari Nagar 7th Street, Mahaboobpalayam, Madurai 625016. Email almathinatransportation@gmail.com. The grievance officer is Mohammed Syed Anees M on 97900 51777.',
      ),
    ]),
    s(p('சேகரிக்கப்படும் தகவல்', 'What we collect'), [
      p('பெயர், கைபேசி எண், மின்னஞ்சல், ஏற்றும் மற்றும் சேருமிட முகவரிகள், சரக்கு விவரம் மற்றும் எடை, பில் விவரங்கள், GSTIN (இருந்தால்), ஒப்படைப்பு மற்றும் ஏற்றுதல் போட்டோக்கள், முன்பதிவு வரலாறு.', 'Name, mobile number, email, pickup and drop addresses, the goods description and weight, invoice details, GSTIN where given, loading and delivery photographs, and booking history.'),
      p('உறுதிமொழி ஏற்கப்பட்டதை நிரூபிக்க மட்டும், உங்கள் இணைய முகவரியின் குறியாக்கப்பட்ட ஹாஷ் சேமிக்கப்படும். முழு முகவரி சேமிக்கப்படாது.', 'To prove that the goods declaration was accepted, a salted hash of your network address is stored. The address itself is not kept.'),
    ]),
    s(p('ஏன் சேகரிக்கிறோம்', 'Why we collect it'), [
      p('சரக்கை ஏற்றி ஒப்படைக்க, விலை சொல்ல, பில் போட, காப்பீடு மற்றும் சட்டக் கடமைகளை நிறைவேற்ற, மற்றும் உங்கள் கேள்விக்கு பதில் சொல்ல.', 'To carry and deliver the goods, quote and invoice, meet insurance and statutory duties, and answer your enquiry.'),
      p('விளம்பர மின்னஞ்சல் அனுப்ப இந்த தகவலைப் பயன்படுத்துவதில்லை. யாருக்கும் விற்பதில்லை.', 'We do not use it for advertising email and we do not sell it to anyone.'),
    ]),
    s(p('யாருடன் பகிர்கிறோம்', 'Who we share it with'), [
      p('எங்கள் ஓட்டுநர்கள், காப்பீட்டு நிறுவனம், கணக்கு பராமரிக்கும் CA, பணம் வசூலிக்கும் கேட்வே, மற்றும் சட்டப்படி கேட்கும் அரசு அமைப்புகள். இவை தவிர வேறு யாருக்கும் பகிரப்படாது.', 'Our drivers, the insurer, the accountant who files our returns, the payment gateway, and a government authority where the law requires it. Nobody else.'),
    ]),
    s(p('எவ்வளவு காலம் வைத்திருக்கிறோம்', 'How long we keep it'), [
      p('பில் மற்றும் பயண பதிவுகள் எட்டு ஆண்டுகள், வரிச் சட்டத்தின்படி. ஏற்றுதல் மற்றும் ஒப்படைப்பு போட்டோக்கள் இரண்டு ஆண்டுகள். விலை கேட்டு வந்து முன்பதிவாகாத தகவல் ஒரு ஆண்டு. பிறகு நிரந்தரமாக நீக்கப்படும்.', 'Invoice and trip records for eight years, as tax law requires. Loading and delivery photographs for two years. An enquiry that did not become a booking for one year. After that it is deleted.'),
    ]),
    s(p('உங்கள் உரிமைகள்', 'Your rights'), [
      p('உங்கள் தகவலைப் பார்க்க, திருத்த, நீக்கக் கேட்க, அல்லது ஒப்புதலை வாபஸ் பெற மின்னஞ்சல் அல்லது போனில் கேட்கலாம். முப்பது நாட்களுக்குள் பதில் தருவோம். வாபஸ் பெற்றால், சட்டப்படி வைத்திருக்க வேண்டிய பில் பதிவுகள் தவிர மற்றவை நீக்கப்படும்.', 'You may ask to see your data, correct it, have it erased, or withdraw consent, by email or phone. We answer within thirty days. Withdrawal removes the data except records we must keep by law, such as invoices.'),
      p('பதில் திருப்தி இல்லாவிடில், எங்கள் புகார் அதிகாரியிடம் எழுத்துப்பூர்வமாக புகார் அளிக்கலாம். ஏழு நாட்களுக்குள் பதில் வரும்.', 'If the answer does not satisfy you, write to our grievance officer. You get a reply within seven days.'),
    ]),
    s(p('பாதுகாப்பு', 'Security'), [
      p('தகவல் அணுகல் உரிமையாளர் கணக்கிற்கு மட்டும். தரவுத்தளத்தில் வரிசை அளவில் அனுமதி கட்டுப்பாடு உள்ளது. கடவுச்சொல் எங்களிடம் இல்லை, உள்நுழைவு சேவை அதை ஹாஷ் செய்து வைக்கிறது.', 'Access is limited to the owner account, row level security is enforced in the database, and we never hold a password: the sign in provider stores it hashed.'),
    ]),
    s(p('மாற்றங்கள்', 'Changes'), [
      p('இந்த அறிவிப்பு மாறினால் இந்தப் பக்கத்தில் தேதி மாறும்.', 'If this notice changes, the date on this page changes.'),
    ]),
  ],
};

export const REFUNDS: LegalPageContent = {
  slug: 'refunds',
  title: p('ரத்து மற்றும் பணம் திரும்பல்', 'Cancellation and refunds'),
  updated: '2026-12-01',
  intro: p(
    'எந்த நிலையில் பணம் திரும்பக் கிடைக்கும், எவ்வளவு நாளில், எப்படி என்பது இங்கே. இது சரக்கு விதிமுறைகளின் ஒரு பகுதி.',
    'When money comes back, how much of it, and how long it takes. This is part of the freight terms.',
  ),
  sections: [
    s(p('வாகனம் புறப்படுவதற்கு முன்', 'Before the vehicle sets out'), [
      p('முழு முன்பணமும் திரும்பும். எந்தக் கட்டணமும் பிடிக்கப்படாது.', 'The full advance is refunded. No charge applies.'),
    ]),
    s(p('ஏற்றிய பிறகு, பயணம் தொடங்குவதற்கு முன்', 'After loading, before transit'), [
      p('ஏற்றும் உதவி மற்றும் வாகனம் சென்ற தூரத்திற்கான கட்டணம் பிடிக்கப்படும், மீதி திரும்பும்.', 'Loading help and the distance the vehicle already ran are deducted. The balance is refunded.'),
    ]),
    s(p('பயணம் தொடங்கிய பிறகு', 'After transit has started'), [
      p('சரக்கு கட்டணம் திரும்ப வராது. சரக்கை இடையில் இறக்கினால், அந்த இடம் வரை கட்டணம் முழுமையாக செலுத்தப்பட வேண்டும்.', 'Freight is not refunded once the goods are moving. If the load is dropped part way, the full charge up to that point is payable.'),
    ]),
    s(p('நாங்கள் ரத்து செய்தால்', 'If we cancel'), [
      p('வாகனம் அல்லது ஓட்டுநர் கிடைக்காதபட்சத்தில், முழு முன்பணமும் உடனே திரும்பும் அல்லது அதே விலையில் மாற்று வாகனம் ஏற்பாடு செய்யப்படும், உங்கள் தேர்வு.', 'If no vehicle or driver is available, the full advance is refunded immediately, or we arrange a replacement at the same price. Your choice.'),
    ]),
    s(p('திரும்பும் நாட்கள்', 'Refund timing'), [
      p('UPI மற்றும் வங்கிப் பணப்பரிமாற்றம் ஐந்து முதல் ஏழு வேலை நாட்களில். ரொக்கம் அலுவலகத்திலேயே உடனே.', 'UPI and bank transfers within five to seven working days. Cash is returned at the office immediately.'),
    ]),
    s(p('சேதக் கோரிக்கை', 'Damage claims'), [
      p('ஒப்படைத்த நாளிலிருந்து ஏழு நாட்களுக்குள் போட்டோ, சரக்கு பெறுசீட்டு மற்றும் பில் நகலுடன் எழுத்துப்பூர்வமாக அளிக்க வேண்டும். அறிவிக்கப்பட்ட மதிப்புக்கு மேல் கோர முடியாது.', 'Within seven days of delivery, in writing, with photographs, the goods receipt and the invoice. A claim cannot exceed the declared value.'),
    ]),
  ],
};

export const GRIEVANCE: LegalPageContent = {
  slug: 'grievance',
  title: p('புகார் தீர்வு', 'Grievance redressal'),
  updated: '2026-12-01',
  intro: p(
    'சேவை, பில் அல்லது தகவல் குறித்த புகாரை நேரடியாக உரிமையாளரிடம் சொல்லலாம். இடைத்தரகர் இல்லை.',
    'If something went wrong with a job, an invoice or your data, tell the owner directly. There is no intermediary.',
  ),
  sections: [
    s(p('புகார் அதிகாரி', 'Grievance officer'), [
      p('எம். முகமது செய்யது அனீஸ், உரிமையாளர். தொலைபேசி 97900 51777 அல்லது 91597 08500. மின்னஞ்சல் almathinatransportation@gmail.com.', 'Mohammed Syed Anees M, proprietor. Phone 97900 51777 or 91597 08500. Email almathinatransportation@gmail.com.'),
    ]),
    s(p('எப்படி புகார் அளிப்பது', 'How to raise it'), [
      p('முன்பதிவு எண், நடந்த தேதி, மற்றும் தேவைப்பட்டால் போட்டோ ஆகியவற்றுடன் அழைக்கவும் அல்லது எழுதவும். போனில் வந்தால் தேதி மற்றும் நேரம் பதிவு செய்யப்படும்.', 'Call or write with the booking number, the date it happened, and photographs where they help. A phone complaint is logged with the date and time.'),
    ]),
    s(p('எவ்வளவு நேரத்தில் பதில்', 'Response time'), [
      p('ஏழு நாட்களுக்குள் முதல் பதில். விசாரணை தேவைப்பட்டால், முப்பது நாட்களுக்குள் முடிவு தெரிவிக்கப்படும்.', 'A first reply within seven days. Where an enquiry is needed, a decision within thirty days.'),
    ]),
  ],
};

export const COOKIES: LegalPageContent = {
  slug: 'cookies',
  title: p('குக்கீ அறிவிப்பு', 'Cookie notice'),
  updated: '2026-12-01',
  intro: p('இந்த இணையதளம் ஒரு குக்கீயும் பயன்படுத்துவதில்லை. உங்கள் மொழி தேர்வு மட்டும் உங்கள் உலாவியில் சேமிக்கப்படுகிறது.', 'This site sets no cookies at all. Only your language choice is stored in your browser.'),
  sections: [
    s(p('என்ன சேமிக்கப்படுகிறது', 'What is stored'), [
      p('நீங்கள் தமிழ் அல்லது ஆங்கிலம் தேர்ந்தெடுத்தால், அந்த தேர்வு உங்கள் உலாவியின் localStorage இல் ஒரு மதிப்பாக இருக்கும். அது சேவையகத்திற்கு அனுப்பப்படாது.', 'When you pick Tamil or English, that choice sits in your browser localStorage as one value. It is not sent to our server.'),
      p('பகுப்பாய்வு, விளம்பரம் அல்லது கண்காணிப்பு குறியீடு எதுவும் இல்லை. எதிர்காலத்தில் சேர்க்கப்பட்டால், இந்தப் பக்கமும் தனியுரிமை அறிவிப்பும் அதே நாளில் மாற்றப்படும்.', 'There is no analytics, advertising or tracking script. If one is ever added, this page and the privacy notice change on the same day.'),
    ]),
    s(p('வேறு இணையதளங்கள்', 'Other sites'), [
      p('வாட்ஸ்அப் அல்லது வரைபட இணைப்பை அழுத்தினால், அந்த இணையதளத்தின் தனியுரிமை விதிமுறைகள் பொருந்தும்.', 'Following a WhatsApp or map link takes you to a site with its own privacy terms.'),
    ]),
  ],
};

export const LEGAL_PAGES: LegalPageContent[] = [TERMS, PRIVACY, REFUNDS, GRIEVANCE, COOKIES];
