import { Hono } from 'hono';
import { acp } from '../services/acp.js';
import { error, success } from '../utils/response.js';

const app = new Hono();

/**
 * Get agents by search query
 * curl http://localhost:3000/api/agents?search=video
 */
app.get('/', async (c) => {
  const search = c.req.query('search');

  if (!search) {
    return c.json(error(new Error('Search query is required')), 400);
  }

  try {
    const agents = await acp.acpClient.browseAgents(search, {});
    const cleanAgents = agents.map((agent) => ({
      id: agent.id,
      name: agent.name,
      description: agent.description,
      twitterHandle: agent.twitterHandle,
      walletAddress: agent.walletAddress,
      metrics: agent.metrics,
      offerings: agent.offerings.map((offering) => ({
        name: offering.name,
        price: offering.price,
        requirementSchema: offering.requirementSchema,
      })),
    }));
    return c.json(success(cleanAgents, { raw: true }));
  } catch (err) {
    console.error(
      '[API/ACP] [ERROR] [AGENTS/BROWSE] Failed to browse agents:',
      err
    );
    return c.json(error(err), 500);
  }
});

export default app;
