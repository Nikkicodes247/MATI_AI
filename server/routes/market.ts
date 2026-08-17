import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';
import { computeMarketMetrics } from '../engine/market.js';
import { scoreCrops, CropCandidate } from '../engine/cropScoring.js';

export const marketRouter = Router();

marketRouter.get('/:id/market', async (req, res) => {
  try {
    const farmId = req.params.id;
    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const cropId = farm.plannedCropId || farm.currentCropId || 'wheat';
    const crop = (await db.select().from(schema.crops).where(eq(schema.crops.id, cropId)))[0] || {
      id: 'wheat',
      name: 'Wheat',
      yieldTHaMax: 4.5,
    };

    const region = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];

    // Fetch 12-month price history for this crop and region
    const priceHistory = await db
      .select()
      .from(schema.marketPrices)
      .where(and(eq(schema.marketPrices.cropId, cropId), eq(schema.marketPrices.regionKey, farm.regionKey)));

    priceHistory.sort((a: any, b: any) => a.month - b.month);

    const currentPriceObj = priceHistory[7] || priceHistory[0] || { pricePerQuintal: 2425, mspPerQuintal: 2275, demandIndex: 82 };

    const yieldTHa = Number(((crop.yieldTHaMax + 3.0) / 2).toFixed(1));
    const marketAnalysis = computeMarketMetrics({
      cropId: crop.id,
      cropName: crop.name,
      areaHa: farm.areaHa,
      expectedYieldTHa: yieldTHa,
      mandiPricePerQuintal: currentPriceObj.pricePerQuintal,
      mspPerQuintal: currentPriceObj.mspPerQuintal,
      inputCostPerHa: 18000,
    });

    // Rank alternative crops by ESTIMATED MARGIN (Phase 7.8)
    const allCrops = await db.select().from(schema.crops);
    const month8Prices = await db
      .select()
      .from(schema.marketPrices)
      .where(and(eq(schema.marketPrices.regionKey, farm.regionKey), eq(schema.marketPrices.month, 8)));

    const priceMap: Record<string, number> = {};
    for (const pr of month8Prices) priceMap[pr.cropId] = pr.pricePerQuintal;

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

    const scored = scoreCrops(
      candidates,
      {
        ph: latestMap.ph ?? region?.basePH ?? 7.0,
        moisture: latestMap.moisture ?? region?.baseMoisture ?? 50.0,
        n: latestMap.n ?? 55,
        p: latestMap.p ?? 48,
        k: latestMap.k ?? 72,
        soilType: region?.soilType || 'Alluvial',
      },
      priceMap
    );

    // Calculate margins for all alternative crops
    const alternativesByMargin = scored.map((c) => {
      const p = priceMap[c.cropId] || 2200;
      const grossRev = Math.round(c.expectedYieldTHa * 10 * p * farm.areaHa);
      const estCost = Math.round(18000 * farm.areaHa);
      const margin = grossRev - estCost;
      return {
        cropId: c.cropId,
        name: c.name,
        icon: c.icon,
        mandiPrice: p,
        expectedYieldTHa: c.expectedYieldTHa,
        grossRevenue: grossRev,
        estimatedCost: estCost,
        netMargin: margin,
        suitabilityScore: c.suitabilityScore,
      };
    });

    // Sort strictly by netMargin descending
    alternativesByMargin.sort((a, b) => b.netMargin - a.netMargin);

    res.json({
      data: {
        farmId,
        areaHa: farm.areaHa,
        plannedCrop: crop.name,
        marketAnalysis,
        currentPriceObj,
        priceHistory,
        alternativesByMargin,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
