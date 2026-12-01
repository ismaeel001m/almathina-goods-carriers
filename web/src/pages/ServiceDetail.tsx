import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Phone } from 'lucide-react';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { phoneHref, rupees } from '../lib/useBusiness';
import { serviceBySlug } from '../content/services';
import { Accordion, Reveal, btnGhost, btnPrimary } from '../components/ui';
import { NotFound } from './NotFound';

export function ServiceDetail() {
  const { slug } = useParams();
  const { t, pick, pickList, lang } = useI18n();
  const { data } = useBusinessData();
  const service = slug ? serviceBySlug(slug) : undefined;

  if (!service) return <NotFound />;

  const dbRow = data.services.find((row) => row.slug === service.slug);
  const title = pick(dbRow?.titleTa ?? service.titleTa, dbRow?.titleEn ?? service.titleEn);
  const bodyTa = dbRow?.bodyTa;
  const bodyEn = dbRow?.bodyEn;
  const paragraphs = pick(bodyTa, bodyEn)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const faqs = [
    { question: t('home.faq.1.q'), answer: t('home.faq.1.a') },
    { question: t('home.faq.3.q'), answer: t('home.faq.3.a') },
    { question: t('home.faq.6.q'), answer: t('home.faq.6.a') },
  ];

  return (
    <div className="container-page py-12">
      <Link to="/services" className="inline-flex items-center gap-1.5 text-[13px] text-slate hover:text-gold-soft">
        <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
        {t('common.backToServices')}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Reveal>
            <h1 className="text-[2rem] leading-tight text-bone sm:text-[2.4rem]">{title}</h1>
            <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-slate">
              {pick(service.summaryTa, service.summaryEn)}
            </p>
          </Reveal>

          {paragraphs.length > 0 ? (
            <Reveal delay={60}>
              <div className="mt-7 space-y-3 text-[14.5px] leading-relaxed text-bone/85">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </Reveal>
          ) : null}

          <Reveal delay={80}>
            <h2 className="mt-10 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
              {t('services.moves')}
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {pickList(service.movesTa, service.movesEn).map((move) => (
                <li
                  key={move}
                  className="flex items-start gap-2 rounded-btn border border-bone/10 bg-ink-2 px-3.5 py-2.5 text-[13.5px] text-bone/85"
                >
                  <span aria-hidden="true" className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold" />
                  {move}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={100}>
            <h2 className="mt-10 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
              {t('services.pricing')}
            </h2>
            <div className="mt-4 overflow-hidden rounded-card border border-bone/10">
              <table className="w-full text-left text-[13.5px]">
                <thead className="bg-ink-2 text-[11px] uppercase tracking-[0.1em] text-slate">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">{t('quote.vehicle')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{t('common.minimum')}</th>
                    <th className="px-4 py-2.5 text-right font-medium">{t('common.perKm')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bone/[0.07]">
                  {data.rates.map((rate) => (
                    <tr key={rate.id}>
                      <td className="px-4 py-2.5 text-bone/90">{rate.rateClass}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate">{rupees(rate.minCharge)}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate">{rupees(rate.perKm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[12px] text-slate">
              {lang === 'ta'
                ? 'இது அடிப்படை கட்டணம். ஏற்றும் உதவி, பேக்கிங் மற்றும் GST தனியாக.'
                : 'Base rates only. Loading help, packing and GST are charged separately.'}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <h2 className="mt-10 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
              {t('home.faq.title')}
            </h2>
            <div className="mt-4">
              <Accordion items={faqs} />
            </div>
          </Reveal>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="font-display text-[17px] text-bone">{t('home.cta.title')}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-slate">{t('home.hero.note')}</p>
            <Link to="/quote" className={`${btnPrimary} mt-5 w-full`}>
              {t('services.quoteCta')}
              <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
            <a href={phoneHref(data.profile.phone1)} className={`${btnGhost} mt-2.5 w-full`}>
              <Phone size={15} strokeWidth={1.6} aria-hidden="true" />
              {t('common.call')}
            </a>
            <div className="mt-5 border-t border-bone/10 pt-4 text-[12.5px] leading-relaxed text-slate">
              {pick(data.profile.addressTa, data.profile.addressEn)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
