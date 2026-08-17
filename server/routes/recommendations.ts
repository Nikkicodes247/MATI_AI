import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { buildRecommendationEnvelope } from '../engine/explain.js';
import { computeIrrigation } from '../engine/irrigation.js';
import { computeFertilizerDose } from '../engine/fertilizer.js';
import { computePestRisk } from '../engine/pestRisk.js';
import { Recommendation } from '../../shared/schemas.js';

export const recommendationsRouter = Router();

export async function generateFarmRecommendations(farmId: string): Promise<Recommendation[]> {
  const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
  if (!farm) return [];

  const region = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];
  const cropId = farm.plannedCropId || farm.currentCropId || 'wheat';
  const crop = (await db.select().from(schema.crops).where(eq(schema.crops.id, cropId)))[0];

  // Latest readings map
  const latestReadings = await db
    .select()
    .from(schema.sensorReadings)
    .where(eq(schema.sensorReadings.farmId, farmId))
    .orderBy(desc(schema.sensorReadings.capturedAt))
    .limit(50);

  const readingMap: Record<string, { value: number; capturedAt: string; deviceId?: string | null }> = {};
  for (const r of latestReadings) {
    if (!readingMap[r.metric]) {
      readingMap[r.metric] = { value: r.value, capturedAt: r.capturedAt, deviceId: r.deviceId };
    }
  }

  const recs: Recommendation[] = [];

  const moistVal = readingMap.moisture?.value ?? region?.baseMoisture ?? 50.0;
  const moistTime = readingMap.moisture?.capturedAt ?? new Date().toISOString();
  const phVal = readingMap.ph?.value ?? region?.basePH ?? 7.0;
  const phTime = readingMap.ph?.capturedAt ?? new Date().toISOString();
  const nVal = readingMap.n?.value ?? region?.baseN ?? 55.0;
  const pVal = readingMap.p?.value ?? region?.baseP ?? 48.0;
  const kVal = readingMap.k?.value ?? region?.baseK ?? 72.0;

  // Derive target moisture dynamically from fieldCapacity * stageFactor
  const fieldCap = region?.fieldCapacity ?? 65.0;

  // 1. Irrigation Recommendation
  const irri = computeIrrigation({
    currentMoisture: moistVal,
    fieldCapacity: fieldCap,
    cropStage: farm.cropStage || 'tillering',
    rootDepthMm: 600,
    areaHa: farm.areaHa,
    rainProbability48h: 15,
  });

  if (irri.verdict === 'Paani dein') {
    try {
      recs.push(
        buildRecommendationEnvelope({
          farmId,
          domain: 'irrigation',
          what: irri.verdictHi,
          why: irri.why,
          basedOn: [
            {
              label: 'Moisture sensor SNS-MO-002',
              value: moistVal,
              unit: '%',
              source: 'SNS-MO-002',
              capturedAt: moistTime,
            },
            {
              label: 'Plot Area',
              value: farm.areaHa,
              unit: 'ha',
              source: 'User farm setup',
              capturedAt: farm.createdAt,
            },
            {
              label: 'Weather forecast',
              value: '15% rain chance',
              source: 'Seeded forecast',
              capturedAt: new Date().toISOString(),
            },
          ],
          confidence: 0.88,
          severity: irri.severity,
          action: { label: 'Paani diya (Log Irrigation)', route: `/farm/${farmId}/irrigation`, effect: 'Step moisture +20%' },
          validHours: 24,
        })
      );
    } catch (err: any) {
      console.warn(`[Recommendation Generator Skipped - Irrigation] ${err.message}`);
    }
  }

  // 2. Fertilizer Recommendation (Nutrient Domain)
  const targetN = crop?.targetN ?? 80.0;
  const targetP = crop?.targetP ?? 60.0;
  const targetK = crop?.targetK ?? 60.0;

  const fertPlans = computeFertilizerDose({
    currentN: nVal,
    currentP: pVal,
    currentK: kVal,
    targetN,
    targetP,
    targetK,
    ph: phVal,
    areaHa: farm.areaHa,
    cropName: crop?.name || 'Wheat',
  });

  for (const plan of fertPlans) {
    try {
      recs.push(
        buildRecommendationEnvelope({
          farmId,
          domain: 'nutrient',
          what: plan.plotKg > 0 ? `Apply ${plan.plotKg} kg ${plan.product}` : plan.product,
          why: [plan.reason, `Split schedule: ${plan.splitSchedule}`, `Timing: ${plan.timing}`],
          basedOn: [
            {
              label: 'RS485 NPK Soil Analyzer SNS-NP-004',
              value: `N:${nVal} P:${pVal} K:${kVal}`,
              unit: 'mg/kg',
              source: 'SNS-NP-004',
              capturedAt: phTime,
            },
            {
              label: 'Soil pH',
              value: phVal,
              unit: 'pH',
              source: 'SNS-PH-001',
              capturedAt: phTime,
            },
          ],
          confidence: 0.85,
          severity: plan.isOverApplied ? 'warning' : 'warning',
          action: { label: 'Mark as applied', route: `/farm/${farmId}/nutrients` },
          validHours: 48,
        })
      );
    } catch (err: any) {
      console.warn(`[Recommendation Generator Skipped - Nutrient] ${err.message}`);
    }
  }

  // 3. Pest Risk Recommendation (Risk Domain)
  const pestRisks = computePestRisk({
    cropName: crop?.name || 'Wheat',
    temperature: readingMap.temperature?.value ?? region?.baseTemp ?? 24.0,
    humidity: 78,
    moisture: moistVal,
    consecutiveDaysWithinWindow: 3,
    availableHistoryDays: 5,
  });

  for (const p of pestRisks) {
    if (p.riskLevel === 'High' || p.riskLevel === 'Medium') {
      try {
        recs.push(
          buildRecommendationEnvelope({
            farmId,
            domain: 'risk',
            what: `${p.riskLevel} Pest Warning: ${p.pestName}`,
            why: p.environmentalDrivers.concat([p.preventiveAction]),
            basedOn: [
              {
                label: 'Climate telemetry',
                value: `${readingMap.temperature?.value ?? 24}°C, 78% RH`,
                source: 'Seeded climate feed',
                capturedAt: new Date().toISOString(),
              },
            ],
            confidence: 0.82,
            severity: p.severity,
            action: { label: 'Scouting Instructions', route: `/farm/${farmId}/risks` },
            validHours: 36,
          })
        );
      } catch (err: any) {
        console.warn(`[Recommendation Generator Skipped - Risk] ${err.message}`);
      }
    }
  }

  return recs;
}

recommendationsRouter.get('/:id/recommendations', async (req, res) => {
  try {
    const farmId = req.params.id;
    const recs = await generateFarmRecommendations(farmId);
    res.json({ data: recs, meta: { count: recs.length } });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
