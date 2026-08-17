import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';
import { computeIrrigation } from '../engine/irrigation.js';
import { broadcastToFarm } from './stream.js';

export const irrigationRouter = Router();

// GET /api/farms/:id/irrigation
irrigationRouter.get('/:id/irrigation', async (req, res) => {
  try {
    const farmId = req.params.id;
    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const region = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];

    const latestMoisture = await db
      .select()
      .from(schema.sensorReadings)
      .where(and(eq(schema.sensorReadings.farmId, farmId), eq(schema.sensorReadings.metric, 'moisture')))
      .orderBy(desc(schema.sensorReadings.capturedAt))
      .limit(1);

    const moistVal = latestMoisture[0]?.value ?? region?.baseMoisture ?? 50.0;

    const verdict = computeIrrigation({
      currentMoisture: moistVal,
      fieldCapacity: region?.fieldCapacity ?? 65.0,
      cropStage: farm.cropStage || 'tillering',
      rootDepthMm: 600,
      areaHa: farm.areaHa,
      rainProbability48h: 15,
    });

    // Recent irrigation events log
    const events = await db
      .select()
      .from(schema.fieldEvents)
      .where(eq(schema.fieldEvents.farmId, farmId))
      .orderBy(desc(schema.fieldEvents.occurredAt))
      .limit(10);

    res.json({
      data: {
        farmId,
        areaHa: farm.areaHa,
        currentMoisture: moistVal,
        fieldCapacity: region?.fieldCapacity ?? 65.0,
        verdict,
        recentEvents: events.map((e) => ({
          id: e.id,
          kind: e.kind,
          payload: JSON.parse(e.payload || '{}'),
          occurredAt: e.occurredAt,
        })),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});

// POST /api/farms/:id/events (Log irrigation event -> perturbation feedback loop)
irrigationRouter.post('/:id/events', async (req, res) => {
  try {
    const farmId = req.params.id;
    const { kind, payload } = req.body;

    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const eventId = `evt_${Date.now().toString(36)}`;
    const nowStr = new Date().toISOString();

    await db.insert(schema.fieldEvents).values({
      id: eventId,
      farmId,
      kind: kind || 'irrigation',
      payload: JSON.stringify(payload || {}),
      occurredAt: nowStr,
    });

    // Perturb simulator: step moisture up by +20%
    if (kind === 'irrigation') {
      const latestMoist = await db
        .select()
        .from(schema.sensorReadings)
        .where(and(eq(schema.sensorReadings.farmId, farmId), eq(schema.sensorReadings.metric, 'moisture')))
        .orderBy(desc(schema.sensorReadings.capturedAt))
        .limit(1);

      const currentVal = latestMoist[0]?.value ?? 40.0;
      const steppedVal = Math.min(85.0, currentVal + 20.0);

      await db.insert(schema.sensorReadings).values({
        farmId,
        deviceId: 'SNS-MO-002',
        metric: 'moisture',
        value: Number(steppedVal.toFixed(1)),
        unit: '%',
        source: 'event-feedback',
        capturedAt: nowStr,
      });

      // Broadcast live event update
      broadcastToFarm(farmId, 'reading', {
        farmId,
        deviceId: 'SNS-MO-002',
        metric: 'moisture',
        value: Number(steppedVal.toFixed(1)),
        unit: '%',
        capturedAt: nowStr,
      });
    }

    res.json({
      data: {
        ok: true,
        eventId,
        message: 'Irrigation logged successfully; moisture stepped up.',
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
