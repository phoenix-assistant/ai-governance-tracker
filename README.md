# AI Governance Tracker

## One-Line Pitch
Bloomberg Terminal for AI safety — real-time dashboard tracking safety team sizes, compute allocations, and researcher movements at major AI labs.

---

## Problem

**Who:** AI safety researchers, policy analysts, journalists, institutional investors, government regulators

**Pain Level:** HIGH — Currently no centralized source for AI governance metrics. Information is scattered across LinkedIn, Twitter, press releases, and insider networks.

**Quantification:**
- 50+ AI safety orgs and labs worldwide need to track each other
- $100B+ in AI investments lack standardized safety metrics
- EU AI Act, US Executive Order 14110 creating regulatory demand
- Journalists spend 10-20 hours per story piecing together org charts
- No "Glassdoor for AI safety" exists

**Current Workarounds:**
- Manual LinkedIn stalking
- Twitter monitoring
- Private Slack channels (Alignment Forum, AI safety community)
- Word of mouth at conferences

---

## Solution

**What:** Public dashboard aggregating:
- Safety team headcount by company (OpenAI, Anthropic, DeepMind, Meta AI, xAI, etc.)
- Compute allocation to safety vs. capabilities (proxy metrics from papers, API pricing)
- Key personnel movements (departures, hirings, promotions)
- Policy document changes (RSPs, safety commitments)
- Incident timeline (safety team dissolutions, whistleblowers, leaked memos)

**How:**
1. **Automated Data Collection:** LinkedIn scraping, press release monitoring, SEC filings, arXiv author affiliations
2. **Community Contributions:** Verified anonymous tips, researcher self-reporting
3. **Expert Verification:** Advisory board of former lab employees
4. **API Access:** Structured data for researchers and journalists

---

## Why Now

1. **Regulatory Pressure:** EU AI Act (2024), US AI Executive Order creating demand for transparency metrics
2. **Safety Team Turmoil:** OpenAI superalignment team dissolution (May 2024), Anthropic RSP team changes — public wants accountability
3. **Investor Scrutiny:** ESG funds asking "how do we evaluate AI safety commitment?"
4. **Talent Market Shift:** Safety researchers choosing employers based on commitment — need signal
5. **Media Appetite:** Every major AI story now includes safety angle, journalists need data

---

## Market Landscape

**TAM:** $2B (AI industry intelligence + ESG data + policy research)
**SAM:** $200M (AI-specific governance/safety intelligence)
**SOM:** $20M (first-mover in AI safety metrics niche)

### Competitors & Gaps

| Competitor | What They Do | Gap |
|------------|--------------|-----|
| **CB Insights** | AI market intelligence | No safety-specific metrics |
| **Epoch AI** | Compute trends, model tracking | Limited org governance data |
| **AI Index (Stanford HAI)** | Annual reports | Too slow, not real-time |
| **Glassdoor** | Company reviews | No AI safety focus |
| **Revelio Labs** | Workforce analytics | Generic, not AI-specific |
| **Import AI Newsletter** | Weekly AI news | Not structured data |

**No one** provides real-time, structured, queryable AI safety governance data.

---

## Competitive Advantages

1. **First-Mover + Network Effects:** First comprehensive database = researchers contribute here first
2. **Community Trust:** Open methodology, advisory board of safety researchers builds credibility
3. **Data Moat:** Historical data compounds — tracking since 2024 is unreplicable by 2026
4. **API Lock-in:** Researchers cite our data → academic papers create permanent references
5. **Regulatory Relationships:** Become the source governments cite → defensible position

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Data Sources                           │
├──────────┬──────────┬──────────┬──────────┬────────────────┤
│ LinkedIn │ arXiv    │ SEC/     │ Press    │ Community      │
│ Scraper  │ Authors  │ Filings  │ Releases │ Tips           │
└────┬─────┴────┬─────┴────┬─────┴────┬─────┴───────┬────────┘
     │          │          │          │             │
     ▼          ▼          ▼          ▼             ▼
┌─────────────────────────────────────────────────────────────┐
│              Ingestion Pipeline (Temporal + Airflow)        │
│         - Deduplication - Entity Resolution - NER           │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                  Core Database (Postgres + TimescaleDB)     │
│    - Organizations  - People  - Events  - Metrics          │
└─────────────────────────┬───────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
    ┌──────────┐   ┌──────────┐   ┌──────────┐
    │ Public   │   │ API      │   │ Alert    │
    │ Dashboard│   │ (GraphQL)│   │ System   │
    │ (Next.js)│   │          │   │ (Email)  │
    └──────────┘   └──────────┘   └──────────┘
```

**Stack:**
- **Frontend:** Next.js, D3.js for visualizations
- **Backend:** Python (FastAPI), Temporal for workflows
- **Database:** Postgres + TimescaleDB for time-series
- **ML:** spaCy/Hugging Face for NER, entity resolution
- **Infrastructure:** Vercel + Railway, or fly.io

---

## Build Plan

### Phase 1: MVP (Months 1-3)
- Track top 10 AI labs (OpenAI, Anthropic, DeepMind, Meta, xAI, Mistral, Cohere, AI2, Inflection, Character)
- Manual data collection + basic LinkedIn monitoring
- Static dashboard with monthly updates
- Launch with historical dataset back to 2022
- **Goal:** 1,000 monthly visitors, 50 newsletter subscribers

### Phase 2: Scale (Months 4-8)
- Automated ingestion pipeline
- Real-time alerts for key movements
- API access (beta)
- Community contribution system
- Expand to 50+ organizations
- **Goal:** 10,000 MAU, 20 paying API customers

### Phase 3: Moat (Months 9-18)
- Verified researcher profiles (opt-in)
- Predictive analytics (departure risk scores)
- Government/regulatory partnerships
- Integration with ESG data providers
- **Goal:** $1M ARR, cited in regulatory proceedings

---

## Risks & Challenges

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **LinkedIn blocks scraping** | HIGH | HIGH | Diversify sources, use official APIs where available, community contributions |
| **Labs threaten legal action** | MEDIUM | HIGH | Stick to public data, get media law counsel, operate transparently |
| **Data quality issues** | HIGH | MEDIUM | Expert verification board, clear sourcing, correction process |
| **Community doesn't contribute** | MEDIUM | MEDIUM | Gamification, researcher incentives, academic partnerships |
| **Bigger player copies us** | MEDIUM | LOW | Speed + community trust = defensible |
| **Safety community backlash** | LOW | HIGH | Advisory board, open methodology, researcher-first design |

---

## Monetization

### Revenue Streams

1. **API Access:** $500-2,000/month for researchers, journalists, investors
2. **Enterprise Dashboard:** $5,000-20,000/year for policy orgs, investment firms
3. **Custom Reports:** $2,000-10,000 per report for media, regulators
4. **Sponsored Research:** $10,000-50,000 from foundations (Open Philanthropy, etc.)

### Path to $1M ARR

| Segment | Customers | ACV | Revenue |
|---------|-----------|-----|---------|
| Enterprise (investors, policy orgs) | 25 | $15,000 | $375,000 |
| API (researchers, journalists) | 200 | $1,500 | $300,000 |
| Custom Reports | 30 | $5,000 | $150,000 |
| Foundation Grants | 3 | $50,000 | $150,000 |
| **Total** | | | **$975,000** |

**Customer Math:**
- ~500 AI-focused institutional investors globally → 5% conversion = 25 enterprise
- ~2,000 AI safety researchers → 10% need API = 200 API customers
- Foundation funding for public goods is abundant in AI safety

---

## Verdict

### 🟢 BUILD

**Reasoning:**
1. **Clear unmet need** — No one does this, everyone wants it
2. **Timing is perfect** — Post-OpenAI drama, regulatory pressure, investor demand
3. **Data compounds** — Historical tracking creates unreplicable moat
4. **Multiple revenue streams** — Not dependent on single customer type
5. **Mission-aligned** — Transparency benefits everyone, feels good to build
6. **Reasonable MVP scope** — Can ship v1 with manual curation in 4-6 weeks

**Key Success Factor:** Must build trust with safety research community early. Advisory board of respected researchers is critical.

**First Step:** Compile historical dataset (2022-present) for top 10 labs, ship static dashboard, gauge interest.
