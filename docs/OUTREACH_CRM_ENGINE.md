# Outreach Engine, CRM Pipeline & Sales Execution
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-OUTREACH-001`
* **Version:** 1.0.0
* **Supported Channels:** Business Email (SMTP / Amazon SES), Telegram (Bot API & Telegram Business), WhatsApp Cloud API
* **Date:** 2026-08-22

---

## 1. Multi-Channel Outreach Sequence Architecture

The Outreach Engine orchestrates multi-touch cold campaigns designed to establish contact without appearing automated or aggressive.

```mermaid
sequenceDiagram
    autonumber
    actor Sales as Sales Manager
    participant Queue as HITL Approval Queue
    participant Engine as Outreach Engine (BullMQ)
    participant Channel as Email / Telegram Channel
    actor Buyer as Fashion Brand / Buyer
    
    Engine->>Queue: 1. Generate Day 0 Intro Hook Draft
    Sales->>Queue: 2. Review & Click [Approve]
    Queue->>Engine: 3. Move to Dispatch Queue
    Engine->>Channel: 4. Dispatch Day 0 Email / Telegram Message
    
    alt Buyer Replies Within 48 Hours
        Buyer-->>Engine: "Yes, send prices for 3,000 T-shirts"
        Engine->>Sales: Real-time Alert & AI Proposal Draft
    else No Reply After 48 Hours
        Engine->>Queue: 5. Auto-Generate Day 2 Value / Price Calculation Draft
        Sales->>Queue: 6. Approve & Send Follow-up
        Engine->>Channel: 7. Dispatch Follow-up
    end
```

---

## 2. Standard 4-Step Outreach Cadence

### Step 1: Day 0 — The Relevant Hook (Introductory MQS)
* **Objective:** Verify interest and open a dialogue with zero sales pressure.
* **Template Logic:**
  * Acknowledge specific brand strength (e.g. top ratings on WB).
  * State factory direct capability (100% cotton, 180–220 GSM).
  * Low-friction CTA: *"May we send our 1-page B2B price overview?"*

### Step 2: Day 2 — The Margin Comparison (Economic Hook)
* **Objective:** Highlight tangible cost savings.
* **Template Logic:**
  * *"We calculated an estimated production run for your basic oversize tee: direct factory pricing is ~$2.20–$2.40 per unit at 1,000 pcs MOQ."*
  * Offer custom price calculation based on their active link.

### Step 3: Day 5 — Digital Catalog & Capabilities
* **Objective:** Demonstrate manufacturing scale and reliability.
* **Template Logic:**
  * Attach factory digital PDF catalog (fabric swatches, sewing floor photos, certifications).
  * Mention lead times (10–14 days production + direct cross-border logistics).

### Step 4: Day 9 — The Physical Sample Offer (Closing Hook)
* **Objective:** Secure physical sample order.
* **Template Logic:**
  * *"We can produce and ship 2 test sample units in your exact custom colorway before committing to bulk production. Would you like to review fabric swatches?"*

---

## 3. Human-in-the-Loop (HITL) Queue Mechanics

```mermaid
graph LR
    Draft[AI Generated Message Draft] --> Queue[Pending Approval Tab]
    Queue --> Action1[1. Instant Approve]
    Queue --> Action2[2. Inline Text Edit & Approve]
    Queue --> Action3[3. Reject with Reason]
    
    Action1 --> Dispatcher[BullMQ Dispatch Queue]
    Action2 --> Dispatcher
    Action3 --> Archive[Archive Draft & Update AI Context]
```

### Safety & Operational Policies:
1. **No Cold Spamming:** Unsupervised automated cold dispatches are disabled by default. Every outbound message to a new contact requires a human click.
2. **Inline Editor:** Sales representatives can edit any word, adjust unit prices, or switch the target language directly in the CRM drawer before sending.
3. **Template Memory:** When an operator edits an AI draft, the system logs the diff to continuously refine prompt generation for that specific factory tenant.

---

## 4. Email Infrastructure & Deliverability Protocol

To prevent blacklisting and guarantee $\ge 98\%$ inbox placement:

### 4.1 DNS & Authentication Configuration
* **SPF (Sender Policy Framework):** `v=spf1 include:_spf.google.com include:amazonses.com ~all`
* **DKIM (DomainKeys Identified Mail):** 2048-bit cryptographic key signing for all outbound headers.
* **DMARC Policy:** `v=DMARC1; p=quarantine; rua=mailto:dmarc-reports@factory-domain.uz; pct=100`
* **Custom Tracking Domain:** HTTPS wrapped custom subdomains (e.g. `track.factory-domain.uz`) matching the sender envelope.

### 4.2 Automated Ramp-up / Warm-up Schedule
* **Week 1:** Max 20 emails / day per domain.
* **Week 2:** Max 50 emails / day per domain.
* **Week 3:** Max 100 emails / day per domain.
* **Steady State:** Max 150 emails / day per sending mailbox.

---

## 5. CRM Pipeline Stages & Deal Management

```mermaid
stateDiagram-v2
    [*] --> DISCOVERED
    DISCOVERED --> QUALIFIED: Hybrid Score >= 70
    DISCOVERED --> LOW_PRIORITY: Score < 70
    QUALIFIED --> CONTACTED: Outreach Approved & Sent
    CONTACTED --> REPLIED: Buyer Inbound Message
    REPLIED --> PRICE_SENT: Formal Quotation Issued
    PRICE_SENT --> SAMPLE_REQUESTED: Buyer Orders Samples
    SAMPLE_REQUESTED --> SAMPLE_SHIPPED: Tracking Code Added
    SAMPLE_SHIPPED --> NEGOTIATING: Sample Approved by Buyer
    NEGOTIATING --> WON: Bulk Contract Signed
    NEGOTIATING --> LOST: Deal Closed / Lost
```

### 5.1 Quotation & Sample Tracking Lifecycle
* **Quotation Builder:** Sales managers input product variants, quantities, packaging options, and export terms (`FCA Tashkent`, `DDP Moscow`, `DAP Almaty`). Generates a localized PDF and trackable web link.
* **Sample Order Tracker:** Attaches courier tracking codes (CDEK, DHL, EMS) and sends automated status updates to the buyer via Telegram or Email.

---
*End of Outreach Engine & CRM Pipeline Document.*
