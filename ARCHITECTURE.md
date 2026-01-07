# ScholarSniper Architecture: Single Source of Truth

This project has been refactored to enforce a deterministic, backend-driven architecture for scholarship matching and scoring.

## Core Principles

1.  **Single Source of Truth**: All eligibility, filtering, and scoring logic resides exclusively in the NestJS backend (`EligibilityEngineService`).
2.  **Canonical Model**: Scraped data is untrusted and normalized into a `CanonicalOpportunity` model before storage.
3.  **Deterministic Scoring**: Scoring is purely functional and deterministic based on the `User` profile and `CanonicalOpportunity` data.
4.  **Backend-Authoritative UI**: The frontend is a "dumb" rendering layer. It receives evaluated results and displays them without performing any local logic.
5.  **Explainability**: Every match result includes a verdict and explicit reasons for its status (e.g., why it's borderline).

## Data Flow

### 1. Infiltration (Scraping)

Scrapers extract raw data from scholarship portals. They are minimal and do not perform any filtering.

### 2. Normalization (`NormalizationService`)

Raw scraped data is transformed into the `CanonicalOpportunity` model.

- Resolves vague labels (e.g., "STEM") into `DisciplineGroup`.
- Extracts explicit exclusions and country restrictions.
- Assigns a `confidenceScore` based on data completeness.

### 3. Intelligence Evaluation (`EligibilityEngineService`)

Performs a two-stage evaluation:

- **Stage 1: Hard Filters**: Binary rejection for mismatched countries, education levels, or excluded majors.
- **Stage 2: Soft Matching**: Calculates scores for eligibility (fit), urgency (deadline), and reward value. Produces a `MatchResult`.

### 4. Real-time Uplink (`IntelligenceGateway`)

Results are streamed to the frontend via WebSockets.

- Client identifies with `userId` via the `identify` message.
- Backend pushes `target_scored` events containing evaluated data.

## API Response Structure

```json
{
  "opportunity": {
    "id": "uuid",
    "title": "...",
    "allowedCountries": ["USA", "Canada"],
    "allowedMajors": ["Computer Science"],
    "disciplineGroup": "CS_IT",
    "deadline": "2026-06-01",
    "rewardValueUSD": 5000,
    ...
  },
  "match": {
    "eligibilityVerdict": "ELIGIBLE",
    "finalScore": 85,
    "eligibilityScore": 90,
    "urgencyScore": 40,
    "rewardScore": 70,
    "reasons": []
  }
}
```

## Security & Integrity

By moving all logic to the backend, we eliminate source bias and prevent inconsistent matching results between different frontend sessions.
