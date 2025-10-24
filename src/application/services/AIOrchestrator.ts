export type QA = { question: string; answer?: string };

export interface AIOrchestrator {
  startSession(input: { patientId: string; contextHints?: string[] }): Promise<{ sessionId: string; next: string }>
  ask(input: { sessionId: string; message: string }): Promise<{ next: string; progress: number }>
  getSummary(input: { sessionId: string }): Promise<{ fhir: import('../../domain/fhir').ClinicalImpression }>
  complete(input: { sessionId: string }): Promise<{ fhirId: string }>
}
