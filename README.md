# ScholarSniper - Real-Time Scholarship Intelligence Platform

## 🎯 Overview

ScholarSniper is a deterministic, backend-driven scholarship matching platform that eliminates false positives and ensures precision over volume. The system enforces a **single source of truth** architecture where all eligibility, filtering, and scoring logic resides exclusively in the backend.

## 🏗️ Architecture Principles

### 1. Single Source of Truth

All eligibility, filtering, and scoring logic lives in the NestJS backend (`EligibilityEngineService`). The frontend is a "dumb" rendering layer that displays pre-evaluated results.

### 2. Canonical Data Model

Scraped data is considered **untrusted** until normalized. All raw scholarship data must be transformed into the `CanonicalOpportunity` model via the `NormalizationService` before storage or evaluation.

### 3. Deterministic Scoring

Scoring is purely functional and deterministic. Given the same `User` profile and `Opportunity` data, the system will always produce identical results.

### 4. Explainability

Every match includes:

- **Verdict**: `ELIGIBLE`, `BORDERLINE`, or `INELIGIBLE`
- **Scores**: Breakdown of eligibility, urgency, and reward scores
- **Reasons**: Explicit rejection or borderline reasons

### 5. Precision Over Volume

The system prioritizes fewer, high-quality matches over a large number of false positives. Borderline matches are explicitly labeled rather than hidden.

---

## 📊 Data Flow

```
┌─────────────────┐
│  Web Scraping   │  (Puppeteer/Playwright)
│  (Untrusted)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Normalization   │  Transforms raw data → CanonicalOpportunity
│    Service      │  - Resolves vague labels (e.g., "STEM")
└────────┬────────┘  - Extracts exclusions
         │           - Assigns confidence score
         ▼
┌─────────────────┐
│   Database      │  Stores only CanonicalOpportunity entities
│  (TypeORM)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Eligibility    │  Two-stage evaluation:
│     Engine      │  1. Hard Filters (binary rejection)
└────────┬────────┘  2. Soft Matching (scored)
         │
         ▼
┌─────────────────┐
│  WebSocket      │  Streams evaluated results to frontend
│    Gateway      │  (target_scored events)
└─────────────────┘
```

---

## 🔍 Eligibility Engine

### Stage 1: Hard Filters (Binary Rejection)

The following conditions result in immediate `INELIGIBLE` verdict:

1. **Country Mismatch**
   - User's country not in `allowedCountries` (unless "ANY")
   - User's country in `excludedCountries`

2. **Education Level Mismatch**
   - User's level not in `allowedLevels` (unless "ANY")

3. **Major Exclusion**
   - User's major in `excludedMajors`

### Stage 2: Soft Matching (Scored)

If no hard filters fail, the system calculates three scores:

#### 1. Eligibility Score (0-100)

- **Exact major match**: +60 points
- **Discipline group match**: +40 points
- **Generic "ANY" major**: +30 points
- **Generic "ANY" discipline**: +10 points

Verdict:

- `ELIGIBLE`: eligibilityScore ≥ 40
- `BORDERLINE`: eligibilityScore < 40

#### 2. Urgency Score (0-100)

Based on deadline proximity:

- **≤ 2 days**: 100
- **≤ 7 days**: 80
- **≤ 14 days**: 60
- **≤ 30 days**: 40
- **> 30 days**: 20

#### 3. Reward Score (0-100)

Logarithmic scale based on USD value:

- $100 → 20
- $1,000 → 60
- $10,000 → 100

### Final Score Calculation

```typescript
finalScore = (eligibilityScore × 0.5) + (urgencyScore × 0.3) + (rewardScore × 0.2)
finalScore = finalScore × confidenceScore  // Penalize low-confidence data
```

**Weights:**

- Eligibility: 50%
- Urgency: 30%
- Reward: 20%

---

## 🔄 Normalization Service

The `NormalizationService` transforms raw scraped data into the canonical model:

### 1. Discipline Group Resolution

Maps vague labels to standardized groups:

- `CS_IT`: Computer Science, Software, IT
- `ENGINEERING`: All engineering fields
- `BIO_SCIENCES`: Biology, Biomedical
- `HEALTH`: Nursing, Medical, Health
- `ARTS`: Art, Design, Music
- `ANY`: Fallback for unclear data

### 2. Country Resolution

Extracts country restrictions from text:

- "U.S. citizen only" → `allowedCountries: ["USA"]`
- "Canadian citizen" → `allowedCountries: ["Canada"]`
- Default → `allowedCountries: ["ANY"]`

### 3. Major Resolution

- Explicit mentions → added to `allowedMajors`
- "No engineering" → added to `excludedMajors`
- Default → `allowedMajors: ["ANY"]`

### 4. Education Level Resolution

- "undergraduate", "bachelor" → `UG`
- "graduate", "master" → `PG`
- "phd", "doctoral" → `PHD`
- Default → `["UG"]`

### 5. Confidence Score

Based on data completeness:

- Base: 0.5
- Has title: +0.1
- Has reward value: +0.1
- Has deadline: +0.1
- Has source URL: +0.2
- **Max**: 1.0

---

## 🌐 API Endpoints

### `POST /opportunities/scrape`

Triggers a scraping job for a specific field of study.

**Request:**

```json
{
  "fieldOfStudy": "Computer Science"
}
```

**Response:**

```json
{
  "message": "Scrape sequence initiated for Computer Science."
}
```

### `GET /opportunities/feed/:userId`

Returns evaluated opportunities for a specific user, sorted by `finalScore`.

**Response:**

```json
[
  {
    "opportunity": {
      "id": "uuid",
      "title": "CS Excellence Award",
      "source": "Scholarships.com",
      "allowedCountries": ["ANY"],
      "allowedMajors": ["Computer Science"],
      "disciplineGroup": "CS_IT",
      "deadline": "2026-06-01T00:00:00.000Z",
      "rewardValueUSD": 5000,
      "confidenceScore": 0.9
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
]
```

### `POST /opportunities/purge`

Clears all opportunities and scores from the database.

---

## 🔌 WebSocket Events

### Client → Server

#### `identify`

Client identifies with their `userId` to receive personalized updates.

```typescript
socket.emit('identify', userId);
```

### Server → Client

#### `target_scored`

Emitted when a new opportunity is scored for the user.

```typescript
socket.on('target_scored', (scoredOpp) => {
  // scoredOpp contains { opportunity, match }
});
```

#### `scrape_progress`

Emitted during scraping to show progress.

```typescript
socket.on('scrape_progress', ({ current, total }) => {
  // Update progress bar
});
```

#### `scrape_complete`

Emitted when scraping finishes.

```typescript
socket.on('scrape_complete', () => {
  // Hide progress indicator
});
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL (or SQLite for development)
- npm or yarn

### Backend Setup

```bash
cd scholarsnipe-be
npm install

# Configure database in .env
# DATABASE_URL=postgresql://user:password@localhost:5432/scholarsniper

npm run start:dev
```

The backend runs on `http://localhost:4002`.

### Frontend Setup

```bash
cd scholarsnipe-fe
npm install
npm run dev
```

The frontend runs on `http://localhost:3000`.

---

## 🧪 Testing the System

1. **Create a user profile** via the frontend
2. **Trigger a scrape** using the "Live Scrape Scan" button
3. **Watch real-time updates** as opportunities are scored and streamed
4. **Verify determinism**: Refresh the feed - scores should remain identical

---

## 🛡️ Security & Integrity

### Why Backend-Only Logic?

1. **Eliminates source bias**: All users see the same scores for the same profile
2. **Prevents manipulation**: Clients cannot game the system
3. **Ensures consistency**: No frontend-backend drift
4. **Simplifies debugging**: Single place to fix scoring bugs

### Data Integrity

- All scraped data is normalized before storage
- Confidence scores penalize incomplete data
- Hard filters prevent obviously wrong matches
- Borderline matches are explicitly labeled

---

## 📈 Future Enhancements

- [ ] Machine learning for improved discipline classification
- [ ] User feedback loop (thumbs up/down on matches)
- [ ] Multi-source scraping orchestration
- [ ] Historical match analytics
- [ ] Email notifications for high-urgency matches
- [ ] Advanced filtering (GPA requirements, citizenship, etc.)

---

## 🏆 Hackathon Readiness

This architecture is optimized for demo clarity:

✅ **Explainable**: Every score has a clear breakdown  
✅ **Deterministic**: Same input → same output  
✅ **Real-time**: WebSocket streaming for live updates  
✅ **Precision-focused**: Quality over quantity  
✅ **Single source of truth**: No frontend logic confusion

---

## 📝 License

MIT

---

**Built with precision. Deployed with confidence. 🎯**
