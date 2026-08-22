# Database Architecture & Data Dictionary
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-DB-001`
* **Version:** 1.0.0
* **Target Engine:** PostgreSQL 16+ with `pgvector` extension
* **ORM:** Prisma Client with Multi-Tenant Row-Level Filters
* **Date:** 2026-08-22

---

## 1. Architectural Strategy & Design Principles

```mermaid
graph TD
    TenantContext[Tenant Isolation Layer OrganizationId] --> Tables[Core Relational Tables]
    Tables --> VectorIndex[pgvector HNSW / IVFFlat Index]
    Tables --> Auditing[CDC / Audit Log Trigger]
    Tables --> JSONB[Structured Metadata JSONB]
```

1. **Strict Multi-Tenant Isolation:** Every operational table contains an indexed `organization_id` foreign key. Prisma middleware and SQL row-level security (RLS) policies enforce workspace boundaries.
2. **Vector Search Acceleration:** Factory products and scraped buyer descriptions are embedded using `text-embedding-3-small` (1536 dimensions) and indexed using PostgreSQL `pgvector` (HNSW / IVFFlat) with cosine distance (`<=>`).
3. **Flexible Discovery Metadata (`JSONB`):** Marketplace-specific attributes (e.g., Wildberries SKU counts, Ozon seller ratings, Instagram engagement rates) are stored in queryable `JSONB` fields with GIN indexing.
4. **Audit Immutability:** All crawler actions, message dispatches, and operator approvals are recorded in append-only audit tables.

---

## 2. Entity-Relationship Diagram (Detailed)

```mermaid
erDiagram
    ORGANIZATION ||--o{ USER : "has members"
    ORGANIZATION ||--o{ PRODUCT : "owns catalog"
    ORGANIZATION ||--o{ CAMPAIGN : "runs"
    ORGANIZATION ||--o{ COMPANY : "manages"
    ORGANIZATION ||--o{ LEAD : "tracks"
    ORGANIZATION ||--o{ AUDIT_LOG : "audits"

    PRODUCT ||--o{ PRODUCT_VARIANT : "has variants"
    PRODUCT ||--o{ QUOTATION_ITEM : "quoted in"

    CAMPAIGN ||--o{ LEAD : "generates"
    CAMPAIGN ||--o{ AGENT_RUN : "executes"

    COMPANY ||--o{ CONTACT : "employs"
    COMPANY ||--o{ LEAD : "represents"
    COMPANY ||--o{ LEAD_SOURCE_RECORD : "discovered from"

    LEAD ||--o{ LEAD_SCORE : "scored by"
    LEAD ||--o{ CONVERSATION : "contains"
    LEAD ||--o{ QUOTATION : "receives"
    LEAD ||--o{ SAMPLE_ORDER : "orders"

    CONVERSATION ||--o{ MESSAGE : "contains"

    AGENT_RUN ||--o{ AGENT_ACTION : "logs steps"
    AGENT_ACTION ||--o{ EVIDENCE : "captures"
```

---

## 3. Complete Data Dictionary

### 3.1 Core Multi-Tenancy & Identity

#### `organizations` (Factory Workspaces)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, Default `uuid_generate_v4()` | Unique workspace identifier |
| `name` | `VARCHAR(255)` | NOT NULL | Legal factory / company name |
| `slug` | `VARCHAR(100)` | UNIQUE, NOT NULL | URL-safe workspace slug |
| `logo_url` | `VARCHAR(512)` | NULLABLE | MinIO / CDN URL for logo |
| `country` | `VARCHAR(100)` | NOT NULL, Default `'Uzbekistan'` | Base country of factory |
| `city` | `VARCHAR(100)` | NULLABLE | Production facility city |
| `production_cap` | `VARCHAR(100)` | NULLABLE | e.g. "100,000 pcs / month" |
| `moq_default` | `INTEGER` | NOT NULL, Default `500` | Standard minimum order qty |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, Default `NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, Default `NOW()` | Last modification timestamp |

#### `users` (Operators & Admins)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | User identifier |
| `organization_id` | `UUID` | Foreign Key $\rightarrow$ `organizations(id)` | Tenant reference |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | Corporate login email |
| `password_hash` | `VARCHAR(255)` | NOT NULL | Argon2id / bcrypt hash |
| `full_name` | `VARCHAR(255)` | NOT NULL | Display name |
| `role` | `VARCHAR(50)` | NOT NULL, Default `'SALES_MANAGER'` | `SUPER_ADMIN`, `FACTORY_ADMIN`, `SALES_MANAGER`, `VIEWER` |
| `is_active` | `BOOLEAN` | NOT NULL, Default `TRUE` | Account status flag |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation timestamp |

---

### 3.2 Product Catalog & Semantic Vectors

#### `products` (Factory Active Products)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Product record identifier |
| `organization_id` | `UUID` | Foreign Key $\rightarrow$ `organizations(id)` | Tenant reference |
| `name` | `VARCHAR(255)` | NOT NULL | e.g. "Heavyweight Oversize T-Shirt" |
| `category` | `VARCHAR(100)` | NOT NULL | e.g. "T-Shirts", "Hoodies", "Polo" |
| `fabric_type` | `VARCHAR(150)` | NOT NULL | e.g. "100% Cotton, Single Jersey" |
| `gsm` | `INTEGER` | NOT NULL | Grams per sq. meter (e.g. 180, 240) |
| `base_price_usd` | `DECIMAL(10,2)` | NOT NULL | Base unit production cost |
| `moq` | `INTEGER` | NOT NULL, Default `500` | Minimum order quantity |
| `description` | `TEXT` | NULLABLE | Detailed specs and sewing notes |
| `embedding` | `vector(1536)` | NULLABLE | Vector embedding for semantic match |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | Creation timestamp |

---

### 3.3 Companies, Sources & Contact Dossiers

#### `companies` (Discovered B2B Prospects)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Company identifier |
| `organization_id` | `UUID` | Foreign Key $\rightarrow$ `organizations(id)` | Tenant reference |
| `name` | `VARCHAR(255)` | NOT NULL | Commercial brand / trading name |
| `legal_name` | `VARCHAR(255)` | NULLABLE | Official legal entity (OOO / LLC) |
| `inn_tax_id` | `VARCHAR(50)` | NULLABLE | Unique Taxpayer ID for exact dedup |
| `website_url` | `VARCHAR(512)` | NULLABLE | Clean normalized domain URL |
| `country` | `VARCHAR(100)` | NOT NULL | Target country (e.g. Russia) |
| `city` | `VARCHAR(100)` | NULLABLE | City / Region |
| `estimated_size` | `VARCHAR(100)` | NULLABLE | e.g. "10–50 employees, $1M+ GMV" |
| `is_verified` | `BOOLEAN` | NOT NULL, Default `FALSE` | High-confidence entity flag |

#### `contacts` (Decision Makers)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Contact identifier |
| `company_id` | `UUID` | Foreign Key $\rightarrow$ `companies(id)` | Parent company |
| `full_name` | `VARCHAR(255)` | NOT NULL | Name of executive |
| `role_title` | `VARCHAR(100)` | NULLABLE | e.g. "Purchasing Director", "Founder" |
| `email` | `VARCHAR(255)` | NULLABLE, Indexed | Verified business email |
| `phone` | `VARCHAR(50)` | NULLABLE | Direct phone number |
| `whatsapp_phone` | `VARCHAR(50)` | NULLABLE | Verified WhatsApp number |
| `telegram_username`| `VARCHAR(100)` | NULLABLE, Indexed | Telegram @handle |
| `confidence_score` | `DECIMAL(3,2)` | Default `0.80` | Extraction confidence (0.0–1.0) |
| `verification` | `VARCHAR(50)` | Default `'UNVERIFIED'` | `SYNTAX_VALID`, `SMTP_DELIVERABLE`, `ACTIVE_SOCIAL` |

---

### 3.4 Leads, Scoring & Outreach

#### `leads` (Active CRM Opportunities)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Lead opportunity identifier |
| `organization_id` | `UUID` | Foreign Key $\rightarrow$ `organizations(id)` | Tenant reference |
| `campaign_id` | `UUID` | Foreign Key $\rightarrow$ `campaigns(id)` | Originating campaign |
| `company_id` | `UUID` | Foreign Key $\rightarrow$ `companies(id)` | Target company |
| `assigned_user_id` | `UUID` | Foreign Key $\rightarrow$ `users(id)`, NULLABLE | Sales manager in charge |
| `status` | `VARCHAR(50)` | NOT NULL, Default `'DISCOVERED'` | `QUALIFIED`, `HOT`, `CONTACTED`, `REPLIED`, `WON` |
| `total_score` | `INTEGER` | NOT NULL, Default `0` | Computed hybrid score (0–100) |
| `priority` | `VARCHAR(20)` | Default `'MEDIUM'` | `HOT`, `HIGH`, `MEDIUM`, `LOW` |
| `matched_product` | `VARCHAR(255)` | NULLABLE | Summary of matching factory SKU |

#### `messages` (Multi-Channel Outreach & Replies)
| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key | Message identifier |
| `conversation_id` | `UUID` | Foreign Key $\rightarrow$ `conversations(id)` | Conversation thread |
| `contact_id` | `UUID` | Foreign Key $\rightarrow$ `contacts(id)`, NULLABLE | Recipient contact |
| `direction` | `VARCHAR(20)` | NOT NULL | `OUTBOUND` or `INBOUND` |
| `channel` | `VARCHAR(20)` | NOT NULL | `EMAIL`, `TELEGRAM`, `WHATSAPP` |
| `subject` | `VARCHAR(255)` | NULLABLE | Email subject line |
| `body` | `TEXT` | NOT NULL | Message body copy |
| `approval_state` | `VARCHAR(50)` | Default `'PENDING_APPROVAL'` | `PENDING_APPROVAL`, `APPROVED`, `REJECTED` |
| `ai_intent` | `VARCHAR(50)` | NULLABLE | `PRICE_REQUEST`, `SAMPLE_REQUEST`, etc. |
| `sent_at` | `TIMESTAMPTZ` | NULLABLE | Dispatch timestamp |

---

## 4. Indexing & Vector Search Optimization

### 4.1 Index Definitions
```sql
-- Multi-Tenant Compound Indexes
CREATE INDEX idx_companies_org_name ON companies(organization_id, name);
CREATE INDEX idx_leads_org_status_score ON leads(organization_id, status, total_score DESC);
CREATE INDEX idx_contacts_org_email ON contacts(email) WHERE email IS NOT NULL;
CREATE INDEX idx_contacts_org_telegram ON contacts(telegram_username) WHERE telegram_username IS NOT NULL;

-- JSONB GIN Indexes for Fast Metadata Filters
CREATE INDEX idx_lead_source_records_metadata ON lead_source_records USING GIN (raw_metadata);

-- HNSW Vector Cosine Distance Index for Product Similarity
CREATE INDEX idx_products_embedding_hnsw ON products 
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
```

---
*End of Database Architecture & Data Dictionary.*
