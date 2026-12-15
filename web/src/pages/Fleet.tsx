import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { maskPlate } from '../lib/format';
import { rupees } from '../lib/useBusiness';
import { Reveal, SectionHeading } from '../components/ui';
import { TruckArt } from '../components/TruckArt';

export function FleetPage() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading as="h1" eyebrow="Fleet" title={t('fleet.title')} sub={t('fleet.sub')} />
      </Reveal>

      <div className="mt-10 space-y-4">
        {data.vehicles.map((vehicle, index) => {
          const rate = data.rates.find((item) => item.rateClass === vehicle.rateClass);
          return (
            <Reveal key={vehicle.id} delay={index * 40}>
              <article className="card grid gap-6 p-5 sm:grid-cols-[220px_1fr] sm:p-6">
                <div className="flex items-center justify-center rounded-btn bg-ink p-3">
                  {vehicle.photoUrl ? (
                    <img
                      src={vehicle.photoUrl}
                      alt={`${vehicle.class} ${maskPlate(vehicle.plate)}`}
                      className="h-28 w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <TruckArt className="h-28 w-full" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-[19px] text-bone">
                        {vehicle.class}
                        <span className="ml-2 text-[13px] font-normal text-slate">{vehicle.model}</span>
                      </h2>
                      <p className="mt-1 font-mono text-[11.5px] tracking-[0.06em] text-slate">
                        {maskPlate(vehicle.plate)}
                      </p>
                    </div>
                    {rate ? (
                      <p className="font-mono text-[13px] text-bone/90">
                        {rupees(rate.minCharge)} · {rupees(rate.perKm)}/{t('common.perKm')}
                      </p>
                    ) : (
                      <p className="text-[12.5px] text-slate">{t('fleet.rateOnRequest')}</p>
                    )}
                  </div>

                  <p className="mt-3 text-[13.5px] leading-relaxed text-slate">
                    {pick(vehicle.suitsTa, vehicle.suitsEn)}
                  </p>

                  <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-stone pt-3 text-[12.5px]">
                    <div>
                      <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate">
                        {t('fleet.capacity')}
                      </dt>
                      <dd className="mt-0.5 text-bone/90">
                        {vehicle.capacityKg ? `${vehicle.capacityKg.toLocaleString('en-IN')} kg` : '—'}
                        {vehicle.lengthFt ? ` · ${vehicle.lengthFt} ft` : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate">
                        {t('fleet.body')}
                      </dt>
                      <dd className="mt-0.5 text-bone/90">{t(`fleet.body.${vehicle.body}` as 'fleet.body.open')}</dd>
                    </div>
                    <div className="ml-auto self-end">
                      {rate ? (
                        <Link
                          to={`/quote?vehicle=${vehicle.id}`}
                          className="inline-flex items-center gap-1.5 text-[13px] text-gold-soft hover:text-gold"
                        >
                          {t('fleet.book')} <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
                        </Link>
                      ) : (
                        <a href="tel:+919790051777" className="text-[13px] text-gold-soft hover:text-gold">
                          {t('quote.vehicleRateOnRequest')}
                        </a>
                      )}
                    </div>
                  </dl>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
