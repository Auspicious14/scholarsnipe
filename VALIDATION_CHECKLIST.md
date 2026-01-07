# ScholarSniper Validation Checklist

## 🔍 Pre-Demo Validation

Use this checklist to ensure everything is working before your hackathon demo.

---

## ✅ Backend Validation

### 1. Server Running

```bash
cd scholarsnipe-be
yarn start:dev
```

**Expected Output:**

```
[Nest] INFO [NestFactory] Starting Nest application...
[Nest] INFO [InstanceLoader] AppModule dependencies initialized
[Nest] INFO [RoutesResolver] OpportunitiesController {/opportunities}
[Nest] INFO [NestApplication] Nest application successfully started
```

**Port:** `http://localhost:4002`

---

### 2. Database Schema

Check that SQLite database was created:

```bash
ls scholarsnipe-be/scholarsniper.sqlite
```

**Expected:** File exists

---

### 3. API Endpoints

#### Test Health

```bash
curl http://localhost:4002
```

**Expected:** `{"message":"ScholarSniper Backend Active"}`

#### Test Opportunities List

```bash
curl http://localhost:4002/opportunities
```

**Expected:** `[]` (empty array if no data) or list of opportunities

---

### 4. WebSocket Connection

Open browser console and run:

```javascript
const socket = io('http://localhost:4002');
socket.on('connect', () => console.log('Connected!'));
```

**Expected:** `Connected!` in console

---

## ✅ Frontend Validation

### 1. Server Running

```bash
cd scholarsnipe-fe
yarn dev
```

**Expected Output:**

```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

**Port:** `http://localhost:3000`

---

### 2. UI Loads

Open `http://localhost:3000` in browser

**Expected:**

- Black background with grid pattern
- "ScholarSniper" logo in nav
- "Target Locked. Scholarship secured." headline
- Profile form visible

---

### 3. Profile Creation

Fill out form:

- Full Name: "Test User"
- Email: "test@example.com"
- Country: "USA"
- Education Level: "Undergrad"
- Field of Study: "Computer Science"
- GPA: 3.5

Click "Lock Target Profile"

**Expected:**

- Form disappears
- "Radar Feed" section appears
- "0 targets identified" message

---

### 4. Scraping Test

Click "Live Scrape Scan" button

**Expected:**

- Button text changes to "Engaging Web..."
- Progress bar appears
- "Infiltrating Web..." status indicator
- Opportunities start appearing in feed
- Progress bar updates (e.g., "5 / 20 Targets Analyzed")
- After completion: "System Live" status

---

### 5. Opportunity Display

Check that each opportunity card shows:

- Title
- Description
- Match score (percentage)
- Fit, Risk, Reward breakdown
- "Details" and "Engage" buttons

---

### 6. Details Expansion

Click "Details" on any opportunity

**Expected:**

- Card expands
- Shows "Mission Requirements"
- Shows allowed countries and deadline
- Shows "INTELLIGENCE VERDICT: ELIGIBLE" or "BORDERLINE"
- If borderline, shows reasons

---

### 7. Beast Mode Test

To trigger Beast Mode, you need an opportunity with:

- `finalScore > 90`
- `urgencyScore > 80`

**Manual Test:**

1. Check if any current opportunities have these scores
2. If not, you may need to seed test data (see below)

**Expected:**

- Red modal overlay appears
- "BEAST MODE DETECTED" message
- Skull icon animating
- "Engage Target" button

---

## 🧪 Test Scenarios

### Scenario 1: Exact Major Match

**Setup:**

- User: Computer Science major
- Scrape: Computer Science scholarships

**Expected:**

- High eligibility scores (60-100)
- Verdict: ELIGIBLE
- No borderline warnings

---

### Scenario 2: Related Field Match

**Setup:**

- User: Computer Science major
- Opportunity: "STEM Scholarship" (discipline: CS_IT, major: ANY)

**Expected:**

- Medium eligibility score (30-50)
- Verdict: BORDERLINE
- Reason: "Indirect match (related field or general category)."

---

### Scenario 3: Wrong Major

**Setup:**

- User: Computer Science major
- Opportunity: "Nursing Excellence Award" (major: Nursing)

**Expected:**

- Should NOT appear in feed (filtered out as INELIGIBLE)

---

### Scenario 4: Country Restriction

**Setup:**

- User: Country = "Canada"
- Opportunity: allowedCountries = ["USA"]

**Expected:**

- Should NOT appear in feed
- Rejection reason: "Country 'Canada' is not in the allowed list."

---

### Scenario 5: High Urgency

**Setup:**

- Opportunity: deadline in 1 day

**Expected:**

- Urgency score: 100
- Higher final score
- Potentially triggers Beast Mode

---

## 🔧 Troubleshooting

### Issue: Backend won't start

**Check:**

```bash
cd scholarsnipe-be
rm -rf node_modules
yarn install
yarn start:dev
```

### Issue: Frontend shows "Connection refused"

**Check:**

- Backend is running on port 4002
- CORS is enabled in backend
- WebSocket connection URL is correct (`http://localhost:4002`)

### Issue: No opportunities appear after scraping

**Check:**

1. Browser console for errors
2. Backend logs for scraping errors
3. Network tab for WebSocket messages

**Debug:**

```bash
# In backend terminal, check for errors like:
# "404 detected for [URL]"
# "Primary infiltration failed"
```

### Issue: Scores are 0 or NaN

**Check:**

- Opportunity has valid deadline (not null)
- Opportunity has valid rewardValueUSD
- User profile is complete

### Issue: Beast Mode never triggers

**Solution:** Create test opportunity:

```typescript
// In backend, temporarily add to crawler.service.ts
const testBeastOpp = {
  title: 'URGENT: CS Excellence Award',
  rewardValue: 10000,
  deadline: new Date(Date.now() + 1000 * 3600 * 24), // 1 day
  fieldOfStudy: 'Computer Science',
  allowedCountries: ['ANY'],
  allowedMajors: ['Computer Science'],
  disciplineGroup: 'CS_IT',
  source: 'Test',
};
```

---

## 📊 Expected Behavior Summary

| Action                   | Expected Result                       |
| ------------------------ | ------------------------------------- |
| Create profile           | Feed appears, shows 0 targets         |
| Click "Live Scrape Scan" | Progress bar, opportunities stream in |
| Refresh Radar            | Same scores (deterministic)           |
| Click Details            | Card expands, shows verdict           |
| High-score opportunity   | Beast Mode modal appears              |
| Wrong major opportunity  | Does NOT appear in feed               |
| Purge Data               | Feed clears, count = 0                |

---

## 🎯 Demo Readiness Checklist

Before your demo:

- [ ] Backend running without errors
- [ ] Frontend running without errors
- [ ] Can create user profile
- [ ] Can trigger scrape
- [ ] Opportunities appear in feed
- [ ] Scores are displayed correctly
- [ ] Details expansion works
- [ ] Beast Mode can be triggered (or you have a plan to show it)
- [ ] Real-time updates work (WebSocket connected)
- [ ] No console errors in browser
- [ ] No errors in backend logs

---

## 🚨 Critical Pre-Demo Steps

1. **Clear old data:**

   ```bash
   # In frontend
   Click "Purge Data" button
   ```

2. **Test full flow:**
   - Create fresh user profile
   - Trigger scrape
   - Verify opportunities appear
   - Check at least one "Details" expansion

3. **Prepare fallback:**
   - If live scraping fails, have screenshots ready
   - Or use mock data (already in secondary source)

4. **Browser setup:**
   - Clear browser cache
   - Disable browser extensions that might interfere
   - Use Chrome/Firefox (best WebSocket support)

---

## ✅ You're Ready When...

- ✅ Backend starts without errors
- ✅ Frontend loads and looks good
- ✅ Profile creation works
- ✅ Scraping returns results
- ✅ Scores are displayed correctly
- ✅ Real-time updates work
- ✅ You can explain the "single source of truth" concept

---

**Good luck with your demo! 🎯**
