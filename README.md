# AI Governance Tracker

**Bloomberg Terminal for AI Safety** — Real-time dashboard tracking safety team sizes, compute allocations, and researcher movements at major AI labs.

[![CI](https://github.com/phoenix-assistant/ai-governance-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/phoenix-assistant/ai-governance-tracker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Overview

AI Governance Tracker provides structured, queryable data on AI lab governance metrics that are currently scattered across LinkedIn, Twitter, press releases, and insider networks.

**Who is this for?**
- AI safety researchers
- Policy analysts  
- Journalists covering AI
- Institutional investors
- Government regulators

## Features

- 📊 **Organization Profiles** — Headcount, leadership, funding, compute metrics
- 👥 **Personnel Tracking** — Key hires, departures, promotions in safety/alignment
- 📈 **Headcount Trends** — Historical tracking of safety vs capabilities teams
- 🚨 **Incident Timeline** — Safety team changes, whistleblowers, policy updates
- 🔔 **Alert System** — Email/webhook notifications for significant events
- 🔌 **REST API** — Structured data for researchers and journalists

## Screenshots

*Coming soon*

## Quick Start

### Prerequisites

- Node.js 20+
- Python 3.11+
- PostgreSQL 16+
- Docker (optional, for containerized setup)

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/phoenix-assistant/ai-governance-tracker.git
cd ai-governance-tracker

# Copy environment file
cp .env.example .env

# Start all services
docker-compose up -d

# Run database migrations
docker-compose exec api alembic upgrade head

# Seed initial data
docker-compose exec api python -m app.seed
```

Access the dashboard at http://localhost:3000

### Option 2: Local Development

**1. Set up the database**

```bash
# Create PostgreSQL database
createdb ai_governance

# Or using Docker
docker run -d \
  --name ai-governance-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ai_governance \
  -p 5432:5432 \
  postgres:16-alpine
```

**2. Set up the API**

```bash
cd packages/api

# Create virtual environment
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows

# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Seed data
python -m app.seed

# Start the API server
uvicorn app.main:app --reload
```

**3. Set up the frontend**

```bash
cd packages/web

# Install dependencies
npm install

# Start the development server
npm run dev
```

## Project Structure

```
ai-governance-tracker/
├── packages/
│   ├── api/            # FastAPI backend
│   │   ├── app/
│   │   │   ├── models/     # SQLAlchemy models
│   │   │   ├── routers/    # API endpoints
│   │   │   ├── schemas/    # Pydantic schemas
│   │   │   └── main.py     # FastAPI app
│   │   ├── alembic/        # Database migrations
│   │   └── tests/          # API tests
│   │
│   ├── web/            # Next.js frontend
│   │   └── src/
│   │       ├── app/        # App router pages
│   │       ├── components/ # React components
│   │       └── lib/        # Utilities
│   │
│   ├── collector/      # Data collection scripts
│   │   └── collector/
│   │       └── sources/    # RSS, LinkedIn, etc.
│   │
│   └── shared/         # Shared TypeScript types
│
├── data/
│   └── seed/           # Initial seed data (JSON)
│
├── docker-compose.yml
└── README.md
```

## API Reference

Base URL: `http://localhost:8000/api/v1`

### Dashboard

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/dashboard/metrics` | GET | Key metrics (totals, trends) |

### Organizations

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/organizations` | GET | List all organizations |
| `/organizations/{slug}` | GET | Get organization details |
| `/organizations` | POST | Create organization |
| `/organizations/{slug}` | PATCH | Update organization |

### People

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/people` | GET | List people (filter by notable, tag, org) |
| `/people/{slug}` | GET | Get person details |
| `/people` | POST | Create person |
| `/people/{slug}` | PATCH | Update person |

### Events

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/events` | GET | List events (filter by type, org, date) |
| `/events/timeline` | GET | Get timeline view |
| `/events/{id}` | GET | Get event details |
| `/events` | POST | Create event |

### Alerts

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/alerts` | GET | List alerts |
| `/alerts/subscriptions` | GET | List subscriptions |
| `/alerts/subscriptions` | POST | Create subscription |

Full OpenAPI documentation available at `/docs` when running the API.

## Data Model

### Organization
- Basic info (name, founded, HQ, website)
- Funding (rounds, investors, valuation)
- Headcount (total, safety, capabilities)
- Compute estimates

### Person
- Profile info (name, bio, social links)
- Current position
- Employment history
- Tags (alignment, capabilities, policy, etc.)

### Event
- Type (hire, departure, funding, incident, etc.)
- Date and significance score (1-10)
- Related organizations and people
- Source URL and verification status

## Tracked Organizations (Initial 10)

1. **OpenAI** — GPT, ChatGPT
2. **Anthropic** — Claude
3. **Google DeepMind** — Gemini, AlphaFold
4. **Meta AI** — Llama
5. **Microsoft AI** — Copilot, Azure AI
6. **xAI** — Grok
7. **Mistral AI** — Open models
8. **Cohere** — Enterprise LLMs
9. **Amazon AI** — Bedrock, Titan
10. **Inflection** — Pi

## Contributing

Contributions are welcome! Please read our [Contributing Guidelines](CONTRIBUTING.md) first.

### Adding Data

1. Organizations, people, and events can be added via the API
2. For bulk updates, modify files in `data/seed/` and re-run the seed script
3. Community contributions welcome via PR

### Development

```bash
# Run tests
npm test                    # Frontend tests
cd packages/api && pytest   # API tests

# Linting
npm run lint
cd packages/api && ruff check .

# Format
npm run format
cd packages/api && black .
```

## Roadmap

- [ ] LinkedIn scraper automation
- [ ] Press release monitoring (RSS)
- [ ] Email digest notifications
- [ ] Historical headcount charts
- [ ] API rate limiting and authentication
- [ ] Public hosted version
- [ ] GraphQL API
- [ ] Mobile app

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Inspired by the need for transparency in AI governance
- Built for the AI safety research community
- Data sourced from public records, press releases, and community contributions

---

**Disclaimer:** This tool aggregates publicly available information. We strive for accuracy but cannot guarantee completeness. Please verify important data from primary sources.
