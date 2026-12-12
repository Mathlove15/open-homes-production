import { syncQueue } from "./ingestion/syncWorker";
import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Pool } from 'pg';
import type { Property, Sponsor } from '../../shared/types';

const app = express();
const port = Number(process.env.PORT ?? 5000);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 1. Protective HTTP headers (hides X-Powered-By, prevents clickjacking/XSS)
app.use(helmet());

// 2. Strict CORS restricted to your frontend domain
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === allowedOrigin) {
        callback(null, true);
      } else {
        callback(new Error(`CORS Policy Block: Origin ${origin} is not allowed`));
      }
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 3. Limit JSON body size to 10kb
app.use(express.json({ limit: '10kb' }));

// 4. Tiered Rate Limiters
const publicApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again in 15 minutes.' },
});

const strictActionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded for this action. Try again in 1 hour.' },
});

app.use('/api/', publicApiLimiter);

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'healthy', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'unhealthy', database: 'disconnected' });
  }
});

const ALLOWED_PROPERTY_TYPES = ['all', 'single-family', 'condo', 'townhouse'];

app.get('/api/properties', async (req: Request, res: Response, next: NextFunction) => {
  const { minPrice, maxPrice, propertyType } = req.query;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const conditions: string[] = [];
  const values: Array<string | number> = [];

  if (minPrice !== undefined && minPrice !== '') {
    const parsedMin = Number(minPrice);
    if (!Number.isInteger(parsedMin) || parsedMin < 0 || parsedMin > 100000000) {
      return res.status(400).json({ error: 'Invalid minPrice parameter.' });
    }
    values.push(parsedMin);
    conditions.push(`price >= $${values.length}`);
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const parsedMax = Number(maxPrice);
    if (!Number.isInteger(parsedMax) || parsedMax < 0 || parsedMax > 100000000) {
      return res.status(400).json({ error: 'Invalid maxPrice parameter.' });
    }
    values.push(parsedMax);
    conditions.push(`price <= $${values.length}`);
  }

  if (
    minPrice !== undefined &&
    minPrice !== '' &&
    maxPrice !== undefined &&
    maxPrice !== '' &&
    Number(minPrice) > Number(maxPrice)
  ) {
    return res.status(400).json({ error: 'Invalid price range.' });
  }

  if (propertyType !== undefined && propertyType !== '') {
    const typeStr = String(propertyType).toLowerCase();
    if (!ALLOWED_PROPERTY_TYPES.includes(typeStr)) {
      return res.status(400).json({ error: 'Invalid propertyType parameter.' });
    }
    if (typeStr !== 'all') {
      values.push(typeStr);
      conditions.push(`property_type = $${values.length}`);
    }
  }

  if (search) {
    values.push(`%${search.replace(/[\%_]/g, '\\$&')}%`);
    const parameter = `$${values.length}`;
    conditions.push(`(title ILIKE ${parameter} OR city ILIKE ${parameter} OR zip_code ILIKE ${parameter})`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(`SELECT * FROM properties ${where} ORDER BY price ASC LIMIT 50`, values);
    const properties: Property[] = result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      address: { street: row.street, city: row.city, state: row.state, zipCode: row.zip_code },
      price: Number(row.price),
      bedrooms: Number(row.bedrooms),
      bathrooms: Number(row.bathrooms),
      squareFeet: Number(row.square_feet),
      imageUrl: row.image_url,
      imageAlt: row.image_alt,
      propertyType: row.property_type,
    }));
    res.json(properties);
  } catch (error) {
    next(error);
  }
});

app.get('/api/sponsors', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query('SELECT * FROM sponsors ORDER BY id LIMIT 1');
    if (result.rowCount === 0) return res.status(404).json({ message: 'No sponsor available.' });
    const row = result.rows[0];
    const sponsor: Sponsor = {
      id: row.id,
      businessName: row.business_name,
      headline: row.headline,
      ctaText: row.cta_text,
      targetUrl: row.target_url,
      logoUrl: row.logo_url,
      logoAlt: row.logo_alt,
    };
    res.json(sponsor);
  } catch (error) {
    next(error);
  }
});

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (error.message.startsWith('CORS Policy Block:')) {
    return res.status(403).json({ error: error.message });
  }
  console.error(error.message);
  res.status(500).json({ message: 'The server could not complete the request.' });
});


app.post("/api/admin/trigger-sync", async (req, res) => {
  const apiKey = req.header("x-admin-api-key");
  if (!process.env.ADMIN_API_KEY || apiKey !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const job = await syncQueue.add("manual-sync", { triggeredAt: new Date().toISOString() });
  res.json({ status: "queued", jobId: job.id });
});

const server = app.listen(port, () => console.log(`API listening on port ${port}`));
const shutdown = () => {
  server.close(() => {
    void pool.end().finally(() => process.exit(0));
  });
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);