import { Fragment, useEffect, useState } from 'react';
import { Plus, Save, Upload } from 'lucide-react';
import { useI18n } from '../../i18n';
import { useBusinessData } from '../../lib/business';
import { ApiError, api } from '../../lib/api';
import { rupees } from '../../lib/useBusiness';
import { shortDate } from '../../lib/format';
import { Field, btnGhost, btnPrimary } from '../../components/ui';
import { OwnerSignIn } from '../../components/OwnerSignIn';
import { GoodsPhotosTab } from './GoodsPhotosTab';
import { signOutOwner, supabaseConfigured } from '../../lib/supabase';
import { NEVER_CARRIED } from '../../content/restrictedGoods';
import type {
  AdminQuoteRow,
  BusinessProfile,
  CustomerRecord,
  JobsResponse,
  MediaRow,
  MeResponse,
  NotificationRow,
  ReviewRow,
  Shipment,
  ShipmentStatus,
  Vehicle,
} from '../../lib/types';

type Tab =
  | 'contact'
  | 'fleet'
  | 'jobs'
  | 'customers'
  | 'reviews'
  | 'services'
  | 'rates'
  | 'media'
  | 'goodsPhotos'
  | 'legal';

type TabKey =
  | 'admin.tabs.contact'
  | 'admin.tabs.fleet'
  | 'admin.tabs.jobs'
  | 'admin.tabs.customers'
  | 'admin.tabs.reviews'
  | 'admin.tabs.services'
  | 'admin.tabs.rates'
  | 'admin.tabs.media'
  | 'admin.tabs.goodsPhotos'
  | 'admin.tabs.legal';

const TABS: { id: Tab; key: TabKey }[] = [
  { id: 'contact', key: 'admin.tabs.contact' },
  { id: 'fleet', key: 'admin.tabs.fleet' },
  { id: 'jobs', key: 'admin.tabs.jobs' },
  { id: 'customers', key: 'admin.tabs.customers' },
  { id: 'reviews', key: 'admin.tabs.reviews' },
  { id: 'services', key: 'admin.tabs.services' },
  { id: 'rates', key: 'admin.tabs.rates' },
  { id: 'media', key: 'admin.tabs.media' },
  { id: 'goodsPhotos', key: 'admin.tabs.goodsPhotos' },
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
  const [spam, setSpam] = useState<{ ref: string; reason: string; notify: boolean } | null>(null);
  const [mediaVersion, setMediaVersion] = useState(0);

  const refreshMe = () => {
    api
      .me()
      .then(setMe)
      .catch(() => setMe({ signedIn: false, role: null, email: null, adapter: 'unknown', ownerCodeLogin: false }));
  };

  useEffect(() => {
    refreshMe();
  }, []);

  const isOwner = me?.role === 'owner';

  const loadQuotes = () =>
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
            paymentStatus: (row as AdminQuoteRow).paymentStatus ?? 'unpaid',
            advanceAmount: (row as AdminQuoteRow).advanceAmount ?? null,
            verifiedByOwner: (row as AdminQuoteRow).verifiedByOwner ?? false,
            deletedAt: (row as AdminQuoteRow).deletedAt ?? null,
            deleteReason: (row as AdminQuoteRow).deleteReason ?? null,
            notifyByDefault: (row as AdminQuoteRow).notifyByDefault !== false,
          })),
        ),
      )
      .catch(() => undefined);

  useEffect(() => {
    if (!isOwner) return;
    api.adminVehicles().then((response) => setVehicles(response.vehicles)).catch(() => undefined);
    void loadQuotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwner]);

  // null keeps the console quiet, for actions like a download that change nothing.
  const run = async (action: () => Promise<unknown>, message: string | null = t('admin.saved')) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(message);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const submitSpam = () => {
    if (!spam || spam.reason.trim().length < 3) return;
    const draft = spam;
    void run(async () => {
      await api.deleteQuote(draft.ref, draft.reason.trim(), draft.notify);
      setSpam(null);
      await loadQuotes();
    }, draft.notify ? t('admin.deleted') : t('admin.deletedSilent'));
  };

  if (!me) {
    return <div className="container-page py-20 text-[14px] text-slate">{t('common.loading')}</div>;
  }

  if (!isOwner) {
    return <OwnerSignIn adapter={me.adapter} codeLogin={Boolean(me.ownerCodeLogin)} onSignedIn={refreshMe} />;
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
        <div className="flex flex-wrap items-center gap-2">
          {supabaseConfigured || me.ownerCodeLogin ? (
            <button
              type="button"
              onClick={async () => {
                await signOutOwner();
                setMe({ signedIn: false, role: null, email: null, adapter: me.adapter, ownerCodeLogin: me.ownerCodeLogin });
              }}
              className={btnGhost}
            >
              {t('admin.signOut')}
            </button>
          ) : (
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal-amber">
              {pick('DEV_OWNER அமர்வு', 'DEV_OWNER session')}
            </span>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => api.emailCustomersCsv(), t('admin.csvSent'))}
            className={btnGhost}
          >
            {t('admin.emailCsv')}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => api.publish(), t('admin.saved'))}
            className={btnPrimary}
          >
            {t('admin.publish')}
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-btn border px-3 py-1.5 text-[12.5px] transition-colors ${
              tab === item.id ? 'border-gold/60 bg-gold/10 text-bone' : 'border-stone text-slate hover:text-bone'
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
                    mapUrl: profile.mapUrl ?? '',
                    justdialUrl: profile.justdialUrl ?? '',
                    udyamNo: profile.udyamNo ?? '',
                    taglineTa: profile.taglineTa,
                    taglineEn: profile.taglineEn,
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
            onPhoto={(id, file) =>
              run(async () => {
                const response = await api.uploadVehiclePhoto(id, file);
                const vehicle = response.vehicle as Vehicle;
                setVehicles((current) => current.map((item) => (item.id === vehicle.id ? vehicle : item)));
              }, t('admin.saved'))
            }
            onClearPhoto={(id) =>
              run(async () => {
                const response = await api.updateVehicle(id, { photoUrl: null });
                const vehicle = response.vehicle as Vehicle;
                setVehicles((current) => current.map((item) => (item.id === vehicle.id ? vehicle : item)));
              }, t('admin.saved'))
            }
            onCreate={(payload) =>
              run(async () => {
                const created = await api.createVehicle(payload);
                const vehicle = created.vehicle as Vehicle;
                setVehicles((current) => [...current, vehicle]);
              }, t('admin.saved'))
            }
          />
        ) : null}

        {tab === 'jobs' ? <JobsTab /> : null}

        {tab === 'customers' ? <CustomersTab /> : null}

        {tab === 'reviews' ? <ReviewsTab /> : null}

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
            version={mediaVersion}
            onUpload={(file) =>
              run(async () => {
                await api.uploadMedia(file);
                setMediaVersion((current) => current + 1);
              }, t('admin.saved'))
            }
            onAddEmbed={(payload) =>
              run(async () => {
                await api.createMedia(payload);
                setMediaVersion((current) => current + 1);
              }, t('admin.saved'))
            }
            onRemove={(mediaId) =>
              run(async () => {
                await api.deleteMedia(mediaId);
                setMediaVersion((current) => current + 1);
              }, t('admin.mediaRemoved'))
            }
            onDownload={(url) => run(() => api.downloadDocument(url), null)}
            onHero={(mediaId) =>
              run(async () => {
                const response = await api.adminMedia();
                for (const item of response.media) {
                  if (item.kind !== 'video') continue;
                  const section = item.id === mediaId ? 'hero' : item.section === 'hero' ? 'gallery' : item.section;
                  if (section !== item.section) await api.updateMedia(item.id, { section });
                }
                setMediaVersion((current) => current + 1);
              }, t('admin.heroVideoSet'))
            }
          />
        ) : null}
        {tab === 'goodsPhotos' ? <GoodsPhotosTab /> : null}
        {tab === 'legal' ? <LegalTab /> : null}
      </div>

      <section className="mt-12">
        <h2 className="text-[17px] text-bone">{t('admin.quotes')}</h2>
        {spam ? (
          <div className="mt-3 rounded-card border border-signal-red/40 bg-ink-2 p-4">
            <p className="text-[13px] text-bone">
              {t('admin.spamPanelTitle')} <span className="font-mono text-gold-soft">{spam.ref}</span>
            </p>
            <label className="label mt-3 block" htmlFor="spam-reason">
              {t('admin.spamReason')}
            </label>
            <input
              id="spam-reason"
              value={spam.reason}
              onChange={(event) => setSpam({ ...spam, reason: event.target.value })}
              className="field mt-1 max-w-xl"
              maxLength={200}
            />
            <label className="mt-3 flex max-w-xl items-start gap-2 text-[12.5px] leading-relaxed text-bone/85">
              <input
                type="checkbox"
                checked={spam.notify}
                onChange={(event) => setSpam({ ...spam, notify: event.target.checked })}
                className="mt-1"
              />
              <span>{t('admin.spamNotify')}</span>
            </label>
            <p className="mt-1 max-w-xl text-[11.5px] leading-relaxed text-slate">{t('admin.spamNotifyNote')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy || spam.reason.trim().length < 3}
                onClick={submitSpam}
                className={btnPrimary}
              >
                {t('admin.spamRemove')}
              </button>
              <button type="button" onClick={() => setSpam(null)} className={btnGhost}>
                {t('admin.spamCancel')}
              </button>
            </div>
          </div>
        ) : null}
        {quotes.length === 0 ? (
          <p className="mt-2 text-[13px] text-slate">{t('admin.noQuotes')}</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-card border border-stone">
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
                  <th className="px-3 py-2.5 font-medium">Advance</th>
                  <th className="px-3 py-2.5 font-medium">Date</th>
                  <th className="px-3 py-2.5 font-medium">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone">
                {quotes.map((quote) => (
                  <tr key={quote.id} className={quote.status === 'spam' ? 'opacity-50' : undefined}>
                    <td className="px-3 py-2 font-mono text-gold-soft">{quote.ref}</td>
                    <td className="px-3 py-2 text-bone/90">{quote.customerName}</td>
                    <td className="px-3 py-2 font-mono text-bone/80">{quote.phone}</td>
                    <td className="px-3 py-2 text-bone/80">{quote.dropCity}</td>
                    <td className="px-3 py-2 text-slate">{quote.goodsCategory}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate">{quote.weightKg}</td>
                    <td className="px-3 py-2 text-right font-mono text-bone">{rupees(quote.total)}</td>
                    <td className="px-3 py-2">
                      <span
                        className={
                          quote.paymentStatus === 'paid'
                            ? 'text-signal-green'
                            : quote.paymentStatus === 'refunded'
                              ? 'text-slate'
                              : quote.paymentStatus === 'failed'
                                ? 'text-signal-red'
                                : 'text-slate'
                        }
                      >
                        {quote.paymentStatus === 'paid' ? rupees(quote.advanceAmount ?? 0) : t(`pay.status.${quote.paymentStatus}` as 'pay.status.unpaid')}
                      </span>
                      {quote.paymentStatus === 'paid' ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            if (!window.confirm(t('admin.refundConfirm'))) return;
                            void run(async () => {
                              await api.refundQuote(quote.ref);
                              await loadQuotes();
                            }, t('admin.refunded'));
                          }}
                          className={`${btnGhost} ml-2 !px-2 !py-0.5 !text-[11px]`}
                        >
                          {t('admin.refund')}
                        </button>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-slate">{shortDate(quote.createdAt)}</td>
                    <td className="px-3 py-2">
                      {quote.status === 'spam' ? (
                        <div>
                          <span className="text-[11px] text-signal-red">{t('admin.spam')}</span>
                          {quote.deleteReason ? (
                            <p className="mt-0.5 max-w-[220px] text-[11px] leading-snug text-slate">{quote.deleteReason}</p>
                          ) : null}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {quote.verifiedByOwner ? (
                            <span className="text-[11px] text-signal-green">{t('admin.verified')}</span>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void run(async () => {
                                  await api.verifyQuote(quote.ref);
                                  await loadQuotes();
                                }, t('admin.verifiedMsg'))
                              }
                              className={`${btnGhost} !px-2 !py-0.5 !text-[11px]`}
                            >
                              {t('admin.verify')}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void run(async () => {
                                await api.sendBill(quote.ref);
                              }, t('admin.billSent'))
                            }
                            className={`${btnGhost} !px-2 !py-0.5 !text-[11px]`}
                          >
                            {t('admin.bill')}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              setSpam({
                                ref: quote.ref,
                                reason: '',
                                notify: quote.notifyByDefault !== false,
                              })
                            }
                            className={`${btnGhost} !px-2 !py-0.5 !text-[11px] !text-signal-red`}
                          >
                            {t('admin.spamAction')}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-[17px] text-bone">{t('admin.messages')}</h2>
        <p className="mt-1 max-w-[70ch] text-[12px] text-slate">{t('admin.messagesNote')}</p>
        <MessagesPanel />
      </section>
    </div>
  );
}

function CustomersTab() {
  const { t } = useI18n();
  const [rows, setRows] = useState<CustomerRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    api
      .customers()
      .then((result) => setRows(result.customers))
      .catch((caught) => setError(caught instanceof ApiError ? caught.message : t('common.error')));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) return <p className="text-[13px] text-signal-red">{error}</p>;
  if (!rows) return <p className="text-[13px] text-slate">{t('common.loading')}</p>;

  return (
    <div className="space-y-3">
      <p className="max-w-[80ch] text-[12px] leading-relaxed text-slate">{t('admin.customers.note')}</p>
      {rows.length === 0 ? (
        <p className="text-[13px] text-slate">{t('admin.customers.empty')}</p>
      ) : (
        <div className="overflow-x-auto rounded-card border border-stone">
          <table className="w-full min-w-[860px] text-left text-[13px]">
            <thead className="bg-ink-2 text-[10.5px] uppercase tracking-[0.1em] text-slate">
              <tr>
                <th className="px-3 py-2.5 font-medium">Phone</th>
                <th className="px-3 py-2.5 font-medium">Name</th>
                <th className="px-3 py-2.5 text-right font-medium">Bookings</th>
                <th className="px-3 py-2.5 text-right font-medium">{t('admin.customers.removedLabel')}</th>
                <th className="px-3 py-2.5 text-right font-medium">Billed</th>
                <th className="px-3 py-2.5 text-right font-medium">{t('admin.customers.advancesLabel')}</th>
                <th className="px-3 py-2.5 font-medium">Last booking</th>
                <th className="px-3 py-2.5 text-right font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone">
              {rows.map((customer) => (
                <Fragment key={customer.phone}>
                  <tr
                    onClick={() => setOpen(open === customer.phone ? null : customer.phone)}
                    className="cursor-pointer hover:bg-bone/[0.03]"
                  >
                    <td className="px-3 py-2 font-mono text-bone/90">{customer.phone}</td>
                    <td className="px-3 py-2 text-bone/80">{customer.names.join(', ')}</td>
                    <td className="px-3 py-2 text-right font-mono text-bone">{customer.bookingCount}</td>
                    <td
                      className={`px-3 py-2 text-right font-mono ${
                        customer.removedCount > 0 ? 'text-signal-red' : 'text-slate'
                      }`}
                    >
                      {customer.removedCount}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-bone/90">{rupees(customer.totalBilled)}</td>
                    <td className="px-3 py-2 text-right font-mono text-signal-green">
                      {customer.paidCount > 0 ? rupees(customer.totalAdvances) : '\u2014'}
                    </td>
                    <td className="px-3 py-2 text-slate">{shortDate(customer.lastBookingAt)}</td>
                    <td className="px-3 py-2 text-right text-[11.5px] text-gold-soft">
                      {open === customer.phone ? t('admin.customers.hide') : t('admin.customers.show')}
                    </td>
                  </tr>
                  {open === customer.phone ? (
                    <tr>
                      <td colSpan={8} className="bg-ink-2/60 px-3 py-3">
                        <table className="w-full min-w-[720px] text-left text-[12.5px]">
                          <thead className="text-[10px] uppercase tracking-[0.1em] text-slate">
                            <tr>
                              <th className="pb-2 pr-3 font-medium">Ref</th>
                              <th className="pb-2 pr-3 font-medium">Date</th>
                              <th className="pb-2 pr-3 font-medium">Name</th>
                              <th className="pb-2 pr-3 font-medium">To</th>
                              <th className="pb-2 pr-3 font-medium">Goods</th>
                              <th className="pb-2 pr-3 text-right font-medium">Kg</th>
                              <th className="pb-2 pr-3 text-right font-medium">Total</th>
                              <th className="pb-2 pr-3 font-medium">Advance</th>
                              <th className="pb-2 font-medium">State</th>
                            </tr>
                          </thead>
                          <tbody>
                            {customer.bookings.map((booking) => (
                              <tr
                                key={booking.ref}
                                className={booking.status === 'spam' ? 'opacity-55' : undefined}
                              >
                                <td className="py-1.5 pr-3 font-mono text-gold-soft">{booking.ref}</td>
                                <td className="py-1.5 pr-3 text-slate">{shortDate(booking.createdAt)}</td>
                                <td className="py-1.5 pr-3 text-bone/85">{booking.customerName}</td>
                                <td className="py-1.5 pr-3 text-bone/80">{booking.dropCity}</td>
                                <td className="py-1.5 pr-3 text-slate">{booking.goodsCategory}</td>
                                <td className="py-1.5 pr-3 text-right font-mono text-slate">{booking.weightKg}</td>
                                <td className="py-1.5 pr-3 text-right font-mono text-bone">{rupees(booking.total)}</td>
                                <td className="py-1.5 pr-3 font-mono">
                                  <span className={booking.paymentStatus === 'paid' ? 'text-signal-green' : 'text-slate'}>
                                    {booking.paymentStatus === 'paid'
                                      ? rupees(booking.advanceAmount ?? 0)
                                      : t(`pay.status.${booking.paymentStatus}` as 'pay.status.unpaid')}
                                  </span>
                                </td>
                                <td className="py-1.5">
                                  {booking.status === 'spam' ? (
                                    <div>
                                      <span className="text-[11px] text-signal-red">{t('admin.spam')}</span>
                                      {booking.deleteReason ? (
                                        <p className="max-w-[200px] text-[11px] leading-snug text-slate">
                                          {booking.deleteReason}
                                        </p>
                                      ) : null}
                                    </div>
                                  ) : (
                                    <span className="text-slate">
                                      {booking.verifiedByOwner ? t('admin.verified') : booking.status}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {customer.email ? (
                          <p className="mt-2 font-mono text-[11px] text-slate">{customer.email}</p>
                        ) : null}
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ReviewsTab() {
  const { t } = useI18n();
  const [rows, setRows] = useState<ReviewRow[] | null>(null);

  useEffect(() => {
    api
      .adminReviews()
      .then((response) => setRows(response.reviews))
      .catch(() => setRows([]));
  }, []);

  if (rows === null) return <p className="mt-2 text-[13px] text-slate">{t('common.loading')}</p>;
  if (rows.length === 0) return <p className="mt-2 text-[13px] text-slate">{t('admin.reviews.empty')}</p>;

  return (
    <div>
      <p className="max-w-[70ch] text-[12px] text-slate">{t('admin.reviews.note')}</p>
      <div className="mt-3 overflow-x-auto rounded-card border border-stone">
        <table className="w-full min-w-[620px] text-left text-[13px]">
          <thead className="bg-ink-2 text-[10.5px] uppercase tracking-[0.1em] text-slate">
            <tr>
              <th className="px-3 py-2.5 font-medium">Ref</th>
              <th className="px-3 py-2.5 font-medium">{t('admin.reviews.rating')}</th>
              <th className="px-3 py-2.5 font-medium">Name</th>
              <th className="px-3 py-2.5 font-medium">Comment</th>
              <th className="px-3 py-2.5 font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-3 py-2 font-mono text-gold-soft">{row.ref}</td>
                <td className="whitespace-nowrap px-3 py-2 font-mono text-bone">
                  {row.rating} / 5
                </td>
                <td className="px-3 py-2 text-bone/90">{row.customerName || '—'}</td>
                <td className="max-w-[360px] px-3 py-2 text-bone/80">{row.comment || '—'}</td>
                <td className="px-3 py-2 text-slate">{shortDate(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MessagesPanel() {
  const { t } = useI18n();
  const [rows, setRows] = useState<NotificationRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    api
      .notifications()
      .then((result) => {
        setRows(result.notifications);
        setError(null);
      })
      .catch(() => setError(t('common.error')));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const retry = async (id: string) => {
    setBusy(true);
    try {
      await api.retryNotification(id);
      load();
    } catch {
      setError(t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="mt-2 text-[13px] text-signal-red">{error}</p>;
  if (rows.length === 0) return <p className="mt-2 text-[13px] text-slate">{t('admin.noMessages')}</p>;

  return (
    <div className="mt-3 overflow-x-auto rounded-card border border-stone">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead className="bg-ink-2 text-[10.5px] uppercase tracking-[0.1em] text-slate">
          <tr>
            <th className="px-3 py-2.5 font-medium">Channel</th>
            <th className="px-3 py-2.5 font-medium">To</th>
            <th className="px-3 py-2.5 font-medium">Ref</th>
            <th className="px-3 py-2.5 font-medium">State</th>
            <th className="px-3 py-2.5 font-medium">When</th>
            <th className="px-3 py-2.5 font-medium">Control</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone">
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="px-3 py-2 text-bone/90">{row.channel === 'whatsapp' ? 'WhatsApp' : 'Email'}</td>
              <td className="px-3 py-2 font-mono text-bone/80">{row.to}</td>
              <td className="px-3 py-2 font-mono text-gold-soft">{row.ref ?? '-'}</td>
              <td className="px-3 py-2">
                <span
                  className={
                    row.status === 'sent'
                      ? 'text-signal-green'
                      : row.status === 'failed'
                        ? 'text-signal-red'
                        : 'text-slate'
                  }
                >
                  {row.status}
                </span>
                {row.error ? <p className="mt-0.5 max-w-[240px] text-[11px] leading-snug text-slate">{row.error}</p> : null}
              </td>
              <td className="px-3 py-2 text-slate">{shortDate(row.createdAt)}</td>
              <td className="px-3 py-2">
                <button
                  type="button"
                  disabled={busy || row.status === 'sent'}
                  onClick={() => void retry(row.id)}
                  className={`${btnGhost} !px-2 !py-0.5 !text-[11px]`}
                >
                  {t('admin.retrySend')}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
    { key: 'udyamNo', label: 'Udyam number (optional)' },
    { key: 'taglineTa', label: 'Tagline (Tamil)' },
    { key: 'taglineEn', label: 'Tagline (English)' },
    { key: 'mapUrl', label: 'Google Maps link (optional)' },
    { key: 'justdialUrl', label: 'JustDial link (optional)' },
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
  onPhoto,
  onClearPhoto,
}: {
  vehicles: Vehicle[];
  rates: { rateClass: string }[];
  busy: boolean;
  onSave: (id: string, patch: Record<string, unknown>) => void;
  onRetire: (id: string) => void;
  onCreate: (payload: Record<string, unknown>) => void;
  onPhoto: (id: string, file: File) => void;
  onClearPhoto: (id: string) => void;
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
                  active ? 'border-gold/60 bg-gold/10 text-bone' : 'border-stone text-slate'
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

      <p className="text-[12px] leading-relaxed text-slate">{t('admin.photoNote')}</p>
      <div className="overflow-x-auto rounded-card border border-stone">
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead className="bg-ink-2 text-[10.5px] uppercase tracking-[0.1em] text-slate">
            <tr>
              <th className="px-3 py-2.5 font-medium">Photo</th>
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
          <tbody className="divide-y divide-stone">
            {vehicles.map((vehicle) => (
              <tr key={vehicle.id}>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    {vehicle.photoUrl ? (
                      <img
                        src={vehicle.photoUrl}
                        alt={`${vehicle.class} ${vehicle.plate}`}
                        className="h-12 w-16 rounded-btn border border-stone object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="flex h-12 w-16 items-center justify-center rounded-btn border border-dashed border-stone text-center text-[10px] leading-tight text-slate">
                        {t('admin.noPhoto')}
                      </span>
                    )}
                    <div className="flex flex-col items-start gap-1">
                      <label className={`${btnGhost} cursor-pointer !px-2 !py-0.5 !text-[10.5px]`}>
                        {vehicle.photoUrl ? t('admin.replacePhoto') : t('admin.uploadPhoto')}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          disabled={busy}
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) onPhoto(vehicle.id, file);
                            event.target.value = '';
                          }}
                        />
                      </label>
                      {vehicle.photoUrl ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onClearPhoto(vehicle.id)}
                          className={`${btnGhost} !px-2 !py-0.5 !text-[10.5px] !text-signal-red`}
                        >
                          {t('admin.removePhoto')}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </td>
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

function JobsTab() {
  const { t } = useI18n();
  const { data } = useBusinessData();
  const [jobs, setJobs] = useState<JobsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [working, setWorking] = useState<string | null>(null);
  const [draft, setDraft] = useState<{
    ref: string;
    customer: string;
    dropCity: string;
    vehicleId: string;
    pickupCity: string;
    scheduledFor: string;
  } | null>(null);

  const load = () =>
    api
      .adminJobs()
      .then(setJobs)
      .catch((caught) => setError(caught instanceof ApiError ? caught.message : t('common.error')));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const day = (value: string | null): string => (value ? value.slice(0, 10) : new Date().toISOString().slice(0, 10));

  const stamp = (value: string): string => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const pending = (jobs?.quotes ?? []).filter((quote) => quote.status === 'new' || quote.status === 'contacted');
  const active = (jobs?.shipments ?? []).filter((job) => job.status !== 'delivered' && job.status !== 'declined');
  const closed = (jobs?.shipments ?? []).filter((job) => job.status === 'delivered' || job.status === 'declined');

  const confirm = async () => {
    if (!draft) return;
    setWorking(draft.ref);
    setError(null);
    setNotice(null);
    try {
      await api.createJob({
        ref: draft.ref,
        vehicleId: draft.vehicleId,
        pickupCity: draft.pickupCity,
        scheduledFor: draft.scheduledFor,
      });
      setDraft(null);
      setNotice(t('admin.saved'));
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('common.error'));
    } finally {
      setWorking(null);
    }
  };

  const move = async (ref: string, status: ShipmentStatus) => {
    setWorking(ref);
    setError(null);
    setNotice(null);
    try {
      await api.setJobStatus(ref, status);
      setNotice(t('admin.saved'));
      await load();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('common.error'));
    } finally {
      setWorking(null);
    }
  };

  return (
    <div className="space-y-6">
      {notice ? (
        <p className="rounded-btn border border-signal-green/40 bg-signal-green/10 p-3 text-[13px] text-bone/90">{notice}</p>
      ) : null}
      {error ? (
        <p className="rounded-btn border border-signal-red/40 bg-signal-red/10 p-3 text-[13px] text-bone/90">{error}</p>
      ) : null}

      <section className="rounded-card border border-gold/25 bg-ink-2 p-5">
        <h2 className="text-[15px] text-bone">{t('admin.jobs.pendingTitle')}</h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-slate">{t('admin.jobs.pendingNote')}</p>

        {pending.length === 0 ? (
          <p className="mt-4 text-[13px] text-slate">{t('admin.jobs.noQuotes')}</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {pending.map((quote) => (
              <li key={quote.ref} className="rounded-btn border border-stone bg-ink p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[12.5px] text-gold-soft">{quote.ref}</p>
                    <p className="mt-0.5 truncate text-[13px] text-bone/90">
                      {quote.customerName} · {quote.phone} · {quote.dropCity} · {quote.weightKg} kg ·{' '}
                      {rupees(quote.total)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={working === quote.ref}
                    onClick={() =>
                      setDraft({
                        ref: quote.ref,
                        customer: quote.customerName,
                        dropCity: quote.dropCity,
                        vehicleId: quote.vehicleId,
                        pickupCity: quote.pickupCity || data.profile.city || 'Madurai',
                        scheduledFor: day(quote.pickupDate),
                      })
                    }
                    className={`${btnGhost} !px-2.5 !py-1 !text-[11.5px]`}
                  >
                    {t('admin.jobs.confirm')}
                  </button>
                </div>

                {draft?.ref === quote.ref ? (
                  <div className="mt-3 grid gap-3 border-t border-stone pt-3 sm:grid-cols-3">
                    <Field label={t('admin.jobs.vehicle')}>
                      <select
                        value={draft.vehicleId}
                        onChange={(event) => setDraft({ ...draft, vehicleId: event.target.value })}
                        className="field"
                      >
                        {data.vehicles.map((vehicle) => (
                          <option key={vehicle.id} value={vehicle.id}>
                            {vehicle.class} · {vehicle.plate}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={t('admin.jobs.pickupCity')}>
                      <input
                        value={draft.pickupCity}
                        onChange={(event) => setDraft({ ...draft, pickupCity: event.target.value })}
                        className="field"
                      />
                    </Field>
                    <Field label={t('admin.jobs.scheduled')}>
                      <input
                        type="date"
                        value={draft.scheduledFor}
                        onChange={(event) => setDraft({ ...draft, scheduledFor: event.target.value })}
                        className="field font-mono"
                      />
                    </Field>
                    <div className="flex items-center gap-2 sm:col-span-3">
                      <button
                        type="button"
                        disabled={working === quote.ref || draft.pickupCity.trim().length < 2}
                        onClick={() => void confirm()}
                        className={btnPrimary}
                      >
                        {working === quote.ref ? t('admin.saving') : t('admin.jobs.confirm')}
                      </button>
                      <button type="button" onClick={() => setDraft(null)} className={btnGhost}>
                        {t('admin.jobs.cancel')}
                      </button>
                    </div>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-[15px] text-bone">{t('admin.jobs.activeTitle')}</h2>
        {active.length === 0 ? (
          <p className="mt-2 text-[13px] text-slate">{t('admin.jobs.none')}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {active.map((job) => (
              <li key={job.ref} className="rounded-card border border-stone bg-ink-2 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[13px] text-gold-soft">{job.ref}</p>
                    <p className="mt-1 text-[13px] text-bone/90">
                      {job.pickupCity || '—'} → {job.dropCity} · <span className="font-mono">{job.plate}</span>
                    </p>
                    <p className="mt-1 text-[12px] text-slate">{shortDate(job.scheduledFor)}</p>
                  </div>
                  <span className="rounded-btn border border-stone px-2.5 py-1 text-[11.5px] text-bone/85">
                    {t(`track.status.${job.status}` as 'track.status.booked')}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-stone pt-3">
                  {(['booked', 'loading', 'in_transit', 'delivered'] as ShipmentStatus[]).map((status) => {
                    const current = job.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        disabled={working === job.ref || current}
                        onClick={() => void move(job.ref, status)}
                        className={`rounded-btn border px-2.5 py-1 text-[11.5px] transition-colors ${
                          current ? 'border-gold/60 bg-gold/10 text-bone' : 'border-stone text-slate hover:text-bone'
                        }`}
                      >
                        {t(`track.status.${status}` as 'track.status.booked')}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={working === job.ref}
                    onClick={() => void move(job.ref, 'declined')}
                    className="ml-auto rounded-btn border border-signal-red/40 px-2.5 py-1 text-[11.5px] text-signal-red/90 hover:border-signal-red/70"
                  >
                    {t('admin.jobs.decline')}
                  </button>
                </div>

                <div className="mt-3 border-t border-stone pt-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate">{t('admin.jobs.history')}</p>
                  <ol className="mt-1.5 space-y-1">
                    {job.events.map((event, index) => (
                      <li key={`${event.status}-${index}`} className="flex items-center justify-between gap-3 text-[12px]">
                        <span className="text-bone/80">
                          {t(`track.status.${event.status}` as 'track.status.booked')}
                        </span>
                        <span className="font-mono text-[11px] text-slate">{stamp(event.at)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-[15px] text-bone">{t('admin.jobs.closedTitle')}</h2>
        {closed.length === 0 ? (
          <p className="mt-2 text-[13px] text-slate">{t('admin.jobs.none')}</p>
        ) : (
          <ul className="mt-3 space-y-1.5">
            {closed.map((job) => (
              <li key={job.ref} className="flex flex-wrap items-center justify-between gap-2 rounded-btn border border-stone px-3 py-2 text-[12.5px]">
                <span className="font-mono text-slate">{job.ref}</span>
                <span className="text-bone/80">
                  {job.pickupCity || '—'} → {job.dropCity}
                </span>
                <span className="text-slate">
                  {t(`track.status.${job.status}` as 'track.status.booked')}
                  {job.events.length > 0 ? ` · ${stamp(job.events[job.events.length - 1].at)}` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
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
            <input key={`${slug}-titleTa`} id="titleTa" defaultValue={row.titleTa ?? ''} className="field" />
          </Field>
          <Field label="Title (English)">
            <input key={`${slug}-titleEn`} id="titleEn" defaultValue={row.titleEn ?? ''} className="field" />
          </Field>
          <Field label="Body (Tamil)">
            <textarea key={`${slug}-bodyTa`} id="bodyTa" defaultValue={row.bodyTa ?? ''} rows={6} className="field" />
          </Field>
          <Field label="Body (English)">
            <textarea key={`${slug}-bodyEn`} id="bodyEn" defaultValue={row.bodyEn ?? ''} rows={6} className="field" />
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
    <div className="overflow-x-auto rounded-card border border-stone">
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
        <tbody className="divide-y divide-stone">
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
  version,
  onUpload,
  onAddEmbed,
  onRemove,
  onDownload,
  onHero,
}: {
  busy: boolean;
  version: number;
  onUpload: (file: File) => void;
  onAddEmbed: (payload: Record<string, unknown>) => void;
  onRemove: (mediaId: string) => void;
  onDownload: (url: string) => void;
  onHero: (mediaId: string) => void;
}) {
  const { t } = useI18n();
  const [items, setItems] = useState<MediaRow[] | null>(null);
  const [embed, setEmbed] = useState('');

  useEffect(() => {
    api
      .adminMedia()
      .then((response) => setItems(response.media))
      .catch(() => setItems([]));
  }, [version]);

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
          className="mt-3 block w-full max-w-md text-[12.5px] text-slate file:mr-3 file:rounded-btn file:border file:border-stone file:bg-ink file:px-3 file:py-1.5 file:text-[12.5px] file:text-bone"
        />
        <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-stone pt-4">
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
        {items === null ? (
          <p className="text-[13px] text-slate">{t('common.loading')}</p>
        ) : items.length === 0 ? (
          <p className="text-[13px] text-slate">No media published yet. Uploads appear here once the API returns them.</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="card overflow-hidden">
              {item.kind === 'photo' ? (
                <img src={item.url} alt={item.altEn || item.altTa || ''} className="h-36 w-full object-cover" loading="lazy" />
              ) : item.kind === 'video' ? (
                <video
                  src={item.url}
                  className="h-36 w-full bg-ink object-cover"
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={item.altEn || item.altTa || item.section}
                />
              ) : (
                <div className="flex h-36 items-center justify-center bg-ink text-[12px] text-slate">
                  {item.kind === 'document' ? 'PDF, owner only' : item.kind}
                </div>
              )}
              <div className="px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] text-slate">{item.kind === 'video' ? `${item.section} video` : item.section}</p>
                  <div className="flex items-center gap-2">
                    {item.kind === 'document' ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDownload(item.url)}
                        className="text-[12px] text-gold-soft underline decoration-gold-soft/40 underline-offset-2"
                      >
                        Download
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRemove(item.id)}
                      className="text-[12px] text-signal-red underline decoration-signal-red/40 underline-offset-2"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                {item.kind === 'video' ? (
                  item.section === 'hero' ? (
                    <p className="mt-1 text-[11.5px] text-gold-soft">{t('admin.heroVideo')}</p>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onHero(item.id)}
                      className="mt-1 text-[12px] text-gold-soft underline decoration-gold-soft/40 underline-offset-2"
                    >
                      {t('admin.useHeroVideo')}
                    </button>
                  )
                ) : null}
              </div>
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
