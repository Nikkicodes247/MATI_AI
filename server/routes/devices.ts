import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';

export const devicesRouter = Router();

devicesRouter.get('/:id/devices', async (req, res) => {
  try {
    const farmId = req.params.id;
    const devList = await db.select().from(schema.devices).where(eq(schema.devices.farmId, farmId));

    // Fetch latest reading per device
    const latestReadings = await db
      .select()
      .from(schema.sensorReadings)
      .where(eq(schema.sensorReadings.farmId, farmId))
      .orderBy(desc(schema.sensorReadings.capturedAt))
      .limit(50);

    const readingByDevice: Record<string, { value: number; unit: string; capturedAt: string }> = {};
    for (const r of latestReadings) {
      if (r.deviceId && !readingByDevice[r.deviceId]) {
        readingByDevice[r.deviceId] = { value: r.value, unit: r.unit, capturedAt: r.capturedAt };
      }
    }

    const devices = devList.map((d) => ({
      ...d,
      latestReading: readingByDevice[d.id] || null,
    }));

    const onlineCount = devices.filter((d) => d.status === 'online').length;
    const avgBattery = Math.round(devices.reduce((acc, d) => acc + d.battery, 0) / (devices.length || 1));
    const avgSignal = Math.round(devices.reduce((acc, d) => acc + d.signal, 0) / (devices.length || 1));

    res.json({
      data: {
        farmId,
        stats: {
          totalDevices: devices.length,
          onlineCount,
          offlineCount: devices.length - onlineCount,
          avgBattery,
          avgSignal,
        },
        devices,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
