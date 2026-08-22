# AGENTS.md

Instructions and guidelines for autonomous AI agents working in this repository.

---

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues (`https://github.com/Mayestroo/lead.git`) using the `gh` CLI. See [`docs/agents/issue-tracker.md`](./docs/agents/issue-tracker.md).

### Triage labels

Standard 5 canonical triage roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See [`docs/agents/triage-labels.md`](./docs/agents/triage-labels.md).

### Domain docs

Single-context layout (`CONTEXT.md` and `docs/adr/`). See [`docs/agents/domain.md`](./docs/agents/domain.md).

---

## Architecture & Codebase Guidelines

1. **Monorepo Structure:** Managed via Turborepo and `pnpm` workspaces (`apps/web`, `apps/api`, `apps/worker-orchestrator`, `packages/database`, `packages/ai`, `packages/shared`, `packages/config`).
2. **Database & Multi-Tenancy:** PostgreSQL 16 + `pgvector`. Every tenant query must be isolated by `organizationId`. Schema located at `packages/database/prisma/schema.prisma`.
3. **Queue Workers:** BullMQ + Redis handles async tasks (`discovery_queue`, `ai_scoring_queue`, `outreach_queue`).
4. **AI Models:** OpenAI API (`gpt-4o`, `gpt-4o-mini`, `text-embedding-3-small`).
5. **Documentation Suite:** Master specifications reside in `docs/`:
   * [SRS-001: Product Requirements Document (PRD)](./docs/SRS-001-PRD.md)
   * [System Architecture & Technical Design](./docs/ARCHITECTURE.md)
   * [Database Schema & Data Dictionary](./docs/DATABASE_SCHEMA.md)
   * [REST & WebSocket API Specification](./docs/API_SPECIFICATION.md)
   * [AI Agent Pipeline & Prompts](./docs/AI_AGENT_PIPELINE.md)
   * [8-Sprint Engineering Plan](./docs/SPRINT_PLAN.md)
