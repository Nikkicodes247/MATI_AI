import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { IngestPayloadSchema } from '../../shared/schemas.js';
import { broadcastToFarm } from './stream.js';

export const ingestRouter = Router();

// Metric standard units & valid sanity bands
const METRIC_CONFIG: Record<string, { unit: string; min: number; max: number }> = {
  moisture: { unit: '%', min: 0, max: 100 },
  ph: { unit: 'pH', min: 2, max: 12 },
  temperature: { unit: '°C', min: -10, max: 60 },
  n: { unit: 'mg/kg', min: 0, max: 500 },
  p: { unit: 'mg/kg', min: 0, max: 500 },
  k: { unit: 'mg/kg', min: 0, max: 500 },
  fertility: { unit: 'score', min: 0, max: 100 },
  aqi: { unit: 'AQI', min: 0, max: 500 },
  ec: { unit: 'dS/m', min: 0, max: 20 },
  salinity: { unit: 'ppm', min: 0, max: 10000 },
  co2: { unit: 'ppm', min: 0, max: 5000 },
};

ingestRouter.post('/', async (req, res) => {
  try {
    const parse = IngestPayloadSchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: { code: 'INVALID_PAYLOAD', message: parse.error.errors[0].message } });
      return;
    }

    const { deviceId, farmId, capturedAt, metrics, battery, signal } = parse.data;

    // Verify farm exists
    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'FARM_NOT_FOUND', message: `Farm ${farmId} not found` } });
      return;
    }

    // Update device telemetry
    await db
      .update(schema.devices)
      .set({
        battery,
        signal,
        status: 'online',
        lastSeen: capturedAt,
      })
      .where(eq(schema.devices.id, deviceId));

    const insertedReadings = [];

    for (const [metricKey, rawValue] of Object.entries(metrics)) {
      const cfg = METRIC_CONFIG[metricKey] || { unit: '', min: -1000, max: 10000 };
      const isSuspect = rawValue < cfg.min || rawValue > cfg.max;
      const quality = isSuspect ? 'suspect' : 'ok';

      const inserted = await db.insert(schema.sensorReadings).values({
        farmId,
        deviceId,
        metric: metricKey,
        value: rawValue,
        unit: cfg.unit,
        quality,
        source: 'sensor',
        capturedAt,
      }).returning();

      insertedReadings.push({
        metric: metricKey,
        value: rawValue,
        unit: cfg.unit,
        quality,
        capturedAt,
      });

      // Broadcast reading live via SSE
      broadcastToFarm(farmId, 'reading', {
        farmId,
        deviceId,
        metric: metricKey,
        value: rawValue,
        unit: cfg.unit,
        quality,
        capturedAt,
      });
    }

    res.json({
      data: {
        ok: true,
        farmId,
        deviceId,
        readingsIngested: insertedReadings.length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
