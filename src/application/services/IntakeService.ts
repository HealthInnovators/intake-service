import { randomUUID } from 'crypto';
import type { ClinicalImpression } from '../../domain/fhir';
import { SummaryRepository } from '../../infrastructure/db/repository';
import type { AIOrchestrator } from './AIOrchestrator';

export class IntakeService {
  constructor(private ai: AIOrchestrator, private repo: SummaryRepository) {}

  async start(patientId: string) {
    const { sessionId, next } = await this.ai.startSession({ patientId });
    return { sessionId, question: next };
  }

  async ask(sessionId: string, message: string) {
    return this.ai.ask({ sessionId, message });
  }

  async summary(sessionId: string) {
    const { fhir } = await this.ai.getSummary({ sessionId });
    return fhir;
  }

  async complete(sessionId: string, patientId: string) {
    const { fhir } = await this.ai.getSummary({ sessionId });
    const id = randomUUID();
    const record: ClinicalImpression = {
      ...fhir,
      id,
      status: 'completed'
    };
    await this.repo.save({ id, patient_id: patientId, session_id: sessionId, data: record, created_at: new Date().toISOString() });
    await this.ai.complete({ sessionId });
    return { id };
  }
}
