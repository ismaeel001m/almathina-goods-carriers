import { Router } from 'express';
import { z } from 'zod';
import { env } from '../env.js';
import { NEVER_CARRIED, TIER_TWO } from '../lib/goods.js';
import { ipHash } from '../lib/ip.js';
import { pickupCityFromPincode } from '../lib/pickup.js';
import { maskPlate } from '../lib/mask.js';
import { bookingRef, id } from '../lib/ref.js';
import { advanceFor, paymentsEnabled } from '../lib/razorpay.js';
import { asyncHandler, AppError } from '../middleware/errors.js';
import { quoteLimiter, trackLimiter } from '../middleware/rateLimit.js';
import { GOODS_CATEGORIES, repo } from '../repo/index.js';
import type { GoodsCategory, Quote } from '../repo/types.js';
import { buildEstimate } from '../services/estimate.js';

export const quoteRouter = Router();

const quoteSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[^\d]/g, '').replace(/^91(?=\d{10}$)/, ''))
    .refine((value) => /^[6-9]\d{9}$/.test(value), 'Enter a 10 digit Indian mobile number.'),
  email: z.string().trim().email().max(120).optional().or(z.literal('')),
  company: z.string().trim().max(80).optional().or(z.literal('')),
  customerGstin: z.string().trim().max(20).optional().or(z.literal('')),
  pickupPincode: z.string().regex(/^\d{6}$/),
  dropCity: z.string().trim().min(2).max(40),
  vehicleId: z.string().min(1).max(60),
  goodsCategory: z.enum(GOODS_CATEGORIES),
  description: z.string().trim().min(3).max(400),
  weightKg: z.number().int().min(1).max(20000),
  pickupDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal('')),
  loadingHelp: z.boolean().default(false),
  insured: z.boolean().default(false),
  declaredValue: z.number().int().min(0).max(50_000_000).optional(),
  ewayBillNo: z.string().trim().max(30).optional().or(z.literal('')),
  drugLicenceNo: z.string().trim().max(40).optional().or(z.literal('')),
  licenceRef: z.string().trim().max(60).optional().or(z.literal('')),
  declarationAccepted: z.literal(true),
  honeypot: z.string().max(0).optional(),
});

quoteRouter.post(
  '/quote',
  quoteLimiter,
  asyncHandler(async (req, res) => {
    const parsed = quoteSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_quote', 'Some details are missing or incorrect.', parsed.error.flatten());
    }
    const input = parsed.data;

    if (input.honeypot) {
      throw new AppError(400, 'rejected', 'This form could not be accepted.');
    }

    const blocked = NEVER_CARRIED[input.goodsCategory as GoodsCategory];
    if (blocked) {
      throw new AppError(400, 'goods_blocked', `${blocked.labelEn} is never carried. ${blocked.note}`, {
        law: blocked.law,
        phone: '9790051777',
      });
    }

    const tierTwo = TIER_TWO[input.goodsCategory as GoodsCategory];
    if (tierTwo) {
      for (const requirement of tierTwo.requires) {
        const provided =
          requirement === 'drugLicenceNo'
            ? input.drugLicenceNo
            : requirement === 'licenceRef'
              ? input.licenceRef
              : '';
        if (!provided) {
          throw new AppError(
            400,
            'document_required',
            `${tierTwo.labelEn} needs a document reference before we can book it.`,
            { missing: requirement },
          );
        }
      }
    }

    if (input.insured && (!input.declaredValue || input.declaredValue <= 0)) {
      throw new AppError(400, 'declared_value_required', 'Insurance needs a declared value.');
    }
    if ((input.declaredValue ?? 0) > 50_000 && !input.ewayBillNo) {
      throw new AppError(400, 'eway_bill_required', 'Consignments above ₹50,000 need an e-way bill number.');
    }

    const priced = await buildEstimate({
      pickupPincode: input.pickupPincode,
      dropCity: input.dropCity,
      vehicleId: input.vehicleId,
      weightKg: input.weightKg,
      loadingHelp: input.loadingHelp,
    });

    const vehicleAllowed =
      priced.vehicle.allowedCategories.length === 0 ||
      priced.vehicle.allowedCategories.includes(input.goodsCategory as GoodsCategory);
    if (!vehicleAllowed) {
      throw new AppError(
        400,
        'vehicle_category_blocked',
        `The ${priced.vehicle.class} is not used for that kind of load. Pick another vehicle or call us.`,
        { vehicleId: priced.vehicle.id, category: input.goodsCategory },
      );
    }

    const quote: Quote = {
      id: id('q'),
      ref: bookingRef(),
      createdAt: new Date().toISOString(),
      customerName: input.customerName,
      phone: input.phone,
      email: input.email ? input.email : null,
      company: input.company ? input.company : null,
      customerGstin: input.customerGstin ? input.customerGstin.toUpperCase() : null,
      pickupPincode: input.pickupPincode,
      pickupCity: pickupCityFromPincode(input.pickupPincode),
      dropCity: input.dropCity,
      vehicleId: priced.vehicle.id,
      goodsCategory: input.goodsCategory,
      description: input.description,
      weightKg: input.weightKg,
      distanceKm: priced.distanceKm,
      pickupDate: input.pickupDate ? input.pickupDate : null,
      loadingHelp: input.loadingHelp,
      insured: input.insured,
      declaredValue: input.declaredValue ?? null,
      ewayBillNo: input.ewayBillNo ? input.ewayBillNo : null,
      drugLicenceNo: input.drugLicenceNo ? input.drugLicenceNo : null,
      licenceRef: input.licenceRef ? input.licenceRef : null,
      freight: priced.freight,
      labour: priced.labour,
      subtotal: priced.subtotal,
      gst: priced.gst,
      total: priced.total,
      status: 'new',
      paymentStatus: 'unpaid',
      advanceAmount: null,
      razorpayOrderId: null,
      razorpayPaymentId: null,
      paidAt: null,
      refundId: null,
      refundedAt: null,
      verifiedByOwner: false,
      verifiedAt: null,
      deletedAt: null,
      deleteReason: null,
      declarationAcceptedAt: new Date().toISOString(),
      declarationVersion: env.termsVersion,
      declarationIpHash: ipHash(req.ip ?? 'unknown'),
    };

    await repo().createQuote(quote);
    await repo().audit({
      tableName: 'quotes',
      rowId: quote.id,
      action: 'create',
      oldValue: null,
      newValue: { ref: quote.ref, total: quote.total, goodsCategory: quote.goodsCategory },
      changedBy: 'public-form',
    });

    res.status(201).json({
      ref: quote.ref,
      total: quote.total,
      freight: quote.freight,
      labour: quote.labour,
      gst: quote.gst,
      distanceKm: quote.distanceKm,
      vehicleClass: priced.vehicle.class,
      plateMasked: priced.plateMasked,
      advanceAmount: advanceFor(quote.total),
      advancePercent: env.advancePercent,
      paymentsEnabled,
      declarationVersion: quote.declarationVersion,
      whatsapp: `https://wa.me/91${quote.phone}?text=${encodeURIComponent(
        `Booking ${quote.ref} for ${priced.vehicle.class} to ${quote.dropCity}`,
      )}`,
    });
  }),
);

quoteRouter.get(
  '/track/:ref',
  trackLimiter,
  asyncHandler(async (req, res) => {
    const ref = String(req.params.ref ?? '').toUpperCase().slice(0, 20);
    if (!/^[A-Z0-9-]{5,20}$/.test(ref)) {
      throw new AppError(404, 'not_found', 'No booking with that number.');
    }
    const shipment = await repo().findShipment(ref);
    if (shipment) {
      // The advance sits on the quote, so a job reads it from the same ref.
      const paid = await repo().findQuote(ref);
      res.set('Cache-Control', 'no-store');
      res.json({
        ref: shipment.ref,
        kind: 'shipment',
        status: shipment.status,
        vehicleClass: null,
        plateMasked: maskPlate(shipment.plate),
        pickupCity: shipment.pickupCity || null,
        dropCity: shipment.dropCity,
        scheduledFor: shipment.scheduledFor,
        paymentStatus: paid?.paymentStatus ?? 'unpaid',
        advanceAmount: paid?.advanceAmount ?? null,
        events: shipment.events ?? [],
      });
      return;
    }
    const quote = await repo().findQuote(ref);
    // A booking the owner removed as spam is gone as far as the customer is concerned.
    if (quote && quote.status === 'spam') {
      throw new AppError(404, 'not_found', 'No booking with that number.');
    }
    if (quote) {
      res.set('Cache-Control', 'no-store');
      res.json({
        ref: quote.ref,
        kind: 'quote',
        status: quote.status,
        vehicleClass: null,
        plateMasked: null,
        pickupCity: quote.pickupCity || null,
        dropCity: quote.dropCity,
        scheduledFor: null,
        paymentStatus: quote.paymentStatus,
        advanceAmount: quote.advanceAmount,
        events: [{ status: quote.status, at: quote.createdAt, note: null }],
      });
      return;
    }
    throw new AppError(404, 'not_found', 'No booking with that number.');
  }),
);
