# 3. Human-in-the-Loop (HITL) Guardrail for B2B Cold Outreach

## Status
Accepted

## Context
Fully autonomous cold emailing and Telegram messaging to B2B apparel brands can result in spam complaints, domain reputation blacklisting, and brand misrepresentation if an LLM hallucinates prices, factory MOQs, or delivery terms.

## Decision
All AI-generated outreach drafts are initially assigned `approvalState = "PENDING_APPROVAL"`. No message is dispatched through SMTP or Telegram until a factory sales manager reviews, optionally edits, and explicitly clicks "Approve & Dispatch".

## Consequences
Guarantees 100% human oversight on outgoing commercial communications, protects domain sender reputation, and allows managers to tailor commercial offers before dispatch.
