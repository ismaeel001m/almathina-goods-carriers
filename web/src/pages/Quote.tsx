import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Info, Phone } from 'lucide-react';
import { useI18n } from '../i18n';
import { useBusinessData } from '../lib/business';
import { ApiError, api } from '../lib/api';
import { formatPhone, phoneHref, rupees } from '../lib/useBusiness';
import { maskPlate } from '../lib/format';
import { DECLARATION } from '../content/restrictedGoods';
import { loadCheckout } from '../lib/razorpay';
import { Field, Reveal, btnGhost, btnPrimary } from '../components/ui';
import type { EstimateResponse, GoodsCategory, QuoteResponse } from '../lib/types';

const DROP_CITIES = [
  'Madurai',
  'Chennai',
  'Bengaluru',
  'Coimbatore',
  'Trichy',
  'Tirunelveli',
  'Kanyakumari',
  'Rameswaram',
  'Salem',
  'Thanjavur',
  'Dindigul',
  'Theni',
  'Virudhunagar',
  'Sivakasi',
  'Hosur',
  'Kochi',
];

const CATEGORIES: GoodsCategory[] = [
  'household',
  'office',
  'gym',
  'godown',
  'shop_stock',
  'pharma',
  'industrial',
  'machinery',
  'e_waste',
  'other',
];

interface FormState {
  pickupPincode: string;
  dropCity: string;
  goodsCategory: GoodsCategory;
  description: string;
  weightKg: string;
  pickupDate: string;
  loadingHelp: boolean;
  vehicleId: string;
  customerName: string;
  phone: string;
  email: string;
  company: string;
  customerGstin: string;
  insured: boolean;
  declaredValue: string;
  ewayBillNo: string;
  drugLicenceNo: string;
  licenceRef: string;
  declaration: boolean;
  honeypot: string;
}

export function QuotePage() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();
  const [params] = useSearchParams();
  const [step, setStep] = useState(1);
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [estimateError, setEstimateError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuoteResponse | null>(null);
  const [pay, setPay] = useState<{
    state: 'idle' | 'starting' | 'open' | 'paid' | 'failed' | 'unconfirmed';
    message?: string;
  }>({
    state: 'idle',
  });

  const [form, setForm] = useState<FormState>({
    pickupPincode: '',
    dropCity: 'Madurai',
    goodsCategory: 'household',
    description: '',
    weightKg: '',
    pickupDate: '',
    loadingHelp: false,
    vehicleId: params.get('vehicle') ?? '',
    customerName: '',
    phone: '',
    email: '',
    company: '',
    customerGstin: '',
    insured: false,
    declaredValue: '',
    ewayBillNo: '',
    drugLicenceNo: '',
    licenceRef: '',
    declaration: false,
    honeypot: '',
  });

  const set = <K extends keyof FormState,>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const weight = Number(form.weightKg) || 0;
  const priced = useMemo(
    () => data.vehicles.filter((vehicle) => vehicle.rateClass && data.rates.some((rate) => rate.rateClass === vehicle.rateClass)),
    [data.vehicles, data.rates],
  );

  const recommended = useMemo(() => {
    const capable = priced
      .filter((vehicle) => (vehicle.capacityKg ?? 0) >= weight && weight > 0)
      .sort((a, b) => (a.capacityKg ?? 0) - (b.capacityKg ?? 0));
    return capable[0]?.id ?? null;
  }, [priced, weight]);

  const selected = priced.find((vehicle) => vehicle.id === form.vehicleId) ?? null;
  const tooSmall = Boolean(selected && weight > 0 && (selected.capacityKg ?? 0) < weight);

  // Pick a vehicle that fits once the weight is known, so the Next button is
  // not held back by a choice the customer still has to find below the fold.
  useEffect(() => {
    if (weight < 1 || !recommended) return;
    if (form.vehicleId && !tooSmall) return;
    setForm((current) => (current.vehicleId === recommended ? current : { ...current, vehicleId: recommended }));
  }, [weight, recommended, form.vehicleId, tooSmall]);

  useEffect(() => {
    if (form.pickupPincode.length !== 6 || !form.vehicleId || weight < 1 || tooSmall) {
      setEstimate(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api
        .estimate({
          pickupPincode: form.pickupPincode,
          dropCity: form.dropCity,
          vehicleId: form.vehicleId,
          weightKg: weight,
          loadingHelp: form.loadingHelp,
        })
        .then((value) => {
          if (!cancelled) {
            setEstimate(value);
            setEstimateError(null);
          }
        })
        .catch((caught: unknown) => {
          if (!cancelled) {
            setEstimate(null);
            setEstimateError(caught instanceof ApiError ? caught.message : t('common.error'));
          }
        });
    }, 320);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [form.pickupPincode, form.dropCity, form.vehicleId, form.loadingHelp, weight, tooSmall, t]);

  const needsDrugLicence = form.goodsCategory === 'pharma';
  const needsLicenceRef = form.goodsCategory === 'industrial' || form.goodsCategory === 'e_waste';
  const declared = Number(form.declaredValue) || 0;
  const needsEway = declared > 50_000;

  const canContinueFrom1 = /^\d{6}$/.test(form.pickupPincode) && form.dropCity.length > 1;
  const canContinueFrom2 =
    form.description.trim().length >= 3 && weight >= 1 && Boolean(form.vehicleId) && !tooSmall && Boolean(estimate);
  const step2Hint = canContinueFrom2
    ? null
    : weight < 1
      ? pick('மொத்த எடையை (கி.கி.) நிரப்பவும்.', 'Enter the total weight in kg.')
      : !form.vehicleId || tooSmall
        ? pick('இந்த எடைக்கு ஏற்ற வாகனத்தைத் தேர்ந்தெடுக்கவும்.', 'Choose a vehicle that fits this weight.')
        : estimateError
          ? null
          : !estimate
            ? pick('விலை கணக்கிடப்படுகிறது…', 'Calculating the price…')
            : pick('சரக்கு விவரத்தை (குறைந்தது 3 எழுத்துகள்) நிரப்பவும்.', 'Add a short description of the goods.');
  const canSubmit =
    form.customerName.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '')) &&
    form.declaration &&
    !submitting &&
    (!needsDrugLicence || form.drugLicenceNo.trim().length > 0) &&
    (!needsLicenceRef || form.licenceRef.trim().length > 0) &&
    (!form.insured || declared > 0) &&
    (!needsEway || form.ewayBillNo.trim().length > 0);

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await api.quote({
        pickupPincode: form.pickupPincode,
        dropCity: form.dropCity,
        vehicleId: form.vehicleId,
        weightKg: weight,
        pickupDate: form.pickupDate,
        loadingHelp: form.loadingHelp,
        goodsCategory: form.goodsCategory,
        description: form.description.trim(),
        customerName: form.customerName.trim(),
        phone: form.phone,
        email: form.email.trim() || undefined,
        company: form.company.trim() || undefined,
        customerGstin: form.customerGstin.trim() || undefined,
        insured: form.insured,
        declaredValue: form.insured ? declared : undefined,
        ewayBillNo: form.ewayBillNo.trim() || undefined,
        drugLicenceNo: form.drugLicenceNo.trim() || undefined,
        licenceRef: form.licenceRef.trim() || undefined,
        declarationAccepted: true,
        honeypot: form.honeypot,
      });
      setResult(response);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  const startPayment = async () => {
    if (!result) return;
    setPay({ state: 'starting' });
    try {
      const order = await api.createPaymentOrder(result.ref);
      const ready = await loadCheckout();
      if (!ready || !window.Razorpay) {
        setPay({ state: 'failed', message: t('pay.checkoutUnavailable') });
        return;
      }
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: order.name,
        description: order.description,
        order_id: order.orderId,
        prefill: order.prefill,
        theme: { color: '#16191D' },
        handler: async (response) => {
          try {
            await api.verifyPayment(response);
            setPay({ state: 'paid' });
          } catch {
            // The money may have left. Do not offer Pay again: a second payment
            // would charge the customer twice.
            setPay({ state: 'unconfirmed', message: t('pay.verifyFailed') });
          }
        },
        modal: {
          ondismiss: () => setPay((current) => (current.state === 'paid' ? current : { state: 'idle' })),
        },
      });
      checkout.open();
      setPay({ state: 'open' });
    } catch (caught) {
      setPay({ state: 'failed', message: caught instanceof ApiError ? caught.message : t('common.error') });
    }
  };

  if (result) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-xl rounded-card border border-gold/30 bg-ink-2 p-7">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-gold">
            <Check size={17} strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-[24px] text-bone">{t('quote.success.title')}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-slate">{t('quote.success.body')}</p>

          <div className="mt-5 rounded-btn border border-stone bg-ink p-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate">{t('track.ref')}</p>
            <p className="mt-1 font-mono text-[22px] tracking-[0.06em] text-gold-soft">{result.ref}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-stone pt-3 text-[12.5px]">
              <div>
                <dt className="text-slate">{t('quote.vehicle')}</dt>
                <dd className="text-bone/90">{result.vehicleClass}</dd>
              </div>
              <div>
                <dt className="text-slate">{t('quote.distance')}</dt>
                <dd className="font-mono text-bone/90">{result.distanceKm} km</dd>
              </div>
              <div>
                <dt className="text-slate">{t('quote.total')}</dt>
                <dd className="font-mono text-bone">{rupees(result.total)}</dd>
              </div>
              <div>
                <dt className="text-slate">{t('track.vehicle')}</dt>
                <dd className="font-mono text-bone/90">{result.plateMasked}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 rounded-btn border border-stone bg-ink p-4">
            {pay.state === 'paid' ? (
              <>
                <p className="text-[13.5px] text-signal-green">{t('pay.paid')}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate">{t('pay.paidNote')}</p>
              </>
            ) : result.paymentsEnabled ? (
              <>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate">{t('pay.advanceTitle')}</p>
                <p className="mt-1 font-mono text-[21px] text-bone">{rupees(result.advanceAmount)}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate">
                  {t('pay.advanceNote')} ({result.advancePercent}%)
                </p>
                {pay.state === 'unconfirmed' ? (
                  <p className="mt-2 text-[12px] leading-relaxed text-signal-amber">{pay.message}</p>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={pay.state === 'starting' || pay.state === 'open'}
                      onClick={() => void startPayment()}
                      className={`${btnPrimary} mt-3`}
                    >
                      {pay.state === 'starting' || pay.state === 'open' ? t('pay.paying') : t('pay.pay')}
                    </button>
                    {pay.message ? (
                      <p className="mt-2 text-[12px] leading-relaxed text-signal-red/90">{pay.message}</p>
                    ) : null}
                  </>
                )}
              </>
            ) : (
              <>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate">{t('pay.advanceTitle')}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate">{t('pay.off')}</p>
              </>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <a href={result.whatsapp} target="_blank" rel="noreferrer" className={btnPrimary}>
              {t('quote.success.whatsapp')}
            </a>
            <Link to={`/track?ref=${result.ref}`} className={btnGhost}>
              {t('track.cta')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const steps = [t('quote.step1'), t('quote.step2'), t('quote.step3'), t('quote.step4')];

  return (
    <div className="container-page py-12">
      <div className="max-w-2xl">
        <h1 className="text-[2rem] text-bone sm:text-[2.3rem]">{t('quote.title')}</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-slate">{t('quote.sub')}</p>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {steps.map((label, index) => {
          const number = index + 1;
          return (
            <button
              key={label}
              type="button"
              onClick={() => number < step && setStep(number)}
              className={`flex items-center gap-2 rounded-btn border px-3 py-1.5 text-[12.5px] transition-colors ${
                step === number
                  ? 'border-gold/60 bg-gold/10 text-bone'
                  : number < step
                    ? 'border-stone text-bone/70 hover:border-gold/40'
                    : 'border-stone text-slate'
              }`}
            >
              <span className="font-mono text-[11px] text-gold">0{number}</span>
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="card p-5 sm:p-6">
          {step === 1 ? (
            <div className="space-y-4">
              <Field label={t('quote.pickupPincode')} required hint={t('quote.pickup')}>
                <input
                  inputMode="numeric"
                  maxLength={6}
                  value={form.pickupPincode}
                  onChange={(event) => set('pickupPincode', event.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="field font-mono"
                  placeholder="625016"
                />
              </Field>
              <Field label={t('quote.drop')} required hint={t('quote.dropNote')}>
                <select value={form.dropCity} onChange={(event) => set('dropCity', event.target.value)} className="field">
                  {DROP_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="flex justify-end pt-2">
                <button type="button" disabled={!canContinueFrom1} onClick={() => setStep(2)} className={btnPrimary}>
                  {t('quote.next')} <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('quote.category')} required>
                  <select
                    value={form.goodsCategory}
                    onChange={(event) => set('goodsCategory', event.target.value as GoodsCategory)}
                    className="field"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {t(`goods.${category}` as 'goods.household')}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t('quote.weight')} required>
                  <input
                    inputMode="numeric"
                    value={form.weightKg}
                    onChange={(event) => set('weightKg', event.target.value.replace(/\D/g, '').slice(0, 5))}
                    className="field font-mono"
                    placeholder="950"
                  />
                </Field>
              </div>

              <Field label={t('quote.description')} required>
                <input
                  value={form.description}
                  onChange={(event) => set('description', event.target.value.slice(0, 400))}
                  className="field"
                  placeholder={t('quote.descriptionPlaceholder')}
                />
              </Field>

              <label className="flex items-center gap-2.5 text-[13.5px] text-bone/85">
                <input
                  type="checkbox"
                  checked={form.loadingHelp}
                  onChange={(event) => set('loadingHelp', event.target.checked)}
                  className="h-4 w-4 rounded-[3px] border border-stone bg-ink-2 accent-gold"
                />
                {t('quote.loading')} · {t('quote.loadingHelp')}
              </label>

              <div>
                <p className="label">{t('quote.chooseVehicle')}</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {priced.map((vehicle) => {
                    const rate = data.rates.find((item) => item.rateClass === vehicle.rateClass);
                    const busy = data.busy.find((item) => item.vehicleId === vehicle.id);
                    const isSelected = form.vehicleId === vehicle.id;
                    const isTooSmall = weight > 0 && (vehicle.capacityKg ?? 0) < weight;
                    return (
                      <button
                        key={vehicle.id}
                        type="button"
                        disabled={isTooSmall}
                        onClick={() => set('vehicleId', vehicle.id)}
                        className={`rounded-btn border p-3.5 text-left transition-colors ${
                          isSelected
                            ? 'border-gold/70 bg-gold/[0.07]'
                            : isTooSmall
                              ? 'cursor-not-allowed border-stone opacity-45'
                              : 'border-stone hover:border-gold/40'
                        }`}
                      >
                        {vehicle.photoUrl ? (
                          <img
                            src={vehicle.photoUrl}
                            alt={`${vehicle.class} ${maskPlate(vehicle.plate)}`}
                            className="mb-2.5 h-20 w-full rounded-[3px] object-cover"
                            loading="lazy"
                          />
                        ) : null}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] text-bone">{vehicle.class}</span>
                          {recommended === vehicle.id ? (
                            <span className="rounded-[3px] bg-gold/15 px-1.5 py-0.5 text-[10px] text-gold-soft">
                              {t('quote.recommended')}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-[12px] text-slate">
                          {vehicle.capacityKg ? `${vehicle.capacityKg.toLocaleString('en-IN')} kg` : '—'}
                          {rate ? ` · ₹${rate.minCharge} · ₹${rate.perKm}/${t('common.perKm')}` : ''}
                        </p>
                        {isTooSmall ? (
                          <p className="mt-1 text-[11.5px] text-signal-red">
                            {t('quote.weight')} {weight} kg &gt; {vehicle.capacityKg} kg
                          </p>
                        ) : busy ? (
                          <p className="mt-1 text-[11.5px] text-signal-amber">
                            {t('quote.busyOn')} {busy.date}
                          </p>
                        ) : (
                          <p className="mt-1 text-[11.5px] text-signal-green">{t('quote.free')}</p>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[12px] text-slate">
                  {pick('தடை செய்யப்பட்ட பொருட்கள் பட்டியல்', 'Goods we do not carry')}:{' '}
                  <Link to="/restricted-goods" className="link-underline text-gold-soft">
                    {t('goods.blockedNote')}
                  </Link>
                </p>
              </div>

              {estimateError ? (
                <p className="flex items-start gap-2 rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px] text-bone/90">
                  <Info size={15} strokeWidth={1.6} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {estimateError}
                </p>
              ) : null}

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(1)} className={btnGhost}>
                  <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" /> {t('quote.back')}
                </button>
                <div className="flex flex-col items-end gap-1.5">
                  <button type="button" disabled={!canContinueFrom2} onClick={() => setStep(3)} className={btnPrimary}>
                    {t('quote.next')} <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  {step2Hint ? <p className="text-[12px] text-slate">{step2Hint}</p> : null}
                </div>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <Field label={pick('விருப்பமான நாள்', 'Preferred date')} hint={pick('தேதி தெரியவில்லை என்றால் காலியாக விடவும்.', 'Leave it empty if the date is not fixed yet.')}>
                <input
                  type="date"
                  value={form.pickupDate}
                  onChange={(event) => set('pickupDate', event.target.value)}
                  className="field"
                />
              </Field>
              <p className="rounded-btn border border-stone bg-ink p-3.5 text-[13px] leading-relaxed text-slate">
                {pick(
                  'இந்த நாளில் வாகனம் கிடைக்குமா என்பதை நாங்கள் போனில் உறுதி செய்வோம். பிஸியான நாட்கள் வாகன அட்டையில் காட்டப்படும்.',
                  'We confirm vehicle availability for that date on the phone. Busy dates are already shown on the vehicle cards.',
                )}
              </p>
              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(2)} className={btnGhost}>
                  <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" /> {t('quote.back')}
                </button>
                <button type="button" onClick={() => setStep(4)} className={btnPrimary}>
                  {t('quote.next')} <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('quote.name')} required>
                  <input
                    value={form.customerName}
                    onChange={(event) => set('customerName', event.target.value.slice(0, 80))}
                    className="field"
                    autoComplete="name"
                  />
                </Field>
                <Field label={t('quote.phone')} required>
                  <input
                    inputMode="tel"
                    value={form.phone}
                    onChange={(event) => set('phone', event.target.value.replace(/[^\d]/g, '').slice(0, 10))}
                    className="field font-mono"
                    placeholder="9790051777"
                    autoComplete="tel"
                  />
                </Field>
                <Field label={`${t('quote.email')} (${t('common.optional')})`}>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => set('email', event.target.value.slice(0, 120))}
                    className="field"
                    autoComplete="email"
                  />
                </Field>
                <Field label={`${t('quote.company')} (${t('common.optional')})`}>
                  <input
                    value={form.company}
                    onChange={(event) => set('company', event.target.value.slice(0, 80))}
                    className="field"
                  />
                </Field>
              </div>

              <label className="flex items-start gap-2.5 text-[13.5px] text-bone/85">
                <input
                  type="checkbox"
                  checked={form.insured}
                  onChange={(event) => set('insured', event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded-[3px] border border-stone bg-ink-2 accent-gold"
                />
                <span>
                  {t('quote.insured')}
                  <span className="mt-0.5 block text-[12px] text-slate">
                    {pick(
                      'காப்பீடு அறிவிக்கப்பட்ட மதிப்புக்கு மட்டும். மதிப்பைச் சொல்லாவிட்டால் காப்பீடு இல்லை.',
                      'Insurance covers the declared value only. Without a value, there is no cover.',
                    )}
                  </span>
                </span>
              </label>

              {form.insured ? (
                <Field label={t('quote.declaredValue')} required>
                  <input
                    inputMode="numeric"
                    value={form.declaredValue}
                    onChange={(event) => set('declaredValue', event.target.value.replace(/\D/g, '').slice(0, 9))}
                    className="field font-mono"
                    placeholder="50000"
                  />
                </Field>
              ) : null}

              {needsEway ? (
                <Field label={`${t('quote.eway')} (₹50,000+)`} required>
                  <input
                    value={form.ewayBillNo}
                    onChange={(event) => set('ewayBillNo', event.target.value.slice(0, 30))}
                    className="field font-mono"
                  />
                </Field>
              ) : null}

              {needsDrugLicence ? (
                <Field label={t('quote.drugLicence')} required>
                  <input
                    value={form.drugLicenceNo}
                    onChange={(event) => set('drugLicenceNo', event.target.value.slice(0, 40))}
                    className="field font-mono"
                  />
                </Field>
              ) : null}

              {needsLicenceRef ? (
                <Field label={t('quote.licenceRef')} required>
                  <input
                    value={form.licenceRef}
                    onChange={(event) => set('licenceRef', event.target.value.slice(0, 60))}
                    className="field font-mono"
                  />
                </Field>
              ) : null}

              <Field label={`${t('quote.gstin')} (${t('common.optional')})`}>
                <input
                  value={form.customerGstin}
                  onChange={(event) => set('customerGstin', event.target.value.toUpperCase().slice(0, 15))}
                  className="field font-mono"
                />
              </Field>

              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={form.honeypot}
                onChange={(event) => set('honeypot', event.target.value)}
                className="hidden"
              />

              <label className="flex items-start gap-2.5 rounded-btn border border-stone bg-ink p-3.5 text-[12.5px] leading-relaxed text-bone/85">
                <input
                  type="checkbox"
                  checked={form.declaration}
                  onChange={(event) => set('declaration', event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded-[3px] border border-stone bg-ink-2 accent-gold"
                />
                <span>
                  {pick(DECLARATION.ta, DECLARATION.en)}{' '}
                  <Link to="/restricted-goods" className="link-underline text-gold-soft">
                    {t('goods.blockedNote')}
                  </Link>
                </span>
              </label>

              {error ? (
                <p className="rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px] text-bone/90">{error}</p>
              ) : null}

              <div className="flex justify-between pt-1">
                <button type="button" onClick={() => setStep(3)} className={btnGhost}>
                  <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" /> {t('quote.back')}
                </button>
                <button type="button" disabled={!canSubmit} onClick={submit} className={btnPrimary}>
                  {submitting ? t('common.loading') : t('quote.submit')}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-gold">{t('quote.estimate')}</p>
            {estimate ? (
              <>
                <p className="mt-2 font-display text-[30px] text-bone">{rupees(estimate.total)}</p>
                <p className="mt-0.5 text-[12px] text-slate">
                  {estimate.distanceKm} km · {estimate.vehicleClass}
                </p>
                <dl className="mt-4 space-y-1.5 border-t border-stone pt-3 text-[12.5px]">
                  <div className="flex justify-between">
                    <dt className="text-slate">{t('quote.freight')}</dt>
                    <dd className="font-mono text-bone/90">{rupees(estimate.freight)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate">{t('quote.labour')}</dt>
                    <dd className="font-mono text-bone/90">{rupees(estimate.labour)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate">{t('quote.gst')}</dt>
                    <dd className="font-mono text-bone/90">{estimate.gst > 0 ? rupees(estimate.gst) : '—'}</dd>
                  </div>
                  <div className="flex justify-between border-t border-stone pt-1.5">
                    <dt className="text-bone/85">{t('quote.total')}</dt>
                    <dd className="font-mono text-gold-soft">{rupees(estimate.total)}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11.5px] leading-relaxed text-slate">
                  {estimate.laneKnown
                    ? pick('தூரம் எங்கள் வழி அட்டவணையிலிருந்து. சரக்கு பெறுசீட்டில் உள்ள கி.மீ. பில்லிங்கிற்கு.', 'Distance from our lane table. The km on the goods receipt is what is billed.')
                    : pick('இந்த ஊர் அட்டவணையில் இல்லை. போனில் உறுதி செய்யப்படும்.', 'This city is not in the lane table. We confirm the distance on the phone.')}
                </p>
              </>
            ) : (
              <p className="mt-3 text-[13px] leading-relaxed text-slate">
                {pick(
                  'அஞ்சல் குறியீடு, எடை மற்றும் வாகனம் தேர்வு செய்தால் இங்கே விலை தெரியும்.',
                  'Pick the pincode, the weight and a vehicle, and the price appears here.',
                )}
              </p>
            )}

            <div className="mt-5 flex items-center gap-2 border-t border-stone pt-4">
              <Phone size={14} strokeWidth={1.6} className="text-gold" aria-hidden="true" />
              <a href={phoneHref(data.profile.phone1)} className="font-mono text-[13px] text-bone hover:text-gold-soft">
                {formatPhone(data.profile.phone1)}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
