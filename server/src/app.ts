import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, ownerCodeLogin, usesSupabase } from './env.js';
import { documentBackend, isPublicMediaType, mediaBackend, readMedia } from './lib/media.js';
import { attachSession } from './middleware/auth.js';
import { sameOrigin } from './middleware/sameOrigin.js';
import { AppError, errorHandler, notFound } from './middleware/errors.js';
import { publicRouter } from './routes/public.js';
import { quoteRouter } from './routes/quotes.js';
import { adminRouter } from './routes/admin.js';
import { paymentsRouter, razorpayWebhook } from './routes/payments.js';
import { reviewsRouter } from './routes/reviews.js';
import { authRouter } from './routes/auth.js';
import { adapterName } from './repo/index.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: env.isProd ? undefined : false,
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError(403, 'bad_origin', 'Request origin is not allowed.'));
      },
      credentials: false,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    }),
  );

  // The payment webhook is signed over the exact bytes, so it must be mounted
  // before the JSON parser and read as a raw buffer.
  app.post('/api/payments/webhook', express.raw({ type: '*/*', limit: '1mb' }), razorpayWebhook);

  app.use(express.json({ limit: '100kb' }));
  app.use(sameOrigin);
  app.use(attachSession);

  app.get('/health', (_req, res) => {
    res.json({
      ok: true,
      adapter: adapterName,
      supabase: usesSupabase,
      media: mediaBackend,
      documents: documentBackend,
      time: new Date().toISOString(),
    });
  });

  app.get('/api/me', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({
      signedIn: Boolean(req.session),
      role: req.session?.role ?? null,
      email: req.session?.email ?? null,
      adapter: adapterName,
      ownerCodeLogin,
    });
  });

  app.use('/api', authRouter);
  app.use('/api', publicRouter);
  app.use('/api', quoteRouter);
  app.use('/api', paymentsRouter);
  app.use('/api', reviewsRouter);
  app.use('/api', adminRouter);

  // Uploads keep a /media/<name> URL whether the bytes sit in Supabase storage or
  // on local disk, so the site does not care which backend is configured. Only
  // photos and videos are public: documents have their own owner-only route.
  app.get('/media/:name', async (req, res, next) => {
    const name = String(req.params.name);
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) {
      next();
      return;
    }
    try {
      const file = await readMedia(name);
      if (!file) {
        res.status(404).json({ error: { code: 'not_found', message: 'No such file.' } });
        return;
      }
      res.set('Content-Type', file.contentType);
      res.set('X-Content-Type-Options', 'nosniff');
      if (!isPublicMediaType(file.contentType)) {
        // A PDF uploaded before the document store existed still carries a
        // /media URL. It is not public any more, but the owner must still be
        // able to open it, so it is handed out as a private download only.
        if (req.session?.role !== 'owner') {
          res.status(404).json({ error: { code: 'not_found', message: 'No such file.' } });
          return;
        }
        res.set('Content-Disposition', `attachment; filename="${name}"`);
        res.set('Cache-Control', 'private, no-store');
        res.send(file.body);
        return;
      }
      // Names carry a random id and are never reused, so the bytes never change.
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(file.body);
    } catch (error) {
      next(error);
    }
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
