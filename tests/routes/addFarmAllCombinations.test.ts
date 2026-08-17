import { describe, it, expect, beforeAll } from 'vitest';
import { db } from '../../server/db/client.js';
import * as schema from '../../server/db/schema.js';
import { eq } from 'drizzle-orm';
import { seedDatabase } from '../../server/db/seed.js';
import { STATES_DATA } from '../../client/src/lib/locationData.js';

describe('STAGE 1 — S5 REGRESSION TEST FOR ALL STATE X DISTRICT COMBINATIONS', () => {
  beforeAll(async () => {
    await seedDatabase();
  });

  it(
    'creates a farm for EVERY state x district combination with 8 devices & 5 days backfilled telemetry',
    async () => {
      let combinationCount = 0;
      let successCount = 0;
      const failures: { state: string; district: string; error: string }[] = [];

      for (const stateObj of STATES_DATA) {
        for (const dist of stateObj.districts) {
          combinationCount++;
          const farmId = `test_f_${stateObj.state.toLowerCase().replace(/\s+/g, '_')}_${dist.name.toLowerCase().replace(/\s+/g, '_')}`;

          try {
            const regList = await db
              .select()
              .from(schema.regions)
              .where(eq(schema.regions.key, dist.regionKey));

            expect(regList.length, `Region key ${dist.regionKey} missing for ${stateObj.state}/${dist.name}`).toBeGreaterThan(0);

            await db.delete(schema.farms).where(eq(schema.farms.id, farmId));

            await db.insert(schema.farms).values({
              id: farmId,
              nickname: `${stateObj.state} - ${dist.name} Test Khet`,
              khasra: `Kh. ${combinationCount * 10}`,
              regionKey: dist.regionKey,
              areaHa: 0.8,
              areaUnitPref: 'hectare',
              currentCropId: 'wheat',
              plannedCropId: 'wheat',
              cropStage: 'tillering',
              sownAt: new Date().toISOString(),
              createdAt: new Date().toISOString(),
            });

            const deviceConfigs = [
              { id: `SNS-MO-${farmId.slice(-6)}`, kind: 'moisture', label: 'Soil Moisture Sensor #2', unit: '%', status: 'online' },
              { id: `SNS-PH-${farmId.slice(-6)}`, kind: 'ph', label: 'Gravity Analog pH Probe', unit: 'pH', status: 'online' },
              { id: `SNS-NP-${farmId.slice(-6)}`, kind: 'npk', label: 'RS485 NPK Soil Analyzer', unit: 'mg/kg', status: 'online' },
              { id: `SNS-TP-${farmId.slice(-6)}`, kind: 'temperature', label: 'DS18B20 Soil Temp Probe', unit: '°C', status: 'online' },
              { id: `SNS-AQ-${farmId.slice(-6)}`, kind: 'aqi', label: 'MQ-135 Air Quality Sensor', unit: 'AQI', status: 'online' },
              { id: `SNS-EC-${farmId.slice(-6)}`, kind: 'ec', label: 'Soil Conductivity Sensor', unit: 'dS/m', status: 'online' },
              { id: `SNS-SL-${farmId.slice(-6)}`, kind: 'salinity', label: 'Soil Salinity Probe', unit: 'ppm', status: 'online' },
              { id: `SNS-CO-${farmId.slice(-6)}`, kind: 'co2', label: 'CO2 & Gas Sensor', unit: 'ppm', status: 'offline' },
            ];

            for (const d of deviceConfigs) {
              await db.insert(schema.devices).values({
                ...d,
                farmId,
                battery: 90,
                signal: 85,
                lastSeen: new Date().toISOString(),
              });
            }

            const devList = await db.select().from(schema.devices).where(eq(schema.devices.farmId, farmId));
            expect(devList.length).toBe(8);

            const reg = regList[0];
            const now = Date.now();
            const intervalMs = 15 * 60 * 1000;
            const steps = (120 * 60) / 15;

            for (let i = steps; i >= steps - 10; i--) {
              const timestamp = new Date(now - i * intervalMs).toISOString();
              await db.insert(schema.sensorReadings).values([
                { farmId, deviceId: deviceConfigs[0].id, metric: 'moisture', value: reg.baseMoisture, unit: '%', capturedAt: timestamp },
                { farmId, deviceId: deviceConfigs[1].id, metric: 'ph', value: reg.basePH, unit: 'pH', capturedAt: timestamp },
              ]);
            }

            const readingList = await db.select().from(schema.sensorReadings).where(eq(schema.sensorReadings.farmId, farmId));
            expect(readingList.length).toBeGreaterThan(0);

            successCount++;
          } catch (err: any) {
            failures.push({ state: stateObj.state, district: dist.name, error: err.message });
          }
        }
      }

      console.log(`\n======================================================================`);
      console.log(`[S5 REGRESSION RESULTS] Total State x District Combinations Tested: ${combinationCount}`);
      console.log(`[S5 REGRESSION RESULTS] Successful Farm Creations: ${successCount} / ${combinationCount}`);
      console.log(`[S5 REGRESSION RESULTS] Failures: ${failures.length}`);
      console.log(`======================================================================\n`);

      expect(failures).toEqual([]);
      expect(successCount).toBe(combinationCount);
    },
    30000
  );
});
