# API Specification & Integration Contracts
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-API-001`
* **Version:** 1.0.0
* **Protocol:** REST (JSON) + WebSockets (Socket.IO)
* **Base URL:** `https://api.factory-lead-ai.com/api/v1` (Production) / `http://localhost:4000/api/v1` (Local)
* **Authentication:** Bearer JWT Token (`Authorization: Bearer <token>`) & Tenant Header (`x-organization-id: <uuid>`)

---

## 1. Authentication & Tenant Context

### 1.1 Standard Request Headers
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
x-organization-id: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
Content-Type: application/json
Accept: application/json
```

### 1.2 Standard Error Response Format
```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Invalid campaign target parameters",
  "timestamp": "2026-08-22T09:30:00.000Z",
  "path": "/api/v1/campaigns"
}
```

---

## 2. REST Endpoints Specification

### 2.1 Authentication Module

#### `POST /auth/login`
Authenticates a user and generates JWT access/refresh tokens.

* **Request Body:**
```json
{
  "email": "sales@arsh-textile.uz",
  "password": "SecurePassword123!"
}
```

* **Response (`200 OK`):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1Ni...",
  "refreshToken": "d7a8e9f0-...",
  "expiresIn": 3600,
  "user": {
    "id": "106b653d-cb4e-4684-95dd-e5ba8691994f",
    "email": "sales@arsh-textile.uz",
    "fullName": "Rustam Karimov",
    "role": "SALES_MANAGER",
    "organizationId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "organizationName": "ARSH Textile Factory"
  }
}
```

---

### 2.2 Campaigns & Discovery Engine

#### `POST /campaigns`
Creates and triggers a new lead discovery campaign.

* **Request Body:**
```json
{
  "name": "Russia - WB Women T-Shirt Sellers Q3",
  "targetCountries": ["Russia", "Kazakhstan"],
  "targetCategories": ["Women's Clothing", "Basic T-Shirts"],
  "targetSources": ["WILDBERRIES", "GOOGLE", "TELEGRAM"],
  "minLeadScore": 70,
  "dailyLimit": 50
}
```

* **Response (`201 Created`):**
```json
{
  "id": "cb2f30d5-ca7c-4fd4-b5c1-8090dbdff923",
  "name": "Russia - WB Women T-Shirt Sellers Q3",
  "status": "ACTIVE",
  "targetCountries": ["Russia", "Kazakhstan"],
  "minLeadScore": 70,
  "dailyLimit": 50,
  "createdAt": "2026-08-22T09:32:00.000Z"
}
```

#### `GET /campaigns/:id/stats`
Retrieves live conversion funnel statistics for an active campaign.

* **Response (`200 OK`):**
```json
{
  "campaignId": "cb2f30d5-ca7c-4fd4-b5c1-8090dbdff923",
  "metrics": {
    "rawDiscovered": 1240,
    "deduplicatedCompanies": 612,
    "qualifiedHotLeads": 84,
    "outreachDrafted": 76,
    "approvedSent": 68,
    "repliesReceived": 19,
    "samplesRequested": 5,
    "dealsClosed": 2,
    "pipelineValueUsd": 34500.00
  }
}
```

---

### 2.3 Leads & CRM Kanban Pipeline

#### `GET /leads`
Retrieves paginated and filtered leads.

* **Query Parameters:**
  * `page` (default `1`), `limit` (default `20`)
  * `status` (e.g. `QUALIFIED`, `HOT`, `PRICE_SENT`)
  * `minScore` (e.g. `75`)
  * `search` (company name or contact email query)

* **Response (`200 OK`):**
```json
{
  "data": [
    {
      "id": "6d55f978-c070-4972-8620-8c93b7971c23",
      "company": {
        "name": "SOQ WAY Fashion",
        "country": "Russia",
        "city": "Moscow",
        "websiteUrl": "https://soqway.ru",
        "innTaxId": "7701234567"
      },
      "status": "HOT",
      "totalScore": 94,
      "priority": "HOT",
      "matchedProduct": "Women Oversize T-Shirt 200 GSM Cotton",
      "primaryContact": {
        "fullName": "Elena Smirnova",
        "roleTitle": "Founder & Brand Owner",
        "telegramUsername": "@elena_soqway",
        "email": "brand@soqway.ru",
        "phone": "+79991234567"
      },
      "latestScore": {
        "ruleScore": 95,
        "aiScore": 92,
        "dataConfidence": 95,
        "reasoning": "Top WB brand with 47 SKUs in knitwear, 12,000+ positive reviews, seeking private label cotton supplier."
      }
    }
  ],
  "meta": {
    "total": 84,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

#### `PATCH /leads/:id/status`
Updates the Kanban status stage of a lead.

* **Request Body:**
```json
{
  "status": "SAMPLE_REQUESTED",
  "notes": "Client requested physical fabric swatches and 2 sample oversize tees."
}
```

---

### 2.4 Human-in-the-Loop (HITL) Outreach & Approval Queue

#### `GET /outreach/pending`
Fetches all AI-generated outreach drafts awaiting human approval.

* **Response (`200 OK`):**
```json
{
  "pendingCount": 12,
  "drafts": [
    {
      "messageId": "bfbe41d2-e62a-447c-a183-0273d3caffda",
      "leadId": "6d55f978-c070-4972-8620-8c93b7971c23",
      "companyName": "SOQ WAY Fashion",
      "channel": "TELEGRAM",
      "recipient": "@elena_soqway",
      "generatedText": "Здравствуйте, Елена! Увидели популярность ваших женских оверсайз футболок на Wildberries. Мы — трикотажная фабрика из Узбекистана, производим 100% гребенной хлопок 200 GSM. Можем снизить себестоимость вашей базовой футболки на 18-22% при сохранении премиум качества. Отправить расчет и наш оптовый каталог?",
      "confidenceScore": 0.94,
      "createdAt": "2026-08-22T09:35:00.000Z"
    }
  ]
}
```

#### `POST /outreach/:id/approve`
Approves and dispatches the outreach message.

* **Request Body (Optional edits allowed):**
```json
{
  "editedBody": null,
  "approvedChannel": "TELEGRAM"
}
```

* **Response (`200 OK`):**
```json
{
  "messageId": "bfbe41d2-e62a-447c-a183-0273d3caffda",
  "approvalState": "APPROVED",
  "dispatchedAt": "2026-08-22T09:36:12.000Z"
}
```

---

### 2.5 Quotations & Sample Management

#### `POST /quotations`
Generates a formal wholesale price quote.

* **Request Body:**
```json
{
  "leadId": "6d55f978-c070-4972-8620-8c93b7971c23",
  "currency": "USD",
  "deliveryTerms": "FCA Tashkent",
  "validDays": 14,
  "items": [
    {
      "productId": "5fd8d1d9-0782-4378-9ace-543d76ad46ef",
      "quantity": 3000,
      "unitPrice": 2.45
    }
  ]
}
```

* **Response (`201 Created`):**
```json
{
  "quotationId": "0d49a1b3-8021-4608-ab46-dc0a968d0ac6",
  "quotationNumber": "QUO-2026-08-0042",
  "totalAmount": 7350.00,
  "pdfDownloadUrl": "https://storage.factory-lead-ai.com/quotations/QUO-2026-08-0042.pdf"
}
```

---

## 3. Real-Time WebSocket Events (`/ws/crm`)

The system exposes a WebSocket gateway using Socket.IO for live dashboard synchronization.

### Event Names & Payloads

#### `client -> server` Events:
* `join:organization` — Joins the authenticated tenant room.
```json
{ "token": "Bearer <jwt_token>", "organizationId": "<org_uuid>" }
```

#### `server -> client` Events:
* `lead:new_discovered` — Emitted when a new lead is added.
```json
{
  "leadId": "6d55f978-c070-4972-8620-8c93b7971c23",
  "companyName": "SOQ WAY Fashion",
  "score": 94,
  "priority": "HOT"
}
```

* `outreach:reply_received` — Emitted when an inbound buyer message is parsed.
```json
{
  "leadId": "6d55f978-c070-4972-8620-8c93b7971c23",
  "intent": "PRICE_REQUEST",
  "messageExcerpt": "Здравствуйте! Пришлите прайс на 3000 шт.",
  "sentiment": "POSITIVE"
}
```

---
*End of API Specification Document.*
