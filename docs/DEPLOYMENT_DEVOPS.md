# Deployment, DevOps & Infrastructure Architecture
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-OPS-001`
* **Version:** 1.0.0
* **Target Platforms:** Docker Compose (Staging/Single Node), Kubernetes / Nomad (Multi-Node Production Cluster)
* **Date:** 2026-08-22

---

## 1. Containerized Infrastructure Topology

```mermaid
graph TD
    Internet((Public Internet)) --> Ingress[Nginx Reverse Proxy / Cloudflare]
    
    subgraph DMZ ["Demilitarized Zone"]
        Ingress -->|HTTPS 443| WebContainer["Next.js Web Frontend (Port 3000)"]
        Ingress -->|HTTPS 443 / WS| APIContainer["NestJS API Gateway (Port 4000)"]
    end

    subgraph AppCluster ["Internal Application Network"]
        APIContainer --> RedisCluster[("Redis 7 (Cluster Mode)")]
        APIContainer --> PGCluster[("PostgreSQL 16 + pgvector")]
        
        RedisCluster --> WorkerMain["Worker Orchestrator (Node.js)"]
        RedisCluster --> WorkerBrowser["Browser Worker Pool (Playwright/Xvfb)"]
        
        WorkerMain --> PGCluster
        WorkerBrowser --> PGCluster
        WorkerBrowser --> MinIOCluster[("MinIO Object Storage")]
    end

    subgraph Observability ["Observability Stack"]
        Prometheus["Prometheus Metrics"]
        Grafana["Grafana Dashboards"]
        Loki["Grafana Loki Log Aggregator"]
        
        APIContainer -.-> Prometheus
        WorkerMain -.-> Prometheus
        WorkerBrowser -.-> Prometheus
        Prometheus --> Grafana
    end
```

---

## 2. Resource Allocation & Sizing Guidelines

### 2.1 Single-Node Production Deployment (Recommended Baseline)

| Service Container | Min Replicas | CPU Allocation | Memory (RAM) | Storage Volume |
| :--- | :---: | :---: | :---: | :---: |
| **`postgres-pgvector`** | 1 | 2.0 vCPU | 4 GB | 50 GB NVMe SSD |
| **`redis-cluster`** | 1 | 1.0 vCPU | 2 GB | 10 GB SSD |
| **`minio-storage`** | 1 | 0.5 vCPU | 1 GB | 100 GB SSD |
| **`api-gateway`** | 2 | 1.0 vCPU | 1 GB | Stateless |
| **`web-frontend`** | 2 | 0.5 vCPU | 512 MB | Stateless |
| **`worker-orchestrator`**| 2 | 1.5 vCPU | 2 GB | Stateless |
| **`browser-worker`** | 4 | 2.0 vCPU | 4 GB (Shared /dev/shm) | Stateless |
| **Total Recommended Node:** | — | **8 vCPU** | **16–32 GB RAM** | **200 GB SSD** |

---

## 3. Production Environment Configuration (`.env.production.example`)

```bash
# Node & System Environment
NODE_ENV=production
PORT=4000
WEB_URL=https://lead.arsh-textile.uz
API_URL=https://api-lead.arsh-textile.uz

# PostgreSQL Database Connection
DATABASE_URL="postgresql://lead_admin:SuperSecretPassword123@postgres:5432/lead_ai_prod?schema=public&sslmode=prefer"

# Redis Cache & BullMQ Queue
REDIS_URL="redis://:RedisPassword123@redis:6379/0"

# MinIO / S3 Object Storage
MINIO_ENDPOINT="minio"
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ROOT_USER="minio_admin"
MINIO_ROOT_PASSWORD="MinioSuperSecretPassword123"
MINIO_BUCKET_NAME="lead-evidence"

# OpenAI LLM Engine
OPENAI_API_KEY="sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx"
OPENAI_ORG_ID="org-xxxxxxxx"

# Security & JWT Tokens
JWT_SECRET="e9f0d8a7c6b5a4e3d2c1b0a9f8e7d6c5"
JWT_EXPIRATION="900s" # 15 minutes
JWT_REFRESH_SECRET="a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6"
ENCRYPTION_KEY="32_character_hex_master_secret"

# Outbound Email SMTP
SMTP_HOST="smtp.mailgun.org"
SMTP_PORT=587
SMTP_USER="postmaster@lead.arsh-textile.uz"
SMTP_PASS="smtp_password_here"
SMTP_FROM="ARSH Textile Sales <sales@lead.arsh-textile.uz>"

# Sentry Observability
SENTRY_DSN="https://xxxx@sentry.io/xxxx"
```

---

## 4. Disaster Recovery & Backup Strategy

1. **Automated Daily PostgreSQL Dumps:** Daily `pg_dump` compressed backups sent to an off-site S3 bucket with 30-day versioning.
2. **Point-in-Time Recovery (PITR):** Write-Ahead Logging (WAL) archived continuously to MinIO.
3. **Graceful Worker Shutdown:** All BullMQ worker containers handle `SIGTERM` signals, allowing ongoing browser tasks to complete or re-enqueue before container teardown.

---
*End of Deployment, DevOps & Infrastructure Document.*
