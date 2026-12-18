import { env } from '../env.js';

export interface GoodsPhotoPreset {
  id: string;
  labelEn: string;
  labelTa: string;
  /** What the staff member should photograph. Shown to staff, not sent to Gemini. */
  hintEn: string;
  hintTa: string;
  /** Ready-to-copy Gemini prompt for staff who bring their own photo. */
  prompt: string;
}

function preset(
  id: string,
  labelEn: string,
  labelTa: string,
  hintEn: string,
  hintTa: string,
  subject: string,
): GoodsPhotoPreset {
  return {
    id,
    labelEn,
    labelTa,
    hintEn,
    hintTa,
    prompt:
      `You help staff at a goods carrier in Madurai write a short item note for a booking. ` +
      `Look at the photo and describe the ${subject}. ` +
      `Use 1 or 2 plain English sentences, at most 40 words. ` +
      `Say what it is, how many pieces are visible, the rough size or condition, and any packing or wrapping you can see. ` +
      `Do not guess the brand, price or value. Do not use bullet points. ` +
      `If the photo does not clearly show the ${subject}, say that in one sentence.`,
  };
}

export const GOODS_PHOTO_PRESETS: GoodsPhotoPreset[] = [
  preset(
    'sofa',
    'Sofa / sofa set',
    'சோபா / சோபா செட்',
    'Full sofa, clear view of cushions and any tears.',
    'முழு சோபா, குஷன்கள் மற்றும் கிழிசல்கள் தெரியும் படம்.',
    'sofa or sofa set',
  ),
  preset(
    'fridge',
    'Fridge',
    'குளிர்சாதனப் பெட்டி',
    'Closed fridge with the door count visible.',
    'கதவு மூடிய நிலையில், கதவுகளின் எண்ணிக்கை தெரியும் படம்.',
    'refrigerator (fridge)',
  ),
  preset(
    'washing_machine',
    'Washing machine',
    'சலவை இயந்திரம்',
    'Front or top load machine, full front view.',
    'முன் அல்லது மேல் ஏற்றும் இயந்திரம், முழு முன் தோற்றம்.',
    'washing machine',
  ),
  preset(
    'bed',
    'Bed / cot',
    'கட்டில்',
    'Whole bed or cot, with or without mattress.',
    'முழு கட்டில், மெத்தையுடன் அல்லது இல்லாமல்.',
    'bed or cot',
  ),
  preset(
    'wardrobe',
    'Cupboard / wardrobe',
    'அலமாரி / வார்ட்ரோப்',
    'Whole cupboard, note if glass mirror is fitted.',
    'முழு அலமாரி, கண்ணாடி இருந்தால் தெரியும் படம்.',
    'cupboard or wardrobe',
  ),
  preset(
    'dining_table',
    'Dining table and chairs',
    'உணவு மேசை மற்றும் நாற்காலிகள்',
    'Table and all chairs in one frame.',
    'மேசை மற்றும் எல்லா நாற்காலிகளும் ஒரே படத்தில்.',
    'dining table and the chairs with it',
  ),
  preset(
    'cartons',
    'Cartons / boxes',
    'அட்டைப் பெட்டிகள்',
    'Stack of cartons, sealed or open.',
    'அடுக்கி வைத்த பெட்டிகள், மூடிய அல்லது திறந்த நிலையில்.',
    'cartons or boxes in the photo, including how many are visible',
  ),
  preset(
    'office',
    'Office desk and chairs',
    'அலுவலக மேசை மற்றும் நாற்காலிகள்',
    'Desk, chairs and cabinet together if possible.',
    'முடிந்தால் மேசை, நாற்காலிகள், கேபினட் ஒன்றாக.',
    'office desk, chairs and cabinet items',
  ),
  preset(
    'gym',
    'Gym equipment',
    'ஜிம் உபகரணங்கள்',
    'One machine at a time, full frame.',
    'ஒரு இயந்திரம், முழு படம்.',
    'gym machine or gym equipment',
  ),
  preset(
    'machinery',
    'Machinery / machine parts',
    'இயந்திரம் / இயந்திர பாகங்கள்',
    'Whole machine or the packed part.',
    'முழு இயந்திரம் அல்லது பேக் செய்த பாகம்.',
    'machine or machine part',
  ),
];

export function findPreset(id: string): GoodsPhotoPreset | undefined {
  return GOODS_PHOTO_PRESETS.find((item) => item.id === id);
}

export const geminiConfigured = env.geminiApiKey.length > 0;

/**
 * Ask Gemini to write a short goods description from one photo. The model is
 * picked by GEMINI_MODEL so Google's model renames do not need a deploy.
 */
export async function describeGoodsPhoto(
  preset: GoodsPhotoPreset,
  image: { buffer: Buffer; mimeType: string },
): Promise<string> {
  if (!geminiConfigured) {
    throw new Error('GEMINI_API_KEY is empty');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel,
  )}:generateContent`;
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.geminiApiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: preset.prompt },
              {
                inline_data: {
                  mime_type: image.mimeType,
                  data: image.buffer.toString('base64'),
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 400,
        },
      }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'network_error';
    throw new Error(`Gemini could not be reached (${reason}).`);
  }

  const raw = await response.text();
  if (!response.ok) {
    let detail = '';
    try {
      const parsed = JSON.parse(raw) as { error?: { message?: string } };
      detail = parsed.error?.message ?? '';
    } catch {
      detail = raw.slice(0, 160);
    }
    throw new Error(`Gemini returned ${response.status}${detail ? `: ${detail}` : ''}`);
  }

  let text = '';
  try {
    const parsed = JSON.parse(raw) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    text = (parsed.candidates?.[0]?.content?.parts ?? [])
      .map((part) => part.text ?? '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  } catch {
    text = '';
  }
  if (!text) {
    throw new Error('Gemini returned no description. Try another photo.');
  }
  return text.slice(0, 600);
}
