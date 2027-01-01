# BakaCodes

> One Place. Every Platform.

BakaCodes is a unified DSA intelligence and competitive programming platform that brings coding profiles, cross-platform problem discovery, conceptual problem similarity, explainable recommendations, and progress analytics into a single interface.

## Core Capabilities

- **Unified Profile Dashboard:** Connect public handles from supported platforms (Codeforces, LeetCode, AtCoder) without sharing passwords. Displays verified solved counts, ratings, recent submissions, and explicit data freshness (`LIVE`, `CACHED`, `STALE`, `UNAVAILABLE`).
- **Cross-Platform Problem Discovery:** Search and filter a curated catalog of DSA and competitive programming problems by platform, difficulty, topic, data structure, and rating, with direct links to original problem statements.
- **Conceptual Similarity Engine:** Deterministic multi-factor matching across algorithms, problem-solving techniques, data structures, topics, difficulty, and expected complexity—with explicit reasons for every match.
- **Explainable Recommendations:** Rule-based next-problem recommendations derived from verified solved volume, recent accepted activity, and topic coverage gaps.
- **Progress Analytics:** Platform comparison, historical contest rating progression (where exposed by platform APIs), recent submission timelines, and topic coverage.

## Architecture

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts (`frontend/`) — deployed on **Cloudflare Pages**
- **Backend:** Hono on **Cloudflare Workers** (`backend/`)
- **Database:** **Cloudflare D1** (`backend/src/database/migrations/`)
- **Shared Contracts:** TypeScript types, platform capability registry, Zod schemas, and seed catalog (`shared/`)

### Platform Integration Registry

| Platform | Status | Method |
| --- | --- | --- |
| Codeforces | Supported | Official public REST API (`user.info`, `user.rating`, `user.status`) |
| LeetCode | Supported | Public GraphQL endpoint (`matchedUser`, `userContestRanking`, `recentAcSubmissionList`) |
| AtCoder | Supported | Public Kenkoooo AtCoder Problems API (`ac_rank`, `user/submissions`) |
| CodeChef / GeeksforGeeks / HackerRank | Unsupported | No free, unauthenticated public API available |

## Local Development

### Prerequisites

- Node.js >= 20
- npm

### Setup & Run

```powershell
# 1. Install workspace dependencies
npm install

# 2. Apply local D1 database migrations
npm run db:migrate:local --workspace=backend

# 3. Start the Cloudflare Worker API locally (http://127.0.0.1:8787)
npm run dev:backend

# 4. In a separate terminal, start the frontend dev server (http://localhost:5173)
npm run dev
```

### Validation & Build

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

## Deployment (Cloudflare Free Tier)

- **Worker API:** Configure `database_id` in `backend/wrangler.toml`, apply remote D1 migrations (`npx wrangler d1 migrations apply bakacodes-db --remote --config backend/wrangler.toml`), and deploy with `npx wrangler deploy --config backend/wrangler.toml`.
- **Pages Frontend:** Build command `npm run build --workspace=frontend`, output directory `frontend/dist`, and `VITE_API_BASE_URL` pointing to your deployed Worker URL.
- **Public Write Security Gate:** In `ENVIRONMENT = "production"`, profile write endpoints (`POST`, `DELETE`) are restricted (`403 WRITE_ACCESS_RESTRICTED`) until user authentication or an owner `WRITE_ACCESS_TOKEN` secret is configured.

## License

Copyright (c) 2027 Sudeep Kushwaha. All Rights Reserved. See [LICENSE](LICENSE) for full terms.
