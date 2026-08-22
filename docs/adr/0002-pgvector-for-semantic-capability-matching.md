# 2. PostgreSQL pgvector for Semantic Product Capability Matching

## Status
Accepted

## Context
When discovering apparel brands from unstructured online sources (marketplace storefront descriptions, catalog titles), matching them to specific factory sewing lines and fabric weights (e.g. 100% combed cotton 200 GSM vs pique polo 220 GSM) cannot rely on simple keyword regex.

## Decision
We store 1536-dimensional embeddings generated via OpenAI `text-embedding-3-small` in a `vector(1536)` column on the PostgreSQL `products` table using the `pgvector` extension. Cosine similarity queries determine the best matching factory line for each prospect lead.

## Consequences
Eliminates the need for a separate vector database (like Pinecone or Qdrant), keeping transactional data and vector search unified inside PostgreSQL with multi-tenant tenant isolation.
