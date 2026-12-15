import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Search } from 'lucide-react';
import { useI18n } from '../i18n';
import { ApiError, api } from '../lib/api';
import { shortDate } from '../lib/format';
import { rupees } from '../lib/useBusiness';
import { Reveal, SectionHeading, btnPrimary } from '../components/ui';
import type { TrackResponse } from '../lib/types';

/** The stages a job actually moves through, in order. */
const JOB_STAGES = ['booked', 'loading', 'in_transit', 'delivered'] as const;

/** A quote that has not been confirmed yet has its own short ladder. */
const QUOTE_STAGES = ['new', 'contacted', 'booked'] as const;

type Stage = (typeof JOB_STAGES)[number] | (typeof QUOTE_STAGES)[number];

function stamp(value: string, lang: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TrackPage() {
  const { t, lang } = useI18n();
  const [params, setParams] = useSearchParams();
  const [ref, setRef] = useState(params.get('ref') ?? '');
  const [result, setResult] = useState<TrackResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const lookup = async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await api.track(value.trim().toUpperCase());
      setResult(response);
    } catch (caught) {
      setError(caught instanceof ApiError && caught.status === 404 ? t('track.notFound') : t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = params.get('ref');
    if (initial) lookup(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stages: readonly Stage[] = result?.kind === 'shipment' ? JOB_STAGES : QUOTE_STAGES;
  const declined = result?.status === 'declined';
  const currentIndex = result && !declined ? stages.indexOf(result.status as Stage) : -1;
  const lastEvent = result?.events && result.events.length > 0 ? result.events[result.events.length - 1] : null;
  const advancePaid = result?.paymentStatus === 'paid';
  const advanceRefunded = result?.paymentStatus === 'refunded';
  const showAdvance = Boolean(result) && (advancePaid || advanceRefunded || !declined);

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading as="h1" eyebrow="Track" title={t('track.title')} sub={t('track.sub')} />
      </Reveal>

      <form
        className="mt-8 flex max-w-lg gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setParams(ref ? { ref: ref.toUpperCase() } : {});
          lookup(ref);
        }}
      >
        <input
          value={ref}
          onChange={(event) => setRef(event.target.value.toUpperCase().slice(0, 20))}
          placeholder={t('home.hero.trackPlaceholder')}
          className="field font-mono"
          aria-label={t('track.ref')}
        />
        <button type="submit" className={`${btnPrimary} shrink-0`} disabled={loading}>
          <Search size={15} strokeWidth={1.8} aria-hidden="true" />
          {loading ? t('common.loading') : t('track.cta')}
        </button>
      </form>

      {error ? <p className="mt-5 max-w-lg rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px]">{error}</p> : null}

      {result ? (
        <div className="mt-8 max-w-2xl">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[17px] tracking-[0.06em] text-gold-soft">{result.ref}</p>
              <span
                className={`rounded-btn border px-2.5 py-1 text-[12px] ${
                  declined ? 'border-signal-red/50 text-signal-red' : 'border-bone/20 text-bone/85'
                }`}
              >
                {t(`track.status.${result.status}` as 'track.status.booked')}
              </span>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
              {result.pickupCity ? (
                <div>
                  <dt className="text-slate">{t('track.pickup')}</dt>
                  <dd className="text-bone/90">{result.pickupCity}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-slate">{t('track.drop')}</dt>
                <dd className="text-bone/90">{result.dropCity}</dd>
              </div>
              {result.plateMasked ? (
                <div>
                  <dt className="text-slate">{t('track.vehicle')}</dt>
                  <dd className="font-mono text-bone/90">{result.plateMasked}</dd>
                </div>
              ) : null}
              {result.scheduledFor ? (
                <div>
                  <dt className="text-slate">{t('track.scheduled')}</dt>
                  <dd className="text-bone/90">{shortDate(result.scheduledFor)}</dd>
                </div>
              ) : null}
            </dl>

            {showAdvance && result ? (
              <div
                className={`mt-5 rounded-btn border p-3.5 ${
                  advancePaid
                    ? 'border-signal-green/40 bg-signal-green/10'
                    : advanceRefunded
                      ? 'border-signal-amber/40 bg-signal-amber/10'
                      : 'border-stone bg-ink'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className={`flex items-center gap-2 text-[13.5px] ${
                      advancePaid ? 'text-signal-green' : advanceRefunded ? 'text-signal-amber' : 'text-slate'
                    }`}
                  >
                    {advancePaid ? <Check size={15} strokeWidth={2} aria-hidden="true" /> : null}
                    {advancePaid
                      ? t('track.advancePaid')
                      : advanceRefunded
                        ? t('track.advanceRefunded')
                        : t('track.advanceUnpaid')}
                  </p>
                  {advancePaid || advanceRefunded ? (
                    <p className="font-mono text-[13.5px] text-bone">
                      {t('track.advance')}: {rupees(result.advanceAmount ?? 0)}
                    </p>
                  ) : null}
                </div>
                {advancePaid ? (
                  <p className="mt-1 text-[12px] leading-relaxed text-slate">{t('track.advancePaidNote')}</p>
                ) : null}
              </div>
            ) : null}

            {declined ? (
              <p className="mt-5 rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px] leading-relaxed text-bone/90">
                {t('track.declinedNote')}
              </p>
            ) : (
              <ol className="mt-6 space-y-3 border-t border-stone pt-5">
                {stages.map((stage, index) => {
                  const done = currentIndex >= index;
                  const event = result.events.find((item) => item.status === stage);
                  return (
                    <li key={stage} className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${done ? 'bg-gold' : 'bg-bone/20'}`}
                        aria-hidden="true"
                      />
                      <span className="flex-1">
                        <span className={`block text-[13.5px] ${done ? 'text-bone' : 'text-slate'}`}>
                          {t(`track.status.${stage}` as 'track.status.booked')}
                        </span>
                        {event ? (
                          <span className="mt-0.5 block font-mono text-[11px] text-slate">{stamp(event.at, lang)}</span>
                        ) : null}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            {lastEvent && !declined ? (
              <p className="mt-4 font-mono text-[11px] text-slate">
                {t('track.updated')} {stamp(lastEvent.at, lang)}
              </p>
            ) : null}

            {result.kind === 'quote' && !declined ? (
              <p className="mt-4 text-[12.5px] leading-relaxed text-slate">{t('track.quoteNote')}</p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
