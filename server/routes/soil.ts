import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { getPHStatus, getMoistureStatus, getFertilityStatus, getAQIStatus, computeOverallHealth } from '../engine/soilHealth.js';

export const soilRouter = Router();

soilRouter.get('/:id/soil', async (req, res) => {
  try {
    const farmId = req.params.id;
    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const region = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];

    // Fetch 48h readings for charts
    const readings = await db
      .select()
      .from(schema.sensorReadings)
      .where(eq(schema.sensorReadings.farmId, farmId))
      .orderBy(desc(schema.sensorReadings.capturedAt))
      .limit(200);

    const latestMap: Record<string, number> = {};
    for (const r of readings) {
      if (latestMap[r.metric] === undefined) latestMap[r.metric] = r.value;
    }

    const ph = latestMap.ph ?? region?.basePH ?? 7.0;
    const moisture = latestMap.moisture ?? region?.baseMoisture ?? 50;
    const fertility = latestMap.fertility ?? region?.baseFertility ?? 60;
    const aqi = latestMap.aqi ?? region?.baseAQI ?? 80;
    const temp = latestMap.temperature ?? region?.baseTemp ?? 25;

    const healthScore = computeOverallHealth(ph, moisture, fertility);

    // Soil treatment plan if pH out of optimal band (6.0-7.5)
    let treatmentPlan = null;
    if (ph < 6.0) {
      const kgHa = Math.round((6.5 - ph) * 800);
      treatmentPlan = {
        title: 'Soil Acid Corrective Plan (Chuna Treatment)',
        product: 'Agricultural Lime (Calcium Carbonate)',
        plotKg: Math.round(kgHa * farm.areaHa),
        gramsPerSqm: Math.round(kgHa / 10),
        reason: `Soil pH (${ph}) is acidic. Applying lime restores pH to optimal 6.5 band.`,
      };
    } else if (ph > 7.8) {
      const kgHa = Math.round((ph - 7.5) * 600);
      treatmentPlan = {
        title: 'Alkalinity Neutralization Plan (Gypsum Treatment)',
        product: 'Agricultural Gypsum (Calcium Sulfate)',
        plotKg: Math.round(kgHa * farm.areaHa),
        gramsPerSqm: Math.round(kgHa / 10),
        reason: `Soil pH (${ph}) is alkaline. Applying gypsum reduces sodium saturation and lowers pH.`,
      };
    }

    res.json({
      data: {
        farmId,
        healthScore,
        statuses: {
          ph: getPHStatus(ph),
          moisture: getMoistureStatus(moisture),
          fertility: getFertilityStatus(fertility),
          aqi: getAQIStatus(aqi),
        },
        currentMetrics: { ph, moisture, fertility, aqi, temp, organicMatter: Number((fertility * 0.06).toFixed(2)) },
        treatmentPlan,
        readingsHistory: readings.slice(0, 50),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
