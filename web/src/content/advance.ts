import type { Bilingual } from './restrictedGoods';

/**
 * The advance policy in one place. The home FAQ and the help desk both read
 * this text, so a customer can never be told two different things. It matches
 * what the server does: ADVANCE_PERCENT of the total, requested before the
 * vehicle sets out, the balance on delivery.
 */
export const ADVANCE_POLICY: Bilingual = {
  ta: 'மொத்தத் தொகையில் இருபது சதவீதம் (20%) முன்பணம், மீதி ஒப்படைப்பின் போது. வாகனம் புறப்படுவதற்கு முன் முன்பணம் செலுத்தப்பட வேண்டும்: இணையக் கட்டணம் இயக்கப்பட்டிருந்தால் இங்கேயே, இல்லையெனில் போனில். நீண்ட தூரமோ நகருக்குள்ளோ விதி ஒன்றே, செலுத்தியதும் முன்பதிவில் பதிவாகும்.',
  en: '20% of the total in advance, the balance on delivery. The advance is paid before the vehicle sets out: on this site where online payment is switched on, otherwise over the phone. The same rule applies to a long distance trip and a job inside the city, and the payment is recorded against the booking.',
};
