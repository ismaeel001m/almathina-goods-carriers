import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { formatPhone, phoneHref } from '../lib/useBusiness';
import { Reveal, SectionHeading } from '../components/ui';
import { TruckArt } from '../components/TruckArt';
import type { Bilingual } from '../content/restrictedGoods';

const paragraphs: Bilingual[] = [
  {
    ta: 'அல்மதினா குட்ஸ் கேரியர்ஸ் மதுரையில் உள்ள ஒரு சொந்த நிறுவனம். உரிமையாளர் எம். முகமது செய்யது அனீஸ். ஒரு வீட்டு இடமாற்றத்திலிருந்து குடோன் சரக்கு வரை, வேலை நேரடியாக உரிமையாளரின் கண்காணிப்பில் நடக்கிறது.',
    en: 'Almathina Goods Carriers is a proprietorship in Madurai, run by Mohammed Syed Anees M. From a single house shifting to a godown full of stock, the job is supervised by the owner rather than passed to a broker.',
  },
  {
    ta: 'ஆறு வாகனங்கள் எங்கள் பெயரில் உள்ளன: Super Carry, Ace, Dost, இரண்டு 407 மற்றும் ஒரு LCV. வேலைக்கு ஏற்ற வாகனத்தை நீங்கள் தேர்வு செய்யலாம், அல்லது சரக்கின் எடையைச் சொன்னால் நாங்கள் பரிந்துரைப்போம்.',
    en: 'Six vehicles are in our own name: a Super Carry, an Ace, a Dost, two 407s and an LCV. You can choose the vehicle, or tell us the weight and we recommend one.',
  },
  {
    ta: 'ஒவ்வொரு பயணத்திலும் ஏற்றும் போது போட்டோ, சரக்கு பெறுசீட்டு மற்றும் எண்ணிக்கை பட்டியல். ஒப்படைத்த பிறகு பில். இதுதான் எங்கள் வேலை முறை, வலைத்தளத்தில் உள்ள அதே முறை.',
    en: 'Every trip gets photographs at loading, a goods receipt and a counted list, with the invoice after delivery. That is the procedure, and it is the same one the website describes.',
  },
];

export function AboutPage() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();
  const profile = data.profile;

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading as="h1" eyebrow="About" title={t('about.title')} />
      </Reveal>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4 text-[14.5px] leading-relaxed text-bone/85">
          {paragraphs.map((paragraph) => (
            <Reveal key={paragraph.en}>
              <p>{pick(paragraph.ta, paragraph.en)}</p>
            </Reveal>
          ))}

          <Reveal>
            <dl className="mt-8 grid gap-5 border-t border-stone pt-6 sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">{t('about.owner')}</dt>
                <dd className="mt-1 text-bone">{pick(profile.proprietorTa, profile.proprietorEn)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">{t('common.phone')}</dt>
                <dd className="mt-1 font-mono text-bone">
                  <a href={phoneHref(profile.phone1)} className="hover:text-gold-soft">{formatPhone(profile.phone1)}</a>
                  {' · '}
                  <a href={phoneHref(profile.phone2)} className="hover:text-gold-soft">{formatPhone(profile.phone2)}</a>
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">{t('common.address')}</dt>
                <dd className="mt-1 text-bone/90">{pick(profile.addressTa, profile.addressEn)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">{t('common.hours')}</dt>
                <dd className="mt-1 text-bone/90">{pick(profile.hoursTa, profile.hoursEn)}</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <div className="card p-5">
            <TruckArt className="w-full" />
            <p className="mt-3 border-t border-stone pt-3 text-[12.5px] leading-relaxed text-slate">
              {pick(
                'படங்கள் உங்கள் சொந்த வாகனங்களின் புகைப்படங்களாக பின்னர் மாற்றப்படும்.',
                'These placeholders are replaced with photographs of your own vehicles once the owner uploads them.',
              )}
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
