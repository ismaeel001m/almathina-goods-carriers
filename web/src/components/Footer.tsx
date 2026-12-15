import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { formatPhone, phoneHref } from '../lib/useBusiness';
import type { BusinessProfile } from '../lib/types';
import { useBusinessData } from '../lib/business';
import { SERVICES } from '../content/services';

const legal = [
  { to: '/terms', key: 'legal.terms' as const },
  { to: '/privacy', key: 'legal.privacy' as const },
  { to: '/refunds', key: 'legal.refunds' as const },
  { to: '/restricted-goods', key: 'legal.restricted' as const },
  { to: '/grievance', key: 'legal.grievance' as const },
  { to: '/cookies', key: 'legal.cookies' as const },
];

export function Footer({ profile }: { profile: BusinessProfile }) {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();
  const year = new Date().getFullYear();
  const services = data.services.length
    ? data.services.map((row) => ({
        slug: row.slug,
        titleTa: row.titleTa ?? SERVICES.find((item) => item.slug === row.slug)?.titleTa ?? '',
        titleEn: row.titleEn ?? SERVICES.find((item) => item.slug === row.slug)?.titleEn ?? '',
      }))
    : SERVICES;

  return (
    <footer className="border-t border-stone bg-ink-2">
      <div className="container-page grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="font-display text-lg text-bone">{pick(profile.tamilName, profile.englishName)}</p>
          <p className="mt-2 max-w-xs text-[13.5px] leading-relaxed text-slate">{t('footer.tagline')}</p>
          <div className="mt-5 space-y-1.5 font-mono text-[13px] text-bone/85">
            <a href={phoneHref(profile.phone1)} className="block hover:text-gold-soft">
              {formatPhone(profile.phone1)}
            </a>
            <a href={phoneHref(profile.phone2)} className="block hover:text-gold-soft">
              {formatPhone(profile.phone2)}
            </a>
            <a href={`mailto:${profile.email}`} className="block break-all text-slate hover:text-gold-soft">
              {profile.email}
            </a>
          </div>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-slate">
            {pick(profile.addressTa, profile.addressEn)}
          </p>
          {profile.gstin ? (
            <p className="mt-2 font-mono text-[12px] text-slate">GSTIN {profile.gstin}</p>
          ) : null}
        </div>

        <div className="md:col-span-3">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">{t('footer.services')}</p>
          <ul className="space-y-2 text-[13.5px] text-bone/80">
            {services.slice(0, 6).map((service) => (
              <li key={service.slug}>
                <Link to={`/services/${service.slug}`} className="hover:text-gold-soft">
                  {pick(service.titleTa, service.titleEn)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/services" className="text-slate hover:text-gold-soft">
                {t('home.services.all')}
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">{t('footer.company')}</p>
          <ul className="space-y-2 text-[13.5px] text-bone/80">
            <li><Link to="/fleet" className="hover:text-gold-soft">{t('nav.fleet')}</Link></li>
            <li><Link to="/coverage" className="hover:text-gold-soft">{t('nav.coverage')}</Link></li>
            <li><Link to="/track" className="hover:text-gold-soft">{t('nav.track')}</Link></li>
            <li><Link to="/about" className="hover:text-gold-soft">{t('nav.about')}</Link></li>
            <li><Link to="/contact" className="hover:text-gold-soft">{t('nav.contact')}</Link></li>
            <li><Link to="/admin/business" className="text-slate hover:text-gold-soft">{t('footer.admin')}</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-gold">{t('footer.legal')}</p>
          <ul className="space-y-2 text-[13.5px] text-bone/80">
            {legal.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="hover:text-gold-soft">
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12px] leading-relaxed text-slate">
            {pick(profile.hoursTa, profile.hoursEn)}
          </p>
        </div>
      </div>

      <div className="border-t border-stone">
        <div className="container-page flex flex-col gap-2 py-5 text-[12px] text-slate sm:flex-row sm:items-center sm:justify-between">
          <p>
            {profile.legalEntityName ?? profile.englishName} · {pick(profile.proprietorTa, profile.proprietorEn)}
          </p>
          <p>
            © {year} {profile.englishName}. {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
}
