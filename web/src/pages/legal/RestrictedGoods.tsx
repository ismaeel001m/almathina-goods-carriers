import { Link } from 'react-router-dom';
import { Ban, FileCheck2, ShieldAlert } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  COMPANY_CONDITIONS,
  DECLARATION,
  DECLARATION_NOTE,
  NEVER_CARRIED,
  RESTRICTED_INTRO,
  RIGHT_TO_REFUSE,
  WITH_DOCUMENTS,
} from '../../content/restrictedGoods';
import { Reveal } from '../../components/ui';

const headings = {
  never: { ta: 'நாங்கள் ஒருபோதும் கொண்டு செல்லாதவை', en: 'Goods we never carry' },
  documents: { ta: 'ஆவணங்கள் இருந்தால் மட்டும் கொண்டு செல்பவை', en: 'Goods we carry only with documents' },
  conditions: { ta: 'எங்கள் நிபந்தனைகளுடன் கொண்டு செல்பவை', en: 'Goods we carry under our own conditions' },
  refuse: { ta: 'திறந்து பார்க்கவும், மறுக்கவும், புகார் அளிக்கவும் எங்களுக்கு உரிமை உண்டு', en: 'Our right to open, refuse and report' },
  declaration: { ta: 'ஒவ்வொரு முன்பதிவிலும் உள்ள உறுதிமொழி', en: 'The declaration on every booking' },
};

export function RestrictedGoodsPage() {
  const { t, pick } = useI18n();

  return (
    <div className="container-page py-12">
      <div className="max-w-3xl">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold">{t('legal.restricted')}</p>
        <h1 className="mt-2 text-[2rem] leading-tight text-bone sm:text-[2.3rem]">
          {pick('நாங்கள் கொண்டு செல்லாத பொருட்கள்', 'Goods we do not carry, and goods we carry only with papers')}
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-bone/85">{pick(RESTRICTED_INTRO.ta, RESTRICTED_INTRO.en)}</p>
      </div>

      <section className="mt-10">
        <Reveal>
          <h2 className="flex items-center gap-2 text-[19px] text-bone">
            <Ban size={17} strokeWidth={1.6} className="text-signal-red" aria-hidden="true" />
            {pick(headings.never.ta, headings.never.en)}
          </h2>
        </Reveal>
        <ol className="mt-5 space-y-3">
          {NEVER_CARRIED.map((item, index) => (
            <Reveal key={item.en} delay={index * 20} as="li">
              <div className="rounded-card border border-signal-red/20 bg-signal-red/[0.04] p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[14.5px] text-bone">
                    <span className="mr-2 font-mono text-[11px] text-slate">{String(index + 1).padStart(2, '0')}</span>
                    {pick(item.ta, item.en)}
                  </p>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-slate">{item.law}</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate">{pick(item.note.ta, item.note.en)}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <Reveal>
          <h2 className="flex items-center gap-2 text-[19px] text-bone">
            <FileCheck2 size={17} strokeWidth={1.6} className="text-gold" aria-hidden="true" />
            {pick(headings.documents.ta, headings.documents.en)}
          </h2>
        </Reveal>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {WITH_DOCUMENTS.map((item, index) => (
            <Reveal key={item.en} delay={index * 25}>
              <div className="card h-full p-4">
                <p className="text-[14px] text-bone">{pick(item.ta, item.en)}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate">{pick(item.requirement.ta, item.requirement.en)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <Reveal>
          <h2 className="text-[19px] text-bone">{pick(headings.conditions.ta, headings.conditions.en)}</h2>
        </Reveal>
        <div className="mt-5 space-y-2.5">
          {COMPANY_CONDITIONS.map((item, index) => (
            <Reveal key={item.en} delay={index * 25}>
              <div className="rounded-btn border border-bone/12 bg-ink-2 p-4">
                <p className="text-[14px] text-bone">{pick(item.ta, item.en)}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-slate">{pick(item.detail.ta, item.detail.en)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-4 lg:grid-cols-2">
        <Reveal>
          <div className="card h-full p-5">
            <h2 className="flex items-center gap-2 text-[16px] text-bone">
              <ShieldAlert size={16} strokeWidth={1.6} className="text-gold" aria-hidden="true" />
              {pick(headings.refuse.ta, headings.refuse.en)}
            </h2>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate">{pick(RIGHT_TO_REFUSE.ta, RIGHT_TO_REFUSE.en)}</p>
          </div>
        </Reveal>
        <Reveal delay={60}>
          <div className="rounded-card border border-gold/30 bg-ink-2 p-5">
            <h2 className="text-[16px] text-bone">{pick(headings.declaration.ta, headings.declaration.en)}</h2>
            <blockquote className="mt-2.5 border-l-2 border-gold/50 pl-3 text-[13.5px] leading-relaxed text-bone/90">
              {pick(DECLARATION.ta, DECLARATION.en)}
            </blockquote>
            <p className="mt-3 text-[12.5px] leading-relaxed text-slate">{pick(DECLARATION_NOTE.ta, DECLARATION_NOTE.en)}</p>
          </div>
        </Reveal>
      </section>

      <p className="mt-10 max-w-3xl text-[13px] leading-relaxed text-slate">
        {pick(
          'இந்தப் பட்டியல் எங்கள் சரக்கு விதிமுறைகளின் ஒரு பகுதி. ',
          'This list is part of our freight terms. ',
        )}
        <Link to="/terms" className="link-underline text-gold-soft">{t('legal.terms')}</Link>
        {pick('. பொருள் பற்றி ஐயம் இருந்தால் ஏற்றுவதற்கு முன் அழைத்து உறுதி செய்யவும்.', '. If you are unsure about a load, call us before it is loaded.')}
      </p>
    </div>
  );
}
