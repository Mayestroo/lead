# Software Requirements Specification (SRS)
## AI Sales Agent Platform for Textile & Knitwear Factories

---

### Document Information
* **Project Name:** AI Sales Agent for Textile Factories (Lead Intelligence & Automated Outreach Platform)
* **Document Version:** 1.0.0
* **Status:** Approved / Draft for Engineering
* **Date:** 2026-08-22
* **Target Audience:** Product Managers, Software Architects, Fullstack Engineers, QA Engineers, Factory Stakeholders

---

## 1. Executive Summary & Product Vision

### 1.1 Executive Summary
The **AI Sales Agent Platform for Textile Factories** is a multi-tenant, AI-orchestrated B2B sales intelligence and outreach system designed specifically for knitwear and garment manufacturers. 

Instead of relying on passive directory listings or inefficient manual scraping, the platform autonomously discovers B2B buyers (fashion brands, e-commerce marketplace sellers on Wildberries, Ozon, Uzum, Kaspi, wholesale distributors, and retail chains across CIS and international markets), enriches their business profiles, semantically matches buyer demand with factory production capabilities, and executes human-approved multi-channel outreach campaigns (Email, Telegram, WhatsApp).

### 1.2 Product Vision Statement
> *"To provide textile and garment manufacturing enterprises with an autonomous, intelligent virtual sales force that discovers qualified wholesale buyers, qualifies opportunities, and conducts compliant, personalized outreach—compressing the sales cycle from cold lead to sample production and signed contracts."*

---

## 2. Business Objectives & Key Performance Indicators (KPIs)

### 2.1 Business Objectives
1. **Automate 85%+ of Top-of-Funnel B2B Prospecting:** Eliminate manual search across search engines, marketplaces, and B2B directories.
2. **Accelerate Factory Capacity Utilization:** Match idle textile manufacturing lines with qualified bulk orders (private label, OEM, wholesale).
3. **Multi-Market Export Expansion:** Streamline factory client acquisition from local markets (Uzbekistan) to CIS (Russia, Kazakhstan, Kyrgyzstan) and international destinations.
4. **SaaS Commercialization Readiness:** Architect the platform from Day 1 as a multi-tenant SaaS that can be monetized for any garment manufacturer.

### 2.2 Standard 30-Day Campaign Funnel Targets (Factory Pilot)

| Metric / Stage | Target KPI | Benchmark Conversion |
| :--- | :--- | :--- |
| **Raw Leads Discovered** | 1,000+ companies | 100% |
| **Deduplicated & Verified Entities** | 500+ companies | ~50% |
| **Decision-Maker Contacts Found** | 400+ contacts | ~80% of verified |
| **First Outreach Sent (Human-Approved)** | 400 messages | 100% of approved |
| **Reply / Engagement Rate** | 60–100 replies | 15% – 25% |
| **Qualified Leads (Price/Catalog Request)** | 25–40 leads | 6% – 10% |
| **Sample Orders Requested** | 8–15 samples | 2% – 4% |
| **Trial Production Orders Closed** | 2–5 orders | 0.5% – 1.25% |

---

## 3. Actors, Roles & Permissions (RBAC)

```mermaid
graph TD
    SuperAdmin[Platform Super Admin] -->|Manages Tenants & Billing| TenantOrg[Tenant Organization]
    TenantOrg --> FactoryAdmin[Factory Admin / CEO]
    TenantOrg --> SalesManager[Sales Manager / Operator]
    TenantOrg --> Viewer[Viewer / Stakeholder]
    TenantOrg --> AIAgent[AI Agent System Worker]
```

### 3.1 Role Matrix

| Role | Description | Key Permissions |
| :--- | :--- | :--- |
| **Super Admin** | Platform SaaS administrator | Manage tenants, monitor global system health, manage AI tokens & pricing, configure global search providers. |
| **Factory Admin** | Enterprise/Factory Owner or Sales Director | Manage organization settings, product catalog, factory capacity parameters, team members, integrations, and campaign approvals. |
| **Sales Manager** | B2B Sales Representative | Create campaigns, review and approve AI outreach drafts, manage CRM pipeline stages, generate price quotations, track sample shipments. |
| **Viewer** | Factory Auditor / Investor | Read-only access to CRM pipeline, dashboards, conversion metrics, and reporting. |
| **AI Agent Worker** | Autonomous background service | Execute search tasks, scrape public business data, compute lead scores, draft messages, classify inbound replies (strictly constrained by least-privilege). |

---

## 4. User Journeys & End-to-End Workflows

### 4.1 Master Acquisition & Sales Pipeline Workflow

```mermaid
sequenceDiagram
    autonumber
    actor User as Sales Manager
    participant UI as CRM Web App
    participant API as API Gateway (NestJS)
    participant Queue as Redis / BullMQ
    participant Workers as AI & Browser Workers
    participant DB as PostgreSQL + pgvector
    participant Target as Marketplace / Web / Telegram
    
    User->>UI: 1. Create Campaign (Target: Russia, Women's T-shirt buyers, WB/Ozon)
    UI->>API: POST /api/v1/campaigns
    API->>Queue: Enqueue Discovery Job
    Queue->>Workers: Execute Discovery & Browser Tasks
    Workers->>Target: Search, Crawl & Extract Public Business Profiles
    Workers->>DB: Store Raw Company & Evidence Data
    Workers->>Queue: Enqueue Enrichment & Scoring Job
    Queue->>Workers: LLM Qualification & Semantic Product Match
    Workers->>DB: Update Lead (Score: 94, Matched SKU: Women Oversize Tee)
    Workers->>DB: Create Outreach Draft (Personalized Message)
    User->>UI: 2. Review Leads & Approve Draft
    UI->>API: POST /api/v1/outreach/{id}/approve
    API->>Queue: Enqueue Send Outreach Job
    Queue->>Workers: Dispatch via Email/Telegram/WhatsApp
    Target-->>Workers: Inbound Reply Received ("Send catalog & price")
    Workers->>Queue: Enqueue Reply Analysis
    Queue->>Workers: LLM Intent Classification (PRICE_REQUEST)
    Workers->>DB: Move Lead to "QUALIFIED" & Notify Sales Manager
    User->>UI: 3. Send Official Quotation & Sample Agreement
```

---

## 5. Functional Requirements (FR)

### FR-01: Multi-Tenancy & Factory Workspace Management
* **FR-01.1:** The system shall isolate all data (products, campaigns, leads, contacts, messages, quotations) by `OrganizationId`.
* **FR-01.2:** A tenant shall configure its factory profile, including geographic location, production capabilities, minimum order quantities (MOQ), standard lead times, and certifications (OEKO-TEX, ISO).
* **FR-01.3:** The system shall support customizable product catalogs with attributes: category, fabric composition, yarn type, GSM (grams per square meter), available colors, size grids, and baseline unit costs.

### FR-02: Multi-Source Lead Discovery Engine
* **FR-02.1:** The system shall discover B2B leads across multiple provider channels:
  * **E-Commerce Marketplaces:** Wildberries, Ozon, Uzum, Kaspi (seller stores, SKU count, reviews, product categories).
  * **Search Engines:** Google, Yandex, Bing (targeted search operators for clothing brands and wholesale buyers).
  * **Social Media & Messaging:** Instagram business profiles, Telegram public B2B wholesale groups & channels, VK, LinkedIn.
  * **Maps & Business Directories:** 2GIS, Yandex Maps, Google Maps, Europages, Made in Uzbekistan, TextileExpo catalogues.
* **FR-02.2:** Each source shall operate through a dedicated provider adapter interface (`DiscoveryProvider`).

### FR-03: Entity Resolution & Data Deduplication
* **FR-03.1:** The system shall prevent duplicate entries by executing fuzzy and exact matching on:
  * Legal company name and registration IDs (e.g., INN / OGRN / BIN).
  * Normalized domain names and website URLs.
  * Normalized phone numbers and email addresses.
  * Social handles and marketplace seller identifiers.
* **FR-03.2:** If a company is discovered across multiple channels (e.g., Wildberries seller store + Instagram page + Telegram channel), the engine shall merge them into a single unified `Company` profile with linked `LeadSourceRecords`.

### FR-04: Contact Discovery & Verification
* **FR-04.1:** The system shall extract decision-maker contacts (Founder, CEO, Purchasing Director, Category Buyer) from public websites and directories.
* **FR-04.2:** Each contact entity shall track:
  * Full Name, Title/Role, Email, Phone Number, WhatsApp Number, Telegram Username.
  * `VerificationStatus` (UNVERIFIED, SYNTAX_VALID, SMTP_DELIVERABLE, ACTIVE_SOCIAL).
  * `ConfidenceScore` (0.0 to 1.0) and supporting audit `EvidenceUrl`.

### FR-05: AI Lead Qualification & Semantic Product Matching
* **FR-05.1:** The system shall calculate an overall **Lead Score (0–100)** using a hybrid formula:
  $$\text{Final Score} = (\text{Rule Score} \times 0.40) + (\text{AI Fit Score} \times 0.40) + (\text{Data Confidence} \times 0.20)$$
* **FR-05.2:** Semantic Product Matching shall use vector embeddings (via `pgvector`) to calculate cosine similarity between buyer product listings (e.g., "Men's heavyweight oversize cotton hoodie 350 GSM") and the factory's active product variants.
* **FR-05.3:** Leads shall be tagged with urgency levels:
  * **HOT (90–100):** High sales volume, exact product fit, verified direct decision-maker contact.
  * **HIGH (70–89):** Strong product fit, brand presence, active business contact.
  * **MEDIUM (50–69):** Moderate fit or unverified contact.
  * **LOW (<50):** Poor product alignment or insufficient data.

### FR-06: Multi-Channel Outreach & Campaign Orchestration
* **FR-06.1:** The system shall generate highly personalized, contextual cold outreach copy tailored to the prospect's brand, current top-selling products, and estimated manufacturing bottlenecks.
* **FR-06.2:** The system shall support sequence schedules (Day 0: Initial Hook -> Day 2: Value/Price Proposition -> Day 5: Digital Catalog -> Day 9: Sample Offer).
* **FR-06.3:** Outreach channels supported via dedicated adapters:
  * **Transactional / Business Email:** Dedicated SMTP/SES with SPF, DKIM, and DMARC warm-up configurations.
  * **Telegram Business API / Bots:** Authorized outreach to public business usernames or via Telegram Business accounts.
  * **WhatsApp Business API:** Official Cloud API templates for verified business leads.

### FR-07: Human-in-the-Loop (HITL) Approval Queue
* **FR-07.1:** By default, all newly generated outreach messages shall be placed in a **Pending Approval** queue.
* **FR-07.2:** Sales Managers shall have the ability to **Approve**, **Edit & Send**, or **Reject** drafts directly from the CRM interface.
* **FR-07.3:** Automation policies can be configured per tenant:
  * *Strict Mode:* 100% manual review required.
  * *Smart Mode:* Auto-dispatch for scores $>85$ with high confidence, manual review for all others.

### FR-08: AI Reply Classification & Conversation Management
* **FR-08.1:** Inbound responses shall be parsed and classified into actionable business intents:
  * `PRICE_REQUEST` (Prospect wants unit price / pricing tiers)
  * `CATALOG_REQUEST` (Prospect requests full PDF / digital catalog)
  * `SAMPLE_REQUEST` (Prospect asks for physical sample details)
  * `MEETING_REQUEST` (Prospect requests phone call or video conference)
  * `NOT_INTERESTED` (Polite refusal)
  * `OBJECTION_PRICE` / `OBJECTION_MOQ` / `OBJECTION_LEAD_TIME`
  * `SPAM_UNSUBSCRIBE`
* **FR-08.2:** The system shall automatically update lead status in the CRM and create a proposed response draft for the sales representative.

### FR-09: Quotation, Sample & Order Tracking
* **FR-09.1:** The CRM shall allow sales managers to generate PDF/Web quotations with custom MOQ, currency (USD, RUB, UZS, EUR), delivery terms (FCA, FOB, CIF, DDP), and payment schedules.
* **FR-09.2:** The platform shall track physical sample dispatch (tracking numbers, courier service, feedback notes) and convert successful samples into production orders.

### FR-10: Audit Trail, Observability & Rate Limiting
* **FR-10.1:** Every autonomous action taken by an AI agent or crawler (URL opened, element clicked, data extracted, tokens consumed, message drafted) must be recorded in `AuditLog` and `AgentRunAction`.
* **FR-10.2:** The system shall enforce configurable per-domain and per-provider rate limits to prevent IP throttling or account restrictions.

---

## 6. Non-Functional Requirements (NFR)

### 6.1 Performance & Latency
* **NFR-01:** API Gateway response time for standard CRM queries shall be $< 200\text{ ms}$ at 95th percentile.
* **NFR-02:** Background worker processing shall support parallel execution of at least 50 concurrent headless browser sessions and 200 concurrent AI extraction jobs per worker cluster node.

### 6.2 Security & Data Privacy
* **NFR-03:** All sensitive credentials (API keys, SMTP passwords, session tokens) must be encrypted at rest using AES-256-GCM.
* **NFR-04:** Authentication must use JWT with secure HTTP-only cookies and short expiration times, supplemented with refresh tokens.
* **NFR-05:** Multi-tenant row-level access control must be strictly enforced at the database query layer (Prisma middleware / Tenant context).

### 6.3 Reliability & Fault Tolerance
* **NFR-06:** Background queues (BullMQ) must implement automatic exponential backoff retry policies (up to 3 attempts) for transient network or rate-limit failures.
* **NFR-07:** Headless browser workers must isolate sessions in clean temporary browser contexts and destroy zombie Chromium processes automatically after execution timeouts (max 120s per task).

---

## 7. MoSCoW Feature Prioritization Matrix

```mermaid
quadrantChart
    title MoSCoW Feature Matrix
    x-axis Low Technical Complexity --> High Technical Complexity
    y-axis Low Business Value --> High Business Value
    quadrant-1 Must Have (Core MVP)
    quadrant-2 Should Have (Fast Follow)
    quadrant-3 Won't Have (v3/Future)
    quadrant-4 Could Have (Nice to Have)
    "Multi-tenant DB & Auth": [0.15, 0.95]
    "Marketplace/Search Scraping": [0.35, 0.90]
    "AI Lead Scoring": [0.30, 0.85]
    "HITL Outreach Approval": [0.20, 0.88]
    "CRM Kanban Pipeline": [0.25, 0.80]
    "pgvector Product Matcher": [0.45, 0.75]
    "AI Reply Intent Classifier": [0.40, 0.70]
    "Telegram Business Integration": [0.55, 0.65]
    "Quotation & Sample Generator": [0.35, 0.60]
    "Automated Voice Outreach": [0.90, 0.20]
    "Multi-lingual Auto Translation": [0.50, 0.45]
    "Custom AI Fine-Tuning": [0.85, 0.35]
```

### 7.1 Must Have (MVP — Sprint 1 to 4)
* Multi-tenant authentication, organization setup, and team permissions.
* Product catalog management (fabrics, GSM, colors, MOQ, base pricing).
* Search & Discovery workers for Google/Yandex and Wildberries/Ozon seller portals.
* Deduplication and Unified Company/Contact Profile schema.
* Hybrid Lead Scoring engine (Rule + AI score).
* Interactive CRM Kanban Pipeline (New, Qualified, Contacted, Sample, Won, Lost).
* Human-in-the-loop Email Outreach generation and manual approval queue.
* Audit logging of all crawler and agent actions.

### 7.2 Should Have (v1.5 — Sprint 5 to 6)
* Vector-based semantic product matching (`pgvector`).
* Telegram Business API integration and channel discovery engine.
* Automated inbound email/message reply intent classification.
* PDF Quotation and Sample tracking module.
* Proxy rotation and CAPTCHA handling for browser workers.

### 7.3 Could Have (v2.0 — Sprint 7 to 8)
* Multi-language real-time translation (Uzbek $\leftrightarrow$ Russian $\leftrightarrow$ English $\leftrightarrow$ Kazakh).
* WhatsApp Cloud API verified business messaging.
* Campaign ROI and AI Token Cost analytics dashboard.
* Webhook integrations for external ERPs (1C, Bitrix24).

### 7.4 Won't Have (v3.0 / Out of Initial Scope)
* Autonomous outbound voice calling agents.
* Unsupervised automated cold messaging without spam safeguards.
* Automated financial transaction settlements.

---

## 8. Release Roadmap (8-Sprint Schedule)

| Sprint | Focus Area | Deliverables |
| :--- | :--- | :--- |
| **Sprint 1** | Foundation & Core DB | Monorepo setup, Next.js + NestJS scaffolding, PostgreSQL schema, Redis/BullMQ queues, Auth & Multi-tenancy. |
| **Sprint 2** | Discovery & Deduplication | Google/Yandex Search adapters, Marketplace public directory scrapers, Entity resolution & company dedup. |
| **Sprint 3** | Headless Browser Workers | Playwright worker cluster, session management, DOM extraction tools, screenshot & evidence capture. |
| **Sprint 4** | AI Scoring & Matching | OpenAI LLM integration, company summarization, hybrid lead scoring, pgvector product embeddings. |
| **Sprint 5** | Outreach & Human-in-the-Loop | Email template engine, AI personalized draft generation, Approval queue UI, transactional dispatching. |
| **Sprint 6** | Social & Telegram Channels | Telegram B2B group discovery, public username contact discovery, permitted outreach workflows. |
| **Sprint 7** | CRM Pipeline & Quotations | Interactive Kanban board, quotation builder, sample dispatch tracker, deal value calculations. |
| **Sprint 8** | Polish, Security & Deployment | Rate-limiting guardrails, Prometheus/Grafana metrics, Docker Compose production bundle, E2E validation. |

---
*End of Software Requirements Specification (SRS).*
