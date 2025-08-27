import { Hono } from 'hono';
import agentsRoutes from './agents.js';
import jobsRoutes from './jobs.js';

const app = new Hono();

// Mount route modules
app.route('/agents', agentsRoutes);
app.route('/jobs', jobsRoutes);

export default app;
