# SWARM AI Lead Engine — Changelog

## [v0.3] — 2025-04-08
### Feature Sprint (7 fixes)
- **Pipeline**: Added "Replied" stage (Scraped → Scored → Qualified → Contacted → Replied → Converted)
- **Pipeline**: Removed "List View" toggle, Kanban only
- **Content**: Post preview modal on click (read-only popup)
- **Settings**: Reworked credentials — removed LinkedIn API, added Meta/X/LinkedIn login+pass for browser agent
- **Settings**: Fixed "+ Add Industry" — inline input, enter to confirm
- **Settings**: "Auto-generate posts" disabled with "Coming soon" label
- **Settings**: Parsing frequency — dual-handle range slider (min/max, randomized anti-bot)

**Files changed (8):** schema.prisma, types/index.ts, appStore.ts, Pipeline.tsx, Content.tsx, Settings.tsx, settings.controller.ts, mockData.ts

## [v0.2] — 2025-04-08
### M5 Scoring Pipeline Fix
- Wired 3-pass M5 scoring (Haiku → Haiku → Sonnet) to ScoreWorker
- ANTHROPIC_API_KEY required at startup (fail-fast)
- Prisma seed: singleton settings + default industries

**Files changed (4):** scoreLeads.job.ts, env.ts, seed.ts, .env.example

## [v0.1] — 2025-04-07
### Initial MVP
- Dashboard with 8 KPI cards
- Lead management table with search/filters
- Sales Pipeline (Kanban)
- Content Calendar with AI suggestions
- System Settings (API keys, platforms, scoring criteria)
- M5 AI Scoring architecture
- Telegram alerts integration
