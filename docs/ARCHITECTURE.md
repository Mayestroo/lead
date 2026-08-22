# System Architecture & Technical Design Document
## AI Sales Agent Platform for Textile & Knitwear Factories

---

### Document Information
* **System Name:** AI Sales Agent for Textile Factories
* **Architecture Version:** 1.0.0
* **Target Environment:** Multi-tenant Cloud / Docker Swarm / Kubernetes
* **Primary Tech Stack:** Next.js (Frontend), NestJS (API Gateway), PostgreSQL + pgvector (Database), Redis + BullMQ (Distributed Queues), Playwright (Browser Automation), OpenAI API (LLM Engine).

---

## 1. High-Level Architecture Overview

The system is structured as an **Event-Driven, Distributed Worker Architecture** packaged within a modular TypeScript monorepo. This separates high-throughput web requests from long-running browser scraping, AI qualification, and email dispatch tasks.

```mermaid
graph TD
    subgraph ClientLayer ["Client & Interface Layer"]
        Web["Web App (Next.js 15 + Tailwind + shadcn/ui)"]
        CRM["B2B CRM & Kanban Board"]
        ApprovalQueue["HITL Approval Queue"]
    end

    subgraph APILayer ["API Gateway Layer"]
        API["NestJS API Gateway (REST + WebSockets)"]
        AuthGuards["Auth & Multi-Tenant Guard"]
        RateLimiter["Rate Limiting & Throttle"]
    end

    subgraph QueueLayer ["Message Broker & Queue Topology"]
        Redis["Redis (Cache & State)"]
        Q_Discovery["discovery_queue"]
        Q_Browser["browser_queue"]
        Q_AI["ai_scoring_queue"]
        Q_Outreach["outreach_queue"]
    end

    subgraph WorkerLayer ["Distributed Worker Cluster"]
        WorkerDiscovery["Discovery Workers (Google/Yandex/APIs)"]
        WorkerBrowser["Browser Workers (Playwright + Chromium)"]
        WorkerAI["AI Agents (OpenAI LLM + Vector Search)"]
        WorkerOutreach["Outreach Workers (SMTP / Telegram / WhatsApp)"]
    end

    subgraph DataLayer ["Data & Storage Layer"]
        PG[("PostgreSQL 16 + pgvector")]
        MinIO[("MinIO / S3 Object Storage (Evidence & Screenshots)")]
    end

    Web -->|HTTPS / REST| API
    CRM -->|WebSocket Updates| API
    ApprovalQueue -->|Action Approvals| API
    
    API --> AuthGuards
    AuthGuards --> RateLimiter
    RateLimiter -->|Enqueues Jobs| Redis
    
    Redis --> Q_Discovery
    Redis --> Q_Browser
    Redis --> Q_AI
    Redis --> Q_Outreach

    Q_Discovery --> WorkerDiscovery
    Q_Browser --> WorkerBrowser
    Q_AI --> WorkerAI
    Q_Outreach --> WorkerOutreach

    WorkerDiscovery -->|Raw Data| PG
    WorkerBrowser -->|Screenshots/PDFs| MinIO
    WorkerBrowser -->|Scraped HTML/Text| PG
    WorkerAI -->|Embeddings & Scores| PG
    WorkerOutreach -->|Audit & Message State| PG
```

---

## 2. Monorepo Repository Structure

The project uses Turborepo / pnpm workspaces for high modularity, code reuse, and clean separation of concerns:

```text
lead-ai-platform/
├── apps/
│   ├── web/                     # Next.js 15 App Router Frontend (CRM, Analytics, Dashboard)
│   ├── api/                     # NestJS Core API Gateway (Authentication, REST/WS controllers)
│   ├── worker-orchestrator/     # BullMQ Job Orchestrator & Task Consumer
│   └── browser-worker/          # Dedicated Playwright cluster node for headless automation
├── packages/
│   ├── database/                # Prisma client, migrations, pgvector custom queries
│   ├── ai/                      # OpenAI LLM wrappers, prompt templates, tool definitions
│   ├── agents/                  # Specialized autonomous agents (Discovery, Scoring, Outreach)
│   ├── browser/                 # Playwright pool manager, anti-detection stealth scripts
│   ├── providers/               # Multi-source adapters (Google, Yandex, WB, Ozon, Telegram)
│   ├── outreach/                # SMTP, Telegram Bot API, WhatsApp Cloud API adapters
│   ├── scoring/                 # Hybrid rule-based & AI qualification scoring algorithms
│   ├── shared/                  # Common TypeScript DTOs, interfaces, constants, validation
│   └── config/                  # Shared ESLint, TypeScript, and Tailwind configurations
├── docker/
│   ├── docker-compose.yml       # Local dev & staging full-stack compose
│   ├── Dockerfile.api           # NestJS multi-stage container
│   ├── Dockerfile.web           # Next.js standalone container
│   ├── Dockerfile.worker        # Node.js queue worker container
│   └── Dockerfile.browser       # Chromium + Playwright container with Xvfb
├── docs/
│   ├── SRS.md                   # Software Requirements Specification
│   └── ARCHITECTURE.md          # This architecture document
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

---

## 3. Database Architecture & Complete Prisma Schema

### 3.1 Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    ORGANIZATION ||--o{ USER : contains
    ORGANIZATION ||--o{ PRODUCT : owns
    ORGANIZATION ||--o{ CAMPAIGN : runs
    ORGANIZATION ||--o{ COMPANY : manages
    ORGANIZATION ||--o{ LEAD : tracks
    
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    
    CAMPAIGN ||--o{ LEAD : targets
    
    COMPANY ||--o{ CONTACT : employs
    COMPANY ||--o{ LEAD : represents
    COMPANY ||--o{ LEAD_SOURCE_RECORD : collected_from
    
    LEAD ||--o{ LEAD_SCORE : evaluated_by
    LEAD ||--o{ CONVERSATION : contains
    LEAD ||--o{ OUTREACH_SEQUENCE : enrolled_in
    LEAD ||--o{ QUOTATION : receives
    LEAD ||--o{ SAMPLE_ORDER : requests
    
    CONVERSATION ||--o{ MESSAGE : contains
    
    AGENT_RUN ||--o{ AGENT_ACTION : logs
    AGENT_ACTION ||--o{ EVIDENCE : captures
```

### 3.2 Complete Prisma Schema Specification (`schema.prisma`)

```prisma
datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [pgvector(map: "vector")]
}

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

// ----------------------------------------------------
// Core Multi-Tenancy & Access Control
// ----------------------------------------------------

enum UserRole {
  SUPER_ADMIN
  FACTORY_ADMIN
  SALES_MANAGER
  VIEWER
  AI_AGENT
}

model Organization {
  id              String         @id @default(uuid())
  name            String
  slug            String         @unique
  logoUrl         String?
  country         String         @default("Uzbekistan")
  city            String?
  productionCap   String?        // e.g. "50,000 pcs / month"
  moqDefault      Int            @default(500)
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  users           User[]
  products        Product[]
  campaigns       Campaign[]
  companies       Company[]
  leads           Lead[]
  auditLogs       AuditLog[]

  @@map("organizations")
}

model User {
  id              String         @id @default(uuid())
  organizationId  String
  email           String         @unique
  passwordHash    String
  fullName        String
  role            UserRole       @default(SALES_MANAGER)
  isActive        Boolean        @default(true)
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  organization    Organization   @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  assignedLeads   Lead[]
  auditLogs       AuditLog[]

  @@map("users")
}

// ----------------------------------------------------
// Factory Product Catalog & Vector Embeddings
// ----------------------------------------------------

model Product {
  id              String           @id @default(uuid())
  organizationId  String
  name            String           // e.g. "Oversize Cotton T-Shirt"
  category        String           // e.g. "T-Shirts", "Hoodies", "Polo"
  fabricType      String           // e.g. "100% Combed Cotton, Single Jersey"
  gsm             Int              // Grams per square meter e.g. 180, 220
  basePriceUsd    Decimal          @db.Decimal(10, 2)
  moq             Int              @default(500)
  description     String?          @db.Text
  embedding       Unsupported("vector(1536)")? // OpenAI text-embedding-3-small
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  organization    Organization     @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  variants        ProductVariant[]
  quotationItems  QuotationItem[]

  @@map("products")
}

model ProductVariant {
  id          String   @id @default(uuid())
  productId   String
  color       String
  sizes       String[] // ["S", "M", "L", "XL", "XXL"]
  sku         String   @unique
  inStock     Boolean  @default(true)
  
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@map("product_variants")
}

// ----------------------------------------------------
// Campaigns & Discovery Targets
// ----------------------------------------------------

enum CampaignStatus {
  DRAFT
  ACTIVE
  PAUSED
  COMPLETED
  ARCHIVED
}

model Campaign {
  id              String          @id @default(uuid())
  organizationId  String
  name            String          // e.g. "Russia - WB Women T-Shirt Sellers Q3"
  targetCountries String[]        // ["Russia", "Kazakhstan"]
  targetCategories String[]       // ["Women's Clothing", "T-Shirts"]
  targetSources   String[]        // ["WILDBERRIES", "GOOGLE", "TELEGRAM", "OZON"]
  minLeadScore    Int             @default(65)
  dailyLimit      Int             @default(50)
  status          CampaignStatus  @default(DRAFT)
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt

  organization    Organization    @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  leads           Lead[]
  agentRuns       AgentRun[]

  @@map("campaigns")
}

// ----------------------------------------------------
// Company Entity & Deduplication
// ----------------------------------------------------

model Company {
  id              String              @id @default(uuid())
  organizationId  String
  name            String              // e.g. "SOQ WAY LLC"
  legalName       String?
  innTaxId        String?             // Unique Taxpayer ID for exact dedup
  websiteUrl      String?
  country         String
  city            String?
  estimatedSize   String?             // "10-50 employees"
  isVerified      Boolean             @default(false)
  createdAt       DateTime            @default(now())
  updatedAt       DateTime            @updatedAt

  organization    Organization        @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  contacts        Contact[]
  leads           Lead[]
  sourceRecords   LeadSourceRecord[]

  @@unique([organizationId, innTaxId])
  @@index([organizationId, name])
  @@map("companies")
}

model LeadSourceRecord {
  id              String        @id @default(uuid())
  companyId       String
  sourceType      String        // "WILDBERRIES", "OZON", "GOOGLE", "TELEGRAM", "2GIS"
  sourceUrl       String
  externalId      String?       // Marketplace Seller ID or Group ID
  rawMetadata     Json          // Store SKU counts, reviews, ratings, follower count
  scrapedAt       DateTime      @default(now())

  company         Company       @relation(fields: [companyId], references: [id], onDelete: Cascade)

  @@index([sourceType, externalId])
  @@map("lead_source_records")
}

// ----------------------------------------------------
// Decision-Maker Contacts
// ----------------------------------------------------

enum ContactVerification {
  UNVERIFIED
  SYNTAX_VALID
  SMTP_DELIVERABLE
  ACTIVE_SOCIAL
}

model Contact {
  id              String              @id @default(uuid())
  companyId       String
  fullName        String
  roleTitle       String?             // e.g. "Purchasing Director", "Founder"
  email           String?
  phone           String?
  whatsappPhone   String?
  telegramUsername String?
  instagramHandle String?
  linkedinUrl     String?
  confidenceScore Decimal             @default(0.80) @db.Decimal(3, 2)
  verification    ContactVerification @default(UNVERIFIED)
  createdAt       DateTime            @default(now())
  updatedAt       DateTime            @updatedAt

  company         Company             @relation(fields: [companyId], references: [id], onDelete: Cascade)
  messages        Message[]

  @@index([email])
  @@index([telegramUsername])
  @@map("contacts")
}

// ----------------------------------------------------
// Leads & CRM Pipeline
// ----------------------------------------------------

enum LeadStatus {
  DISCOVERED
  ENRICHED
  QUALIFIED
  HOT
  CONTACTED
  REPLIED
  PRICE_SENT
  SAMPLE_REQUESTED
  SAMPLE_SHIPPED
  NEGOTIATING
  WON
  LOST
}

model Lead {
  id              String           @id @default(uuid())
  organizationId  String
  campaignId      String
  companyId       String
  assignedUserId  String?
  status          LeadStatus       @default(DISCOVERED)
  totalScore      Int              @default(0)
  matchedProduct  String?          // Summary of matched factory product
  priority        String           @default("MEDIUM") // "HOT", "HIGH", "MEDIUM", "LOW"
  notes           String?          @db.Text
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  organization    Organization     @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  campaign        Campaign         @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  company         Company          @relation(fields: [companyId], references: [id], onDelete: Cascade)
  assignedUser    User?            @relation(fields: [assignedUserId], references: [id])
  scores          LeadScore[]
  conversations   Conversation[]
  quotations      Quotation[]
  sampleOrders    SampleOrder[]

  @@index([organizationId, status])
  @@index([organizationId, totalScore])
  @@map("leads")
}

model LeadScore {
  id              String    @id @default(uuid())
  leadId          String
  ruleScore       Int       // 0 - 100
  aiScore         Int       // 0 - 100
  dataConfidence  Int       // 0 - 100
  finalScore      Int       // Weighted combination
  reasoning       String    @db.Text
  breakdownJson   Json      // Breakdown by product fit, sales volume, contactability
  evaluatedAt     DateTime  @default(now())

  lead            Lead      @relation(fields: [leadId], references: [id], onDelete: Cascade)

  @@map("lead_scores")
}

// ----------------------------------------------------
// Outreach & Communication Engine
// ----------------------------------------------------

enum MessageChannel {
  EMAIL
  TELEGRAM
  WHATSAPP
  LINKEDIN
}

enum MessageDirection {
  OUTBOUND
  INBOUND
}

enum ApprovalState {
  PENDING_APPROVAL
  APPROVED
  EDITED_AND_APPROVED
  REJECTED
  AUTO_APPROVED
}

model Conversation {
  id              String        @id @default(uuid())
  leadId          String
  channel         MessageChannel
  externalThreadId String?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  lead            Lead          @relation(fields: [leadId], references: [id], onDelete: Cascade)
  messages        Message[]

  @@map("conversations")
}

model Message {
  id              String           @id @default(uuid())
  conversationId  String
  contactId       String?
  direction       MessageDirection
  channel         MessageChannel
  subject         String?
  body            String           @db.Text
  approvalState   ApprovalState    @default(PENDING_APPROVAL)
  aiIntent        String?          // "PRICE_REQUEST", "CATALOG_REQUEST", etc.
  aiSentiment     String?          // "POSITIVE", "NEUTRAL", "NEGATIVE"
  sentAt          DateTime?
  deliveredAt     DateTime?
  openedAt        DateTime?
  repliedAt       DateTime?
  createdAt       DateTime         @default(now())

  conversation    Conversation     @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  contact         Contact?         @relation(fields: [contactId], references: [id])

  @@map("messages")
}

// ----------------------------------------------------
// B2B Sales: Quotations, Samples & Orders
// ----------------------------------------------------

enum QuotationStatus {
  DRAFT
  SENT
  ACCEPTED
  REJECTED
  EXPIRED
}

model Quotation {
  id              String          @id @default(uuid())
  leadId          String
  quotationNumber String          @unique
  currency        String          @default("USD") // USD, RUB, UZS
  deliveryTerms   String          @default("FCA Tashkent")
  totalAmount     Decimal         @db.Decimal(12, 2)
  validUntil      DateTime
  status          QuotationStatus @default(DRAFT)
  pdfUrl          String?
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt

  lead            Lead            @relation(fields: [leadId], references: [id], onDelete: Cascade)
  items           QuotationItem[]

  @@map("quotations")
}

model QuotationItem {
  id              String    @id @default(uuid())
  quotationId     String
  productId       String
  quantity        Int
  unitPrice       Decimal   @db.Decimal(10, 2)
  totalPrice      Decimal   @db.Decimal(10, 2)

  quotation       Quotation @relation(fields: [quotationId], references: [id], onDelete: Cascade)
  product         Product   @relation(fields: [productId], references: [id])

  @@map("quotation_items")
}

enum SampleStatus {
  REQUESTED
  IN_PRODUCTION
  SHIPPED
  DELIVERED
  APPROVED
  REJECTED
}

model SampleOrder {
  id              String       @id @default(uuid())
  leadId          String
  trackingCode    String?
  courierName     String?      // e.g. "CDEK", "DHL", "EMS"
  shippingAddress String       @db.Text
  status          SampleStatus @default(REQUESTED)
  feedback        String?      @db.Text
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  lead            Lead         @relation(fields: [leadId], references: [id], onDelete: Cascade)

  @@map("sample_orders")
}

// ----------------------------------------------------
// Agent Orchestration, Tool Runs & Audit Logging
// ----------------------------------------------------

model AgentRun {
  id              String        @id @default(uuid())
  campaignId      String
  agentName       String        // "DiscoveryAgent", "QualificationAgent"
  status          String        // "RUNNING", "COMPLETED", "FAILED"
  totalTokens     Int           @default(0)
  costUsd         Decimal       @default(0.000) @db.Decimal(6, 4)
  startedAt       DateTime      @default(now())
  finishedAt      DateTime?

  campaign        Campaign      @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  actions         AgentAction[]

  @@map("agent_runs")
}

model AgentAction {
  id              String     @id @default(uuid())
  agentRunId      String
  actionType      String     // "SEARCH_GOOGLE", "BROWSE_PAGE", "SCORE_LEAD"
  inputPayload    Json
  outputPayload   Json
  executionTimeMs Int
  createdAt       DateTime   @default(now())

  agentRun        AgentRun   @relation(fields: [agentRunId], references: [id], onDelete: Cascade)
  evidence        Evidence[]

  @@map("agent_actions")
}

model Evidence {
  id              String      @id @default(uuid())
  agentActionId   String
  sourceUrl       String
  screenshotUrl   String?     // MinIO path
  extractedText   String?     @db.Text
  confidence      Decimal     @db.Decimal(3, 2)
  capturedAt      DateTime    @default(now())

  agentAction     AgentAction @relation(fields: [agentActionId], references: [id], onDelete: Cascade)

  @@map("evidence")
}

model AuditLog {
  id              String        @id @default(uuid())
  organizationId  String
  userId          String?
  action          String        // "APPROVE_MESSAGE", "DELETE_LEAD", "UPDATE_SETTINGS"
  ipAddress       String?
  userAgent       String?
  details         Json?
  createdAt       DateTime      @default(now())

  organization    Organization  @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  user            User?         @relation(fields: [userId], references: [id])

  @@map("audit_logs")
}
```

---

## 4. Distributed Queue & Worker Topology (BullMQ + Redis)

To prevent rate-limit bans and resource saturation, long-running tasks are routed through dedicated Redis priority queues:

```mermaid
graph LR
    subgraph Producer ["API & Campaign Triggers"]
        Trigger[Campaign Scheduler / API Events]
    end

    subgraph Queues ["BullMQ Queue Topology"]
        Q1["discovery_queue (Concurrency: 5, Rate: 10/min)"]
        Q2["browser_queue (Concurrency: 8, Memory: 2GB/worker)"]
        Q3["ai_enrichment_queue (Concurrency: 20, Rate: 50/min)"]
        Q4["outreach_dispatch_queue (Concurrency: 10, Rate: 5/min)"]
    end

    subgraph Consumers ["Dedicated Worker Processors"]
        C1["DiscoveryProcessor"]
        C2["PlaywrightBrowserProcessor"]
        C3["LLMScoringProcessor"]
        C4["OutreachDispatchProcessor"]
    end

    Trigger --> Q1
    Trigger --> Q2
    Trigger --> Q3
    Trigger --> Q4

    Q1 --> C1
    Q2 --> C2
    Q3 --> C3
    Q4 --> C4
```

### Queue Job Payloads & Concurrency Rules

| Queue Name | Job Types | Concurrency | Backoff Policy | Resource Profile |
| :--- | :--- | :--- | :--- | :--- |
| `discovery_queue` | `SEARCH_GOOGLE`, `SEARCH_MARKETPLACE` | 5 workers | Exponential (2s, 10s, 60s) | CPU: Low, Network: High |
| `browser_queue` | `NAVIGATE_STORE`, `EXTRACT_DOM`, `CAPTURE_SCREEN` | 8 workers | Fixed (15s), max 2 retries | CPU: Med, RAM: High (Xvfb) |
| `ai_enrichment_queue` | `SUMMARIZE_COMPANY`, `SCORE_LEAD`, `VECTOR_MATCH` | 20 workers | Exponential (1s, 5s, 30s) | CPU: Low, Token Managed |
| `outreach_dispatch_queue`| `SEND_EMAIL`, `SEND_TELEGRAM_DM` | 10 workers | Strict rate limit (1 req/10s) | Network: Low, High Reliability |

---

## 5. AI Agent & Tool Execution Pipeline

```mermaid
flowchart TD
    RawLead[Scraped Business Listing] --> Clean[Normalized Profile Data]
    Clean --> LLM1[Agent 1: Company Intelligence & Categorization]
    LLM1 --> Embed[pgvector: Semantic Product Embeddings Matching]
    Embed --> MatchResult{Factory Fit > 70%?}
    
    MatchResult -- No --> Discard[Mark as LOW Priority]
    MatchResult -- Yes --> LLM2[Agent 2: Hybrid Lead Scoring Engine]
    
    LLM2 --> ScoreCalc[Compute Rule + AI + Confidence Score]
    ScoreCalc --> LLM3[Agent 3: Contextual Outreach Copywriter]
    LLM3 --> Draft[Draft Personalized Cold Message]
    Draft --> HITL[Place in Human Approval Queue]
```

### 5.1 Hybrid Lead Scoring Formula
The platform computes a standardized 0–100 integer score:

$$\text{FinalScore} = (\text{RuleScore} \times 0.40) + (\text{AIScore} \times 0.40) + (\text{ConfidenceScore} \times 0.20)$$

#### Sub-Score Breakdown:
1. **Rule Score (0–100):**
   * Marketplace Active Listings ($> 10\text{ SKUs} \rightarrow 30\text{ pts}$)
   * High Review Volume ($> 500\text{ reviews} \rightarrow 30\text{ pts}$)
   * Target Geography (Russia/Kazakhstan/CIS $\rightarrow 20\text{ pts}$)
   * Contact Completeness (Verified Founder/Purchasing Phone/Email $\rightarrow 20\text{ pts}$)
2. **AI Fit Score (0–100):**
   * Cosine Similarity of buyer's catalog to factory capabilities (e.g. 100% cotton basic knitwear).
   * Estimated volume potential and private label compatibility.
3. **Data Confidence Score (0–100):**
   * Evidence freshness ($< 30\text{ days}$) and multi-source corroboration (e.g. Brand found on WB + verified Instagram).

---

## 6. Headless Browser (Playwright) Worker Architecture

To scrape protected seller directories reliably without triggering aggressive bot detection:

1. **Chromium Context Isolation:** Each scraping job spawns an ephemeral browser context with randomized User-Agent, WebGL vendor masking, and viewport spoofing.
2. **Stealth Plugin Layer:** Injects `puppeteer-extra-plugin-stealth` equivalents inside Playwright sessions.
3. **Residential Proxy Rotation:** Routes outbound requests through rotating residential proxies in target countries (Uzbekistan, Russia, Kazakhstan).
4. **Autonomous Tool Set:**
   * `browser.open(url)`
   * `browser.click(selector)`
   * `browser.scroll(direction, distance)`
   * `browser.extractText(selectors[])`
   * `browser.captureScreenshot()` (uploaded to MinIO with SHA-256 hash)

---

## 7. REST & WebSocket API Specification

### 7.1 Core API Endpoints

```text
Authentication & Tenants
POST   /api/v1/auth/login              # Authenticate user & issue JWT
POST   /api/v1/auth/refresh            # Refresh expired access token
GET    /api/v1/organizations/me        # Get current factory tenant profile

Campaigns & Discovery
GET    /api/v1/campaigns               # List active campaigns
POST   /api/v1/campaigns               # Create and launch new discovery campaign
POST   /api/v1/campaigns/:id/pause     # Pause campaign execution

Leads & CRM
GET    /api/v1/leads                   # Filtered & paginated lead search (with score sorting)
GET    /api/v1/leads/:id               # Full lead dossier with source evidence
PATCH  /api/v1/leads/:id/status        # Update lead CRM status (Kanban drag-and-drop)

Outreach & HITL Approval Queue
GET    /api/v1/outreach/pending        # Get drafts awaiting human review
POST   /api/v1/outreach/:id/approve    # Approve and queue draft for dispatch
POST   /api/v1/outreach/:id/reject     # Reject draft with feedback reason
POST   /api/v1/outreach/:id/edit       # Edit text copy and approve

Quotations & Samples
POST   /api/v1/quotations              # Generate formal price quote
POST   /api/v1/samples                 # Create sample order tracking record
```

### 7.2 WebSocket Events (`/ws/crm`)
* `lead:discovered` — Pushes real-time new lead alerts to CRM dashboard.
* `lead:scored` — Updates lead card score in Kanban view.
* `message:received` — Real-time notification of inbound buyer response.
* `agent:action` — Live stream of crawler and agent execution logs.

---

## 8. Security, Rate Limiting & Anti-Ban Architecture

```mermaid
graph TD
    Req[Outbound Network Request] --> LimitCheck{Within Domain Rate Limit?}
    LimitCheck -- No --> Delay[Queue Delay & Backoff]
    Delay --> Req
    LimitCheck -- Yes --> ProxyRot[Select Rotating Residential Proxy]
    ProxyRot --> Exec[Execute Scraper / API Call]
    Exec --> ResCheck{Status 429 / 403?}
    ResCheck -- Yes --> BanNotify[Backoff Host for 15 mins & Rotate Proxy]
    ResCheck -- No --> Success[Return Response Payload]
```

### Guardrail Policies:
* **Google/Yandex Search:** Max 5 queries / minute per worker instance; fallback to official Custom Search JSON API when available.
* **Telegram Messaging:** Only outbound interaction to published business usernames or authorized business bot chats; max 20 messages / hour per account.
* **Email Warm-Up:** Gradual sending ramp-up (Day 1–7: 20/day $\rightarrow$ Day 8–14: 50/day $\rightarrow$ Max: 150/day per dedicated domain).

---

## 9. Deployment Architecture (Docker & Cloud Infrastructure)

```yaml
version: '3.8'

services:
  postgres:
    image: pgvector/pgvector:pg16
    container_name: lead_postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secure_password
      POSTGRES_DB: lead_ai_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: lead_redis
    ports:
      - "6379:6379"

  minio:
    image: minio/minio:latest
    container_name: lead_minio
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minio_admin
      MINIO_ROOT_PASSWORD: minio_secret_password
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - miniodata:/data

  api:
    build:
      context: .
      dockerfile: docker/Dockerfile.api
    container_name: lead_api
    environment:
      DATABASE_URL: "postgresql://postgres:secure_password@postgres:5432/lead_ai_db"
      REDIS_URL: "redis://redis:6379"
      OPENAI_API_KEY: "${OPENAI_API_KEY}"
    ports:
      - "4000:4000"
    depends_on:
      - postgres
      - redis

  web:
    build:
      context: .
      dockerfile: docker/Dockerfile.web
    container_name: lead_web
    ports:
      - "3000:3000"
    depends_on:
      - api

  worker:
    build:
      context: .
      dockerfile: docker/Dockerfile.worker
    container_name: lead_worker
    environment:
      DATABASE_URL: "postgresql://postgres:secure_password@postgres:5432/lead_ai_db"
      REDIS_URL: "redis://redis:6379"
      OPENAI_API_KEY: "${OPENAI_API_KEY}"
    depends_on:
      - postgres
      - redis

  browser-worker:
    build:
      context: .
      dockerfile: docker/Dockerfile.browser
    container_name: lead_browser_worker
    environment:
      REDIS_URL: "redis://redis:6379"
    depends_on:
      - redis

volumes:
  pgdata:
  miniodata:
```

---
*End of System Architecture Document.*
