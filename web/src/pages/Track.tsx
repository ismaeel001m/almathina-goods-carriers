import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useI18n } from '../i18n';
import { ApiError, api } from '../lib/api';
import { shortDate } from '../lib/format';
import { Reveal, SectionHeading, btnPrimary } from '../components/ui';
import type { TrackResponse } from '../lib/types';

const STAGES = ['new', 'contacted', 'booked', 'loading', 'in_transit', 'delivered'];

export function TrackPage() {
  const { t } = useI18n();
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

  const currentIndex = result ? STAGES.indexOf(result.status) : -1;

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading eyebrow="Track" title={t('track.title')} sub={t('track.sub')} />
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
              <span className="rounded-btn border border-bone/20 px-2.5 py-1 text-[12px] text-bone/85">
                {t(`track.status.${result.status}` as 'track.status.booked')}
              </span>
            </div>

            <ol className="mt-6 space-y-3">
              {STAGES.map((stage, index) => {
                const done = currentIndex >= index;
                return (
                  <li key={stage} className="flex items-center gap-3">
                    <span
                      className={`h-2 w-2 rounded-full ${done ? 'bg-gold' : 'bg-bone/20'}`}
                      aria-hidden="true"
                    />
                    <span className={`text-[13.5px] ${done ? 'text-bone' : 'text-slate'}`}>
                      {t(`track.status.${stage}` as 'track.status.booked')}
                    </span>
                  </li>
                );
              })}
            </ol>

            <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-bone/10 pt-4 text-[13px]">
              <div>
                <dt className="text-slate">{t('track.pickup')}</dt>
                <dd className="text-bone/90">{result.pickupCity}</dd>
              </div>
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
          </div>
        </div>
      ) : null}
    </div>
  );
}
