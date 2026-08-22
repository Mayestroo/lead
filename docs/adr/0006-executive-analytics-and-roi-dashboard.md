# 6. Executive Analytics, KPI Benchmarking, and Manual Logistics Boundary

## Status
Accepted

## Context
Factory CEOs and commercial directors need clear visibility into sales pipeline velocity, projected contract volume ($ USD), and return on investment (ROI) compared to traditional offline exhibition marketing (e.g. $15,000 CPM Moscow / TextileLegprom exhibition booths). Additionally, the logistics calculation for freight and customs is handled manually by human logistics departments rather than automated calculation engines.

## Decision
1. **Manual Logistics Boundary**: Freight transport, customs duties, and courier negotiations remain in the human domain. The platform records delivery addresses, courier tracking codes, and Incoterms without enforcing complex customs formulas.
2. **Executive KPI & ROI Dashboard**: We implement a high-density executive analytics suite in Next.js CRM (`/dashboard`) comparing AI lead generation CAC against traditional trade fairs, tracking channel conversion rates across Wildberries, Ozon, Telegram, and WhatsApp, and projecting monthly production capacity utilization.

## Consequences
Provides factory management with undeniable proof of cost savings and revenue pipeline growth while keeping the technical architecture uncluttered by regional tariff logic.
