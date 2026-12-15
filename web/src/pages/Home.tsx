import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Dumbbell,
  Home as HomeIcon,
  MapPin,
  Package,
  Phone,
  Route as RouteIcon,
  ShoppingBag,
  Truck,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { formatPhone, phoneHref, whatsappHref } from '../lib/useBusiness';
import { maskPlate } from '../lib/format';
import { SERVICES } from '../content/services';
import { Accordion, Lattice, Reveal, SectionHeading, btnGhost, btnPrimary } from '../components/ui';
import { TruckArt } from '../components/TruckArt';

const ICONS: Record<string, LucideIcon> = {
  'house-shifting': HomeIcon,
  'office-shifting': Building2,
  'gym-shifting': Dumbbell,
  'godown-shifting': Warehouse,
  'part-load': Package,
  'mini-truck': Truck,
  'long-distance': RouteIcon,
  'ecommerce-distribution': ShoppingBag,
};

export function Home() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();
  const navigate = useNavigate();
  const [ref, setRef] = useState('');
  const profile = data.profile;
  const photos = data.media.filter((item) => item.kind === 'photo');
  // Only the video the owner picked for the hero plays in the hero card.
  const heroVideo = data.media.find(
    (item) => item.kind === 'video' && item.published && item.url && item.section === 'hero',
  );

  const faqs = [1, 2, 3, 4, 5, 6].map((index) => ({
    question: t(`home.faq.${index}.q` as 'home.faq.1.q'),
    answer: t(`home.faq.${index}.a` as 'home.faq.1.a'),
  }));

  // Titles come from the backend when services were edited in the console.
  const services = data.services.length
    ? data.services.map((row) => {
        const copy = SERVICES.find((item) => item.slug === row.slug);
        return {
          slug: row.slug,
          titleTa: row.titleTa ?? copy?.titleTa ?? '',
          titleEn: row.titleEn ?? copy?.titleEn ?? '',
          summaryTa: copy?.summaryTa ?? '',
          summaryEn: copy?.summaryEn ?? '',
        };
      })
    : SERVICES;

  return (
    <>
      <section className="relative overflow-hidden border-b border-stone">
        <Lattice />
        <div className="container-page relative grid items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <span className="mb-4 block h-px w-10 bg-gold" aria-hidden="true" />
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
              {t('home.hero.eyebrow')}
            </p>
            <h1 className="max-w-xl text-[2.15rem] leading-[1.15] text-bone sm:text-[2.9rem]">
              {t('home.hero.title')}
            </h1>
            <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-slate">{t('home.hero.sub')}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/quote" className={btnPrimary}>
                {t('home.hero.quote')}
                <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </Link>
              <a href={phoneHref(profile.phone1)} className={btnGhost}>
                <Phone size={15} strokeWidth={1.6} aria-hidden="true" />
                {t('home.hero.call')}
              </a>
            </div>

            <form
              className="mt-8 max-w-md"
              onSubmit={(event) => {
                event.preventDefault();
                navigate(ref.trim() ? `/track?ref=${encodeURIComponent(ref.trim().toUpperCase())}` : '/track');
              }}
            >
              <label htmlFor="hero-ref" className="mb-1.5 block text-[12.5px] text-slate">
                {t('home.hero.trackLabel')}
              </label>
              <div className="flex gap-2">
                <input
                  id="hero-ref"
                  value={ref}
                  onChange={(event) => setRef(event.target.value)}
                  placeholder={t('home.hero.trackPlaceholder')}
                  className="field font-mono text-[13px]"
                  autoComplete="off"
                />
                <button type="submit" className="shrink-0 rounded-btn border border-stone px-4 text-[13px] text-bone hover:border-gold/60">
                  {t('home.hero.trackCta')}
                </button>
              </div>
              <p className="mt-2 text-[12px] text-slate">{t('home.hero.note')}</p>
            </form>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute inset-x-6 top-6 bottom-6 rounded-card bg-gold/5 blur-2xl" />
            <div className="relative card overflow-hidden">
              <div className="flex items-center justify-between border-b border-stone px-4 py-2.5">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-slate">
                  TN 31 · Madurai
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-signal-green">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal-green" />
                  On the road
                </span>
              </div>
              {heroVideo ? (
                <video
                  key={heroVideo.id}
                  src={heroVideo.url}
                  className="h-[260px] w-full bg-ink object-cover sm:h-[340px]"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={pick(heroVideo.altTa, heroVideo.altEn) || profile.englishName}
                />
              ) : (
                <div className="flex h-[260px] w-full items-center justify-center bg-ink sm:h-[340px]">
                  <TruckArt className="w-full max-w-xl" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-stone bg-ink-2">
        <div className="container-page grid grid-cols-2 divide-x divide-stone py-6 sm:grid-cols-4">
          {[
            { value: String(data.vehicles.length), label: t('home.stats.vehicles') },
            { value: String(services.length), label: t('home.stats.services') },
            { value: t('coverage.local'), label: t('home.stats.base') },
            { value: '7 am – 9 pm', label: t('home.stats.hours') },
          ].map((item, index) => (
            <div key={item.label} className={`px-4 ${index === 0 ? 'pl-0' : ''}`}>
              <p className="font-display text-[19px] text-bone">{item.value}</p>
              <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-16">
        <Reveal>
          <SectionHeading eyebrow="01" title={t('home.services.title')} sub={t('home.services.sub')} />
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Icon = ICONS[service.slug] ?? Package;
            return (
              <Reveal key={service.slug} delay={index * 40}>
                <Link
                  to={`/services/${service.slug}`}
                  className="group flex h-full flex-col rounded-card border border-stone bg-ink-2 p-5 transition-colors hover:border-gold/40"
                >
                  <Icon size={22} strokeWidth={1.5} className="text-gold" aria-hidden="true" />
                  <p className="mt-4 font-display text-[15.5px] text-bone">{pick(service.titleTa, service.titleEn)}</p>
                  <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate">
                    {pick(service.summaryTa, service.summaryEn)}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[12.5px] text-gold-soft opacity-0 transition-opacity group-hover:opacity-100">
                    {t('common.readMore')} <ArrowRight size={13} strokeWidth={1.8} />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-y border-stone bg-ink-2 py-16">
        <div className="container-page">
          <Reveal>
            <SectionHeading eyebrow="02" title={t('home.why.title')} />
          </Reveal>
          <div className="mt-8 grid gap-8 sm:grid-cols-3">
            {[1, 2, 3].map((index, position) => (
              <Reveal key={index} delay={position * 60}>
                <p className="font-mono text-[11px] text-gold">0{index}</p>
                <h3 className="mt-2 text-[17px] text-bone">{t(`home.why.${index}.title` as 'home.why.1.title')}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-slate">
                  {t(`home.why.${index}.body` as 'home.why.1.body')}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <SectionHeading eyebrow="03" title={t('home.coverage.title')} sub={t('home.coverage.sub')} />
            <Link to="/coverage" className={`${btnGhost} mt-6`}>
              {t('home.coverage.cta')}
              <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={80}>
            <div className="card overflow-hidden">
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-stone text-[11px] uppercase tracking-[0.12em] text-slate">
                    <th className="px-4 py-3 font-medium">{t('coverage.lane')}</th>
                    <th className="px-4 py-3 text-right font-medium">{t('coverage.km')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone">
                  {[
                    ['Chennai', '462'],
                    ['Bengaluru', '435'],
                    ['Coimbatore', '213'],
                    ['Trichy', '130'],
                    ['Tirunelveli', '150'],
                    ['Madurai city', '15'],
                  ].map(([city, km]) => (
                    <tr key={city}>
                      <td className="px-4 py-2.5 text-bone/90">{city}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-slate">{km}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-stone bg-ink-2 py-16">
        <div className="container-page">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="04" title={t('home.fleet.title')} sub={t('home.fleet.sub')} />
              <Link to="/fleet" className="inline-flex items-center gap-1.5 text-[13.5px] text-gold-soft hover:text-gold">
                {t('home.fleet.cta')} <ArrowRight size={14} strokeWidth={1.8} />
              </Link>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.vehicles.slice(0, 6).map((vehicle, index) => {
              const rate = data.rates.find((item) => item.rateClass === vehicle.rateClass);
              return (
                <Reveal key={vehicle.id} delay={index * 40}>
                  <div className="card flex h-full flex-col p-5">
                    {vehicle.photoUrl ? (
                      <img
                        src={vehicle.photoUrl}
                        alt={`${vehicle.class} ${maskPlate(vehicle.plate)}`}
                        className="mb-4 h-36 w-full rounded-btn object-cover"
                        loading="lazy"
                      />
                    ) : null}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-[17px] text-bone">{vehicle.class}</p>
                        <p className="mt-0.5 text-[12.5px] text-slate">{vehicle.model}</p>
                      </div>
                      <span className="rounded-[3px] border border-stone px-1.5 py-0.5 font-mono text-[10.5px] text-slate">
                        {maskPlate(vehicle.plate)}
                      </span>
                    </div>
                    <p className="mt-4 text-[13px] leading-relaxed text-slate">{pick(vehicle.suitsTa, vehicle.suitsEn)}</p>
                    <div className="mt-4 flex items-end justify-between border-t border-stone pt-3">
                      <span className="text-[12.5px] text-slate">
                        {vehicle.capacityKg ? `${vehicle.capacityKg.toLocaleString('en-IN')} kg` : '—'}
                      </span>
                      {rate ? (
                        <span className="font-mono text-[12.5px] text-bone/90">
                          ₹{rate.minCharge} · ₹{rate.perKm}/{t('common.perKm')}
                        </span>
                      ) : (
                        <span className="text-[12px] text-slate">{t('fleet.rateOnRequest')}</span>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {photos.length > 0 ? (
        <section className="container-page py-16">
          <Reveal>
            <SectionHeading eyebrow="05" title={t('home.photos.title')} sub={t('home.photos.sub')} />
          </Reveal>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, index) => (
              <Reveal key={photo.id} delay={index * 40}>
                <img
                  src={photo.url}
                  alt={pick(photo.altTa, photo.altEn) || 'Almathina Goods Carriers vehicle'}
                  className="h-64 w-full rounded-card border border-stone object-cover"
                  loading="lazy"
                />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      <section className="container-page py-16">
        <Reveal>
          <SectionHeading eyebrow={photos.length > 0 ? '06' : '05'} title={t('home.how.title')} />
        </Reveal>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((index, position) => (
            <Reveal key={index} delay={position * 50} as="li">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-gold">0{index}</span>
                <span className="h-px flex-1 bg-stone" />
              </div>
              <h3 className="mt-3 text-[16px] text-bone">{t(`home.how.${index}.title` as 'home.how.1.title')}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate">
                {t(`home.how.${index}.body` as 'home.how.1.body')}
              </p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container-page pb-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-card border border-gold/30 bg-ink-2 p-7 sm:p-9">
            <Lattice />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div>
                <h2 className="max-w-md text-[22px] text-bone sm:text-[26px]">{t('home.estimate.title')}</h2>
                <p className="mt-2 max-w-md text-[14px] text-slate">{t('home.estimate.sub')}</p>
              </div>
              <Link to="/quote" className={btnPrimary}>
                {t('home.estimate.cta')}
                <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-stone bg-ink-2 py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <SectionHeading eyebrow="06" title={t('home.faq.title')} />
            <p className="mt-4 flex items-center gap-2 text-[13px] text-slate">
              <MapPin size={14} strokeWidth={1.5} aria-hidden="true" />
              {pick(profile.addressTa, profile.addressEn)}
            </p>
          </Reveal>
          <Reveal delay={60}>
            <Accordion items={faqs} />
          </Reveal>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-8 sm:grid-cols-2">
          <Reveal>
            <div className="card p-6">
              <h2 className="text-[19px] text-bone">{t('home.driver.title')}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-slate">{t('home.driver.sub')}</p>
              <a
                href={whatsappHref(profile.whatsapp, 'Driver enquiry for Almathina Goods Carriers')}
                className={`${btnGhost} mt-5`}
                target="_blank"
                rel="noreferrer"
              >
                {t('home.driver.cta')}
              </a>
            </div>
          </Reveal>
          <Reveal delay={60}>
            <div className="card p-6">
              <h2 className="text-[19px] text-bone">{t('home.cta.title')}</h2>
              <p className="mt-2 text-[13.5px] text-slate">{t('home.cta.sub')}</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={phoneHref(profile.phone1)} className={btnPrimary}>
                  <Phone size={15} strokeWidth={1.6} aria-hidden="true" />
                  {formatPhone(profile.phone1)}
                </a>
                <a href={phoneHref(profile.phone2)} className={btnGhost}>
                  <Phone size={15} strokeWidth={1.6} aria-hidden="true" />
                  {formatPhone(profile.phone2)}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
