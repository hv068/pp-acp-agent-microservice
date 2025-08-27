import { Hono } from 'hono';
import { acp } from '../services/acp.js';
import { webhook } from '../stores/webhook.js';
import { error, success } from '../utils/response.js';

const app = new Hono();

/**
 * Initiate job with any agent and offering
 * curl -X POST http://localhost:3000/api/jobs/initiate \
 *   -H "Content-Type: application/json" \
 *   -d '{
 *        "agent": "Luvi",
 *        "offering": "1 Character - Music Videos",
 *        "requirements": {
 *          "type": "music_video",
 *          "artstyle": "cinematic",
 *          "narrative": "A singer performs on stage",
 *          "avatar_url": "https://example.com/avatar.jpg",
 *          "avatar_name": "Singer",
 *          "avatar_description": "Talented musician"
 *        },
 *        "webhook_url": "https://your-app.com/webhook"
 *    }'
 */
app.post('/initiate', async (c) => {
  const req = await c.req.json();
  const { agent, offering, requirements, webhook_url } = req;

  if (!(agent && offering && requirements)) {
    return c.json(
      error(new Error('agent, offering, and requirements are required')),
      400
    );
  }

  try {
    const discoveredAgent = await acp.discoverAgent(agent);

    const targetOffering = discoveredAgent.offerings.find(
      (o) => o.name === offering
    );
    if (!targetOffering) {
      return c.json(
        error(
          new Error(`Offering '${offering}' not found for agent '${agent}'`)
        ),
        404
      );
    }

    const id = await targetOffering.initiateJob(requirements);
    const job = await acp.acpClient.getJobById(+id);

    if (job && webhook_url) {
      webhook.set(job.id, webhook_url);
    }

    return job
      ? c.json(success(job))
      : c.json(error(new Error('Job not found')), 404);
  } catch (err) {
    console.error('[API/ACP] [ERROR] [JOBS] Job creation failed:', err);
    return c.json(error(err), 500);
  }
});

/**
 * Get active jobs with pagination
 * curl http://localhost:3000/api/jobs/active
 * curl http://localhost:3000/api/jobs/active?page=1&pageSize=20
 */
app.get('/active', async (c) => {
  const page = Number.parseInt(c.req.query('page') || '1', 10);
  const pageSize = Number.parseInt(c.req.query('pageSize') || '10', 10);

  try {
    const jobs = await acp.acpClient.getActiveJobs(page, pageSize);
    return c.json(
      success(
        {
          page,
          pageSize,
          total: jobs.length,
          jobs: jobs.map((job) => success(job).data),
        },
        { raw: true }
      )
    );
  } catch (err) {
    console.error(
      '[API/ACP] [ERROR] [JOBS/ACTIVE] Failed to fetch active jobs:',
      err
    );
    return c.json(error(err), 500);
  }
});

/**
 * Get completed jobs with pagination
 * curl http://localhost:3000/api/jobs/completed
 * curl http://localhost:3000/api/jobs/completed?page=2&pageSize=5
 */
app.get('/completed', async (c) => {
  const page = Number.parseInt(c.req.query('page') || '1', 10);
  const pageSize = Number.parseInt(c.req.query('pageSize') || '10', 10);

  try {
    const jobs = await acp.acpClient.getCompletedJobs(page, pageSize);
    return c.json(
      success(
        {
          page,
          pageSize,
          total: jobs.length,
          jobs: jobs.map((job) => success(job).data),
        },
        { raw: true }
      )
    );
  } catch (err) {
    console.error(
      '[API/ACP] [ERROR] [JOBS/COMPLETED] Failed to fetch completed jobs:',
      err
    );
    return c.json(error(err), 500);
  }
});

/**
 * Get job status by ID
 * curl http://localhost:3000/api/jobs/123
 */
app.get('/:id', async (c) => {
  const id = c.req.param('id');

  if (!id) {
    return c.json(error(new Error('Job ID is required')), 400);
  }

  try {
    const job = await acp.acpClient.getJobById(+id);
    return job
      ? c.json(success(job))
      : c.json(error(new Error('Job not found')), 404);
  } catch (err) {
    console.error('[API/ACP] [ERROR] Job fetch failed:', err);
    return c.json(error(new Error('Job not found')), 404);
  }
});

/**
 * [FORCE] Pay for a job
 * curl -X POST http://localhost:3000/api/jobs/123/pay
 */
app.post('/:id/pay', async (c) => {
  const id = c.req.param('id');

  if (!id) {
    return c.json(error(new Error('Job ID is required')), 400);
  }

  try {
    const job = await acp.acpClient.getJobById(+id);
    if (!job) {
      return c.json(error(new Error('Job not found')), 404);
    }

    console.log(`[API/DEV] [JOBS/PAY] Forcing payment for job ${id}`);
    await job.pay(job.price);
    console.log(`[API/DEV] [JOBS/PAY] Payment completed for job ${id}`);

    return c.json(
      success({ message: `Payment forced for job ${id}`, jobId: +id })
    );
  } catch (err) {
    console.error(`[API/DEV] [ERROR] [JOBS/PAY] Failed to pay job ${id}:`, err);
    return c.json(error(err), 500);
  }
});

export default app;
