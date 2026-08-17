import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { AddFarmSchema } from '../../shared/schemas.js';
import { computeOverallHealth } from '../engine/soilHealth.js';

export const farmsRouter = Router();

// GET /api/farms
farmsRouter.get('/', async (req, res) => {
  try {
    const allFarms = await db.select().from(schema.farms);
    const result = [];

    for (const f of allFarms) {
      const reg = (await db.select().from(schema.regions).where(eq(schema.regions.key, f.regionKey)))[0];
      const latestReadings = await db
        .select()
        .from(schema.sensorReadings)
        .where(eq(schema.sensorReadings.farmId, f.id))
        .orderBy(desc(schema.sensorReadings.capturedAt))
        .limit(20);

      const readingMap: Record<string, number> = {};
      for (const r of latestReadings) {
        if (readingMap[r.metric] === undefined) readingMap[r.metric] = r.value;
      }

      const ph = readingMap.ph ?? reg?.basePH ?? 7.0;
      const moisture = readingMap.moisture ?? reg?.baseMoisture ?? 50.0;
      const fertility = readingMap.fertility ?? reg?.baseFertility ?? 60.0;

      const healthScore = computeOverallHealth(ph, moisture, fertility);
      const alertCount = (await db.select().from(schema.alerts).where(eq(schema.alerts.farmId, f.id))).length;

      result.push({
        id: f.id,
        nickname: f.nickname || `Khet #${f.khasra}`,
        khasra: f.khasra,
        regionKey: f.regionKey,
        regionName: reg?.name || f.regionKey,
        soilType: reg?.soilType || 'Soil',
        areaHa: f.areaHa,
        areaUnitPref: f.areaUnitPref,
        currentCropId: f.currentCropId,
        plannedCropId: f.plannedCropId,
        cropStage: f.cropStage,
        healthScore,
        alertCount,
        createdAt: f.createdAt,
      });
    }

    res.json({ data: result, meta: { count: result.length } });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});

// GET /api/farms/:id
farmsRouter.get('/:id', async (req, res) => {
  try {
    const farmId = req.params.id;
    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const reg = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];

    const latestReadings = await db
      .select()
      .from(schema.sensorReadings)
      .where(eq(schema.sensorReadings.farmId, farmId))
      .orderBy(desc(schema.sensorReadings.capturedAt))
      .limit(30);

    const readingMap: Record<string, number> = {};
    for (const r of latestReadings) {
      if (readingMap[r.metric] === undefined) readingMap[r.metric] = r.value;
    }

    const ph = readingMap.ph ?? reg?.basePH ?? 7.0;
    const moisture = readingMap.moisture ?? reg?.baseMoisture ?? 50.0;
    const fertility = readingMap.fertility ?? reg?.baseFertility ?? 60.0;

    const healthScore = computeOverallHealth(ph, moisture, fertility);

    res.json({
      data: {
        ...farm,
        regionName: reg?.name,
        soilType: reg?.soilType,
        healthScore,
        latestReadings: readingMap,
        region: {
          name: reg?.name || farm.regionKey,
          soilType: reg?.soilType || 'Alluvial',
          fieldCapacity: reg?.fieldCapacity || 65.0,
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});

// POST /api/farms — Creates farm + seeds 8 devices + 5 days backfilled telemetry (S4 error masking)
farmsRouter.post('/', async (req, res) => {
  try {
    const parseRes = AddFarmSchema.safeParse(req.body);
    if (!parseRes.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: parseRes.error.message } });
      return;
    }

    const data = parseRes.data;
    const farmId = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    let areaHa = data.areaHa;
    if (data.areaUnitPref === 'bigha') areaHa = Number((areaHa * 0.25).toFixed(2));
    if (data.areaUnitPref === 'acre') areaHa = Number((areaHa * 0.4047).toFixed(2));

    await db.insert(schema.farms).values({
      id: farmId,
      nickname: data.nickname || `Khet ${data.khasra}`,
      khasra: data.khasra,
      regionKey: data.regionKey,
      areaHa,
      areaUnitPref: data.areaUnitPref,
      currentCropId: data.currentCropId,
      plannedCropId: data.currentCropId,
      cropStage: 'tillering',
      sownAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });

    // Seed 8 devices for the new farm
    const deviceConfigs = [
      { id: `SNS-MO-${farmId.slice(-4)}`, kind: 'moisture', label: 'Soil Moisture Sensor #2', unit: '%', status: 'online', battery: 92, signal: 94 },
      { id: `SNS-PH-${farmId.slice(-4)}`, kind: 'ph', label: 'Gravity Analog pH Probe', unit: 'pH', status: 'online', battery: 90, signal: 88 },
      { id: `SNS-NP-${farmId.slice(-4)}`, kind: 'npk', label: 'RS485 NPK Soil Analyzer', unit: 'mg/kg', status: 'online', battery: 85, signal: 90 },
      { id: `SNS-TP-${farmId.slice(-4)}`, kind: 'temperature', label: 'DS18B20 Soil Temp Probe', unit: '°C', status: 'online', battery: 94, signal: 92 },
      { id: `SNS-AQ-${farmId.slice(-4)}`, kind: 'aqi', label: 'MQ-135 Air Quality Sensor', unit: 'AQI', status: 'online', battery: 80, signal: 86 },
      { id: `SNS-EC-${farmId.slice(-4)}`, kind: 'ec', label: 'Soil Conductivity Sensor', unit: 'dS/m', status: 'online', battery: 88, signal: 89 },
      { id: `SNS-SL-${farmId.slice(-4)}`, kind: 'salinity', label: 'Soil Salinity Probe', unit: 'ppm', status: 'online', battery: 82, signal: 85 },
      { id: `SNS-CO-${farmId.slice(-4)}`, kind: 'co2', label: 'CO2 & Gas Sensor', unit: 'ppm', status: 'offline', battery: 12, signal: 0 },
    ];

    for (const d of deviceConfigs) {
      await db.insert(schema.devices).values({
        ...d,
        farmId,
        lastSeen: d.status === 'online' ? new Date().toISOString() : new Date(Date.now() - 3600000 * 8).toISOString(),
      });
    }

    // Seed 5 days (120 hours / 480 steps) backfilled telemetry readings
    const reg = (await db.select().from(schema.regions).where(eq(schema.regions.key, data.regionKey)))[0];
    const now = Date.now();
    const intervalMs = 15 * 60 * 1000;
    const steps = (120 * 60) / 15;

    let currentMoisture = reg?.baseMoisture ?? 50.0;
    let currentPH = reg?.basePH ?? 7.4;
    let currentN = reg?.baseN ?? 55.0;
    let currentP = reg?.baseP ?? 50.0;
    let currentK = reg?.baseK ?? 70.0;

    for (let i = steps; i >= 0; i--) {
      const timestamp = new Date(now - i * intervalMs).toISOString();
      const hour = new Date(now - i * intervalMs).getHours();

      currentMoisture = Math.max(38.0, currentMoisture - 0.04 + (Math.random() * 0.02 - 0.01));
      currentPH = Math.min(8.0, Math.max(7.0, currentPH + (Math.random() * 0.02 - 0.01)));
      const temp = (reg?.baseTemp ?? 25) + 4 * Math.sin((2 * Math.PI * (hour - 6)) / 24) + (Math.random() * 0.4 - 0.2);

      await db.insert(schema.sensorReadings).values([
        { farmId, deviceId: deviceConfigs[0].id, metric: 'moisture', value: Number(currentMoisture.toFixed(1)), unit: '%', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[1].id, metric: 'ph', value: Number(currentPH.toFixed(2)), unit: 'pH', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[3].id, metric: 'temperature', value: Number(temp.toFixed(1)), unit: '°C', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[2].id, metric: 'n', value: Number(currentN.toFixed(1)), unit: 'mg/kg', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[2].id, metric: 'p', value: Number(currentP.toFixed(1)), unit: 'mg/kg', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[2].id, metric: 'k', value: Number(currentK.toFixed(1)), unit: 'mg/kg', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[4].id, metric: 'aqi', value: Math.round(68 + Math.random() * 10), unit: 'AQI', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[5].id, metric: 'ec', value: Number((1.1 + Math.random() * 0.2).toFixed(2)), unit: 'dS/m', capturedAt: timestamp },
        { farmId, deviceId: deviceConfigs[6].id, metric: 'salinity', value: Math.round(175 + Math.random() * 10), unit: 'ppm', capturedAt: timestamp },
        { farmId, deviceId: null, metric: 'fertility', value: Math.round((currentN + currentP + currentK) / 3), unit: 'score', capturedAt: timestamp },
      ]);
    }

    const newFarm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    res.status(201).json({ data: newFarm });
  } catch (error: any) {
    // S4: Log raw SQL exception server-side, return friendly Hinglish error message to client
    console.error('❌ Server-side error in POST /api/farms:', error);
    const friendlyMessage = error?.message?.includes('FOREIGN KEY')
      ? 'Chuna gaya zila / rajya database mein valid nahi hai. Kripya list se zila chunein.'
      : 'Khet save karne mein takleef hui. Kripya punah koshish karein.';
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: friendlyMessage } });
  }
});

// PATCH /api/farms/:id
farmsRouter.patch('/:id', async (req, res) => {
  try {
    const farmId = req.params.id;
    const { plannedCropId, currentCropId, cropStage } = req.body;

    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const updateObj: Record<string, any> = {};
    if (plannedCropId !== undefined) updateObj.plannedCropId = plannedCropId;
    if (currentCropId !== undefined) updateObj.currentCropId = currentCropId;
    if (cropStage !== undefined) updateObj.cropStage = cropStage;

    await db.update(schema.farms).set(updateObj).where(eq(schema.farms.id, farmId));
    const updated = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];

    res.json({ data: updated });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});

// DELETE /api/farms/:id
farmsRouter.delete('/:id', async (req, res) => {
  try {
    const farmId = req.params.id;
    await db.delete(schema.farms).where(eq(schema.farms.id, farmId));
    res.json({ data: { ok: true, farmId } });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
