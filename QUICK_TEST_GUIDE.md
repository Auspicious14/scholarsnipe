# Quick Test Guide - ScholarSniper

## ✅ System Status

**Backend**: Running on http://localhost:4002  
**Frontend**: Running on http://localhost:3000  
**Database**: Has 458+ Engineering scholarships + 1 Computer Science scholarship

---

## 🎯 Step-by-Step Testing

### Step 1: Create a User Profile

1. Open http://localhost:3000 in your browser
2. Fill out the "Student Intel Profile" form:
   - **Full Name**: Test User
   - **Email**: test@example.com
   - **Country**: USA (or any country)
   - **Target GPA**: 3.5
   - **Primary Field of Study**: **Engineering** (recommended - we have 458 scholarships)
   - **Education Level**: Undergrad
3. Click **"Initialize Sniper"**

**Expected Result**:

- Form disappears
- "Radar Feed" section appears
- You should see "0 targets identified" initially

---

### Step 2: Load Existing Opportunities

Since we already have scholarships in the database from previous scrapes, click **"Refresh Radar"**

**Expected Result**:

- Engineering scholarships should appear immediately
- Each card shows:
  - Title
  - Match score (percentage)
  - Fit, Risk, Reward breakdown
  - "Details" and "Engage" buttons

---

### Step 3: Trigger a New Scrape (Optional)

Click **"Live Scrape Scan"**

**Expected Result**:

- Button changes to "Engaging Web..."
- Progress bar appears
- "Infiltrating Web..." status
- New opportunities stream in real-time
- Backend logs show:
  ```
  [CrawlerService] COMMENCING DEEP RECONNAISSANCE FOR [Engineering]...
  [CrawlerService] ACQUIRED 458 TARGETS FROM PRIMARY.
  [CrawlerService] Notifying X users about: [Scholarship Title]
  ```

---

### Step 4: Test Details Expansion

Click **"Details"** on any opportunity card

**Expected Result**:

- Card expands
- Shows "Mission Requirements"
- Shows allowed countries and deadline
- Shows "INTELLIGENCE VERDICT: ELIGIBLE" or "BORDERLINE"
- If borderline, shows reasons

---

### Step 5: Test Beast Mode (Advanced)

To trigger Beast Mode, you need an opportunity with:

- `finalScore > 90`
- `urgencyScore > 80`

**How to test**:

1. Look for scholarships with:
   - High reward value ($10,000+)
   - Exact major match (Engineering)
   - Recent deadline (within 7 days)
2. If Beast Mode triggers, you'll see:
   - Red modal overlay
   - "BEAST MODE DETECTED" message
   - Skull icon
   - "Engage Target" button

---

## 🐛 Troubleshooting

### Issue: No opportunities appear after "Refresh Radar"

**Cause**: User's field of study doesn't match any scholarships

**Solution**:

- Try creating a new profile with "Engineering" as field of study
- Or click "Purge Data" and trigger a fresh scrape

---

### Issue: Opportunities appear but all show low scores

**Cause**: Field of study mismatch (e.g., Biology user seeing Engineering scholarships)

**Expected Behavior**:

- Mismatched opportunities should be marked "BORDERLINE"
- Or not appear at all if completely INELIGIBLE

---

### Issue: Scraping takes a long time

**Cause**: Scraping 458 scholarships from scholarships.com

**Expected**:

- Takes 30-60 seconds
- Progress bar shows current status
- Opportunities appear as they're processed

---

## 📊 What to Look For

### ✅ Good Signs:

- Opportunities appear in feed
- Scores are displayed (0-100)
- "ELIGIBLE" or "BORDERLINE" verdicts
- Details expansion works
- Real-time progress updates during scraping

### ❌ Red Flags:

- No opportunities after "Refresh Radar" with Engineering profile
- Console errors in browser
- Backend errors in terminal
- Scores showing as NaN or 0

---

## 🎓 Demo Tips

### Best Demo Flow:

1. **Show precision**: Create Biology profile, scrape Engineering → no results (or borderline)
2. **Show accuracy**: Create Engineering profile, scrape Engineering → high scores
3. **Show real-time**: Open two browser windows, trigger scrape, watch both update
4. **Show explainability**: Click "Details" to show score breakdown

---

## 🔧 Quick Fixes

### Reset Everything:

```bash
# In frontend browser
1. Click "Purge Data"
2. Refresh page (F5)
3. Create new profile
4. Click "Refresh Radar" or "Live Scrape Scan"
```

### Check Backend Logs:

```bash
# In backend terminal, you should see:
[CrawlerService] Notifying X users about: [Title]
[CrawlerService] User [Name] ([Major]): ELIGIBLE, Score: 85
[CrawlerService] Notified X/Y users
```

### Check Frontend Console:

```bash
# In browser console (F12), you should see:
WebSocket connected
target_scored event received
```

---

## 🎯 Current Database State

As of now, the database contains:

- **458 Engineering scholarships** from scholarships.com
- **1 Computer Science scholarship** from mock secondary source
- All with `allowedMajors: ["Engineering"]` or `["Computer Science"]`
- All with `disciplineGroup: "ENGINEERING"` or `"CS_IT"`

**Recommendation**: Create a profile with **"Engineering"** as field of study to see the most results.

---

## ✅ Success Checklist

- [ ] Frontend loads without errors
- [ ] Can create user profile
- [ ] "Radar Feed" appears after profile creation
- [ ] "Refresh Radar" shows opportunities
- [ ] Scores are displayed correctly (not NaN)
- [ ] Can expand "Details" on cards
- [ ] "Live Scrape Scan" shows progress
- [ ] Real-time updates work

---

**You're ready to demo! 🎯**

If you encounter any issues, check the backend terminal for debug logs showing which users are being notified and why opportunities might be INELIGIBLE.
