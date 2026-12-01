import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { env } from '../env.js';
import { id } from '../lib/ref.js';
import { asyncHandler, AppError } from '../middleware/errors.js';
import { requireOwner } from '../middleware/auth.js';
import { adminLimiter } from '../middleware/rateLimit.js';
import { GOODS_CATEGORIES, repo } from '../repo/index.js';
import type { BusinessProfile, MediaKind, MediaRow, ServiceRow, Vehicle } from '../repo/types.js';

export const adminRouter = Router();

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(''));

adminRouter.use(adminLimiter);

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
    res.json({ quotes });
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
      throw new AppError(409, 'duplicate_plate', 'That registration is already on the fleet.');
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
    const name = `${id('file')}${rule.ext}`;
    const dir = path.join(env.dataDir, 'media');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), file.buffer);

    const media: MediaRow = {
      id: id('med'),
      url: `/media/${name}`,
      kind: rule.kind,
      section: 'gallery',
      altTa: '',
      altEn: '',
      publiclyVisible: true,
      published: true,
      sort: 99,
      createdAt: new Date().toISOString(),
    };
    await repo().createMedia(media, req.session?.email ?? 'owner');
    res.status(201).json({ media });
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
