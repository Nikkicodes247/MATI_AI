import { Router, Response } from 'express';

interface SSEClient {
  farmId: string;
  res: Response;
}

const clients: SSEClient[] = [];

export function broadcastToFarm(farmId: string, event: string, data: any) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of clients) {
    if (client.farmId === farmId) {
      client.res.write(payload);
    }
  }
}

export const streamRouter = Router();

streamRouter.get('/:farmId/stream', (req, res) => {
  const farmId = req.params.farmId;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send initial ping
  res.write(`event: ping\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`);

  const client: SSEClient = { farmId, res };
  clients.push(client);

  req.on('close', () => {
    const idx = clients.indexOf(client);
    if (idx !== -1) clients.splice(idx, 1);
  });
});
