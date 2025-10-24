import { Hono } from 'hono';
import { z } from 'zod';
import { IntakeService } from '../application/services/IntakeService';
import { MockOrchestrator } from '../infrastructure/ai/MockOrchestrator';
import { SummaryRepository } from '../infrastructure/db/repository';
import { migrate } from '../infrastructure/db/client';

export const intakeRouter = new Hono();

const ai = new MockOrchestrator();
const repo = new SummaryRepository();
const service = new IntakeService(ai, repo);

// Run a lightweight migration on first import
await migrate();

intakeRouter.post('/start', async c => {
  const body = await c.req.json();
  const schema = z.object({ patientId: z.string() });
  const { patientId } = schema.parse(body);
  const { sessionId, question } = await service.start(patientId);
  return c.json({ sessionId, question });
});

intakeRouter.post('/ask', async c => {
  const body = await c.req.json();
  const schema = z.object({ sessionId: z.string(), message: z.string() });
  const { sessionId, message } = schema.parse(body);
  const res = await service.ask(sessionId, message);
  return c.json(res);
});

intakeRouter.get('/summary', async c => {
  const sessionId = c.req.query('sessionId');
  if (!sessionId) return c.json({ error: 'sessionId required' }, 400);
  const fhir = await service.summary(sessionId);
  return c.json(fhir);
});

intakeRouter.post('/complete', async c => {
  const body = await c.req.json();
  const schema = z.object({ sessionId: z.string(), patientId: z.string() });
  const { sessionId, patientId } = schema.parse(body);
  const { id } = await service.complete(sessionId, patientId);
  // TODO: trigger Appointment Service event here
  return c.json({ clinicalImpressionId: id });
});

intakeRouter.get('/review/:id', async c => {
  const id = c.req.param('id');
  const row = await repo.findById(id);
  if (!row) return c.json({ error: 'not_found' }, 404);
  return c.json(row.data);
});
