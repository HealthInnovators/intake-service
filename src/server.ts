import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { intakeRouter } from './routes/intake';
import { loadEnv } from './shared/config/env';

loadEnv();

const app = new Hono();

app.route('/intake', intakeRouter);

const port = Number(process.env.PORT || 8080);

serve({ fetch: app.fetch, port });

console.log(`[intake-service] listening on http://localhost:${port}`);
