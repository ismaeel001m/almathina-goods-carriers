import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, AppError } from '../middleware/errors.js';
import { estimateLimiter } from '../middleware/rateLimit.js';
import { maskPlate } from '../lib/mask.js';
import { repo } from '../repo/index.js';
import { buildEstimate } from '../services/estimate.js';

export const publicRouter = Router();

publicRouter.get(
  '/business',
  asyncHandler(async (_req, res) => {
    const payload = await repo().business();
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    // The public endpoint never carries a full registration. The owner console
    // reads them from /api/admin/vehicles instead.
    res.json({
      ...payload,
      vehicles: payload.vehicles.map((vehicle) => ({ ...vehicle, plate: maskPlate(vehicle.plate) })),
    });
  }),
);

const estimateSchema = z.object({
  pickupPincode: z.string().regex(/^\d{6}$/, 'Pickup pincode must be six digits.'),
  dropCity: z.string().min(2).max(40),
  vehicleId: z.string().min(1).max(60),
  weightKg: z.number().int().min(1).max(20000),
  loadingHelp: z.boolean().default(false),
});

publicRouter.post(
  '/estimate',
  estimateLimiter,
  asyncHandler(async (req, res) => {
    const parsed = estimateSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'invalid_estimate', 'Check the pickup pincode, city and weight.', parsed.error.flatten());
    }
    const result = await buildEstimate(parsed.data);
    res.json({
      vehicleId: result.vehicle.id,
      vehicleClass: result.vehicle.class,
      plateMasked: result.plateMasked,
      distanceKm: result.distanceKm,
      distanceBasis: result.distanceBasis,
      laneKnown: result.laneKnown,
      freight: result.freight,
      labour: result.labour,
      subtotal: result.subtotal,
      gst: result.gst,
      gstRate: result.gstRate,
      total: result.total,
      gstRegistered: result.gstRegistered,
    });
  }),
);
