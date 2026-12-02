import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { env } from '../env.js';
import { advanceFor, checkoutSignature, paymentsEnabled, razorpay, signatureMatches, webhookSignature } from '../lib/razorpay.js';
import { asyncHandler, AppError } from '../middleware/errors.js';
import { paymentLimiter } from '../middleware/rateLimit.js';
import { repo } from '../repo/index.js';

export const paymentsRouter = Router();

const orderSchema = z.object({
  ref: z.string().trim().min(5).max(20),
});

/**
 * Creates a Razorpay order for the advance only. The freight balance stays on
 * delivery, which is how the terms already describe it.
 */
paymentsRouter.post(
  '/payments/order',
  paymentLimiter,
  asyncHandler(async (req, res) => {
    if (!paymentsEnabled) {
      throw new AppError(503, 'payments_not_configured', 'Online payment is not switched on yet. Pay the advance by phone.');
    }
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_ref', 'A booking number is needed to pay.');
    }
    const ref = parsed.data.ref.toUpperCase();
    const quote = await repo().findQuote(ref);
    if (!quote) throw new AppError(404, 'not_found', 'No booking with that number.');
    if (quote.paymentStatus === 'paid') {
      throw new AppError(409, 'already_paid', 'This advance has already been paid.');
    }

    const amount = quote.advanceAmount ?? advanceFor(quote.total);
    const order = await razorpay<{ id: string; amount: number; currency: string }>('/orders', {
      method: 'POST',
      body: {
        amount: amount * 100,
        currency: 'INR',
        receipt: quote.ref,
        notes: { ref: quote.ref, customer: quote.customerName },
      },
    });

    await repo().updateQuotePayment(ref, {
      advanceAmount: amount,
      razorpayOrderId: order.id,
      paymentStatus: 'created',
    });

    res.set('Cache-Control', 'no-store');
    res.status(201).json({
      keyId: env.razorpayKeyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      ref: quote.ref,
      name: 'Almathina Goods Carriers',
      description: `Advance for booking ${quote.ref}`,
      prefill: {
        name: quote.customerName,
        contact: quote.phone,
        email: quote.email ?? '',
      },
    });
  }),
);

const verifySchema = z.object({
  razorpay_order_id: z.string().trim().min(4).max(80),
  razorpay_payment_id: z.string().trim().min(4).max(80),
  razorpay_signature: z.string().trim().min(16).max(200),
});

/** Called after checkout closes, so the screen can say paid without waiting for the webhook. */
paymentsRouter.post(
  '/payments/verify',
  paymentLimiter,
  asyncHandler(async (req, res) => {
    if (!paymentsEnabled) {
      throw new AppError(503, 'payments_not_configured', 'Online payment is not switched on yet.');
    }
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_payment', 'The payment details are incomplete.');
    }
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = parsed.data;

    if (!signatureMatches(checkoutSignature(orderId, paymentId), signature)) {
      throw new AppError(400, 'signature_mismatch', 'That payment could not be verified.');
    }

    const quote = await repo().findQuoteByOrderId(orderId);
    if (!quote) throw new AppError(404, 'not_found', 'No booking matches that payment.');

    if (quote.paymentStatus === 'paid') {
      res.json({ ok: true, ref: quote.ref, paymentStatus: 'paid' });
      return;
    }

    const paid = await repo().updateQuotePayment(quote.ref, {
      paymentStatus: 'paid',
      razorpayPaymentId: paymentId,
      paidAt: new Date().toISOString(),
    });
    res.json({ ok: true, ref: quote.ref, paymentStatus: paid?.paymentStatus ?? 'paid' });
  }),
);

interface RazorpayWebhookEvent {
  id?: string;
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string; amount?: number; status?: string } };
    refund?: { entity?: { id?: string; payment_id?: string; amount?: number } };
  };
}

/**
 * Mounted with express.raw in app.ts, before the JSON parser, because the
 * signature is over the exact bytes Razorpay sent.
 */
export const razorpayWebhook: RequestHandler = async (req, res) => {
  if (!env.razorpayWebhookSecret) {
    res.status(503).json({ error: { code: 'webhook_not_configured', message: 'No webhook secret set.' } });
    return;
  }

  const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  const received = req.header('x-razorpay-signature') ?? '';
  if (!signatureMatches(webhookSignature(raw), received)) {
    res.status(400).json({ error: { code: 'bad_signature', message: 'Signature did not match.' } });
    return;
  }

  let event: RazorpayWebhookEvent;
  try {
    event = JSON.parse(raw.toString('utf8')) as RazorpayWebhookEvent;
  } catch {
    res.status(400).json({ error: { code: 'bad_payload', message: 'Body was not JSON.' } });
    return;
  }

  const orderId = event.payload?.payment?.entity?.order_id;
  const quote = orderId ? await repo().findQuoteByOrderId(orderId) : null;

  try {
    if (quote) {
      if (event.event === 'payment.captured' || event.event === 'order.paid') {
        const paymentId = event.payload?.payment?.entity?.id ?? quote.razorpayPaymentId;
        if (quote.paymentStatus !== 'paid') {
          await repo().updateQuotePayment(quote.ref, {
            paymentStatus: 'paid',
            razorpayPaymentId: paymentId ?? null,
            paidAt: new Date().toISOString(),
          });
        }
      } else if (event.event === 'payment.failed' && quote.paymentStatus !== 'paid') {
        await repo().updateQuotePayment(quote.ref, { paymentStatus: 'failed' });
      }
    }
    // Recorded after the change, so a failed apply is not marked as done and
    // Razorpay's retry is still allowed to succeed. The updates above are
    // idempotent, so a genuine duplicate delivery is harmless.
    const eventId = typeof event.id === 'string' ? event.id : '';
    if (eventId) await repo().recordPaymentEvent(eventId, event.event ?? 'unknown', event);
  } catch {
    res.status(500).json({ error: { code: 'apply_failed', message: 'Could not apply the event.' } });
    return;
  }

  res.json({ ok: true });
};
