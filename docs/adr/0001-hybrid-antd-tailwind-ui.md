# 1. Hybrid Ant Design v5 and Tailwind CSS UI Architecture

## Status
Accepted

## Context
The Next.js 15 App Router web application requires both rich, high-density tabular data management (sorting, pagination, complex form validations) and modern dark luxury visual aesthetics with glassmorphism for factory brand identity.

## Decision
We adopted a hybrid UI approach:
1. **Ant Design v5** (`antd@^5.24.1` with `@ant-design/nextjs-registry`) handles data-heavy tables, multi-field filters, form modals, and slide-over drawers.
2. **Tailwind CSS** handles page layouts, KPI card containers, gradients, and custom brand visual styling.
3. **Lucide React** is standardized across all custom UI and Ant Design icon slots.

## Consequences
Provides zero-flash SSR hydration with `@ant-design/nextjs-registry` while giving sales managers dense, sortable B2B data tools alongside sleek dark mode aesthetics.
