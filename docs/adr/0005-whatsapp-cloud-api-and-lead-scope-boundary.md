# 5. WhatsApp Cloud API Integration and Scope Boundary (Sales Intelligence vs ERP)

## Status
Accepted

## Context
A key design question arose regarding whether the platform should expand into back-office 1C Enterprise ERP inventory/loom tracking or stay strictly focused on top-of-funnel B2B buyer discovery, AI qualification, and multi-channel outreach (Email, Telegram, WhatsApp). Additionally, many wholesale buyers in Kazakhstan, Russia, and Uzbekistan conduct business via WhatsApp.

## Decision
1. **Scope Boundary**: The platform is strictly an autonomous **Lead Intelligence & B2B Sales Acquisition Engine**. Back-office warehouse ERP, loom telemetry, and factory floor operations are explicitly **Out of Scope**.
2. **Channel Expansion**: We integrate the official **Meta WhatsApp Business Cloud API** for rich interactive outreach (pre-approved templates with quick-reply CTA buttons like "Request Swatch" or "View Price List") and live 2-way chat inside the CRM.

## Consequences
Keeps the product lean, high-velocity, and laser-targeted on sales acquisition and lead conversion without the immense complexity and lock-in of enterprise ERP integrations.
