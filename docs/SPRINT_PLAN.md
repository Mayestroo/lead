# 8-Sprint Engineering Implementation Plan
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-SPRINT-001`
* **Version:** 1.0.0
* **Sprint Duration:** 2 Weeks per Sprint (16-Week Total Timeline to Full Production)
* **Date:** 2026-08-22

---

## 1. Release Timeline Overview

```mermaid
gantt
    title 8-Sprint Development Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Core
    Sprint 1 Foundation & Multi-Tenant DB    :done, s1, 2026-09-01, 14d
    Sprint 2 Discovery & Deduplication       :active, s2, after s1, 14d
    section Phase 2: Automation
    Sprint 3 Playwright Browser Workers      :s3, after s2, 14d
    Sprint 4 AI Scoring & Vector Matcher     :s4, after s3, 14d
    section Phase 3: Sales Engine
    Sprint 5 Outreach Engine & HITL Queue    :s5, after s4, 14d
    Sprint 6 Telegram & Marketplace Adapters :s6, after s5, 14d
    section Phase 4: Production
    Sprint 7 CRM Pipeline & PDF Quotations   :s7, after s6, 14d
    Sprint 8 Security, Audit & Go-Live       :s8, after s7, 14d
```

---

## 2. Sprint-by-Sprint Task Breakdown

### 🏃 Sprint 1: Foundation, Monorepo & Multi-Tenant Core
* **Sprint Goal:** Establish the Turborepo workspace, PostgreSQL + `pgvector` database schema, NestJS API scaffolding, and Next.js shell.
* **Key Tasks:**
  1. Initialize Turborepo with `pnpm`, ESLint, Prettier, and TypeScript configs.
  2. Implement `packages/database` with full Prisma schema, seed data, and Docker PostgreSQL container.
  3. Implement `apps/api` with JWT authentication, tenant middleware, and user registration.
  4. Implement `apps/web` with Next.js 15, Tailwind, shadcn/ui theme, and login flow.
* **Deliverable:** Working multi-tenant authentication and product catalog CRUD interface.

---

### 🏃 Sprint 2: Multi-Source Discovery & Entity Deduplication
* **Sprint Goal:** Build the Search Engine discovery provider and entity deduplication engine.
* **Key Tasks:**
  1. Implement `packages/providers/search` with Google & Yandex B2B keyword dorking scripts.
  2. Implement `Company` and `LeadSourceRecord` models with fuzzy name matching and INN tax ID exact dedup.
  3. Connect Redis BullMQ `discovery_queue` to dispatch scraping tasks.
  4. Build Campaign Creator UI in Next.js to configure country and category parameters.
* **Deliverable:** Ability to launch a campaign and ingest 500+ deduplicated company profiles.

---

### 🏃 Sprint 3: Playwright Headless Browser Worker Cluster
* **Sprint Goal:** Build the dedicated browser automation service for client-rendered marketplace storefronts.
* **Key Tasks:**
  1. Scaffold `apps/browser-worker` container with Chromium, Xvfb, and `puppeteer-extra-plugin-stealth`.
  2. Implement residential proxy rotation manager with automatic ban detection and backoff.
  3. Build autonomous browser actions (`open`, `scroll`, `extractDOM`, `captureScreenshot`).
  4. Integrate MinIO bucket upload for visual audit evidence capture.
* **Deliverable:** Fully functional browser scraper extracting Wildberries seller legal requisites without bans.

---

### 🏃 Sprint 4: AI Lead Qualification & Vector Capability Matching
* **Sprint Goal:** Integrate OpenAI LLM models and PostgreSQL `pgvector` for semantic matching.
* **Key Tasks:**
  1. Implement `packages/ai` with structured output schemas for company extraction and intent parsing.
  2. Embed factory product catalog using `text-embedding-3-small` and index in `pgvector`.
  3. Implement Hybrid Lead Scoring formula ($0.40 \times \text{Rule} + 0.40 \times \text{AI} + 0.20 \times \text{Confidence}$).
  4. Build Lead Dossier page in Next.js displaying AI score breakdown, matched product, and source evidence.
* **Deliverable:** Autonomous categorization and scoring of leads into `HOT`, `HIGH`, `MEDIUM`, and `LOW`.

---

### 🏃 Sprint 5: Multi-Channel Outreach & Human-in-the-Loop (HITL) Queue
* **Sprint Goal:** Build the cold outreach copywriter and interactive approval interface.
* **Key Tasks:**
  1. Implement contextual prompt generator creating individualized Russian-language cold outreach copy.
  2. Build **Pending Approval** drawer in Next.js CRM (One-click Approve, Inline Edit, Reject).
  3. Implement `packages/outreach/email` with SMTP/SES integration, DKIM signing, and rate limiting.
  4. Create message history timeline inside the lead dossier.
* **Deliverable:** Operators can review and dispatch approved cold outreach emails in $<5\text{ seconds}$ per lead.

---

### 🏃 Sprint 6: Telegram Business & Multi-Source Channels
* **Sprint Goal:** Expand discovery and outreach capabilities to Telegram B2B channels.
* **Key Tasks:**
  1. Implement `packages/providers/telegram` for monitoring public wholesale groups and channels.
  2. Integrate Telegram Bot API and Telegram Business account hooks.
  3. Implement automated follow-up sequence engine (Day 0 $\rightarrow$ Day 2 $\rightarrow$ Day 5 $\rightarrow$ Day 9).
  4. Implement Inbound Reply Intent Classifier (`PRICE_REQUEST`, `SAMPLE_REQUEST`, `NOT_INTERESTED`).
* **Deliverable:** Full Telegram discovery and semi-automated conversational follow-up pipeline.

---

### 🏃 Sprint 7: CRM Kanban Board, Quotations & Sample Tracking
* **Sprint Goal:** Complete the deal execution workflow from price quotation to physical sample delivery.
* **Key Tasks:**
  1. Build interactive drag-and-drop Kanban CRM board in Next.js using `@hello-pangea/dnd`.
  2. Build PDF Quotation Builder (custom quantities, unit pricing tiers, FCA/DDP incoterms).
  3. Build Sample Order Tracking module with courier tracking number integration.
  4. Add real-time WebSocket notifications for new inbound replies and deal status changes.
* **Deliverable:** Complete B2B CRM managing leads from discovery to sample shipment and won contracts.

---

### 🏃 Sprint 8: Hardening, Security, Observability & Production Go-Live
* **Sprint Goal:** Conduct security audits, load testing, telemetry setup, and deploy production containers.
* **Key Tasks:**
  1. Enforce strict rate limiting, tenant RLS policies, and penetration test authentication guards.
  2. Configure Prometheus metrics, Grafana dashboards, and Sentry error alerting.
  3. Perform end-to-end load testing (50 concurrent browser workers, 1,000 leads / hour).
  4. Finalize Docker Compose production stack and execute factory live pilot.
* **Deliverable:** Production-grade system deployed on factory cloud infrastructure with live acquisition.

---
*End of 8-Sprint Engineering Plan.*
