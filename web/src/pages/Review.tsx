import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Star } from 'lucide-react';
import { useI18n } from '../i18n';
import { ApiError, api } from '../lib/api';
import { Reveal, SectionHeading, btnGhost, btnPrimary } from '../components/ui';
import type { ReviewInfo } from '../lib/types';

export function ReviewPage() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const ref = (params.get('ref') ?? '').trim().toUpperCase();
  const token = params.get('t') ?? '';

  const [info, setInfo] = useState<ReviewInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!ref || !token) {
      setLoading(false);
      setError(t('review.invalidLink'));
      return;
    }
    let cancelled = false;
    api
      .reviewInfo(ref, token)
      .then((response) => {
        if (cancelled) return;
        setInfo(response);
        if (response.review) {
          setRating(response.review.rating);
          setComment(response.review.comment);
          setName(response.review.customerName);
        }
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        if (caught instanceof ApiError) {
          if (caught.code === 'invalid_review_link') setError(t('review.invalidLink'));
          else if (caught.code === 'not_delivered') setError(t('review.notDelivered'));
          else if (caught.status === 404) setError(t('review.notFound'));
          else setError(t('common.error'));
        } else {
          setError(t('common.error'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, token]);

  const submit = async () => {
    if (rating < 1) {
      setError(t('review.pickRating'));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api.submitReview({ ref, token, rating, comment: comment.trim(), name: name.trim() });
      setDone(true);
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.code === 'already_reviewed') {
          setInfo((current) => (current ? { ...current, canReview: false, alreadyReviewed: true } : current));
          setError(t('review.already'));
        } else if (caught.code === 'not_delivered') setError(t('review.notDelivered'));
        else if (caught.code === 'invalid_review_link') setError(t('review.invalidLink'));
        else setError(caught.message);
      } else {
        setError(t('common.error'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const already = done || Boolean(info?.alreadyReviewed && !info?.canReview);

  return (
    <div className="container-page py-14">
      <Reveal>
        <SectionHeading as="h1" eyebrow="Review" title={t('review.title')} sub={t('review.sub')} />
      </Reveal>

      {ref ? (
        <p className="mt-4 font-mono text-[12px] text-slate">
          {t('review.ref')}: <span className="text-bone">{ref}</span>
        </p>
      ) : null}

      <div className="mt-6 max-w-xl">
        {loading ? (
          <p className="text-[13.5px] text-slate">{t('common.loading')}</p>
        ) : already ? (
          <div className="card p-6">
            <p className="flex items-center gap-2 text-[15px] text-signal-green">
              <Check size={17} strokeWidth={2} aria-hidden="true" />
              {done ? t('review.thanksTitle') : t('review.already')}
            </p>
            {done ? <p className="mt-2 text-[13px] text-slate">{t('review.thanksBody')}</p> : null}
            {info?.review ? (
              <div className="mt-4 rounded-btn border border-stone bg-ink p-4">
                <p className="flex items-center gap-1" aria-label={`${info.review.rating} / 5`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={15}
                      strokeWidth={1.6}
                      className={star <= info.review!.rating ? 'fill-gold text-gold' : 'text-stone'}
                      aria-hidden="true"
                    />
                  ))}
                </p>
                {info.review.comment ? (
                  <p className="mt-2 text-[13px] leading-relaxed text-bone/85">{info.review.comment}</p>
                ) : null}
              </div>
            ) : null}
            <Link to="/" className={`${btnGhost} mt-5`}>
              {t('review.backHome')}
            </Link>
          </div>
        ) : info ? (
          <div className="card p-6">
            <fieldset>
              <legend className="label">{t('review.rating')}</legend>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-pressed={rating === star}
                    aria-label={`${star} ${t('review.star')}`}
                    className="rounded-btn p-1 transition-colors hover:bg-gold/10"
                  >
                    <Star
                      size={26}
                      strokeWidth={1.5}
                      className={star <= rating ? 'fill-gold text-gold' : 'text-slate/60'}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="mt-5 block">
              <span className="label">{t('review.comment')}</span>
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value.slice(0, 1000))}
                rows={4}
                maxLength={1000}
                placeholder={t('review.commentPlaceholder')}
                className="field resize-y"
              />
            </label>

            <label className="mt-4 block">
              <span className="label">
                {t('review.name')} ({t('review.nameOptional')})
              </span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 80))}
                maxLength={80}
                className="field"
                autoComplete="name"
              />
            </label>

            {error ? (
              <p className="mt-4 rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px] text-bone/90">
                {error}
              </p>
            ) : null}

            <button
              type="button"
              disabled={submitting || rating < 1}
              onClick={() => void submit()}
              className={`${btnPrimary} mt-5`}
            >
              {submitting ? t('review.submitting') : t('review.submit')}
            </button>
          </div>
        ) : (
          <div className="card p-6">
            <p className="rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px] text-bone/90">
              {error ?? t('common.error')}
            </p>
            <Link to="/" className={`${btnGhost} mt-4`}>
              {t('review.backHome')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
