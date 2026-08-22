# AI Sales Agent Platform for Textile Factories
### Autonomous B2B Lead Intelligence & Multi-Channel Outreach Engine

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red.svg)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16%20%2B%20pgvector-blue.svg)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-BullMQ-red.svg)](https://bullmq.io/)
[![Playwright](https://img.shields.io/badge/Playwright-Chromium-green.svg)](https://playwright.dev/)

---

## 📌 Overview

The **AI Sales Agent Platform for Textile Factories** is a multi-tenant B2B lead generation, intelligence enrichment, and autonomous outreach system built specifically for garment and knitwear manufacturing enterprises. 

The platform autonomously finds wholesale buyers, fashion brands, and marketplace sellers (Wildberries, Ozon, Uzum, Kaspi, etc.), discovers decision-maker contacts, semantically matches buyer products with factory manufacturing lines using vector search, and conducts personalized, human-in-the-loop cold outreach.

---

## 📚 Project Documentation

Detailed system specifications, requirements, data schemas, and architecture designs are available in the [`docs/`](./docs/) directory:

| Document | Description |
| :--- | :--- |
| 📑 [**SRS-001: Product Requirements Document (PRD)**](./docs/SRS-001-PRD.md) | **Product scope & MVP boundaries**, Ideal Customer Profiles (ICPs), target personas, user stories with acceptance criteria, and success metrics. |
| 📄 [**Software Requirements Specification (SRS)**](./docs/SRS.md) | Functional requirements (FR-01 to FR-10), NFRs, MoSCoW prioritization matrix, and 8-sprint development roadmap. |
| 🏗️ [**System Architecture & Technical Design**](./docs/ARCHITECTURE.md) | Monorepo structure, complete PostgreSQL + `pgvector` Prisma schema, Redis/BullMQ queue topology, Playwright worker architecture, API endpoints, and Docker configs. |
| 🗄️ [**Database Architecture & Data Dictionary**](./docs/DATABASE_SCHEMA.md) | PostgreSQL 16 + `pgvector` schema, complete data dictionary, HNSW vector indexes, and multi-tenant RLS policies. |
| 🔌 [**REST & WebSocket API Specification**](./docs/API_SPECIFICATION.md) | Full endpoint contracts, request/response JSON payloads, auth headers, and real-time Socket.IO CRM events. |
| 🤖 [**AI Agent Pipeline & Prompt Engineering**](./docs/AI_AGENT_PIPELINE.md) | Multi-agent hierarchy, structured JSON output schemas, cosine similarity matching math, prompt caching, and cost guardrails. |
| 🌐 [**Headless Browser & Discovery Engine**](./docs/SCRAPER_BROWSER_ENGINE.md) | Playwright cluster architecture, anti-detection stealth injection, residential proxy pool rotation, and source adapters (WB, Ozon, Google, Yandex, Telegram). |
| 📬 [**Outreach Engine & CRM Pipeline**](./docs/OUTREACH_CRM_ENGINE.md) | 4-step sequence cadence (Day 0/2/5/9), Human-in-the-Loop approval queue, email warmup protocols, and sample tracking. |
| 🛡️ [**Security, Multi-Tenancy & Compliance**](./docs/SECURITY_COMPLIANCE.md) | Multi-tenant row-level access control, RBAC matrix, AES-256 / TLS 1.3 encryption, and anti-spam compliance. |
| 🚢 [**Deployment, DevOps & Infrastructure**](./docs/DEPLOYMENT_DEVOPS.md) | Production Docker Compose configuration, cluster sizing, environment variables, and disaster recovery plan. |
| 🏃 [**8-Sprint Engineering Implementation Plan**](./docs/SPRINT_PLAN.md) | 16-week bi-weekly sprint breakdown with user stories, task assignments, deliverables, and acceptance tests. |

---

## 🛠️ Technology Stack

* **Frontend App:** Next.js 15 (App Router), React 19, Tailwind CSS, shadcn/ui, TanStack Query.
* **API Gateway & Core:** NestJS (TypeScript), Fastify adapter, WebSockets (Socket.IO).
* **Database & Vector Store:** PostgreSQL 16 with `pgvector` extension for semantic product matching.
* **ORM:** Prisma Client with multi-tenant row-level access filters.
* **Queue & Message Broker:** Redis 7 + BullMQ distributed task processing.
* **Browser Automation:** Playwright + Chromium worker pool with anti-detection stealth plugins.
* **AI & LLM Engine:** OpenAI API (`gpt-4o`, `text-embedding-3-small`) with structured tool outputs.
* **Object Storage:** MinIO / S3 for audit screenshots and PDF catalogs.
* **Containerization:** Docker Compose for local orchestration, Kubernetes for production scaling.

---

## 🚀 Core Features

1. **Multi-Source Discovery Engine:** Scrapes and discovers prospective B2B fashion buyers across search engines (Google, Yandex), e-commerce marketplaces (Wildberries, Ozon), directories (2GIS, Yandex Maps), and public Telegram B2B channels.
2. **Entity Resolution & Deduplication:** Merges cross-platform records into a single unified company profile based on Tax IDs (INN), domain names, and contact handles.
3. **Contact Discovery:** Identifies Founders, CEOs, and Purchasing Managers with verified Telegram, WhatsApp, and Email addresses.
4. **Hybrid Lead Scoring & Semantic Matching:** Computes a composite 0–100 score using rule-based metrics and vector cosine similarity with factory product catalogs.
5. **Human-in-the-Loop (HITL) Outreach:** Generates personalized cold outreach drafts placed in an interactive review queue for sales manager approval before dispatch.
6. **AI Reply Intent Classification:** Automatically categorizes prospect responses (Price Request, Catalog Request, Sample Order) and updates CRM pipeline stages.
7. **B2B Quotation & Sample Tracking:** Manages wholesale price quotations, MOQ tiers, and sample shipment tracking.

---

## 📁 Repository Structure

```text
├── apps/
│   ├── web/                     # Next.js CRM Dashboard & UI
│   ├── api/                     # NestJS Core API Gateway
│   ├── worker-orchestrator/     # BullMQ Job Consumer
│   └── browser-worker/          # Playwright Headless Worker Pool
├── packages/
│   ├── database/                # Prisma schema & database migrations
│   ├── ai/                      # OpenAI LLM wrappers & prompt templates
│   ├── agents/                  # Autonomous discovery & scoring agents
│   ├── browser/                 # Browser automation & stealth tools
│   ├── providers/               # Multi-source scraper adapters
│   ├── outreach/                # Email, Telegram & WhatsApp dispatchers
│   ├── scoring/                 # Lead scoring algorithms
│   └── shared/                  # Shared TypeScript interfaces & DTOs
├── docker/                      # Container definitions & Compose files
└── docs/                        # SRS and Architecture documentation
```

---

## 🚦 Next Steps & Roadmap

To begin implementation according to the 8-sprint development plan in [docs/SRS.md](./docs/SRS.md):
1. Scaffold Turborepo monorepo with `pnpm`.
2. Set up `packages/database` with PostgreSQL + `pgvector` Prisma migrations.
3. Initialize NestJS API gateway with authentication and tenant guards.
4. Build the Redis/BullMQ task queue workers.
