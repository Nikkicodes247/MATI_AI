import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';
import { scoreCrops, CropCandidate } from '../engine/cropScoring.js';

export const cropsRouter = Router();

cropsRouter.get('/:id/crops', async (req, res) => {
  try {
    const farmId = req.params.id;
    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const region = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];
    const allCrops = await db.select().from(schema.crops);

    const candidates: CropCandidate[] = allCrops.map((c) => ({
      id: c.id,
      name: c.name,
      nameHi: c.nameHi,
      icon: c.icon,
      season: c.season,
      phOptMin: c.phOptMin,
      phOptMax: c.phOptMax,
      moistureOpt: c.moistureOpt,
      targetN: c.targetN,
      targetP: c.targetP,
      targetK: c.targetK,
      waterMm: c.waterMm,
      yieldTHaMax: c.yieldTHaMax,
      soilTypes: JSON.parse(c.soilTypes || '[]'),
    }));

    // Latest readings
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

    const ph = latestMap.ph ?? region?.basePH ?? 7.0;
    const moisture = latestMap.moisture ?? region?.baseMoisture ?? 50.0;
    const n = latestMap.n ?? region?.baseN ?? 55.0;
    const p = latestMap.p ?? region?.baseP ?? 48.0;
    const k = latestMap.k ?? region?.baseK ?? 72.0;

    // Fetch market prices for current month (August = month 8)
    const priceRows = await db
      .select()
      .from(schema.marketPrices)
      .where(and(eq(schema.marketPrices.regionKey, farm.regionKey), eq(schema.marketPrices.month, 8)));

    const priceMap: Record<string, number> = {};
    for (const pr of priceRows) {
      priceMap[pr.cropId] = pr.pricePerQuintal;
    }

    const rankedCrops = scoreCrops(
      candidates,
      {
        ph,
        moisture,
        n,
        p,
        k,
        soilType: region?.soilType || 'Alluvial',
        previousCropId: farm.currentCropId || undefined,
      },
      priceMap
    );

    // Seasonal Calendar grouping
    const calendar = {
      Kharif: candidates.filter((c) => c.season === 'Kharif').map((c) => c.name),
      Rabi: candidates.filter((c) => c.season === 'Rabi').map((c) => c.name),
      Zaid: ['Watermelon', 'Cucumber', 'Moong Dal'],
    };

    // Water vs Profit Tradeoff matrix
    const waterVsProfit = rankedCrops.map((r) => {
      const cropObj = candidates.find((c) => c.id === r.cropId);
      return {
        cropId: r.cropId,
        name: r.name,
        waterMm: cropObj?.waterMm || 450,
        expectedRevenue: Math.round(r.expectedRevenuePerHa * farm.areaHa),
        suitabilityScore: r.suitabilityScore,
      };
    });

    res.json({
      data: {
        farmId,
        areaHa: farm.areaHa,
        currentPlannedCropId: farm.plannedCropId || farm.currentCropId || 'wheat',
        topRecommendation: rankedCrops[0],
        rankedCrops,
        calendar,
        waterVsProfit,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
