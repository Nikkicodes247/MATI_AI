import { Router } from 'express';
import { db } from '../db/client.js';
import { regions } from '../db/schema.js';

export const regionsRouter = Router();

regionsRouter.get('/', async (req, res) => {
  try {
    const allRegions = await db.select().from(regions);
    res.json({ data: allRegions, meta: { count: allRegions.length } });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
