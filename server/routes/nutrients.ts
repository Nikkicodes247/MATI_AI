import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { computeFertilizerDose } from '../engine/fertilizer.js';

export const nutrientsRouter = Router();

nutrientsRouter.get('/:id/nutrients', async (req, res) => {
  try {
    const farmId = req.params.id;
    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const cropId = farm.plannedCropId || farm.currentCropId || 'wheat';
    const crop = (await db.select().from(schema.crops).where(eq(schema.crops.id, cropId)))[0] || {
      name: 'Wheat',
      targetN: 80,
      targetP: 60,
      targetK: 60,
    };

    const latestReadings = await db
      .select()
      .from(schema.sensorReadings)
      .where(eq(schema.sensorReadings.farmId, farmId))
      .orderBy(desc(schema.sensorReadings.capturedAt))
      .limit(30);

    const latestMap: Record<string, number> = {};
    for (const r of latestReadings) {
      if (latestMap[r.metric] === undefined) latestMap[r.metric] = r.value;
    }

    const n = latestMap.n ?? 55.0;
    const p = latestMap.p ?? 48.0;
    const k = latestMap.k ?? 72.0;
    const ph = latestMap.ph ?? 7.2;

    const dosePlans = computeFertilizerDose({
      currentN: n,
      currentP: p,
      currentK: k,
      targetN: crop.targetN,
      targetP: crop.targetP,
      targetK: crop.targetK,
      ph,
      areaHa: farm.areaHa,
      cropName: crop.name,
    });

    res.json({
      data: {
        farmId,
        plannedCrop: crop.name,
        areaHa: farm.areaHa,
        currentNPK: { n, p, k },
        targetNPK: { n: crop.targetN, p: crop.targetP, k: crop.targetK },
        dosePlans,
        radarProfile: [
          { axis: 'Nitrogen (N)', current: Math.min(100, (n / crop.targetN) * 100), target: 100 },
          { axis: 'Phosphorus (P)', current: Math.min(100, (p / crop.targetP) * 100), target: 100 },
          { axis: 'Potassium (K)', current: Math.min(100, (k / crop.targetK) * 100), target: 100 },
          { axis: 'pH Fit', current: ph >= 6.0 && ph <= 7.5 ? 100 : 60, target: 100 },
          { axis: 'Fertility Index', current: latestMap.fertility ?? 75, target: 100 },
        ],
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
