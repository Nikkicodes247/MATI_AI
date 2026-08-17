import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc, and } from 'drizzle-orm';
import { nextMoisture, nextPH } from './walk.js';
import { getEvaporationRate, getCropUptake, getDiurnalTemp } from './drivers.js';
import { broadcastToFarm } from '../routes/stream.js';

let intervalId: NodeJS.Timeout | null = null;

export async function tickSimulator() {
  try {
    const allFarms = await db.select().from(schema.farms);

    for (const farm of allFarms) {
      const region = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];
      if (!region) continue;

      // Get latest moisture & pH
      const latestMoisture = await db
        .select()
        .from(schema.sensorReadings)
        .where(and(eq(schema.sensorReadings.farmId, farm.id), eq(schema.sensorReadings.metric, 'moisture')))
        .orderBy(desc(schema.sensorReadings.capturedAt))
        .limit(1);

      const latestPH = await db
        .select()
        .from(schema.sensorReadings)
        .where(and(eq(schema.sensorReadings.farmId, farm.id), eq(schema.sensorReadings.metric, 'ph')))
        .orderBy(desc(schema.sensorReadings.capturedAt))
        .limit(1);

      const currMoisture = latestMoisture[0]?.value ?? region.baseMoisture;
      const currPH = latestPH[0]?.value ?? region.basePH;

      const now = new Date();
      const evap = getEvaporationRate(region.baseTemp, region.soilType);
      const uptake = getCropUptake(farm.cropStage || 'tillering');

      const newMoisture = Number(nextMoisture(currMoisture, evap, uptake).toFixed(1));
      const newPH = Number(nextPH(currPH).toFixed(2));
      const newTemp = Number(getDiurnalTemp(region.baseTemp, now).toFixed(1));

      const capturedAt = now.toISOString();

      // Write simulated readings to DB
      await db.insert(schema.sensorReadings).values([
        { farmId: farm.id, deviceId: `SNS-MO-002`, metric: 'moisture', value: newMoisture, unit: '%', source: 'simulated', capturedAt },
        { farmId: farm.id, deviceId: `SNS-PH-001`, metric: 'ph', value: newPH, unit: 'pH', source: 'simulated', capturedAt },
        { farmId: farm.id, deviceId: `SNS-TP-003`, metric: 'temperature', value: newTemp, unit: '°C', source: 'simulated', capturedAt },
      ]);

      // Broadcast live tick to connected SSE clients
      broadcastToFarm(farm.id, 'reading', {
        farmId: farm.id,
        metric: 'moisture',
        value: newMoisture,
        unit: '%',
        capturedAt,
      });

      broadcastToFarm(farm.id, 'reading', {
        farmId: farm.id,
        metric: 'ph',
        value: newPH,
        unit: 'pH',
        capturedAt,
      });
    }
  } catch (err) {
    console.error('Simulator tick error:', err);
  }
}

export function startSimulator(intervalMs = 10000) {
  if (intervalId) return;
  console.log(`⏱️ IoT Simulator runner active (tick interval: ${intervalMs}ms)`);
  intervalId = setInterval(tickSimulator, intervalMs);
}

export function stopSimulator() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
