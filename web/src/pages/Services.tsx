import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { SERVICES } from '../content/services';
import { Reveal, SectionHeading } from '../components/ui';

export function ServicesPage() {
  const { t, pick, pickList } = useI18n();
  const { data } = useBusinessData();

  const rows = SERVICES.map((service) => {
    const dbRow = data.services.find((row) => row.slug === service.slug);
    return {
      ...service,
      title: pick(dbRow?.titleTa ?? service.titleTa, dbRow?.titleEn ?? service.titleEn),
    };
  });

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading as="h1" eyebrow="Services" title={t('services.title')} sub={t('services.sub')} />
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {rows.map((service, index) => (
          <Reveal key={service.slug} delay={index * 40}>
            <Link
              to={`/services/${service.slug}`}
              className="group flex h-full flex-col rounded-card border border-stone bg-ink-2 p-6 transition-colors hover:border-gold/40"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[18px] text-bone">{service.title}</h2>
                <span className="font-mono text-[11px] text-gold">0{index + 1}</span>
              </div>
              <p className="mt-2.5 flex-1 text-[13.5px] leading-relaxed text-slate">
                {pick(service.summaryTa, service.summaryEn)}
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-bone/70">
                {pickList(service.movesTa, service.movesEn).slice(0, 3).map((move) => (
                  <li key={move} className="before:mr-1.5 before:text-gold before:content-['·']">
                    {move}
                  </li>
                ))}
              </ul>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] text-gold-soft">
                {t('common.readMore')} <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
