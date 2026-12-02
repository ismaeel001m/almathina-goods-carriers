import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { env, usesSupabase } from './env.js';
import { attachSession } from './middleware/auth.js';
import { sameOrigin } from './middleware/sameOrigin.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { publicRouter } from './routes/public.js';
import { quoteRouter } from './routes/quotes.js';
import { adminRouter } from './routes/admin.js';
import { paymentsRouter, razorpayWebhook } from './routes/payments.js';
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
        callback(new Error('Origin not allowed'));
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
    res.json({ ok: true, adapter: adapterName, supabase: usesSupabase, time: new Date().toISOString() });
  });

  app.get('/api/me', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({
      signedIn: Boolean(req.session),
      role: req.session?.role ?? null,
      email: req.session?.email ?? null,
      adapter: adapterName,
    });
  });

  app.use('/api', publicRouter);
  app.use('/api', quoteRouter);
  app.use('/api', paymentsRouter);
  app.use('/api', adminRouter);

  const mediaDir = path.join(env.dataDir, 'media');
  fs.mkdirSync(mediaDir, { recursive: true });
  app.use(
    '/media',
    express.static(mediaDir, {
      maxAge: '1h',
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
