import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { z } from 'zod';
import { env } from '../env.js';
import { id } from '../lib/ref.js';
import { asyncHandler, AppError } from '../middleware/errors.js';
import { requireOwner } from '../middleware/auth.js';
import { adminLimiter } from '../middleware/rateLimit.js';
import { GOODS_CATEGORIES, repo } from '../repo/index.js';
import { deliver, emailConfigured } from '../lib/messaging.js';
import { billHtml, billText, customersCsv, reviewUrl } from '../lib/billing.js';
import { putDocument, putMedia, readDocument, removeDocument, removeMedia } from '../lib/media.js';
import { looksRealEmail, looksRealPhone } from '../lib/contact.js';
import { describeGoodsPhoto, findPreset, geminiConfigured, GOODS_PHOTO_PRESETS } from '../lib/gemini.js';
import { paymentsEnabled, razorpay } from '../lib/razorpay.js';
import type {
  BusinessProfile,
  MediaKind,
  MediaRow,
  NotificationRow,
  PaymentStatus,
  QuoteStatus,
  ServiceRow,
  Shipment,
  Vehicle,
} from '../repo/types.js';

export const adminRouter = Router();

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(''));

adminRouter.use(adminLimiter);
// Every write under /api/admin belongs to the owner. Each route below also names
// requireOwner, and this guard keeps a new route from ever skipping it.
adminRouter.use((req, _res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  requireOwner(req, _res, next);
});

adminRouter.get(
  '/admin/vehicles',
  requireOwner,
  asyncHandler(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ vehicles: await repo().allVehicles() });
  }),
);

adminRouter.get(
  '/admin/quotes',
  requireOwner,
  asyncHandler(async (_req, res) => {
    const quotes = await repo().listQuotes();
    res.set('Cache-Control', 'no-store');
    res.json({
      quotes: quotes.map((quote) => ({
        ...quote,
        // What the console pre-ticks on the removal panel.
        notifyByDefault: looksRealPhone(quote.phone) || looksRealEmail(quote.email),
      })),
    });
  }),
);

const ownerName = (email: string | undefined): string => email ?? 'owner';

/** One number, one customer: +91 98765 43210, 098765 43210 and 9876543210 must group together. */
function phoneKey(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

interface CustomerBooking {
  ref: string;
  createdAt: string;
  customerName: string;
  dropCity: string;
  goodsCategory: string;
  weightKg: number;
  total: number;
  status: QuoteStatus;
  paymentStatus: PaymentStatus;
  advanceAmount: number | null;
  verifiedByOwner: boolean;
  deletedAt: string | null;
  deleteReason: string | null;
}

interface CustomerRecord {
  phone: string;
  names: string[];
  email: string | null;
  /** Newest first. */
  bookings: CustomerBooking[];
  bookingCount: number;
  removedCount: number;
  paidCount: number;
  /** Removed bookings are left out, so a spam run cannot inflate the value. */
  totalBilled: number;
  totalAdvances: number;
  firstBookingAt: string;
  lastBookingAt: string;
}

adminRouter.get(
  '/admin/customers',
  requireOwner,
  asyncHandler(async (_req, res) => {
    const quotes = await repo().listQuotes();
    const groups = new Map<string, CustomerRecord>();

    for (const quote of quotes) {
      const key = phoneKey(quote.phone);
      let record = groups.get(key);
      if (!record) {
        record = {
          phone: quote.phone,
          names: [],
          email: null,
          bookings: [],
          bookingCount: 0,
          removedCount: 0,
          paidCount: 0,
          totalBilled: 0,
          totalAdvances: 0,
          firstBookingAt: quote.createdAt,
          lastBookingAt: quote.createdAt,
        };
        groups.set(key, record);
      }

      if (quote.createdAt >= record.lastBookingAt) {
        record.lastBookingAt = quote.createdAt;
        // Show the number the way the customer typed it most recently.
        record.phone = quote.phone;
      }
      if (quote.createdAt <= record.firstBookingAt) record.firstBookingAt = quote.createdAt;
      if (!record.names.includes(quote.customerName)) record.names.push(quote.customerName);
      if (!record.email && quote.email) record.email = quote.email;

      record.bookings.push({
        ref: quote.ref,
        createdAt: quote.createdAt,
        customerName: quote.customerName,
        dropCity: quote.dropCity,
        goodsCategory: quote.goodsCategory,
        weightKg: quote.weightKg,
        total: quote.total,
        status: quote.status,
        paymentStatus: quote.paymentStatus,
        advanceAmount: quote.advanceAmount,
        verifiedByOwner: quote.verifiedByOwner,
        deletedAt: quote.deletedAt,
        deleteReason: quote.deleteReason,
      });
      record.bookingCount += 1;
      if (quote.status === 'spam') {
        record.removedCount += 1;
      } else {
        record.totalBilled += quote.total;
      }
      if (quote.paymentStatus === 'paid') {
        record.paidCount += 1;
        record.totalAdvances += quote.advanceAmount ?? 0;
      }
    }

    const customers = [...groups.values()];
    for (const customer of customers) {
      customer.bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    customers.sort(
      (a, b) => b.bookingCount - a.bookingCount || b.lastBookingAt.localeCompare(a.lastBookingAt),
    );

    res.set('Cache-Control', 'no-store');
    res.json({ customers });
  }),
);

function scheduledIso(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    // 9 am in Madurai, not 9 am wherever the server happens to run.
    return new Date(`${value}T09:00:00+05:30`).toISOString();
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(400, 'invalid_date', 'Pick a valid date for the job.');
  }
  return parsed.toISOString();
}

adminRouter.get(
  '/admin/jobs',
  requireOwner,
  asyncHandler(async (_req, res) => {
    const [quotes, shipments] = await Promise.all([repo().listQuotes(), repo().listShipments()]);
    res.set('Cache-Control', 'no-store');
    res.json({ quotes, shipments });
  }),
);

const jobSchema = z.object({
  ref: text(20).min(5),
  vehicleId: text(60).optional(),
  pickupCity: text(60).min(2),
  scheduledFor: z.string().trim().min(10).max(40),
  note: optionalText(200),
});

adminRouter.post(
  '/admin/jobs',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = jobSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_job', 'Check the vehicle, the pickup city and the date.', parsed.error.flatten());
    }
    const data = parsed.data;
    const ref = data.ref.trim().toUpperCase();
    const quote = await repo().findQuote(ref);
    if (!quote) throw new AppError(404, 'quote_not_found', 'No quote with that reference.');
    if (quote.status === 'spam') {
      throw new AppError(409, 'quote_removed', 'That booking was removed as spam and cannot be confirmed.');
    }
    if (await repo().findShipment(ref)) {
      throw new AppError(409, 'job_exists', 'That booking already has a job on it.');
    }
    const vehicle = await repo().vehicleById(data.vehicleId ?? quote.vehicleId);
    if (!vehicle) throw new AppError(400, 'vehicle_not_found', 'Pick a vehicle from the fleet.');

    const now = new Date().toISOString();
    const shipment: Shipment = {
      id: id('shp'),
      ref,
      vehicleId: vehicle.id,
      plate: vehicle.plate,
      status: 'booked',
      pickupCity: data.pickupCity.trim(),
      dropCity: quote.dropCity,
      scheduledFor: scheduledIso(data.scheduledFor),
      events: [{ status: 'booked', at: now, note: data.note ? data.note : 'Booking confirmed' }],
    };

    await repo().createShipment(shipment);
    await repo().setQuoteStatus(ref, 'booked', ownerName(req.session?.email));
    await repo().audit({
      tableName: 'shipments',
      rowId: shipment.id,
      action: 'create',
      oldValue: null,
      newValue: shipment,
      changedBy: ownerName(req.session?.email),
    });
    res.status(201).json({ shipment });
  }),
);

const jobStatusSchema = z.object({
  status: z.enum(['booked', 'loading', 'in_transit', 'delivered', 'declined']),
  note: optionalText(200),
});

adminRouter.patch(
  '/admin/jobs/:ref/status',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = jobStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_status', 'That is not a job status.');
    }
    const ref = String(req.params.ref ?? '').toUpperCase().slice(0, 20);
    const shipment = await repo().findShipment(ref);
    if (!shipment) throw new AppError(404, 'job_not_found', 'No job with that reference.');
    if (shipment.status === 'delivered' || shipment.status === 'declined') {
      throw new AppError(409, 'job_closed', 'This job is closed and cannot be moved again.');
    }
    if (shipment.status === parsed.data.status) {
      res.json({ shipment });
      return;
    }

    const updated = await repo().updateShipmentStatus(
      ref,
      parsed.data.status,
      ownerName(req.session?.email),
      parsed.data.note ? parsed.data.note : null,
    );
    if (parsed.data.status === 'declined') {
      await repo().setQuoteStatus(ref, 'declined', ownerName(req.session?.email));
    }
    if (parsed.data.status === 'delivered') {
      try {
        await sendDeliveryFollowUps(ref);
      } catch (error) {
        // The status change is saved. A message problem is in the notification log.
        console.error(`Delivery follow-up failed for ${ref}:`, error);
      }
    }
    res.json({ shipment: updated });
  }),
);

const refundSchema = z.object({
  /** Rupees. Left out, the whole payment is refunded. */
  amount: z.number().int().min(1).max(1_000_000).optional(),
  reason: optionalText(200),
});

adminRouter.post(
  '/admin/quotes/:ref/refund',
  requireOwner,
  asyncHandler(async (req, res) => {
    if (!paymentsEnabled) {
      throw new AppError(503, 'payments_not_configured', 'Razorpay keys are not set on the server.');
    }
    const parsed = refundSchema.safeParse(req.body ?? {});
    if (!parsed.success) throw new AppError(400, 'invalid_refund', 'Check the amount.');

    const ref = String(req.params.ref ?? '').toUpperCase().slice(0, 20);
    const quote = await repo().findQuote(ref);
    if (!quote) throw new AppError(404, 'quote_not_found', 'No booking with that reference.');
    if (quote.paymentStatus === 'refunded') {
      throw new AppError(409, 'already_refunded', 'This advance has already been refunded.');
    }
    if (quote.paymentStatus !== 'paid' || !quote.razorpayPaymentId) {
      throw new AppError(409, 'not_paid', 'There is no captured advance on this booking to refund.');
    }
    if (parsed.data.amount && quote.advanceAmount !== null && parsed.data.amount > quote.advanceAmount) {
      throw new AppError(
        400,
        'refund_too_large',
        `The advance on this booking is ₹${quote.advanceAmount}. Refund no more than that.`,
      );
    }

    const refund = await razorpay<{ id: string; amount: number; status: string }>(
      `/payments/${quote.razorpayPaymentId}/refund`,
      {
        method: 'POST',
        body: {
          ...(parsed.data.amount ? { amount: parsed.data.amount * 100 } : {}),
          notes: { ref, reason: parsed.data.reason ?? '' },
        },
      },
    );

    const updated = await repo().updateQuotePayment(ref, {
      paymentStatus: 'refunded',
      refundId: refund.id,
      refundedAt: new Date().toISOString(),
    });
    await repo().audit({
      tableName: 'quotes',
      rowId: quote.id,
      action: 'refund',
      oldValue: { paymentStatus: quote.paymentStatus },
      newValue: { refundId: refund.id, amount: refund.amount / 100 },
      changedBy: ownerName(req.session?.email),
    });

    res.json({ quote: updated, refund: { id: refund.id, amount: refund.amount / 100, status: refund.status } });
  }),
);

adminRouter.post(
  '/admin/quotes/:ref/verify',
  requireOwner,
  asyncHandler(async (req, res) => {
    const ref = String(req.params.ref ?? '').toUpperCase().slice(0, 20);
    const quote = await repo().findQuote(ref);
    if (!quote) throw new AppError(404, 'quote_not_found', 'No quote with that reference.');
    if (quote.status === 'spam') throw new AppError(409, 'quote_removed', 'That booking was removed as spam.');
    const verified = await repo().updateQuotePayment(ref, {
      verifiedByOwner: true,
      verifiedAt: new Date().toISOString(),
    });
    await repo().audit({
      tableName: 'quotes',
      rowId: quote.id,
      action: 'verify',
      oldValue: { verifiedByOwner: quote.verifiedByOwner },
      newValue: { verifiedByOwner: true },
      changedBy: ownerName(req.session?.email),
    });
    res.json({ quote: verified });
  }),
);

async function queueNotice(input: {
  ref: string;
  phone: string | null;
  email: string | null;
  subject: string;
  body: string;
  html?: string;
  attachments?: { filename: string; content: string }[];
}): Promise<NotificationRow[]> {
  const targets: { channel: NotificationRow['channel']; to: string }[] = [];
  if (input.phone) targets.push({ channel: 'whatsapp', to: input.phone });
  if (input.email) targets.push({ channel: 'email', to: input.email });

  const queued: NotificationRow[] = [];
  for (const target of targets) {
    const row: NotificationRow = {
      id: id('ntf'),
      ref: input.ref,
      channel: target.channel,
      to: target.to,
      subject: input.subject,
      body: input.body,
      status: 'queued',
      error: null,
      createdAt: new Date().toISOString(),
      sentAt: null,
    };
    await repo().createNotification(row);
    const result = await deliver(row, { html: input.html, attachments: input.attachments });
    const updated = await repo().updateNotification(row.id, {
      status: result.status,
      error: result.error,
      sentAt: result.status === 'sent' ? new Date().toISOString() : null,
    });
    if (updated) queued.push(updated);
  }
  return queued;
}

/**
 * Sends the itemised bill to the customer and asks for a review after delivery.
 * Runs once per booking: a second delivery of the same notice is skipped.
 */
async function sendDeliveryFollowUps(ref: string): Promise<void> {
  const quote = await repo().findQuote(ref);
  if (!quote || quote.status === 'spam') return;
  const profile = (await repo().business()).profile;
  const vehicle = await repo().vehicleById(quote.vehicleId);
  const vehicleClass = vehicle?.class ?? null;
  const existing = await repo().notificationsForRef(ref);

  if (quote.email && !existing.some((row) => row.subject.startsWith(`Bill for booking ${ref}`))) {
    await queueNotice({
      ref,
      phone: null,
      email: quote.email,
      subject: `Bill for booking ${ref} - ${profile.englishName}`,
      body: billText(quote, profile, vehicleClass),
      html: billHtml(quote, profile, vehicleClass),
    });
  }

  const link = reviewUrl(ref);
  if (link && !existing.some((row) => row.subject.startsWith(`Review request for booking ${ref}`))) {
    await queueNotice({
      ref,
      phone: quote.phone,
      email: quote.email,
      subject: `Review request for booking ${ref}`,
      body:
        `Thank you for choosing ${profile.englishName}. How was your move?\n` +
        `Your feedback helps us improve. Leave a review here: ${link}\n` +
        `உங்கள் சேவை அனுபவத்தை இங்கே பதிவு செய்யுங்கள்: ${link}`,
    });
  }
}

adminRouter.post(
  '/admin/customers/email',
  requireOwner,
  asyncHandler(async (_req, res) => {
    if (!emailConfigured) {
      throw new AppError(
        503,
        'email_not_configured',
        'Email is not configured on the server. Set RESEND_API_KEY and MAIL_FROM.',
      );
    }
    const quotes = await repo().listQuotes();
    const csv = customersCsv(quotes);
    const now = new Date().toISOString();
    const row: NotificationRow = {
      id: id('ntf'),
      ref: null,
      channel: 'email',
      to: env.ownerEmail,
      subject: `Customer details CSV (${quotes.length} bookings)`,
      body: `CSV file with every customer detail. ${quotes.length} bookings.`,
      status: 'queued',
      error: null,
      createdAt: now,
      sentAt: null,
    };
    await repo().createNotification(row);
    const result = await deliver(row, {
      attachments: [
        {
          filename: `almathina-customers-${now.slice(0, 10)}.csv`,
          content: Buffer.from(csv, 'utf8').toString('base64'),
        },
      ],
    });
    const updated = await repo().updateNotification(row.id, {
      status: result.status,
      error: result.error,
      sentAt: result.status === 'sent' ? new Date().toISOString() : null,
    });
    if (result.status !== 'sent') {
      throw new AppError(502, 'email_failed', `The CSV could not be emailed (${result.error ?? 'unknown error'}).`);
    }
    res.json({ sent: true, to: env.ownerEmail, rows: quotes.length, notification: updated });
  }),
);

adminRouter.post(
  '/admin/quotes/:ref/bill',
  requireOwner,
  asyncHandler(async (req, res) => {
    const ref = String(req.params.ref ?? '').toUpperCase().slice(0, 20);
    const quote = await repo().findQuote(ref);
    if (!quote) throw new AppError(404, 'quote_not_found', 'No booking with that reference.');
    if (quote.status === 'spam') throw new AppError(409, 'quote_removed', 'That booking was removed as spam.');
    if (!quote.email) throw new AppError(409, 'no_email', 'This booking has no email address.');
    const profile = (await repo().business()).profile;
    const vehicle = await repo().vehicleById(quote.vehicleId);
    const notifications = await queueNotice({
      ref,
      phone: null,
      email: quote.email,
      subject: `Bill for booking ${ref} - ${profile.englishName}`,
      body: billText(quote, profile, vehicle?.class ?? null),
      html: billHtml(quote, profile, vehicle?.class ?? null),
    });
    const sent = notifications.find((row) => row.status === 'sent');
    if (!sent) {
      const failed = notifications[0];
      const reason =
        failed?.error === 'email_not_configured'
          ? 'Email is not configured on the server. Set RESEND_API_KEY and MAIL_FROM.'
          : `The bill could not be sent (${failed?.error ?? 'unknown error'}).`;
      throw new AppError(502, 'email_failed', reason);
    }
    res.json({ sent: true, to: quote.email, notifications });
  }),
);

adminRouter.get(
  '/admin/reviews',
  requireOwner,
  asyncHandler(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ reviews: await repo().listReviews() });
  }),
);

const deleteSchema = z.object({
  reason: text(200).min(3),
  /** Left out, the server decides per channel: a contact that looks fake gets no message. */
  notify: z.boolean().optional(),
});

adminRouter.post(
  '/admin/quotes/:ref/delete',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = deleteSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'reason_required', 'Give a short reason before removing a booking.');
    }
    const ref = String(req.params.ref ?? '').toUpperCase().slice(0, 20);
    const quote = await repo().findQuote(ref);
    if (!quote) throw new AppError(404, 'quote_not_found', 'No quote with that reference.');
    if (quote.status === 'spam') {
      res.json({ quote, notifications: [] });
      return;
    }

    // notify === false: stay silent. Left out: only the contacts that look real
    // are messaged, so a fake number typed to book is not messaged back.
    const auto = parsed.data.notify === undefined;
    const phone = auto ? (looksRealPhone(quote.phone) ? quote.phone : null) : quote.phone;
    const email = auto ? (looksRealEmail(quote.email) ? quote.email : null) : quote.email;
    const notified = parsed.data.notify === false ? false : Boolean(phone || email);

    const removed = await repo().updateQuotePayment(ref, {
      status: 'spam',
      deletedAt: new Date().toISOString(),
      deleteReason: parsed.data.reason,
    });
    await repo().audit({
      tableName: 'quotes',
      rowId: quote.id,
      action: 'delete',
      oldValue: { status: quote.status },
      newValue: { status: 'spam', reason: parsed.data.reason, notified },
      changedBy: ownerName(req.session?.email),
    });

    const notifications =
      notified && (phone || email)
        ? await queueNotice({
            ref,
            phone,
            email,
            subject: `Booking ${ref} removed`,
            body: `Booking ${ref} was removed by Almathina Goods Carriers as spam.\n${ref} முன்பதிவு உரிமையாளரால் நீக்கப்பட்டது.\nIf this was a real booking, call 97900 51777 or 91597 08500 and we will restore it.`,
          })
        : [];

    res.json({ quote: removed, notifications, notified });
  }),
);

adminRouter.get(
  '/admin/notifications',
  requireOwner,
  asyncHandler(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ notifications: await repo().listNotifications(100) });
  }),
);

adminRouter.post(
  '/admin/notifications/:id/retry',
  requireOwner,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id ?? '').slice(0, 64);
    const row = (await repo().listNotifications(200)).find((item) => item.id === id);
    if (!row) throw new AppError(404, 'notification_not_found', 'No message with that id.');
    const result = await deliver(row);
    const updated = await repo().updateNotification(id, {
      status: result.status,
      error: result.error,
      sentAt: result.status === 'sent' ? new Date().toISOString() : null,
    });
    res.json({ notification: updated });
  }),
);

const profilePatchSchema = z.object({
  tamilName: text(120).min(1).optional(),
  englishName: text(120).min(1).optional(),
  proprietorTa: text(120).optional(),
  proprietorEn: text(120).optional(),
  phone1: text(15).regex(/^\d{10}$/).optional(),
  phone2: text(15).regex(/^\d{10}$/).optional(),
  whatsapp: text(15).regex(/^\d{10}$/).optional(),
  email: text(120).email().optional(),
  addressTa: text(240).optional(),
  addressEn: text(240).optional(),
  pincode: text(6).regex(/^\d{6}$/).optional(),
  city: text(60).optional(),
  mapUrl: optionalText(300),
  justdialUrl: optionalText(300),
  gstin: optionalText(20),
  legalEntityName: optionalText(160),
  sacCode: optionalText(10),
  grievanceOfficerName: optionalText(120),
  grievanceOfficerPhone: optionalText(15),
  udyamNo: optionalText(30),
  hoursTa: text(160).optional(),
  hoursEn: text(160).optional(),
  taglineTa: text(160).optional(),
  taglineEn: text(160).optional(),
});

adminRouter.patch(
  '/admin/business',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = profilePatchSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_profile', 'Check the highlighted fields.', parsed.error.flatten());
    }
    const patch: Partial<BusinessProfile> = { ...parsed.data };
    const before = (await repo().business()).profile;
    const profile = await repo().updateProfile(patch, req.session?.email ?? 'owner');
    await repo().audit({
      tableName: 'business_profile',
      rowId: profile.id,
      action: 'update',
      oldValue: before,
      newValue: profile,
      changedBy: req.session?.email ?? 'owner',
    });
    res.json({ profile });
  }),
);

const vehicleSchema = z.object({
  class: text(40).min(1),
  model: text(80),
  plate: text(20).min(4),
  body: z.enum(['open', 'high_side', 'covered', 'container']),
  capacityKg: z.number().int().min(50).max(25000).nullable(),
  lengthFt: z.number().min(1).max(40).nullable().optional(),
  capacityCbm: z.number().min(1).max(120).nullable().optional(),
  rateClass: text(40).nullable(),
  suitsTa: text(200),
  suitsEn: text(200),
  allowedCategories: z.array(z.enum(GOODS_CATEGORIES)).max(GOODS_CATEGORIES.length),
  photoUrl: z.string().trim().max(400).nullable().optional(),
  published: z.boolean().default(true),
  sort: z.number().int().min(0).max(999).default(99),
});

adminRouter.post(
  '/admin/vehicles',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = vehicleSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_vehicle', 'Class, plate, capacity and body are required.', parsed.error.flatten());
    }
    const data = parsed.data;
    const plates = (await repo().allVehicles()).map((v) => v.plate.replace(/\s+/g, '').toUpperCase());
    if (plates.includes(data.plate.replace(/\s+/g, '').toUpperCase())) {
      // Same wording and status as the database reports when two saves race.
      throw new AppError(
        400,
        'duplicate_plate',
        'That registration is already on the fleet. Every vehicle needs its own plate.',
      );
    }
    const vehicle: Vehicle = {
      id: id('veh'),
      class: data.class,
      model: data.model,
      plate: data.plate.toUpperCase(),
      body: data.body,
      capacityKg: data.capacityKg,
      lengthFt: data.lengthFt ?? null,
      capacityCbm: data.capacityCbm ?? null,
      rateClass: data.rateClass,
      photoUrl: data.photoUrl ?? null,
      suitsTa: data.suitsTa,
      suitsEn: data.suitsEn,
      allowedCategories: data.allowedCategories,
      permitNo: null,
      permitExpiry: null,
      fitnessExpiry: null,
      insuranceExpiry: null,
      published: data.published,
      active: true,
      sort: data.sort,
      createdAt: new Date().toISOString(),
    };
    await repo().createVehicle(vehicle);
    await repo().audit({
      tableName: 'vehicles',
      rowId: vehicle.id,
      action: 'create',
      oldValue: null,
      newValue: vehicle,
      changedBy: req.session?.email ?? 'owner',
    });
    res.status(201).json({ vehicle });
  }),
);

adminRouter.patch(
  '/admin/vehicles/:vehicleId',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = vehicleSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_vehicle', 'Check the vehicle fields.', parsed.error.flatten());
    }
    const before = await repo().vehicleById(String(req.params.vehicleId));
    if (!before) throw new AppError(404, 'not_found', 'No such vehicle.');
    const patch = { ...parsed.data };
    if (patch.plate) patch.plate = patch.plate.toUpperCase();
    const vehicle = await repo().updateVehicle(before.id, patch);
    await repo().audit({
      tableName: 'vehicles',
      rowId: before.id,
      action: 'update',
      oldValue: before,
      newValue: vehicle,
      changedBy: req.session?.email ?? 'owner',
    });
    res.json({ vehicle });
  }),
);

adminRouter.delete(
  '/admin/vehicles/:vehicleId',
  requireOwner,
  asyncHandler(async (req, res) => {
    const before = await repo().vehicleById(String(req.params.vehicleId));
    if (!before) throw new AppError(404, 'not_found', 'No such vehicle.');
    const vehicle = await repo().updateVehicle(before.id, { active: false, published: false });
    await repo().audit({
      tableName: 'vehicles',
      rowId: before.id,
      action: 'retire',
      oldValue: before,
      newValue: vehicle,
      changedBy: req.session?.email ?? 'owner',
    });
    res.json({ vehicle });
  }),
);

const rateSchema = z.object({
  minCharge: z.number().int().min(0).max(200000).optional(),
  perKm: z.number().int().min(0).max(1000).optional(),
  labourCharge: z.number().int().min(0).max(50000).optional(),
  active: z.boolean().optional(),
});

adminRouter.patch(
  '/admin/rates/:rateClass',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = rateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_rate', 'Check the rate values.', parsed.error.flatten());
    }
    const rateClass = String(req.params.rateClass);
    const rate = await repo().updateRate(rateClass, parsed.data, req.session?.email ?? 'owner');
    if (!rate) throw new AppError(404, 'not_found', 'No such rate card.');
    await repo().audit({
      tableName: 'rate_cards',
      rowId: rateClass,
      action: 'update',
      oldValue: null,
      newValue: rate,
      changedBy: req.session?.email ?? 'owner',
    });
    res.json({ rate });
  }),
);

const serviceSchema = z.object({
  titleTa: optionalText(120),
  titleEn: optionalText(120),
  bodyTa: optionalText(4000),
  bodyEn: optionalText(4000),
  published: z.boolean().optional(),
  sort: z.number().int().min(0).max(99).optional(),
});

adminRouter.patch(
  '/admin/services/:slug',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_service', 'Check the service fields.', parsed.error.flatten());
    }
    const slug = String(req.params.slug);
    const patch: Partial<ServiceRow> = { ...parsed.data };
    const service = await repo().updateService(slug, patch, req.session?.email ?? 'owner');
    if (!service) throw new AppError(404, 'not_found', 'No such service.');
    await repo().audit({
      tableName: 'services',
      rowId: slug,
      action: 'update',
      oldValue: null,
      newValue: service,
      changedBy: req.session?.email ?? 'owner',
    });
    res.json({ service });
  }),
);

const mediaSchema = z.object({
  url: z.string().trim().min(3).max(500),
  kind: z.enum(['photo', 'video', 'document', 'embed']),
  section: z.enum(['hero', 'fleet', 'gallery', 'service', 'trust']),
  altTa: text(200).default(''),
  altEn: text(200).default(''),
  publiclyVisible: z.boolean().default(true),
  published: z.boolean().default(true),
  sort: z.number().int().min(0).max(999).default(99),
});

adminRouter.post(
  '/admin/media',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = mediaSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_media', 'Check the media fields.', parsed.error.flatten());
    }
    const media: MediaRow = {
      id: id('med'),
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    await repo().createMedia(media, req.session?.email ?? 'owner');
    res.status(201).json({ media });
  }),
);

adminRouter.patch(
  '/admin/media/:mediaId',
  requireOwner,
  asyncHandler(async (req, res) => {
    const parsed = mediaSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_media', 'Check the media fields.', parsed.error.flatten());
    }
    const media = await repo().updateMedia(String(req.params.mediaId), parsed.data, req.session?.email ?? 'owner');
    if (!media) throw new AppError(404, 'not_found', 'No such media item.');
    res.json({ media });
  }),
);

/**
 * Which stored file backs a media row. Embeds point at YouTube or Instagram and
 * have no file of ours, so there is nothing to remove.
 */
function storedFile(url: string): { name: string; document: boolean } | null {
  if (url.startsWith('/api/admin/documents/')) return { name: path.basename(url), document: true };
  if (url.startsWith('/media/')) return { name: path.basename(url), document: false };
  return null;
}

adminRouter.delete(
  '/admin/media/:mediaId',
  requireOwner,
  asyncHandler(async (req, res) => {
    const media = await repo().mediaById(String(req.params.mediaId));
    if (!media) throw new AppError(404, 'not_found', 'No such media item.');
    const stored = storedFile(media.url);
    if (stored) {
      // Delete the bytes first: a row that outlives its file can be uploaded
      // again, but a file with no row is invisible and unreachable forever.
      try {
        if (stored.document) await removeDocument(stored.name);
        else await removeMedia(stored.name);
      } catch (caught) {
        throw new AppError(
          502,
          'media_store_failed',
          caught instanceof Error ? caught.message : 'The file could not be deleted.',
        );
      }
    }
    await repo().deleteMedia(media.id);
    await repo().audit({
      tableName: 'media',
      rowId: media.id,
      action: 'delete',
      oldValue: media,
      newValue: null,
      changedBy: req.session?.email ?? 'owner',
    });
    res.json({ removed: media.id });
  }),
);

/**
 * Documents, owner only, always as a download. PDFs are never rendered inside
 * the console origin, and the response is kept out of every cache.
 */
adminRouter.get(
  '/admin/documents/:name',
  requireOwner,
  asyncHandler(async (req, res) => {
    const name = String(req.params.name);
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) {
      throw new AppError(404, 'not_found', 'No such document.');
    }
    const file = await readDocument(name);
    if (!file) throw new AppError(404, 'not_found', 'No such document.');
    res.set('Content-Type', file.contentType);
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Disposition', `attachment; filename="${name}"`);
    res.set('Cache-Control', 'private, no-store');
    res.send(file.body);
  }),
);

const ALLOWED: Record<string, { kind: MediaKind; ext: string; max: number }> = {
  'image/jpeg': { kind: 'photo', ext: '.jpg', max: 8 * 1024 * 1024 },
  'image/png': { kind: 'photo', ext: '.png', max: 8 * 1024 * 1024 },
  'image/webp': { kind: 'photo', ext: '.webp', max: 8 * 1024 * 1024 },
  'video/mp4': { kind: 'video', ext: '.mp4', max: 50 * 1024 * 1024 },
  'video/webm': { kind: 'video', ext: '.webm', max: 50 * 1024 * 1024 },
  'application/pdf': { kind: 'document', ext: '.pdf', max: 10 * 1024 * 1024 },
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024, files: 1 },
});

adminRouter.get(
  '/admin/goods-photo/presets',
  requireOwner,
  asyncHandler(async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({
      configured: geminiConfigured,
      presets: GOODS_PHOTO_PRESETS.map(({ id: presetId, labelEn, labelTa, hintEn, hintTa, prompt }) => ({
        id: presetId,
        labelEn,
        labelTa,
        hintEn,
        hintTa,
        prompt,
      })),
    });
  }),
);

adminRouter.post(
  '/admin/goods-photo',
  requireOwner,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const body = z.object({ presetId: z.string().min(1).max(40) }).safeParse(req.body ?? {});
    if (!body.success) throw new AppError(400, 'invalid_preset', 'Pick a goods type first.');
    const preset = findPreset(body.data.presetId);
    if (!preset) throw new AppError(400, 'invalid_preset', 'Pick a goods type first.');

    const file = req.file;
    if (!file) throw new AppError(400, 'no_file', 'Choose a photo of the goods.');
    const photoRule = ALLOWED[file.mimetype];
    if (!photoRule || photoRule.kind !== 'photo') {
      throw new AppError(415, 'bad_type', 'A goods photo must be a JPEG, PNG or WebP image.');
    }
    if (file.size > photoRule.max) {
      throw new AppError(413, 'too_large', `That photo is larger than ${Math.round(photoRule.max / 1024 / 1024)} MB.`);
    }
    if (!geminiConfigured) {
      throw new AppError(
        503,
        'gemini_not_configured',
        'Gemini is not set up on the server. Set GEMINI_API_KEY on Render to turn on photo descriptions.',
      );
    }

    try {
      const description = await describeGoodsPhoto(preset, { buffer: file.buffer, mimeType: file.mimetype });
      res.json({ description, presetId: preset.id });
    } catch (caught) {
      throw new AppError(
        502,
        'gemini_failed',
        caught instanceof Error ? caught.message : 'Gemini could not describe the photo.',
      );
    }
  }),
);

adminRouter.get(
  '/admin/media',
  requireOwner,
  asyncHandler(async (_req, res) => {
    // Documents are left out of the public feed, so the console reads them here,
    // where only the owner can see them.
    res.set('Cache-Control', 'no-store');
    res.json({ media: await repo().allMedia() });
  }),
);

adminRouter.post(
  '/admin/media/upload',
  requireOwner,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const file = req.file;
    if (!file) throw new AppError(400, 'no_file', 'Choose a photo, video or PDF.');
    const rule = ALLOWED[file.mimetype];
    if (!rule) {
      throw new AppError(415, 'bad_type', 'Only JPEG, PNG, WebP, MP4, WebM and PDF are accepted.');
    }
    if (file.size > rule.max) {
      throw new AppError(413, 'too_large', `That file is larger than ${Math.round(rule.max / 1024 / 1024)} MB.`);
    }
    // A PDF is a private paper, so it goes to the document store and its URL is
    // the owner-only attachment route. Photos and videos keep the public one.
    const isDocument = rule.kind === 'document';
    const name = `${id(isDocument ? 'doc' : 'file')}${rule.ext}`;
    try {
      if (isDocument) await putDocument(name, file.buffer, file.mimetype);
      else await putMedia(name, file.buffer, file.mimetype);
    } catch (caught) {
      throw new AppError(
        502,
        'media_store_failed',
        caught instanceof Error ? caught.message : 'The file could not be stored.',
      );
    }

    const media: MediaRow = {
      id: id('med'),
      url: isDocument ? `/api/admin/documents/${name}` : `/media/${name}`,
      kind: rule.kind,
      section: 'gallery',
      altTa: '',
      altEn: '',
      publiclyVisible: !isDocument,
      published: true,
      sort: 99,
      createdAt: new Date().toISOString(),
    };
    await repo().createMedia(media, req.session?.email ?? 'owner');
    res.status(201).json({ media });
  }),
);

adminRouter.post(
  '/admin/vehicles/:vehicleId/photo',
  requireOwner,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    const vehicle = await repo().vehicleById(String(req.params.vehicleId));
    if (!vehicle) throw new AppError(404, 'not_found', 'No such vehicle.');
    const file = req.file;
    if (!file) throw new AppError(400, 'no_file', 'Choose a photo of the vehicle.');
    const rule = ALLOWED[file.mimetype];
    if (!rule || rule.kind !== 'photo') {
      throw new AppError(415, 'bad_type', 'A vehicle photo must be a JPEG, PNG or WebP image.');
    }
    if (file.size > rule.max) {
      throw new AppError(413, 'too_large', `That photo is larger than ${Math.round(rule.max / 1024 / 1024)} MB.`);
    }

    const name = `${id('veh-photo')}${rule.ext}`;
    try {
      await putMedia(name, file.buffer, file.mimetype);
    } catch (caught) {
      throw new AppError(
        502,
        'media_store_failed',
        caught instanceof Error ? caught.message : 'The photo could not be stored.',
      );
    }

    const updated = await repo().updateVehicle(vehicle.id, { photoUrl: `/media/${name}` });
    // Uploads from this console live under /media, so the replaced one can go.
    if (vehicle.photoUrl?.startsWith('/media/')) {
      await removeMedia(path.basename(vehicle.photoUrl)).catch(() => undefined);
    }
    await repo().audit({
      tableName: 'vehicles',
      rowId: vehicle.id,
      action: 'photo',
      oldValue: { photoUrl: vehicle.photoUrl },
      newValue: { photoUrl: updated?.photoUrl ?? null },
      changedBy: req.session?.email ?? 'owner',
    });
    res.status(201).json({ vehicle: updated });
  }),
);

adminRouter.post(
  '/admin/publish',
  requireOwner,
  asyncHandler(async (req, res) => {
    const body = z.object({ vehicleId: z.string().max(60).optional() }).safeParse(req.body ?? {});
    if (!body.success) throw new AppError(400, 'invalid_publish', 'Nothing to publish.');
    if (body.data.vehicleId) {
      const vehicle = await repo().updateVehicle(body.data.vehicleId, { published: true });
      if (!vehicle) throw new AppError(404, 'not_found', 'No such vehicle.');
      res.json({ vehicle });
      return;
    }
    const profile = await repo().updateProfile({ published: true }, req.session?.email ?? 'owner');
    res.json({ profile });
  }),
);
