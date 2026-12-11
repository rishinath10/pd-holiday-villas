import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import { applyListingContent } from './utils/applyListings.js';
import { applyPricing } from './utils/applyPricing.js';
import { startIcalScheduler } from './utils/icalSync.js';
import { renderShell, renderLlmsTxt, renderSitemap } from './utils/seo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// Behind Hostinger's reverse proxy: required for correct client IPs
// (rate limiting) and for `secure` cookies to be set over TLS.
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      // Tailwind v4 injects styles at runtime; Google Fonts stylesheet.
      styleSrc: ["'self'", "'unsafe-inline'"],
      fontSrc: ["'self'", 'data:'],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://api.open-meteo.com'],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: isProd ? [] : null,
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
}));

app.use(compression());

app.use(cors({
  origin: isProd ? false : process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));

// Cap request bodies — booking payloads are small; this blocks memory-exhaustion.
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Baseline limiter across the whole API surface.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});
app.use('/api', apiLimiter);

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), {
  maxAge: isProd ? '30d' : 0,
  immutable: isProd,
  index: false,
  dotfiles: 'deny',
}));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Unmatched API routes must return JSON, never the SPA shell.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Built from live villa data, for search engines and AI assistants.
app.get('/llms.txt', async (_req, res, next) => {
  try {
    res.type('text/plain; charset=utf-8').setHeader('Cache-Control', 'public, max-age=3600');
    res.send(await renderLlmsTxt());
  } catch (err) {
    next(err);
  }
});

app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    res.type('application/xml').setHeader('Cache-Control', 'public, max-age=3600');
    res.send(await renderSitemap());
  } catch (err) {
    next(err);
  }
});

if (isProd) {
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  const indexPath = path.join(clientDist, 'index.html');

  // Hashed build assets are immutable; index.html must always revalidate.
  app.use(express.static(clientDist, {
    maxAge: '1y',
    immutable: true,
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));

  // The app has a single page at "/": navigation is in-page tabs. Other paths
  // still show the app (so an old link is not a dead end) but answer 404, so
  // crawlers and agents do not index URLs that do not exist.
  app.get('*', async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Vary', 'Accept');
      res.setHeader('Link', '</llms.txt>; rel="alternate"; type="text/markdown"');
      const isHome = req.path === '/';
      // Agents that ask for Markdown get the same content without the HTML.
      if (isHome && req.accepts(['text/html', 'text/markdown']) === 'text/markdown') {
        res.type('text/markdown; charset=utf-8').send(await renderLlmsTxt());
        return;
      }
      res.status(isHome ? 200 : 404).type('html').send(await renderShell(indexPath));
    } catch (err) {
      next(err);
    }
  });
}

// Final error handler — never leak stack traces to clients.
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err.message);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }

  // Fail at boot rather than on the first login attempt.
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET is required and must be at least 32 characters');
    process.exit(1);
  }

  // Listen first: Hostinger expects listen() within 3 seconds of start-up.
  // Mongoose queues queries until the connection below is ready.
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  }

  // A failure here must not keep the site down: log it and serve what is stored.
  try {
    await applyListingContent();
  } catch (err) {
    console.error('Applying listing content failed:', err);
  }
  try {
    await applyPricing();
  } catch (err) {
    console.error('Applying pricing failed:', err);
  }

  startIcalScheduler();
}

start();

export default app;
