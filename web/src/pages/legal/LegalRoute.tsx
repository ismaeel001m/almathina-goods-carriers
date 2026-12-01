import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n';
import { useBusinessData } from '../../lib/business';
import { formatPhone, phoneHref } from '../../lib/useBusiness';
import { LEGAL_PAGES } from '../../content/legal';
import { NotFound } from '../NotFound';

export function LegalRoute({ slug }: { slug: string }) {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();
  const page = LEGAL_PAGES.find((item) => item.slug === slug);

  if (!page) return <NotFound />;

  return (
    <div className="container-page py-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_260px]">
        <article>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold">
            {t(`legal.${page.slug === 'terms' ? 'terms' : page.slug === 'privacy' ? 'privacy' : page.slug === 'refunds' ? 'refunds' : page.slug === 'grievance' ? 'grievance' : 'cookies'}` as 'legal.terms')}
          </p>
          <h1 className="mt-2 text-[2rem] leading-tight text-bone sm:text-[2.3rem]">
            {pick(page.title.ta, page.title.en)}
          </h1>
          <p className="mt-2 font-mono text-[11.5px] text-slate">
            {t('legal.lastReviewed')} {page.updated}
          </p>
          <p className="mt-5 max-w-2xl text-[14.5px] leading-relaxed text-bone/85">{pick(page.intro.ta, page.intro.en)}</p>

          <div className="mt-8 space-y-8">
            {page.sections.map((section) => (
              <section key={section.heading.en}>
                <h2 className="text-[17px] text-bone">{pick(section.heading.ta, section.heading.en)}</h2>
                <div className="mt-2.5 space-y-2.5 text-[14px] leading-relaxed text-slate">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph.en}>{pick(paragraph.ta, paragraph.en)}</p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-2.5 space-y-1.5 text-[14px] text-slate">
                    {section.bullets.map((bullet) => (
                      <li key={bullet.en} className="flex gap-2">
                        <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold" />
                        {pick(bullet.ta, bullet.en)}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5 text-[12.5px] leading-relaxed text-slate">
            <p className="font-display text-[14px] text-bone">{pick(data.profile.legalEntityName ?? data.profile.englishName, data.profile.englishName)}</p>
            <p className="mt-2">{pick(data.profile.addressTa, data.profile.addressEn)}</p>
            <p className="mt-3 font-mono">
              <a href={phoneHref(data.profile.phone1)} className="hover:text-gold-soft">{formatPhone(data.profile.phone1)}</a>
              {' · '}
              <a href={phoneHref(data.profile.phone2)} className="hover:text-gold-soft">{formatPhone(data.profile.phone2)}</a>
            </p>
            <a href={`mailto:${data.profile.email}`} className="mt-1 block break-all hover:text-gold-soft">
              {data.profile.email}
            </a>
            <div className="mt-4 border-t border-bone/10 pt-3">
              <Link to="/restricted-goods" className="hover:text-gold-soft">{t('legal.restricted')}</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
