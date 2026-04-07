# SWARM AI Lead Engine — Code Structure Audit
**Generated:** 2026-04-07
**Total backend TS:** 8,977 lines across 57 files
**Total frontend TS/TSX:** 3,492 lines across 27 files

---

## 1. BACKEND FILE TREE (`src/`)

```
src/
├── server.ts                          (107L) ✅ ACTIVE
├── types/
│   └── index.ts                       (144L) ✅ ACTIVE
├── config/
│   ├── constants.ts                    (80L) ✅ ACTIVE
│   ├── env.ts                          (59L) ✅ ACTIVE
│   ├── prisma.ts                       (18L) ✅ ACTIVE
│   └── redis.ts                        (~8L) ✅ ACTIVE
├── middleware/
│   ├── auth.ts                         (31L) ✅ ACTIVE
│   ├── errorHandler.ts                 (54L) ✅ ACTIVE
│   ├── logging.ts                      (27L) ✅ ACTIVE
│   └── rateLimiter.ts                  (26L) ✅ ACTIVE
├── routes/
│   ├── index.ts                        (33L) ✅ ACTIVE — mounts all routers
│   ├── auth.routes.ts                  (~12L) ✅ ACTIVE
│   ├── leads.routes.ts                 (24L) ✅ ACTIVE
│   ├── pipeline.routes.ts              (16L) ✅ ACTIVE
│   ├── dashboard.routes.ts             (22L) ✅ ACTIVE
│   ├── parsers.routes.ts               (~10L) ✅ ACTIVE
│   ├── scoring.routes.ts               (~10L) ✅ ACTIVE
│   ├── settings.routes.ts              (20L) ✅ ACTIVE
│   └── content.routes.ts               (24L) ✅ ACTIVE
├── controllers/
│   ├── auth.controller.ts              (86L) ✅ ACTIVE
│   ├── leads.controller.ts            (223L) ✅ ACTIVE
│   ├── pipeline.controller.ts         (145L) ✅ ACTIVE
│   ├── dashboard.controller.ts        (241L) ✅ ACTIVE (OLD dashboard, pre-M6)
│   ├── parsers.controller.ts           (66L) ✅ ACTIVE — triggers BullMQ jobs
│   ├── scoring.controller.ts          (140L) ✅ ACTIVE — but uses OLD scorer
│   ├── settings.controller.ts         (245L) ✅ ACTIVE
│   └── content.controller.ts          (190L) ✅ ACTIVE
├── parsers/                            ← M1: REAL Threads parser lives here
│   ├── threads.parser.ts              (797L) ⚠️  ACTIVE — selectors unknown validity (2026-Q2)
│   ├── stealth.engine.ts              (256L) ✅ ACTIVE
│   └── antidetect.ts                  (348L) ✅ ACTIVE
├── jobs/
│   ├── index.ts                        (18L) ✅ ACTIVE — starts 2 workers
│   ├── parseLeads.job.ts              (277L) ⚠️  ACTIVE — has ActivityType bug (see §4)
│   ├── scoreLeads.job.ts              (118L) ❌ WIRING BUG — calls old scorer, not M5
│   └── schedule.engine.ts             (439L) ✅ ACTIVE — human-like work hours cron
├── services/
│   ├── scheduler.ts                   (146L) ✅ ACTIVE — cron job runner
│   ├── ai/
│   │   ├── scorer.ts                   (60L) ⚠️  LEGACY — single Haiku call, superseded by M5
│   │   └── generator.ts                (83L) ✅ ACTIVE — content/post generation
│   ├── parsers/
│   │   ├── deduplicator.ts             (52L) ✅ ACTIVE
│   │   ├── linkedin.parser.ts          (42L) ❌ STUB — returns [] with "not implemented"
│   │   ├── telegram.parser.ts          (42L) ❌ STUB — returns [] with "not implemented"
│   │   ├── web.parser.ts               (34L) ❌ STUB — returns [] with "not implemented"
│   │   └── threads.parser.ts           (88L) ❌ LEGACY/DEAD — old stub, superseded by parsers/threads.parser.ts (797L)
│   └── notifications/
│       └── notifier.ts                (106L) ✅ ACTIVE
├── bots/
│   └── telegram.reporter.ts           (435L) ✅ ACTIVE — alerts + high-score notifications
├── m5-scoring/                         ← M5: Full pipeline — WRITTEN but NOT WIRED
│   ├── scoring.types.ts               (194L) ✅ ACTIVE (types)
│   ├── haiku.pass1.ts                 (179L) ✅ WRITTEN — never called by any job
│   ├── haiku.pass2.ts                 (165L) ✅ WRITTEN — never called by any job
│   ├── sonnet.finalizer.ts            (239L) ✅ WRITTEN — never called by any job
│   ├── scoring.controller.ts          (271L) ✅ WRITTEN — orchestrates pass1→pass2→sonnet
│   ├── scoring.service.ts             (406L) ✅ WRITTEN — queue + EventEmitter wrapper
│   └── scoring.integration.ts         (331L) ✅ WRITTEN — M4→M5 bridge — NOT IMPORTED ANYWHERE
├── m6-dashboard/                       ← M6: Dashboard backend — WRITTEN, WIRED, not tested
│   ├── dashboard.types.ts             (195L) ✅ ACTIVE
│   ├── dashboard.controller.ts        (164L) ✅ ACTIVE
│   ├── leads.repository.ts            (390L) ✅ ACTIVE
│   ├── analytics.service.ts           (331L) ✅ ACTIVE
│   ├── api/
│   │   ├── leads.route.ts              (55L) ✅ ACTIVE — mounted at /api/v1/m6/leads
│   │   └── analytics.route.ts          (41L) ✅ ACTIVE — mounted at /api/v1/m6/analytics
│   └── websocket/
│       ├── leads.gateway.ts           (104L) ✅ ACTIVE — WS broadcasts on scored/status events
│       └── metrics.gateway.ts          (93L) ✅ ACTIVE — 30s metrics broadcast
├── websocket/
│   ├── index.ts                        (82L) ✅ ACTIVE
│   └── events.ts                      (113L) ✅ ACTIVE
├── validators/
│   └── schemas.ts                     (137L) ✅ ACTIVE
└── utils/
    └── responses.ts                    (76L) ✅ ACTIVE
```

---

## 2. FRONTEND FILE TREE (`SWARM-frontend/src/`)

```
src/
├── main.tsx                            (10L) ✅ ACTIVE
├── App.tsx                             (37L) ✅ ACTIVE
├── vite-env.d.ts                        (1L) ✅ ACTIVE
├── types/
│   └── index.ts                       (153L) ✅ ACTIVE — includes M5 fields
├── lib/
│   ├── api.ts                         (172L) ✅ ACTIVE — M6 API client
│   ├── ws.ts                          (127L) ✅ ACTIVE — socket.io-client optional dep
│   └── utils.ts                         (6L) ✅ ACTIVE
├── data/
│   └── mockData.ts                     (83L) ⚠️  FALLBACK — used when API unreachable
├── store/
│   └── appStore.ts                     (82L) ✅ ACTIVE — Zustand store
├── hooks/
│   ├── useLeadData.ts                 (131L) ✅ ACTIVE — fetches /m6/leads, WS live updates
│   └── useAnalytics.ts               (101L) ✅ ACTIVE — fetches /m6/analytics
├── pages/
│   ├── Dashboard.tsx                  (137L) ✅ ACTIVE — uses useAnalytics + useLeadData
│   ├── Leads.tsx                      (292L) ✅ ACTIVE — uses useLeadData + LeadFilter
│   ├── LeadDetail.tsx                 (386L) ✅ ACTIVE — M5 breakdown view
│   ├── Pipeline.tsx                   (131L) ⚠️  ACTIVE — uses old /api/v1/pipeline, not M6
│   ├── Settings.tsx                   (379L) ✅ ACTIVE
│   └── Content.tsx                    (170L) ✅ ACTIVE
├── components/
│   ├── layout/
│   │   ├── Layout.tsx                  (17L) ✅ ACTIVE
│   │   ├── Sidebar.tsx                (124L) ✅ ACTIVE
│   │   └── Header.tsx                  (43L) ✅ ACTIVE
│   ├── dashboard/
│   │   ├── MetricsPanel.tsx           (148L) ✅ ACTIVE — M6 KPI cards
│   │   ├── FunnelChart.tsx             (82L) ✅ ACTIVE — M6 funnel
│   │   ├── LeadChart.tsx               (92L) ✅ ACTIVE
│   │   ├── MetricCard.tsx              (46L) ✅ ACTIVE
│   │   ├── ActivityFeed.tsx            (47L) ✅ ACTIVE
│   │   └── RecentLeads.tsx             (91L) ⚠️  ACTIVE — uses old Lead type, no M5 fields
│   └── leads/
│       ├── LeadCard.tsx               (198L) ✅ ACTIVE — M5 segment/buyerType display
│       └── LeadFilter.tsx             (206L) ✅ ACTIVE — filter panel
```

---

## 3. PRISMA SCHEMA (`prisma/`)

```
prisma/
├── schema.prisma                     (~160L)
└── seed.ts                            (exists)
```

**Models (6 total):**
| Model | Fields | Notes |
|---|---|---|
| Lead | id, name, company, position, avatar, platform, aiScore, status, email, phone, location, aiAnalysis, platformId, sourceUrl, lastActivity, createdAt, updatedAt | No `suggestedMessage` col — M5 stores it in LeadHistory.note |
| LeadHistory | id, leadId, action, note, createdAt | action is String (not enum) — M5 writes 'AIScored'/'SuggestedMessage' |
| Post | id, platform, content, status, publishTime, topic, audience, tone | Content generation |
| Activity | id, type (ActivityType), message, metadata (Json), createdAt | ❌ `ActivityType` enum missing `parser_error` |
| Settings | id (singleton), claudeKey, telegramToken, minScore, industries, platforms, etc. | |
| DailyMetric | id, date, platform, totalLeads, scoredLeads, conversions, etc. | Written by cron |

**ActivityType enum:**
```prisma
enum ActivityType {
  lead_scraped      ✅
  lead_scored       ✅
  post_generated    ✅
  status_changed    ✅
  parser_error      ❌ MISSING — causes P2009 runtime crash
}
```

**Migration status:** ❌ `prisma migrate dev` has never run. No `migrations/` folder exists.
**Prisma generate:** ❌ Client not generated against current schema.

---

## 4. DEAD CODE + STUBS REPORT

| File | Status | Reason |
|---|---|---|
| `src/services/parsers/threads.parser.ts` (88L) | ❌ DEAD | Old stub from pre-M4. Real parser is `src/parsers/threads.parser.ts` (797L). parseLeads.job imports the real one. |
| `src/services/parsers/linkedin.parser.ts` | ❌ STUB | `run()` returns `{ leads: [], error: 'not yet implemented' }` |
| `src/services/parsers/telegram.parser.ts` | ❌ STUB | Same — returns empty |
| `src/services/parsers/web.parser.ts` | ❌ STUB | Same — returns empty |
| `src/services/ai/scorer.ts` (60L) | ⚠️ LEGACY | Single Haiku call. Still used by `scoreLeads.job.ts`. Will be replaced by M5 wiring. |
| `src/m5-scoring/scoring.integration.ts` (331L) | ❌ WIRED NOWHERE | Contains `scoreThreadsLeads()` + `scoreLeadById()` — never imported by any job or controller |
| `src/m5-scoring/haiku.pass1.ts` | ❌ WIRED NOWHERE | Only imported by `scoring.controller.ts` (M5 internal), which itself is never called from jobs |
| `src/m5-scoring/haiku.pass2.ts` | ❌ WIRED NOWHERE | Same |
| `src/m5-scoring/sonnet.finalizer.ts` | ❌ WIRED NOWHERE | Same |
| `src/m5-scoring/scoring.service.ts` (406L) | ❌ WIRED NOWHERE | EventEmitter queue wrapper — never instantiated from jobs |
| `src/controllers/dashboard.controller.ts` (241L) | ⚠️ PARTIAL | Old pre-M6 dashboard. Still mounted at `/api/v1/dashboard`. M6 dashboard is at `/api/v1/m6/`. |
| `SWARM-frontend/src/pages/Pipeline.tsx` | ⚠️ PARTIAL | Calls `/api/v1/pipeline` (old route), not M6 leads API |
| `SWARM-frontend/src/components/dashboard/RecentLeads.tsx` | ⚠️ PARTIAL | Uses old Lead shape, no M5 segment/buyerType fields |

**Dead code to delete for Threads MVP:** `src/services/parsers/threads.parser.ts` (88L old stub only)

---

## 5. DEPENDENCY AUDIT

### Backend (`package.json`)
| Package | Version | Purpose | Status |
|---|---|---|---|
| `@anthropic-ai/sdk` | ^0.27.3 | Claude API | ✅ Used (scorer.ts + M5 pipeline) |
| `prisma` / `@prisma/client` | ^5.21.1 | ORM | ✅ Used — generate not run |
| `bullmq` | ^5.13.2 | Job queue | ✅ Used |
| `playwright` | ^1.48.0 | Browser automation | ✅ Used by threads.parser.ts |
| `express` | ^4.21.1 | HTTP server | ✅ Used |
| `socket.io` | ^4.8.0 | WebSocket | ✅ Used |
| `ioredis` | ^5.4.1 | Redis client | ✅ Used |
| `node-cron` | ^3.0.3 | Scheduler | ✅ Used |
| `date-fns` | ^4.1.0 | Date utils | ✅ Used in M6 analytics |
| `zod` | ^3.23.8 | Validation | ✅ Used |
| `bcryptjs` | ^2.4.3 | Password hashing | ✅ Used in auth |
| `jsonwebtoken` | ^9.0.2 | JWT auth | ✅ Used |
| `nodemailer` | ^6.9.15 | Email alerts | ✅ Used (optional) |

### Frontend (`package.json`)
| Package | Version | Purpose | Status |
|---|---|---|---|
| `react` | ^19.0.0 | UI | ✅ Used |
| `react-router-dom` | ^7.2.0 | Routing | ✅ Used |
| `zustand` | ^5.0.3 | State management | ✅ Used |
| `recharts` | ^2.15.1 | Charts | ✅ Used in FunnelChart/LeadChart |
| `socket.io-client` | ❌ NOT IN PACKAGE.JSON | WebSocket client | ❌ Missing — ws.ts uses dynamic import with fallback |
| `@google/genai` | ^1.29.0 | Google AI SDK | ❓ UNUSED — not referenced in any component |
| `motion` | ^12.23.24 | Framer Motion | ❓ Possibly unused in current components |
| `vite` | ^6.2.0 | Build tool | ✅ Used |
| `tailwindcss` | ^4.1.14 | CSS | ✅ Used |

---

## 6. CURRENT PIPELINE WIRING

```
HTTP TRIGGER
    │
    ▼
POST /api/v1/parsers/run
    │  parsers.controller.ts → parseQueue.add('parse-threads', { platform: 'Threads' })
    ▼
BullMQ: parse-leads queue
    │
    ▼
parseLeads.job.ts (createParseWorker)
    ├── 1. Schedule check (schedule.engine)
    ├── 2. Load Settings from DB
    ├── 3. new ThreadsParser({ keywords, ... }).run()
    │        └── returns { leads: RawLead[], posts: ThreadsPost[], stats }
    │                         ✅ RawLead[]        ❌ posts[] DISCARDED
    ├── 4. deduplicateLeads(rawLeads)
    ├── 5. prisma.lead.create() for each new lead
    ├── 6. prisma.activity.create({ type: 'lead_scraped' })
    │        ⚠️  ERROR PATH: type: 'parser_error' → P2009 crash
    └── 7. if (settings.autoScore) → scoreQueue.addBulk(savedIds)
                                           │
                                           ▼
                               BullMQ: score-leads queue
                                           │
                                           ▼
                               scoreLeads.job.ts (createScoreWorker)
                                   ├── prisma.lead.findUnique(leadId)
                                   ├── scoreLead(input, apiKey)  ← OLD scorer.ts
                                   │       └── single claude-haiku call
                                   │           returns { score: 0-10, analysis: string }
                                   │           ❌ NOT M5 pipeline
                                   ├── prisma.lead.update({ aiScore, aiAnalysis })
                                   ├── LeadHistory.create({ action: 'Scored', note: 'AI Score: X/10' })
                                   │       ❌ NOT M5 format ('AIScored' with full metadata)
                                   └── io.to('leads').emit('lead:scored', { leadId, score })


M5 PIPELINE (WRITTEN, NOT WIRED):
scoring.integration.ts::scoreThreadsLeads(posts, profileMap, savedLeadIds, apiKey)
    → NOT CALLED FROM ANYWHERE

scoring.integration.ts::scoreLeadById(leadId, apiKey)
    → NOT CALLED FROM ANYWHERE
    → Should replace scoreLead() in scoreLeads.job.ts

M6 DASHBOARD READ PATH:
GET /api/v1/m6/leads
    │
    ▼
leads.repository.ts::getLeads(filter)
    ├── prisma.lead.findMany() with history[]
    ├── parseM5Fields(history)
    │       └── looks for action='AIScored' in history
    │           ⚠️  With old scorer, action='Scored' → all M5 fields return null
    └── returns DashboardLead[]

GET /api/v1/m6/analytics/metrics
    │
    ▼
analytics.service.ts::getDashboardMetrics()
    ├── prisma.lead.count() by score range (Hot/Warm/Cold)  ✅
    ├── Activity.findMany({ type: 'lead_scored' }) for cost metrics
    │       ⚠️  Old scorer doesn't write costUsd to metadata → all cost = $0
    └── returns DashboardMetrics
```

---

## 7. N8N-READY API ENDPOINTS

All endpoints below are under `/api/v1/` and require `Authorization: Bearer <JWT>` header
(except `/auth/login` and `/health`).

### Auth
| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/login` | Get JWT — body: `{ email, password }` |
| POST | `/auth/refresh` | Refresh token |
| GET | `/auth/me` | Current user |

### Parser (N8N trigger: start parsing)
| Method | Path | Purpose | N8N ready? |
|---|---|---|---|
| **POST** | **`/parsers/run`** | **Queue parse job** — body: `{ platforms: ['Threads'], query?: string }` | ✅ YES |
| GET | `/parsers/status` | Queue stats (waiting/active/completed/failed) | ✅ YES |

### Scoring (N8N trigger: score a lead)
| Method | Path | Purpose | N8N ready? |
|---|---|---|---|
| **POST** | **`/scoring/trigger`** | **Queue score job** — body: `{ leadId }` or `{ leadIds: [] }` or `{ all: true }` | ✅ YES |
| GET | `/scoring/queue` | Leads waiting to be scored | ✅ YES |
| GET | `/scoring/results/:id` | Scoring details for a lead | ✅ YES |

### Leads (N8N trigger: read/update leads)
| Method | Path | Purpose | N8N ready? |
|---|---|---|---|
| **GET** | **`/leads`** | **List leads** — query: `?status=&platform=&page=&pageSize=` | ✅ YES |
| GET | `/leads/:id` | Single lead with full history | ✅ YES |
| PUT | `/leads/:id/status` | Update lead status — body: `{ status: 'Contacted' }` | ✅ YES |
| POST | `/leads/:id/history` | Add history note | ✅ YES |
| GET | `/leads/export/csv` | CSV export | ✅ YES |

### M6 Leads (enriched with M5 data)
| Method | Path | Purpose | N8N ready? |
|---|---|---|---|
| **GET** | **`/m6/leads`** | **Paginated leads with M5 fields** — query: `?segment=Hot&buyerType=investor&minScore=8` | ✅ YES |
| GET | `/m6/leads/:id` | Full lead detail with M5 breakdown | ✅ YES |
| GET | `/m6/leads/hot` | Top hot leads (score ≥ 8) | ✅ YES |
| POST | `/m6/leads/:id/contact` | Mark as contacted | ✅ YES |
| POST | `/m6/leads/:id/reply` | Mark as replied | ✅ YES |
| POST | `/m6/leads/:id/note` | Add note | ✅ YES |
| POST | `/m6/leads/:id/archive` | Archive lead | ✅ YES |
| GET | `/m6/leads/export/csv` | CSV export with M5 fields | ✅ YES |

### M6 Analytics
| Method | Path | Purpose | N8N ready? |
|---|---|---|---|
| GET | `/m6/analytics/metrics` | Dashboard KPIs | ✅ YES |
| GET | `/m6/analytics/funnel` | Conversion funnel | ✅ YES |
| GET | `/m6/analytics/trend?days=7` | Daily trend data | ✅ YES |
| GET | `/m6/analytics/segments` | Hot/Warm/Cold distribution | ✅ YES |
| GET | `/m6/analytics/cost` | AI cost breakdown | ✅ YES |

### Pipeline (Kanban stages)
| Method | Path | Purpose | N8N ready? |
|---|---|---|---|
| GET | `/pipeline` | Leads grouped by status | ✅ YES |
| PUT | `/pipeline/:leadId/advance` | Move lead to next stage | ✅ YES |

### NOT YET IMPLEMENTED (needed for M7)
| Method | Path | Purpose |
|---|---|---|
| ❌ | `POST /reply-thread/:id` | Send reply to Threads post |
| ❌ | `POST /qualify-lead/:id` | Explicit qualify action (use `/leads/:id/status` for now) |
| ❌ | `POST /outreach/:id` | Send Telegram/email message |

---

## 8. CRITICAL BLOCKING ISSUES (for first live test)

| # | Module | Issue | Severity | Fix (hrs) |
|---|---|---|---|---|
| 1 | INFRA | No `.env` file — server exits on startup | 🔴 CRITICAL | 0.5h |
| 2 | INFRA | `prisma generate` + `prisma migrate dev` never run — no DB tables | 🔴 CRITICAL | 0.5h |
| 3 | M4 (jobs) | `ActivityType` enum missing `parser_error` — worker crashes on any parse error | 🔴 CRITICAL | 0.25h |
| 4 | M5→jobs | `scoreLeads.job.ts` calls old `scorer.ts`, not M5 pipeline — 600L of scoring code never runs | 🔴 CRITICAL | 2h |
| 5 | M1→M5 | `parseLeads.job.ts` discards `posts[]` — post text/comments (primary intent signal) lost | 🟠 HIGH | 1.5h |
| 6 | M1 | Threads DOM selectors from 2025-Q4 — may be broken after Meta updates | 🟠 HIGH | 2-8h live debug |
| 7 | Frontend | `socket.io-client` not in package.json — WS silent fallback, no real-time updates | 🟡 MEDIUM | 0.1h |

---

## 9. RECOMMENDED FIX ORDER (path to first live test)

```
Step 1 (0.5h)  — Create .env file
                 EXIT: `npx ts-node src/server.ts` starts without process.exit()

Step 2 (0.5h)  — Add `parser_error` to ActivityType in schema.prisma
                 npx prisma generate
                 npx prisma migrate dev --name init
                 EXIT: DB has all tables, tsc --noEmit passes

Step 3 (2h)    — Wire M5 into scoreLeads.job.ts
                 Replace: import { scoreLead } from '../services/ai/scorer'
                 With:    import { scoreLeadById } from '../m5-scoring/scoring.integration'
                 Replace: scoreLead(input, apiKey) call
                 With:    scoreLeadById(leadId, apiKey)
                 EXIT: scored lead has LeadHistory.action='AIScored' with M5 format

Step 4 (1.5h)  — Pass posts[] through parseLeads.job.ts
                 After saving leads to DB, call scoreThreadsLeads(posts, profileMap, savedLeadIds, apiKey)
                 instead of (or before) queuing to BullMQ
                 EXIT: scored lead has suggestedMessage + painPoints populated from post text

Step 5 (2-8h)  — Live debug session: run ThreadsParser with real THREADS_USER/THREADS_PASS
                 Set THREADS_DEBUG=true in .env
                 Run: POST /api/v1/parsers/run { platforms: ['Threads'] }
                 Check data/debug/ for HTML snapshots if 0 posts returned
                 EXIT: >= 10 posts with non-empty post.text in DB
```

**Total time to first live test: 7–15 hours**

---

## 10. ENVIRONMENT VARIABLES REQUIRED

```env
# Required — server exits without these
ADMIN_EMAIL=admin@swarm.ai
ADMIN_PASSWORD=your-secure-password
JWT_SECRET=your-32-char-minimum-secret-key-here
DATABASE_URL=postgresql://swarm:swarm_password@localhost:5432/swarm_db

# Required for scoring
ANTHROPIC_API_KEY=sk-ant-...

# Required for Threads parsing
THREADS_USER=your-instagram/threads-username
THREADS_PASS=your-instagram/threads-password

# Optional — defaults shown
REDIS_URL=redis://localhost:6379
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
JWT_EXPIRES_IN=7d
ENCRYPTION_KEY=                    # 32 chars, for Settings key storage

# Optional — alerts disabled without
TELEGRAM_BOT_TOKEN=
TELEGRAM_ALERT_CHAT_ID=

# Optional — LinkedIn only (paid)
APIFY_TOKEN=
```
