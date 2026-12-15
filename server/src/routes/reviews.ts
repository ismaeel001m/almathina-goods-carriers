import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, AppError } from '../middleware/errors.js';
import { reviewLimiter, trackLimiter } from '../middleware/rateLimit.js';
import { verifyReviewToken } from '../lib/billing.js';
import { id } from '../lib/ref.js';
import { repo } from '../repo/index.js';
import type { ReviewRow } from '../repo/types.js';

export const reviewsRouter = Router();

const REF_PATTERN = /^[A-Z0-9-]{5,20}$/;

/**
 * Only a delivered job can be reviewed, and only with the signed link that was
 * sent to the customer. A booking number alone is not enough.
 */
async function reviewableQuote(ref: string, token: string): Promise<void> {
  if (!REF_PATTERN.test(ref) || !verifyReviewToken(ref, token)) {
    throw new AppError(403, 'invalid_review_link', 'This review link is not valid.');
  }
  const shipment = await repo().findShipment(ref);
  if (!shipment) throw new AppError(404, 'not_found', 'No booking with that number.');
  if (shipment.status !== 'delivered') {
    throw new AppError(409, 'not_delivered', 'You can leave a review after the delivery is complete.');
  }
  const quote = await repo().findQuote(ref);
  if (!quote || quote.status === 'spam') {
    throw new AppError(404, 'not_found', 'No booking with that number.');
  }
}

reviewsRouter.get(
  '/reviews/:ref',
  trackLimiter,
  asyncHandler(async (req, res) => {
    const ref = String(req.params.ref ?? '').toUpperCase().slice(0, 20);
    const token = String(req.query.t ?? '');
    await reviewableQuote(ref, token);
    const review = await repo().findReviewByRef(ref);
    res.set('Cache-Control', 'no-store');
    res.json({
      ref,
      canReview: !review,
      alreadyReviewed: Boolean(review),
      review,
    });
  }),
);

const reviewSchema = z.object({
  ref: z.string().trim().min(5).max(20),
  token: z.string().trim().min(16).max(128),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().default(''),
  name: z.string().trim().max(80).optional().default(''),
});

reviewsRouter.post(
  '/reviews',
  reviewLimiter,
  asyncHandler(async (req, res) => {
    const parsed = reviewSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_review', 'Pick a rating from 1 to 5 stars.', parsed.error.flatten());
    }
    const ref = parsed.data.ref.toUpperCase();
    await reviewableQuote(ref, parsed.data.token);
    const quote = await repo().findQuote(ref);
    const review: ReviewRow = {
      id: id('rev'),
      ref,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      customerName: parsed.data.name || quote?.customerName || '',
      createdAt: new Date().toISOString(),
    };
    const created = await repo().createReview(review);
    if (!created) {
      throw new AppError(409, 'already_reviewed', 'A review has already been left for this booking.');
    }
    res.status(201).json({ review });
  }),
);
