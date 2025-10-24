import { randomUUID } from 'crypto';
import type { AIOrchestrator } from '../../application/services/AIOrchestrator';
import type { ClinicalImpression } from '../../domain/fhir';

const SKELETON_QUESTIONS: string[] = [
  'What brings you in today? (chief complaint)',
  'When did the symptoms start?',
  'How severe are your symptoms on a scale of 1-10?',
  'Any fever, chills, or weight loss?',
  'Current medications and dosages?',
  'Any allergies to medications or foods?',
  'Past medical conditions?',
  'Past surgeries or hospitalizations?',
  'Family history of similar issues?',
  'Do you smoke, drink alcohol, or use recreational drugs?',
  'Occupation and physical activity level?',
  'Dietary habits?',
  'Sleep quality and duration?',
  'Any recent travel or exposures?',
  'Are you pregnant or planning pregnancy? (if applicable)',
  'Have you tried any treatments so far?',
  'What makes it better or worse?',
  'Any pain? Where and what type?',
  'Do symptoms affect daily activities?',
  'Goals for the visit?',
  'Anything else you want the doctor to know?'
];

interface Session { patientId: string; qas: { question: string; answer?: string }[]; index: number }

const sessions = new Map<string, Session>();

export class MockOrchestrator implements AIOrchestrator {
  async startSession({ patientId }: { patientId: string }) {
    const sessionId = randomUUID();
    sessions.set(sessionId, { patientId, qas: SKELETON_QUESTIONS.map(q => ({ question: q })), index: 0 });
    return { sessionId, next: SKELETON_QUESTIONS[0] };
  }

  async ask({ sessionId, message }: { sessionId: string; message: string }) {
    const s = sessions.get(sessionId);
    if (!s) throw new Error('session not found');
    const i = s.index;
    if (i < s.qas.length) s.qas[i].answer = message;
    const nextIndex = Math.min(i + 1, s.qas.length - 1);
    s.index = nextIndex;
    const done = i + 1 >= s.qas.length;
    const progress = Math.round(((i + 1) / s.qas.length) * 100);
    return { next: done ? 'No further questions. You can complete the intake.' : s.qas[nextIndex].question, progress };
  }

  async getSummary({ sessionId }: { sessionId: string }) {
    const s = sessions.get(sessionId);
    if (!s) throw new Error('session not found');
    const textSummary = s.qas
      .filter(qa => qa.answer && qa.answer.trim() !== '')
      .map(qa => `Q: ${qa.question}\nA: ${qa.answer}`)
      .join('\n');

    const fhir: ClinicalImpression = {
      resourceType: 'ClinicalImpression',
      id: sessionId,
      status: 'in-progress',
      subject: { reference: `Patient/${s.patientId}` },
      date: new Date().toISOString(),
      summary: textSummary.slice(0, 3000),
      finding: s.qas
        .filter(qa => (qa.answer || '').toLowerCase().includes('pain'))
        .map(qa => ({ itemCodeableConcept: { text: 'pain' }, basis: qa.answer }))
    };

    return { fhir };
  }

  async complete({ sessionId }: { sessionId: string }) {
    // No-op in mock. Real impl will persist via repository from route handler.
    return { fhirId: sessionId };
  }
}
