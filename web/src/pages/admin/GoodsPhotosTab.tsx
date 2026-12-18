import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { useI18n } from '../../i18n';
import { ApiError, api } from '../../lib/api';
import { btnGhost, btnPrimary } from '../../components/ui';
import type { GoodsPhotoPreset } from '../../lib/types';

/**
 * Staff helper: pick a common goods type, read its Gemini prompt, upload a
 * photo, and get a short item description to copy into the booking. The photo
 * is sent to the API only; nothing is stored in the database.
 */
export function GoodsPhotosTab() {
  const { t, pick } = useI18n();
  const [presets, setPresets] = useState<GoodsPhotoPreset[]>([]);
  const [configured, setConfigured] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'prompt' | 'description' | null>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    api
      .goodsPhotoPresets()
      .then((response) => {
        setPresets(response.presets);
        setConfigured(response.configured);
        setSelectedId(response.presets[0]?.id ?? '');
      })
      .catch((caught) => setError(caught instanceof ApiError ? caught.message : t('common.error')));
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selected = presets.find((item) => item.id === selectedId) ?? null;

  const copyText = async (value: string, which: 'prompt' | 'description') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setError(pick('நகலெடுக்க முடியவில்லை. உரையை கைமுறையாக தேர்வு செய்து நகலெடுக்கவும்.', 'Could not copy. Select the text and copy it by hand.'));
    }
  };

  const describe = async () => {
    setError(null);
    if (!selected) {
      setError(t('admin.goodsPhoto.pickPreset'));
      return;
    }
    if (!file) {
      setError(t('admin.goodsPhoto.noPhoto'));
      return;
    }
    setBusy(true);
    setDescription('');
    try {
      const result = await api.describeGoodsPhoto(selected.id, file);
      setDescription(result.description);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-card border border-gold/25 bg-ink-2 p-5">
        <h2 className="text-[15px] text-bone">{t('admin.tabs.goodsPhotos')}</h2>
        <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-slate">{t('admin.goodsPhoto.note')}</p>

        {!configured && presets.length > 0 ? (
          <p className="mt-4 rounded-btn border border-signal-amber/40 bg-signal-amber/10 p-3 text-[12.5px] leading-relaxed text-bone/90">
            {t('admin.goodsPhoto.notConfigured')}
          </p>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[12.5px] text-bone/90">{error}</p>
        ) : null}

        <div className="mt-5">
          <p className="label">{t('admin.goodsPhoto.preset')}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {presets.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setDescription('');
                  setError(null);
                }}
                className={`rounded-btn border px-3 py-1.5 text-[12.5px] transition-colors ${
                  selectedId === item.id
                    ? 'border-gold/60 bg-gold/10 text-bone'
                    : 'border-stone text-slate hover:text-bone'
                }`}
              >
                {pick(item.labelTa, item.labelEn)}
              </button>
            ))}
          </div>
        </div>

        {selected ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="rounded-btn border border-stone bg-ink p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="label">{t('admin.goodsPhoto.prompt')}</p>
                <button
                  type="button"
                  onClick={() => void copyText(selected.prompt, 'prompt')}
                  className={`${btnGhost} !px-2.5 !py-1 !text-[11.5px]`}
                >
                  {copied === 'prompt' ? (
                    <Check size={13} strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <Copy size={13} strokeWidth={1.8} aria-hidden="true" />
                  )}
                  {copied === 'prompt' ? t('admin.goodsPhoto.copied') : t('admin.goodsPhoto.copyPrompt')}
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-bone/85">
                {selected.prompt}
              </p>
              <p className="mt-2 text-[11.5px] leading-relaxed text-slate">
                {t('admin.goodsPhoto.hintLabel')}: {pick(selected.hintTa, selected.hintEn)}
              </p>
            </div>

            <div className="rounded-btn border border-stone bg-ink p-3.5">
              <p className="label">{t('admin.goodsPhoto.photo')}</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setDescription('');
                  setError(null);
                }}
                className="field mt-2 file:mr-3 file:rounded-[3px] file:border file:border-stone file:bg-ink-2 file:px-2.5 file:py-1 file:text-[12px] file:text-bone"
              />
              <p className="mt-1.5 text-[11.5px] text-slate">{t('admin.goodsPhoto.choose')}</p>
              {preview ? (
                <img
                  src={preview}
                  alt={pick(selected.labelTa, selected.labelEn)}
                  className="mt-3 max-h-52 w-full rounded-[3px] border border-stone object-contain"
                />
              ) : null}
              <button
                type="button"
                disabled={busy || !file || !configured}
                onClick={() => void describe()}
                className={`${btnPrimary} mt-3`}
              >
                <Sparkles size={14} strokeWidth={1.7} aria-hidden="true" />
                {busy ? t('admin.goodsPhoto.working') : t('admin.goodsPhoto.describe')}
              </button>
            </div>
          </div>
        ) : null}

        {description ? (
          <div className="mt-5 rounded-btn border border-gold/25 bg-ink p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="label">{t('admin.goodsPhoto.result')}</p>
              <button
                type="button"
                onClick={() => void copyText(description, 'description')}
                className={`${btnGhost} !px-2.5 !py-1 !text-[11.5px]`}
              >
                {copied === 'description' ? (
                  <Check size={13} strokeWidth={1.8} aria-hidden="true" />
                ) : (
                  <Copy size={13} strokeWidth={1.8} aria-hidden="true" />
                )}
                {copied === 'description' ? t('admin.goodsPhoto.copied') : t('admin.goodsPhoto.copyDescription')}
              </button>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-[13.5px] leading-relaxed text-bone/90">{description}</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
