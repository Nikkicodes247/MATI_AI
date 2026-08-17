import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { seedDatabase } from './db/seed.js';
import { regionsRouter } from './routes/regions.js';
import { farmsRouter } from './routes/farms.js';
import { ingestRouter } from './routes/ingest.js';
import { streamRouter } from './routes/stream.js';
import { recommendationsRouter } from './routes/recommendations.js';
import { soilRouter } from './routes/soil.js';
import { nutrientsRouter } from './routes/nutrients.js';
import { cropsRouter } from './routes/crops.js';
import { irrigationRouter } from './routes/irrigation.js';
import { marketRouter } from './routes/market.js';
import { assistantRouter } from './routes/assistant.js';
import { devicesRouter } from './routes/devices.js';
import { advisoryRouter } from './routes/advisory.js';

dotenv.config();

export const app = express();

app.use(cors());
app.use(express.json());

// Run seed on startup
seedDatabase().catch((err) => console.error('Seed error:', err));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ data: { status: 'ok', service: 'matiai-server', timestamp: new Date().toISOString() } });
});

// Routes
app.use('/api/regions', regionsRouter);
app.use('/api/farms', farmsRouter);
app.use('/api/farms', recommendationsRouter);
app.use('/api/farms', soilRouter);
app.use('/api/farms', nutrientsRouter);
app.use('/api/farms', cropsRouter);
app.use('/api/farms', irrigationRouter);
app.use('/api/farms', marketRouter);
app.use('/api/farms', assistantRouter);
app.use('/api/farms', devicesRouter);
app.use('/api/farms', advisoryRouter);
app.use('/api', advisoryRouter);
app.use('/api/ingest', ingestRouter);
app.use('/api/farms', streamRouter);

// Serve pre-compiled static production client for ultra-fast performance
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../client/dist');

if (fs.existsSync(clientDistPath)) {
  console.log(`⚡ High-speed production static serving enabled from ${clientDistPath}`);
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

export default app;
