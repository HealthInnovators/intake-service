export interface Reference { reference: string; display?: string }

export interface ClinicalImpressionFinding {
  itemCodeableConcept?: { text: string }
  basis?: string
}

export interface ClinicalImpression {
  resourceType: 'ClinicalImpression'
  id: string
  status: 'in-progress' | 'completed'
  description?: string
  subject: Reference
  date?: string
  summary?: string
  finding?: ClinicalImpressionFinding[]
  investigation?: Array<{ code: { text: string }, item?: Reference[] }>
  protocol?: string
  note?: Array<{ text: string }>
  meta?: { profile?: string[] }
}
