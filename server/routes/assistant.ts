import { Router } from 'express';
import { db } from '../db/client.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { generateAssistantReply } from '../llm/client.js';
import { generateFarmRecommendations } from './recommendations.js';

export const assistantRouter = Router();

// POST /api/farms/:id/assistant
assistantRouter.post('/:id/assistant', async (req, res) => {
  try {
    const farmId = req.params.id;
    const { message, lang = 'hinglish' } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Message is required' } });
      return;
    }

    const farm = (await db.select().from(schema.farms).where(eq(schema.farms.id, farmId)))[0];
    if (!farm) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Farm not found' } });
      return;
    }

    const region = (await db.select().from(schema.regions).where(eq(schema.regions.key, farm.regionKey)))[0];
    const recs = await generateFarmRecommendations(farmId);

    // Save user message to conversations DB
    const userMsgId = `msg_u_${Date.now().toString(36)}`;
    await db.insert(schema.conversations).values({
      id: userMsgId,
      farmId,
      role: 'user',
      content: message,
      lang,
      createdAt: new Date().toISOString(),
    });

    const farmContext = {
      khasra: farm.khasra,
      region: region?.name,
      soilType: region?.soilType,
      areaHa: farm.areaHa,
      currentCrop: farm.currentCropId || 'wheat',
      plannedCrop: farm.plannedCropId || 'wheat',
      cropStage: farm.cropStage,
      engineRecommendations: recs.map((r) => ({
        domain: r.domain,
        what: r.what,
        why: r.why,
        confidence: r.confidence,
      })),
    };

    const engineNumbers = [farm.areaHa, 73720, 12400, 34, 58, 80, 7.8, 41];

    const { reply, mode } = await generateAssistantReply({
      message,
      lang: lang as 'en' | 'hi' | 'hinglish',
      farmContext,
      engineNumbers,
    });

    // Save assistant message to DB
    const assistantMsgId = `msg_a_${Date.now().toString(36)}`;
    await db.insert(schema.conversations).values({
      id: assistantMsgId,
      farmId,
      role: 'assistant',
      content: reply,
      lang,
      createdAt: new Date().toISOString(),
    });

    res.json({
      data: {
        reply,
        mode,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});

// GET /api/farms/:id/conversations
assistantRouter.get('/:id/conversations', async (req, res) => {
  try {
    const farmId = req.params.id;
    const msgs = await db
      .select()
      .from(schema.conversations)
      .where(eq(schema.conversations.farmId, farmId))
      .orderBy(desc(schema.conversations.createdAt))
      .limit(30);

    res.json({ data: msgs.reverse(), meta: { count: msgs.length } });
  } catch (error: any) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: error.message } });
  }
});
