import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { logger } from 'hono/logger';
import routes from './routes/index.js';
import { acp } from './services/acp.js';

const app = new Hono();

app.use(logger());

app.get('/', (c) => {
  return c.json({ message: 'll-api', version: '1.0.0' });
});

app.route('/api', routes);

try {
  console.log('[ACP] UP');
  await acp.init();
  console.log('[ACP] READY');

  serve(
    {
      fetch: app.fetch,
      port: 3001,
    },
    (info) => {
      console.log(`[API] ${info.port}`);
    }
  );

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      console.log('[API] DOWN');
      process.exit(0);
    });
  }
} catch (error) {
  console.error('[ACP] [ERROR] FAILED:', error);
  process.exit(1);
}
