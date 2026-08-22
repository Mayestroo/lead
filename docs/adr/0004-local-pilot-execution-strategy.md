# 4. Local Pilot and Live Test Scraping Execution Strategy

## Status
Accepted

## Context
Prior to cloud deployment, the platform requires verification against live Wildberries marketplace storefronts and Telegram wholesale inquiries to calibrate scraping rate limits, proxy rotation efficiency, and OpenAI scoring accuracy with real prospect data.

## Decision
Run the initial discovery and outreach pilot locally on the developer machine using Docker Compose (PostgreSQL 16 with `pgvector`, Redis 7, MinIO) and local monorepo services (`apps/web`, `apps/api`, `apps/worker-orchestrator`, `apps/browser-worker`).

## Consequences
Allows zero-cost live testing and iterative prompt tuning with real B2B garment buyers before provisioning production cloud servers.
