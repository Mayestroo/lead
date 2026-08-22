# Headless Browser & Multi-Source Discovery Engine
## AI Sales Agent Platform for Textile Factories

---

### Document Information
* **Document Identifier:** `DOC-SCRAPE-001`
* **Version:** 1.0.0
* **Core Technology:** Playwright + Chromium (Headless Worker Cluster), HTTPX / Node-Fetch, Residential Proxy Pools
* **Date:** 2026-08-22

---

## 1. Engine Architecture & Scraping Strategy

The Discovery Engine uses a **hybrid approach**: fast HTTP APIs / direct JSON requests whenever possible, switching to **Playwright headless browser workers** only when JavaScript rendering or anti-bot verification is required.

```mermaid
graph TD
    Job[Discovery Job from BullMQ] --> Router{Requires Full Browser?}
    
    Router -- Direct API / JSON --> HTTPWorker[Fast HTTP Request Worker]
    Router -- Client Rendered / Protected --> BrowserWorker[Playwright Headless Browser Worker]
    
    subgraph BrowserCluster ["Playwright Worker Pool"]
        BrowserWorker --> ContextManager[Ephemeral Context & Stealth Config]
        ContextManager --> ProxySelector[Rotating Residential Proxy Manager]
        ProxySelector --> Chromium[Chromium Browser Instance]
        Chromium --> ActionRunner[Execute Autonomous Tool Actions]
        ActionRunner --> Screenshot[Capture MinIO Audit Screenshot]
    end

    HTTPWorker --> ParsedData[Extract Clean HTML / JSON]
    ActionRunner --> ParsedData
    ParsedData --> DedupEngine[Entity Deduplication Engine]
```

---

## 2. Anti-Detection, Stealth & Proxy Infrastructure

### 2.1 Stealth Injection Layer
Every Playwright browser context executes custom evasion scripts before page scripts run (`addInitScript`):
1. **`navigator.webdriver` Masking:** Override `navigator.webdriver` to `undefined`.
2. **Chrome Runtime Emulation:** Mock `window.chrome` object with legitimate runtime properties.
3. **WebGL & Canvas Spoofing:** Randomize GPU vendor strings (e.g. `ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0)`) and add imperceptible noise to canvas hash outputs.
4. **Hardware Concurrency & Memory:** Set realistic CPU core counts (`navigator.hardwareConcurrency = 8`) and memory limits.

### 2.2 Residential Proxy Pool Management
* **Geo-Targeting:** Route traffic through residential exit nodes in the target market:
  * Wildberries / Ozon scraping $\rightarrow$ Russia / Kazakhstan exit nodes.
  * Uzum scraping $\rightarrow$ Uzbekistan exit nodes.
* **Session Persistence:** Sticky session IPs for 10 minutes during deep catalog crawls to avoid sudden IP changes during pagination.
* **Automatic Ban Recovery:** On `HTTP 429 Too Many Requests` or `HTTP 403 Forbidden`, mark proxy IP as cooling down for 15 minutes and immediately retry with a fresh node.

---

## 3. Source Provider Adapter Implementations

### 3.1 Wildberries Discovery Provider (`WildberriesProvider`)
* **Target:** Fashion & Apparel marketplace sellers.
* **Target Categories:** `Женская одежда` (Women's clothing), `Мужская одежда` (Men's clothing), `Трикотаж` (Knitwear), `Футболки` (T-shirts), `Худи` (Hoodies).
* **Extraction Workflow:**
  1. Search target query via WB Catalog API / Storefront search.
  2. Parse product cards: Seller ID, Seller Shop Name, Brand Name, Total SKU count, Aggregate Review Count, Price Range.
  3. Navigate to Seller Legal Profile modal: Extract Legal Entity Name (e.g., `ООО "МОДА ТРЕЙД"`), INN Tax ID, and OGRN registration.
  4. Query external corporate registry / search engine with `"{Legal Entity Name}" + "контакты"` or `"{Brand Name}" + "Telegram"` to discover executive contact info.

### 3.2 Ozon Discovery Provider (`OzonProvider`)
* **Target:** Ozon Clothing & Apparel sellers.
* **Extraction Workflow:**
  1. Crawl category catalog and extract brand storefronts.
  2. Collect brand metadata: Active listings count, customer rating, price tiers.
  3. Extract seller public legal details from seller information badge.

### 3.3 Google & Yandex B2B Dorking Engine (`SearchProvider`)
* **Search Operator Patterns:**
  * `"производство одежды" site:*.ru "бренд" "контакты"`
  * `"оптовые закупки одежды" (Москва OR Алматы OR Ташкент) "telegram"`
  * `"ищем швейную фабрику" OR "размещение заказа трикотаж"`
  * `site:instagram.com "бренд одежды" ("купить оптом" OR "вайлдберриз")`
* **Output:** Organic domain URLs parsed and fed into website crawler.

### 3.4 Telegram B2B Wholesale Group Monitor (`TelegramProvider`)
* **Target Channels:** Public Russian, Kazakh, and Uzbek textile trading groups (e.g. `Оптовики Садовод`, `WB/Ozon Продавцы`, `Текстиль Узбекистан`).
* **Extraction Workflow:**
  * Monitor public channels for keywords: `#ищупоставщика`, `#пошив`, `#трикотаж`, `#байеры`.
  * Extract public username of poster and channel admin contact.

---

## 4. Rate Limiting & Safety Parameters

| Provider Source | Max Requests / Minute | Max Concurrent Sessions | Retry Delay Backoff |
| :--- | :--- | :--- | :--- |
| **Wildberries Catalog** | 20 req / min | 4 sessions | Exponential (5s, 20s, 60s) |
| **Ozon Storefront** | 15 req / min | 3 sessions | Exponential (10s, 30s, 90s) |
| **Google Search** | 5 req / min | 1 session | Fixed (15s) with proxy swap |
| **Yandex Search** | 5 req / min | 1 session | Fixed (15s) with proxy swap |
| **Direct Company Websites** | 30 req / min | 10 sessions | Fixed (2s) |

---
*End of Headless Browser & Discovery Engine Document.*
