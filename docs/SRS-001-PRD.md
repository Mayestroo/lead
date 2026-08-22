# SRS-001: Product Requirements Document (PRD)
## B2B AI Sales Agent Platform for Textile & Garment Factories

---

### Document Metadata
* **Document Identifier:** `SRS-001-PRD`
* **Project Title:** B2B AI Sales Agent & Lead Intelligence Platform
* **Target Industry:** Textile, Knitwear & Garment Manufacturing
* **Version:** 1.0.0
* **Status:** Approved for Architectural Derivation & Engineering Implementation
* **Author:** Product & Engineering Core Team
* **Creation Date:** 2026-08-22

---

## 1. Problem Statement & Business Opportunity

### 1.1 Industry Context
Uzbekistan and regional Central Asian garment and textile manufacturers have world-class production capabilities, modern machinery, competitive labor rates, and high-quality raw cotton/yarn access. However, **B2B customer acquisition remains a severe structural bottleneck**:
1. **Passive "Directory Waiting":** Factories list on B2B marketplaces or classifieds (OLX, Alibaba, Made in Uzbekistan) and wait months for low-quality, unfocused inquiries.
2. **Invisible Marketplace Buyers:** Massive B2B buyers operate on e-commerce marketplaces (Wildberries, Ozon, Uzum, Kaspi) generating millions of rubles/dollars in apparel sales without owning a single sewing machine. Yet, their actual company decision-makers (Founders, Purchasing Heads) are hidden behind anonymous marketplace store fronts.
3. **Manual, Inefficient Prospecting:** A human sales manager takes 30–45 minutes to find one seller, search corporate registries, uncover contact emails/Telegram usernames, evaluate catalog compatibility, and draft a personalized commercial offer.
4. **Spammy, Low-Conversion Cold Outreach:** Untargeted bulk messaging results in domain blacklisting, blocked Telegram accounts, and $<1\%$ conversion.

### 1.2 Solution Overview
The **B2B AI Sales Agent Platform** operates as an autonomous, 24/7 digital sales development representative (SDR) team tailored for textile mills:
* It crawls public B2B sources and marketplace storefronts to extract clothing sellers.
* It uncovers legal entities, brands, and executive contact information.
* It semantically analyzes the buyer's existing product line against the factory's active fabrics, GSMs, and sewing lines.
* It drafts tailored commercial offers highlighting exact product fits and unit pricing benefits.
* It presents all findings in a **Human-in-the-Loop (HITL)** CRM interface where human sales managers approve or refine outreach with one click.

---

## 2. Ideal Customer Profile (ICP) & Buyer Personas

```mermaid
pie title Target Buyer Breakdown (Phase 1 Target Markets)
    "Wildberries / Ozon Top Apparel Sellers" : 45
    "Independent D2C Fashion Brands" : 25
    "Regional Wholesale Apparel Distributors" : 15
    "Corporate & Promotional Merchandise Buyers" : 15
```

### 2.1 Target Buyer Personas

| Buyer Segment | Description | Key Purchase Motivation | Primary Channel |
| :--- | :--- | :--- | :--- |
| **Marketplace Clothing Sellers (WB / Ozon)** | Top-selling sellers with 5–50 SKUs in basic/fashion knitwear (T-shirts, hoodies, underwear) sourcing from intermediaries. | Direct factory pricing, lower production unit cost, faster replenishment lead times. | Telegram, WhatsApp, Email |
| **D2C Fashion Brands** | Emerging independent apparel labels with dedicated Instagram/Online stores. | Custom private labeling, quality stitching, flexible MOQs (500–1,000 pcs per style). | Instagram DM, WhatsApp, Email |
| **Wholesale Apparel Distributors** | Regional bulk traders supplying physical retail markets in Moscow, Almaty, Bishkek, Tashkent. | Consistent large-batch production (5,000–50,000 pcs), low pricing, export documentation. | Phone, Telegram, Official Email |
| **Corporate Merch Agencies** | B2B promotional merchandise suppliers ordering uniform basic blanks. | High durability, color consistency, on-time delivery guarantees. | Official B2B Email |

---

## 3. Strict MVP Scope & Boundaries

To guarantee rapid deployment, rock-solid stability, and direct revenue generation for the factory, the system scope is divided into **In-Scope (MVP)** and **Out-of-Scope (Deferred)**:

```mermaid
graph TD
    subgraph InScopeMVP ["✅ IN-SCOPE FOR MVP (Core Foundation)"]
        S1["Multi-Tenant Factory Workspace & Product Catalog"]
        S2["Discovery Engines: Wildberries, Ozon, Google, Yandex, B2B Telegram"]
        S3["Entity Resolution & Company/Contact Deduplication"]
        S4["Hybrid AI Lead Scoring (0–100) & pgvector Product Matching"]
        S5["Human-in-the-Loop (HITL) Email & Telegram Outreach Queue"]
        S6["Interactive CRM Kanban Pipeline (Discovered -> Qualified -> Sample -> Won)"]
        S7["Formal PDF Quotation & Sample Tracking Module"]
        S8["Audit Trail & Anti-Ban Rate Limiting"]
    end

    subgraph OutOfScopeV2 ["❌ OUT-OF-SCOPE FOR MVP (Deferred to v2/v3)"]
        D1["Automated Autonomous Voice Calling (AI Voice Agents)"]
        D2["Unsupervised Cold Mass Messaging without Human Approval"]
        D3["Direct Financial Payment Gateways / Automated Banking Settlements"]
        D4["Bi-directional Sync with Legacy ERPs (1C Enterprise, SAP)"]
        D5["Deep Multi-Language Audio Transcription"]
    end
```

### 3.1 In-Scope vs Out-of-Scope Detail Matrix

| Feature Domain | In-Scope for MVP (Phase 1) | Out-of-Scope (Deferred to v2 / v3) |
| :--- | :--- | :--- |
| **Data Sources** | Wildberries seller catalog, Ozon storefronts, Google/Yandex search operators, public B2B Telegram groups, 2GIS/Maps. | Private closed wholesale databases behind paid paywalls, Instagram private DM automation. |
| **Contact Discovery** | Decision-maker identification (Founder, Purchasing, CEO), business emails, Telegram handles, WhatsApp business numbers. | Personal social media hacking, phone scraping behind two-factor SMS barriers. |
| **Lead Qualification** | Hybrid Rule + AI Scoring, Cosine vector similarity matching with factory products. | Fully customized fine-tuned private LLM models (uses structured OpenAI GPT-4o). |
| **Outreach Channels** | Verified transactional cold email (SMTP/SES) and authorized Telegram outreach templates. | Automated WhatsApp blast bots, automated LinkedIn connection scripts. |
| **Approval Workflow** | Mandatory Human-in-the-Loop review for 100% of outbound cold messages. | Unsupervised autonomous auto-dispatch without operator sign-off. |
| **CRM & Sales** | Web-based Kanban pipeline, lead dossier, PDF quote generation, physical sample order tracker. | Automated contract e-signature legally binding integration (DocuSign). |

---

## 4. User Personas & Acceptance Criteria (User Stories)

### US-01: Factory Campaign Creation
> **As a** Factory Sales Manager,  
> **I want to** configure a targeted acquisition campaign by specifying target countries (e.g., Russia), product categories (e.g., Women's basic T-shirts), minimum seller ratings, and daily limits,  
> **So that** the AI Agent only searches for prospects relevant to my current factory line capacity.

* **Acceptance Criteria (Given / When / Then):**
  * **Given** an authenticated Sales Manager on the Campaign Creator page,
  * **When** they input countries `["Russia", "Kazakhstan"]`, category `"Knitwear / T-Shirts"`, and minimum score `70`,
  * **Then** the system creates the campaign record in `ACTIVE` state and enqueues discovery tasks in BullMQ.

---

### US-02: Multi-Source Scraping & Deduplication
> **As a** System Worker,  
> **I want to** automatically scrape storefront and directory listings and merge identical companies across sources,  
> **So that** the factory never contacts the same buyer twice under different channel names.

* **Acceptance Criteria:**
  * **Given** a seller discovered on Wildberries as *"SOQ WAY"* and on Instagram as *"@soqway_brand"*,
  * **When** the entity resolution worker matches their legal entity or domain,
  * **Then** it links both records to a single `Company` profile with `LeadSourceRecords` and prevents duplicate lead generation.

---

### US-03: AI Lead Qualification & Capability Matching
> **As a** Sales Representative,  
> **I want** the AI to compare the prospect's top products with my factory's fabrics (e.g., 100% combed cotton, 180 GSM, Single Jersey),  
> **So that** I instantly know why this lead is a high-probability opportunity.

* **Acceptance Criteria:**
  * **Given** a company profile with 15 active T-shirt SKUs,
  * **When** the AI scoring worker analyzes the listing,
  * **Then** it outputs a `TotalScore` (e.g., 92/100), tags the lead as `HOT`, calculates a `ProductMatchConfidence` (e.g., 94%), and summarizes the exact matching factory variant.

---

### US-04: Human-in-the-Loop Outreach Approval
> **As a** Sales Director,  
> **I want to** review, edit, or approve all AI-generated outreach drafts before they are sent,  
> **So that** our factory maintains professional communication standards and avoids spam behavior.

* **Acceptance Criteria:**
  * **Given** a lead in `QUALIFIED` status with a generated Russian-language commercial hook,
  * **When** the user clicks "Approve",
  * **Then** the message status changes to `APPROVED` and is dispatched via the specified channel adapter (Email/Telegram) with strict rate-limiting.

---

### US-05: Inbound Reply Intent Processing
> **As a** Sales Representative,  
> **I want** incoming buyer replies to be analyzed by AI for intent (e.g., Price Request vs. Refusal),  
> **So that** I am immediately alerted to hot opportunities with suggested next steps.

* **Acceptance Criteria:**
  * **Given** an inbound email stating *"Здравствуйте! Да, пришлите прайс-лист на тираж 3000 шт"*,
  * **When** the inbound webhook processes the message,
  * **Then** the system classifies intent as `PRICE_REQUEST`, sentiment as `POSITIVE`, updates lead status to `PRICE_SENT`, and creates a draft quotation proposal.

---

### US-06: B2B Quotation & Sample Tracking
> **As a** Sales Manager,  
> **I want to** generate an official B2B price quote with custom MOQ tiers and delivery terms (FCA/DDP) and track physical sample shipping,  
> **So that** the buyer has a seamless journey from cold outreach to signed manufacturing contract.

* **Acceptance Criteria:**
  * **Given** a qualified buyer requesting sample hoodies,
  * **When** the manager enters the sample specifications and tracking code (e.g., CDEK / EMS),
  * **Then** the system updates the lead stage to `SAMPLE_SHIPPED` and schedules an automated follow-up reminder 4 days after estimated delivery.

---

## 5. Functional Module Breakdown (Scope-Locked for MVP)

```mermaid
graph TD
    M1["1. Factory Workspace & Catalog"] --> M2["2. Discovery Engine"]
    M2 --> M3["3. Entity Deduplication Engine"]
    M3 --> M4["4. Contact Discovery & Verification"]
    M4 --> M5["5. Hybrid Lead Scoring & Matcher"]
    M5 --> M6["6. Contextual Outreach Engine"]
    M6 --> M7["7. HITL Approval Queue & CRM"]
    M7 --> M8["8. Quotation & Sample Tracker"]
```

### Module 1: Factory Workspace & Product Catalog
* Factory profile (Capacity, location, export licenses).
* Product specifications (Fabric, GSM, Yarn, Colors, Sizing, Base Cost per tier).
* OpenAI Vector Embedding indexing (`text-embedding-3-small` in `pgvector`).

### Module 2: Discovery Engine
* Wildberries & Ozon public storefront crawler adapters.
* Google & Yandex B2B keyword search query orchestrator.
* Public Telegram B2B wholesale channel monitor.

### Module 3: Entity Resolution & Deduplication
* Multi-attribute fuzzy and exact matching engine.
* Normalized Tax ID (INN/OGRN/BIN), phone, email, and domain deduplication.

### Module 4: Contact Discovery & Verification
* Web scraper for public contact pages (`/about`, `/contacts`, `/requisites`).
* Multi-attribute contact card extraction (Founder, CEO, Purchasing).
* Syntax and domain MX-record validation.

### Module 5: Hybrid AI Lead Scorer
* Rule-based scoring (Sales volume, SKU count, review volume, target location).
* AI Capability & Product Fit vector similarity.
* Composite 0–100 integer score calculation and priority badge assignment.

### Module 6: Contextual Outreach Engine
* Natural language prompt templates generating non-generic, high-converting Russian & English copy.
* Dynamic message variable injection (Buyer brand, specific product mention, estimated unit savings).
* Channel adapters: Transactional SMTP/Email and Telegram Business messaging.

### Module 7: Human-in-the-Loop (HITL) CRM & Pipeline
* Visual Kanban CRM Board (Stages: Discovered $\rightarrow$ Qualified $\rightarrow$ Contacted $\rightarrow$ Replied $\rightarrow$ Price Sent $\rightarrow$ Sample $\rightarrow$ Won $\rightarrow$ Lost).
* Interactive Approval Drawer (Approve, Inline Edit, Reject with feedback).
* Real-time WebSocket notifications for new replies and hot leads.

### Module 8: Quotation, Sample & Order Tracker
* Multi-currency quotation builder (USD, RUB, UZS).
* Sample shipment tracking (Courier, tracking number, status).
* Conversion metrics and export lead time tracking.

---

## 6. Success Metrics & Performance Thresholds

| Key Performance Area | Acceptance Threshold | Target Benchmark |
| :--- | :--- | :--- |
| **Contact Data Precision** | $\ge 85\%$ of found emails/phones belong to active businesses | $\ge 92\%$ |
| **Email Deliverability & Bounce Rate** | Hard bounce rate $< 3\%$ | Hard bounce rate $< 1.5\%$ |
| **AI Matching Latency** | $< 3.0\text{ seconds}$ per lead qualification | $< 1.5\text{ seconds}$ |
| **AI Token Cost per Lead** | $< \$0.08$ total LLM cost per qualified lead | $< \$0.04$ total LLM cost |
| **Discovery Throughput** | $\ge 500$ raw store listings processed per hour per worker node | $\ge 1,000$ listings / hour |
| **System Uptime & Availability** | $99.5\%$ uptime for API & CRM web services | $99.9\%$ uptime |

---
*End of SRS-001: Product Requirements Document (PRD).*
