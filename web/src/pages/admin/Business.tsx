import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Plus, Save, Upload } from 'lucide-react';
import { useI18n } from '../../i18n';
import { useBusinessData } from '../../lib/business';
import { ApiError, api } from '../../lib/api';
import { rupees } from '../../lib/useBusiness';
import { shortDate } from '../../lib/format';
import { Field, btnGhost, btnPrimary } from '../../components/ui';
import { NEVER_CARRIED } from '../../content/restrictedGoods';
import type { AdminQuoteRow, BusinessProfile, MeResponse, Vehicle } from '../../lib/types';

type Tab = 'contact' | 'fleet' | 'services' | 'rates' | 'media' | 'legal';

type TabKey =
  | 'admin.tabs.contact'
  | 'admin.tabs.fleet'
  | 'admin.tabs.services'
  | 'admin.tabs.rates'
  | 'admin.tabs.media'
  | 'admin.tabs.legal';

const TABS: { id: Tab; key: TabKey }[] = [
  { id: 'contact', key: 'admin.tabs.contact' },
  { id: 'fleet', key: 'admin.tabs.fleet' },
  { id: 'services', key: 'admin.tabs.services' },
  { id: 'rates', key: 'admin.tabs.rates' },
  { id: 'media', key: 'admin.tabs.media' },
  { id: 'legal', key: 'admin.tabs.legal' },
];

const CATEGORY_OPTIONS = ['household', 'office', 'gym', 'godown', 'shop_stock', 'machinery', 'e_waste', 'other'];

export function BusinessConsole() {
  const { t, pick } = useI18n();
  const { data } = useBusinessData();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [tab, setTab] = useState<Tab>('contact');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<BusinessProfile>(data.profile);
  const [vehicles, setVehicles] = useState<Vehicle[]>(data.vehicles);
  const [quotes, setQuotes] = useState<AdminQuoteRow[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.me().then(setMe).catch(() => setMe({ signedIn: false, role: null, email: null, adapter: 'unknown' }));
  }, []);

  const isOwner = me?.role === 'owner';

  useEffect(() => {
    if (!isOwner) return;
    api.adminVehicles().then((response) => setVehicles(response.vehicles)).catch(() => undefined);
    api
      .adminQuotes()
      .then((response) =>
        setQuotes(
          (response.quotes ?? []).map((row) => ({
            id: String((row as AdminQuoteRow).id),
            ref: String((row as AdminQuoteRow).ref),
            createdAt: String((row as AdminQuoteRow).createdAt),
            customerName: String((row as AdminQuoteRow).customerName),
            phone: String((row as AdminQuoteRow).phone),
            dropCity: String((row as AdminQuoteRow).dropCity),
            goodsCategory: String((row as AdminQuoteRow).goodsCategory),
            weightKg: Number((row as AdminQuoteRow).weightKg),
            total: Number((row as AdminQuoteRow).total),
            status: String((row as AdminQuoteRow).status),
          })),
        ),
      )
      .catch(() => undefined);
  }, [isOwner]);

  const run = async (action: () => Promise<unknown>, message?: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(message ?? t('admin.saved'));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  if (!me) {
    return <div className="container-page py-20 text-[14px] text-slate">{t('common.loading')}</div>;
  }

  if (!isOwner) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-md rounded-card border border-bone/15 bg-ink-2 p-7 text-center">
          <Lock size={20} strokeWidth={1.5} className="mx-auto text-gold" aria-hidden="true" />
          <h1 className="mt-4 text-[20px] text-bone">{t('admin.ownerOnly')}</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-slate">{t('admin.signInNote')}</p>
          <p className="mt-4 font-mono text-[11px] text-slate">adapter: {me.adapter}</p>
          <Link to="/" className={`${btnGhost} mt-5`}>
            {pick('முகப்புக்கு', 'Back home')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[1.8rem] text-bone">{t('admin.title')}</h1>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-slate">{t('admin.sub')}</p>
          <p className="mt-1 font-mono text-[11px] text-slate">
            {me.email} · {me.adapter}
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => run(() => api.publish(), t('admin.saved'))}
          className={btnPrimary}
        >
          {t('admin.publish')}
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-btn border px-3 py-1.5 text-[12.5px] transition-colors ${
              tab === item.id ? 'border-gold/60 bg-gold/10 text-bone' : 'border-bone/15 text-slate hover:text-bone'
            }`}
          >
            {t(item.key)}
          </button>
        ))}
      </div>

      {notice ? (
        <p className="mt-4 rounded-btn border border-signal-green/40 bg-signal-green/10 p-3 text-[13px] text-bone/90">{notice}</p>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px] text-bone/90">{error}</p>
      ) : null}

      <div className="mt-6">
        {tab === 'contact' ? (
          <ContactTab
            profile={profile}
            onChange={setProfile}
            busy={busy}
            onSave={() =>
              run(
                () =>
                  api.saveProfile({
                    tamilName: profile.tamilName,
                    englishName: profile.englishName,
                    proprietorTa: profile.proprietorTa,
                    proprietorEn: profile.proprietorEn,
                    phone1: profile.phone1,
                    phone2: profile.phone2,
                    whatsapp: profile.whatsapp,
                    email: profile.email,
                    addressTa: profile.addressTa,
                    addressEn: profile.addressEn,
                    pincode: profile.pincode,
                    city: profile.city,
                    hoursTa: profile.hoursTa,
                    hoursEn: profile.hoursEn,
                    gstin: profile.gstin ?? '',
                    legalEntityName: profile.legalEntityName ?? '',
                    sacCode: profile.sacCode ?? '',
                    grievanceOfficerName: profile.grievanceOfficerName ?? '',
                    grievanceOfficerPhone: profile.grievanceOfficerPhone ?? '',
                  }),
                t('admin.saved'),
              )
            }
          />
        ) : null}

        {tab === 'fleet' ? (
          <FleetTab
            vehicles={vehicles}
            rates={data.rates}
            busy={busy}
            onSave={(id, patch) => run(() => api.updateVehicle(id, patch), t('admin.saved'))}
            onRetire={(id) => run(() => api.retireVehicle(id), t('admin.saved'))}
            onCreate={(payload) =>
              run(async () => {
                const created = await api.createVehicle(payload);
                const vehicle = created.vehicle as Vehicle;
                setVehicles((current) => [...current, vehicle]);
              }, t('admin.saved'))
            }
          />
        ) : null}

        {tab === 'services' ? <ServicesTab busy={busy} onSave={(slug, patch) => run(() => api.updateService(slug, patch), t('admin.saved'))} /> : null}
        {tab === 'rates' ? (
          <RatesTab
            rates={data.rates}
            busy={busy}
            onSave={(rateClass, patch) => run(() => api.updateRate(rateClass, patch), t('admin.saved'))}
          />
        ) : null}
        {tab === 'media' ? (
          <MediaTab
            busy={busy}
            onUpload={(file) => run(() => api.uploadMedia(file), t('admin.saved'))}
            onAddEmbed={(payload) => run(() => api.createMedia(payload), t('admin.saved'))}
          />
        ) : null}
        {tab === 'legal' ? <LegalTab /> : null}
      </div>

      <section className="mt-12">
        <h2 className="text-[17px] text-bone">{t('admin.quotes')}</h2>
        {quotes.length === 0 ? (
          <p className="mt-2 text-[13px] text-slate">{t('admin.noQuotes')}</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-card border border-bone/10">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <thead className="bg-ink-2 text-[10.5px] uppercase tracking-[0.1em] text-slate">
                <tr>
                  <th className="px-3 py-2.5 font-medium">Ref</th>
                  <th className="px-3 py-2.5 font-medium">Name</th>
                  <th className="px-3 py-2.5 font-medium">Phone</th>
                  <th className="px-3 py-2.5 font-medium">To</th>
                  <th className="px-3 py-2.5 font-medium">Goods</th>
                  <th className="px-3 py-2.5 text-right font-medium">Kg</th>
                  <th className="px-3 py-2.5 text-right font-medium">Total</th>
                  <th className="px-3 py-2.5 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bone/[0.07]">
                {quotes.map((quote) => (
                  <tr key={quote.id}>
                    <td className="px-3 py-2 font-mono text-gold-soft">{quote.ref}</td>
                    <td className="px-3 py-2 text-bone/90">{quote.customerName}</td>
                    <td className="px-3 py-2 font-mono text-bone/80">{quote.phone}</td>
                    <td className="px-3 py-2 text-bone/80">{quote.dropCity}</td>
                    <td className="px-3 py-2 text-slate">{quote.goodsCategory}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate">{quote.weightKg}</td>
                    <td className="px-3 py-2 text-right font-mono text-bone">{rupees(quote.total)}</td>
                    <td className="px-3 py-2 text-slate">{shortDate(quote.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function ContactTab({
  profile,
  onChange,
  onSave,
  busy,
}: {
  profile: BusinessProfile;
  onChange: (profile: BusinessProfile) => void;
  onSave: () => void;
  busy: boolean;
}) {
  const { t } = useI18n();
  const set = (key: keyof BusinessProfile, value: string) => onChange({ ...profile, [key]: value });

  const fields: { key: keyof BusinessProfile; label: string; dir?: 'ltr' }[] = [
    { key: 'tamilName', label: 'Tamil name' },
    { key: 'englishName', label: 'English name' },
    { key: 'proprietorTa', label: 'Proprietor (Tamil)' },
    { key: 'proprietorEn', label: 'Proprietor (English)' },
    { key: 'phone1', label: 'Phone 1' },
    { key: 'phone2', label: 'Phone 2' },
    { key: 'whatsapp', label: 'WhatsApp' },
    { key: 'email', label: 'Email' },
    { key: 'addressTa', label: 'Address (Tamil)' },
    { key: 'addressEn', label: 'Address (English)' },
    { key: 'pincode', label: 'Pincode' },
    { key: 'city', label: 'City' },
    { key: 'hoursTa', label: 'Hours (Tamil)' },
    { key: 'hoursEn', label: 'Hours (English)' },
    { key: 'gstin', label: 'GSTIN (optional)' },
    { key: 'legalEntityName', label: 'Legal entity name' },
    { key: 'sacCode', label: 'SAC code' },
    { key: 'grievanceOfficerName', label: 'Grievance officer' },
    { key: 'grievanceOfficerPhone', label: 'Grievance phone' },
  ];

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <Field key={field.key} label={field.label}>
            <input
              value={(profile[field.key] as string | null) ?? ''}
              onChange={(event) => set(field.key, event.target.value)}
              className="field"
            />
          </Field>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3">
        <button type="button" disabled={busy} onClick={onSave} className={btnPrimary}>
          <Save size={15} strokeWidth={1.7} aria-hidden="true" />
          {busy ? t('admin.saving') : t('admin.save')}
        </button>
        <p className="text-[12px] text-slate">{t('admin.warning')}</p>
      </div>
    </div>
  );
}

function FleetTab({
  vehicles,
  rates,
  busy,
  onSave,
  onRetire,
  onCreate,
}: {
  vehicles: Vehicle[];
  rates: { rateClass: string }[];
  busy: boolean;
  onSave: (id: string, patch: Record<string, unknown>) => void;
  onRetire: (id: string) => void;
  onCreate: (payload: Record<string, unknown>) => void;
}) {
  const { t, pick } = useI18n();
  const [draft, setDraft] = useState({
    class: '',
    model: '',
    plate: '',
    body: 'open',
    capacityKg: '',
    rateClass: rates[0]?.rateClass ?? '',
    suitsTa: '',
    suitsEn: '',
    categories: ['household', 'office', 'other'] as string[],
  });

  const submit = () => {
    onCreate({
      class: draft.class,
      model: draft.model,
      plate: draft.plate.toUpperCase(),
      body: draft.body,
      capacityKg: Number(draft.capacityKg) || null,
      rateClass: draft.rateClass || null,
      suitsTa: draft.suitsTa,
      suitsEn: draft.suitsEn,
      allowedCategories: draft.categories,
      published: true,
      sort: 99,
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-card border border-gold/25 bg-ink-2 p-5">
        <h2 className="flex items-center gap-2 text-[15px] text-bone">
          <Plus size={15} strokeWidth={1.7} className="text-gold" aria-hidden="true" />
          {t('admin.addVehicle')}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Field label="Class" required>
            <input value={draft.class} onChange={(event) => setDraft({ ...draft, class: event.target.value })} className="field" placeholder="407" />
          </Field>
          <Field label="Model">
            <input value={draft.model} onChange={(event) => setDraft({ ...draft, model: event.target.value })} className="field" placeholder="Tata 407" />
          </Field>
          <Field label="Plate" required>
            <input value={draft.plate} onChange={(event) => setDraft({ ...draft, plate: event.target.value })} className="field font-mono" placeholder="TN 59 AB 1234" />
          </Field>
          <Field label="Body">
            <select value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} className="field">
              <option value="open">{t('fleet.body.open')}</option>
              <option value="high_side">{t('fleet.body.high_side')}</option>
              <option value="covered">{t('fleet.body.covered')}</option>
              <option value="container">{t('fleet.body.container')}</option>
            </select>
          </Field>
          <Field label="Capacity kg" required>
            <input
              inputMode="numeric"
              value={draft.capacityKg}
              onChange={(event) => setDraft({ ...draft, capacityKg: event.target.value.replace(/\D/g, '').slice(0, 5) })}
              className="field font-mono"
              placeholder="2500"
            />
          </Field>
          <Field label="Rate card">
            <select value={draft.rateClass} onChange={(event) => setDraft({ ...draft, rateClass: event.target.value })} className="field">
              {rates.map((rate) => (
                <option key={rate.rateClass} value={rate.rateClass}>
                  {rate.rateClass}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Suits (Tamil)">
            <input value={draft.suitsTa} onChange={(event) => setDraft({ ...draft, suitsTa: event.target.value })} className="field" />
          </Field>
          <Field label="Suits (English)">
            <input value={draft.suitsEn} onChange={(event) => setDraft({ ...draft, suitsEn: event.target.value })} className="field" />
          </Field>
        </div>

        <p className="label mt-4">Allowed goods</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((category) => {
            const active = draft.categories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    categories: active ? draft.categories.filter((item) => item !== category) : [...draft.categories, category],
                  })
                }
                className={`rounded-btn border px-2.5 py-1 text-[12px] ${
                  active ? 'border-gold/60 bg-gold/10 text-bone' : 'border-bone/15 text-slate'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={busy || !draft.class || !draft.plate || !draft.capacityKg}
          onClick={submit}
          className={`${btnPrimary} mt-5`}
        >
          <Plus size={15} strokeWidth={1.7} aria-hidden="true" />
          {t('admin.addVehicle')}
        </button>
      </div>

      <div className="overflow-x-auto rounded-card border border-bone/10">
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead className="bg-ink-2 text-[10.5px] uppercase tracking-[0.1em] text-slate">
            <tr>
              <th className="px-3 py-2.5 font-medium">Class</th>
              <th className="px-3 py-2.5 font-medium">Plate</th>
              <th className="px-3 py-2.5 text-right font-medium">Kg</th>
              <th className="px-3 py-2.5 font-medium">Rate</th>
              <th className="px-3 py-2.5 font-medium">Fitness</th>
              <th className="px-3 py-2.5 font-medium">Insurance</th>
              <th className="px-3 py-2.5 font-medium">State</th>
              <th className="px-3 py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-bone/[0.07]">
            {vehicles.map((vehicle) => (
              <tr key={vehicle.id}>
                <td className="px-3 py-2 text-bone/90">
                  {vehicle.class}
                  <span className="ml-1.5 text-[11.5px] text-slate">{pick(vehicle.suitsTa, vehicle.suitsEn).slice(0, 28)}</span>
                </td>
                <td className="px-3 py-2 font-mono text-slate">{vehicle.plate}</td>
                <td className="px-3 py-2 text-right font-mono text-slate">{vehicle.capacityKg ?? '—'}</td>
                <td className="px-3 py-2 text-slate">{vehicle.rateClass ?? '—'}</td>
                <td className={`px-3 py-2 font-mono ${vehicle.fitnessExpiry ? 'text-signal-amber' : 'text-signal-red'}`}>
                  {vehicle.fitnessExpiry ? shortDate(vehicle.fitnessExpiry) : 'not set'}
                </td>
                <td className={`px-3 py-2 font-mono ${vehicle.insuranceExpiry ? 'text-signal-amber' : 'text-signal-red'}`}>
                  {vehicle.insuranceExpiry ? shortDate(vehicle.insuranceExpiry) : 'not set'}
                </td>
                <td className="px-3 py-2">
                  <span className={vehicle.active && vehicle.published ? 'text-signal-green' : 'text-slate'}>
                    {vehicle.active ? (vehicle.published ? 'live' : 'draft') : 'retired'}
                  </span>
                </td>
                <td className="px-3 py-2 text-right">
                  {vehicle.active ? (
                    <div className="flex justify-end gap-1.5">
                      {!vehicle.published ? (
                        <button type="button" onClick={() => onSave(vehicle.id, { published: true })} className={btnGhost + ' !px-2 !py-1 !text-[11.5px]'}>
                          {t('admin.publish')}
                        </button>
                      ) : null}
                      <button type="button" onClick={() => onRetire(vehicle.id)} className={btnGhost + ' !px-2 !py-1 !text-[11.5px]'}>
                        {t('admin.retire')}
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11.5px] text-slate">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ServicesTab({ busy, onSave }: { busy: boolean; onSave: (slug: string, patch: Record<string, unknown>) => void }) {
  const { data } = useBusinessData();
  const { t, pick } = useI18n();
  const [slug, setSlug] = useState(data.services[0]?.slug ?? '');
  const row = data.services.find((service) => service.slug === slug);

  return (
    <div className="card p-5">
      <Field label="Service">
        <select value={slug} onChange={(event) => setSlug(event.target.value)} className="field max-w-sm">
          {data.services.map((service) => (
            <option key={service.slug} value={service.slug}>
              {pick(service.titleTa, service.titleEn) || service.slug}
            </option>
          ))}
        </select>
      </Field>

      {row ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Title (Tamil)">
            <input id="titleTa" defaultValue={row.titleTa ?? ''} className="field" />
          </Field>
          <Field label="Title (English)">
            <input id="titleEn" defaultValue={row.titleEn ?? ''} className="field" />
          </Field>
          <Field label="Body (Tamil)">
            <textarea id="bodyTa" defaultValue={row.bodyTa ?? ''} rows={6} className="field" />
          </Field>
          <Field label="Body (English)">
            <textarea id="bodyEn" defaultValue={row.bodyEn ?? ''} rows={6} className="field" />
          </Field>
        </div>
      ) : null}

      <button
        type="button"
        disabled={busy || !row}
        onClick={() => {
          const value = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? '';
          onSave(slug, {
            titleTa: value('titleTa'),
            titleEn: value('titleEn'),
            bodyTa: value('bodyTa'),
            bodyEn: value('bodyEn'),
          });
        }}
        className={`${btnPrimary} mt-5`}
      >
        <Save size={15} strokeWidth={1.7} aria-hidden="true" />
        {t('admin.save')}
      </button>
    </div>
  );
}

function RatesTab({
  rates,
  busy,
  onSave,
}: {
  rates: { rateClass: string; minCharge: number; perKm: number; labourCharge: number }[];
  busy: boolean;
  onSave: (rateClass: string, patch: Record<string, unknown>) => void;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState(
    Object.fromEntries(rates.map((rate) => [rate.rateClass, { min: String(rate.minCharge), km: String(rate.perKm), labour: String(rate.labourCharge) }])),
  );

  return (
    <div className="overflow-x-auto rounded-card border border-bone/10">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead className="bg-ink-2 text-[10.5px] uppercase tracking-[0.1em] text-slate">
          <tr>
            <th className="px-3 py-2.5 font-medium">Class</th>
            <th className="px-3 py-2.5 font-medium">Minimum</th>
            <th className="px-3 py-2.5 font-medium">Per km</th>
            <th className="px-3 py-2.5 font-medium">Loading</th>
            <th className="px-3 py-2.5 text-right font-medium" />
          </tr>
        </thead>
        <tbody className="divide-y divide-bone/[0.07]">
          {rates.map((rate) => (
            <tr key={rate.rateClass}>
              <td className="px-3 py-2 text-bone/90">{rate.rateClass}</td>
              {(['min', 'km', 'labour'] as const).map((key) => (
                <td key={key} className="px-3 py-2">
                  <input
                    inputMode="numeric"
                    value={draft[rate.rateClass]?.[key] ?? ''}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        [rate.rateClass]: { ...draft[rate.rateClass], [key]: event.target.value.replace(/\D/g, '').slice(0, 6) },
                      })
                    }
                    className="field max-w-[110px] font-mono"
                  />
                </td>
              ))}
              <td className="px-3 py-2 text-right">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    onSave(rate.rateClass, {
                      minCharge: Number(draft[rate.rateClass]?.min ?? 0),
                      perKm: Number(draft[rate.rateClass]?.km ?? 0),
                      labourCharge: Number(draft[rate.rateClass]?.labour ?? 0),
                    })
                  }
                  className={btnGhost + ' !px-2.5 !py-1 !text-[11.5px]'}
                >
                  {t('admin.save')}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MediaTab({
  busy,
  onUpload,
  onAddEmbed,
}: {
  busy: boolean;
  onUpload: (file: File) => void;
  onAddEmbed: (payload: Record<string, unknown>) => void;
}) {
  const { t } = useI18n();
  const { data } = useBusinessData();
  const [embed, setEmbed] = useState('');

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-[15px] text-bone">{t('admin.upload')}</h2>
        <p className="mt-1 text-[12px] text-slate">{t('admin.uploadNote')}</p>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,application/pdf"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onUpload(file);
            event.target.value = '';
          }}
          className="mt-3 block w-full max-w-md text-[12.5px] text-slate file:mr-3 file:rounded-btn file:border file:border-bone/20 file:bg-ink file:px-3 file:py-1.5 file:text-[12.5px] file:text-bone"
        />
        <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-bone/10 pt-4">
          <Field label="YouTube or Instagram URL">
            <input value={embed} onChange={(event) => setEmbed(event.target.value)} className="field min-w-[260px]" placeholder="https://youtu.be/..." />
          </Field>
          <button
            type="button"
            disabled={busy || embed.length < 8}
            onClick={() => {
              onAddEmbed({ url: embed, kind: 'embed', section: 'gallery', altTa: '', altEn: '' });
              setEmbed('');
            }}
            className={btnGhost}
          >
            <Upload size={14} strokeWidth={1.7} aria-hidden="true" />
            {t('admin.save')}
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {data.media.length === 0 ? (
          <p className="text-[13px] text-slate">No media published yet. Uploads appear here once the API returns them.</p>
        ) : (
          data.media.map((item) => (
            <div key={item.id} className="card overflow-hidden">
              {item.kind === 'photo' ? (
                <img src={item.url} alt={item.altEn || item.altTa || ''} className="h-36 w-full object-cover" loading="lazy" />
              ) : (
                <div className="flex h-36 items-center justify-center bg-ink text-[12px] text-slate">{item.kind}</div>
              )}
              <p className="px-3 py-2 text-[12px] text-slate">{item.section}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function LegalTab() {
  const { pick } = useI18n();
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="text-[15px] text-bone">{pick('சட்டப் பட்டியல்', 'The statutory list')}</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-slate">
          {pick(
            'தடை செய்யப்பட்ட பொருட்களின் சட்டப் பட்டியல் குறியீட்டில் பதிப்பு செய்யப்பட்டுள்ளது, தரவுத்தளத்தில் இல்லை. அதை இங்கே மாற்ற முடியாது, வேண்டுமென்றே.',
            'The prohibited goods list lives in versioned code, not in the database. It is deliberately not editable here: removing a statutory ban is a code change with a review, not a late night toggle.',
          )}
        </p>
        <p className="mt-2 text-[12px] text-slate">
          {NEVER_CARRIED.length} {pick('வகைகள் சர்வரிலும் மறுக்கப்படுகின்றன.', 'categories are also rejected by the server on every quote.')}
        </p>
      </div>
      <div className="card p-5">
        <h2 className="text-[15px] text-bone">{pick('எங்கள் நிபந்தனைகள்', 'Company conditions')}</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-slate">
          {pick(
            'பணம், நகை, கெட்டுப்போகும் பொருட்கள் போன்ற எங்கள் சொந்த கட்டுப்பாடுகள் இப்போது குறியீட்டில் உள்ளன. அவற்றை தனி அட்டவணையாக மாற்றுவது அடுத்த கட்டம், அப்போது இங்கே திருத்தலாம்.',
            'The extra restrictions (cash, jewellery, perishables) are in code for now. Moving them into an owner-editable table is the next step, and then this tab will edit them.',
          )}
        </p>
      </div>
    </div>
  );
}
