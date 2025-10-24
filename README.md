# Intake Service (HonoJS + Txtai + Smolagents)

Clean-architecture microservice exposing AI intake endpoints and generating FHIR `ClinicalImpression` summaries.

## Endpoints
- **POST** `/intake/start` → `{ patientId }` → `{ sessionId, question }`
- **POST** `/intake/ask` → `{ sessionId, message }` → `{ next, progress }`
- **GET** `/intake/summary?sessionId=...` → returns FHIR ClinicalImpression (in-progress)
- **POST** `/intake/complete` → `{ sessionId, patientId }` → `{ clinicalImpressionId }` persisted to PostgreSQL
- **GET** `/intake/review/:id` → fetch stored summary

## Architecture
```
src/
  domain/              # FHIR entities
  application/         # use-cases and service orchestration
  infrastructure/      # db, ai adapters (mock, txtai, smolagents)
  routes/              # Hono endpoints (presentation)
```

## Run locally
1. Copy `.env.example` → `.env` and set `DATABASE_URL`.
2. Start Postgres and ensure the DB exists.
3. Install deps and run dev server:
```bash
npm i
npm run dev
```
Server listens on `PORT` (default 8080).

## Future integration
- Replace `MockOrchestrator` with adapters:
  - `TxtaiClient` for embeddings/search/summarization.
  - `SmolagentsClient` for adaptive questioning.
- Add audit logging and JWT auth middleware.
