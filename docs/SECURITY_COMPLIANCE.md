# Security, Multi-Tenancy & Compliance Standards
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-SEC-001`
* **Version:** 1.0.0
* **Classification:** Enterprise Security & Data Governance Specification
* **Date:** 2026-08-22

---

## 1. Multi-Tenant Data Isolation Architecture

The platform guarantees strict logical data isolation between competing textile manufacturing enterprises.

```mermaid
graph TD
    UserRequest[Incoming Client API Request] --> JWTVerify[JWT Authentication & Tenant Extraction]
    JWTVerify --> ContextMiddleware[TenantContextMiddleware x-organization-id]
    ContextMiddleware --> PrismaRLS[Prisma Tenant Extension]
    PrismaRLS --> SQLQuery["SELECT * FROM leads WHERE organization_id = $tenant_id"]
    SQLQuery --> Database[(PostgreSQL Database)]
```

### 1.1 Tenant Enforcement Rules
1. **Application-Level RLS:** Prisma Client is wrapped with an automatic `$extends` query middleware that injects `WHERE organizationId = currentTenantId` into every `findMany`, `findFirst`, `update`, and `delete` operation.
2. **Database-Level Foreign Keys:** All operational child tables enforce cascade deletion scoped to the parent `organization_id`.
3. **Cross-Tenant Prevention:** Direct requests with mismatched JWT tenant claims and URL parameters immediately trigger `HTTP 403 Forbidden` and log a security anomaly.

---

## 2. Role-Based Access Control (RBAC) Permissions Matrix

| Permission Key | Super Admin | Factory Admin | Sales Manager | Viewer | AI Worker Service |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `org:manage_settings` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `user:manage_members` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `product:create_edit` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `campaign:create_run` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `lead:view_dossier` | ✅ | ✅ | ✅ | ✅ | ✅ (Scoped) |
| `outreach:approve_send`| ✅ | ✅ | ✅ | ❌ | ❌ |
| `quotation:generate` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `audit:view_logs` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `agent:execute_raw_tools`| ❌ | ❌ | ❌ | ❌ | ✅ (Strict) |

---

## 3. Cryptographic Standards & Secrets Management

### 3.1 Encryption at Rest & In Transit
* **Transport Layer Security:** All external and inter-service HTTP/WebSocket traffic is strictly encrypted using **TLS 1.3** with modern cipher suites (`TLS_AES_256_GCM_SHA384`).
* **Database & File Storage:** Database storage volumes (PostgreSQL data) and MinIO object buckets are encrypted at rest using **AES-256-XTS** / **AES-256-GCM**.
* **Credential Vaulting:** Sensitive tenant credentials (e.g. SMTP passwords, Telegram Bot tokens, OpenAI API keys) are encrypted in the database using envelope encryption with `AES-256-GCM` and unique per-tenant salt keys.

### 3.2 Password & Token Hashing
* User passwords are encrypted using **Argon2id** (`m=65536, t=3, p=4`).
* API access tokens use signed RS256 JWTs with a 15-minute lifespan, backed by Redis-revocable refresh tokens.

---

## 4. Compliance & Anti-Abuse Standards

### 4.1 Anti-Spam & Responsible B2B Communication
1. **Public Business Data Exclusively:** Crawlers only extract publicly disclosed corporate contact information (imprint pages, marketplace seller cards, official corporate registers).
2. **Opt-Out Mechanism:** Every outbound email includes an automated 1-click unsubscribe header (`List-Unsubscribe`) and clear contact opt-out instructions.
3. **Suppression List:** Any prospect who replies with negative intent or unsubscribes is instantly added to an immutable `SuppressionList`, blocking any future outreach across all factory campaigns.
4. **Telegram Anti-Spam Policy:** Outreach is conducted strictly through verified business account links, public channel interaction, or opt-in bots, eliminating cold direct message abuse.

### 4.2 Immutable Audit Trail
Every system action is logged into the append-only `audit_logs` table:
* Actor IP address, User-Agent, and User ID.
* Exact diff of modified parameters (before / after JSON).
* Cryptographic signature of operator approvals for high-value quotation issuances.

---
*End of Security, Multi-Tenancy & Compliance Document.*
