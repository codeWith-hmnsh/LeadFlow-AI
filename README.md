# GrowEasy AI — Intelligent CRM Lead CSV Importer 🚀

> **Software Developer Assignment Submission (Intern / Full-Time)**  
> **Prepared for:** GrowEasy (`varun@groweasy.ai`)  
> **Tech Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS, Google Gemini AI SDK, Zod, PapaParse, Lucide Icons.

---

## 🌟 Executive Overview

The challenge of importing CRM leads is not parsing CSV syntax—it is bridging the gap between messy, unpredictable real-world spreadsheets (such as Facebook Lead Ads, Google Ads exports, or agency reports) and a strict, standardized CRM database schema.

**GrowEasy AI Importer** solves this using an innovative **Two-Phase Gemini AI Architecture** combined with a robust **Fuzzy Matching & Normalization Engine**. It allows users to drag-and-drop *any* CSV spreadsheet with arbitrary column headers and formatting, intelligently maps the columns, normalizes contact numbers and emails, enforces strict enum rules, and exports clean JSON or CSV data ready for immediate CRM ingestion.

---

## 🏛️ Architectural Highlights & Key Engineering Decisions

### 1. Two-Phase Gemini Architecture (Why not dump the whole CSV into an LLM?)
Sending thousands of raw CSV rows directly into an LLM in a single prompt is slow, expensive, prone to context-window truncation, and causes hallucinations. Instead, our system decouples **Schema Understanding** from **Data Extraction**:
- **Phase 1: Intelligent Header Mapping (`POST /api/preview`)**  
  The frontend sends the raw column headers and top 3 sample rows to Google Gemini (`gemini-2.5-flash`). Gemini analyzes semantic context (e.g., recognizing that `"Cust Name"` maps to `"name"`, or `"Primary Email"` maps to `"email"`) and returns a JSON mapping table with confidence scores and reasoning. The user verifies this mapping in an interactive UI.
- **Phase 2: High-Speed Batch Extraction (`POST /api/import`)**  
  With the schema established, the application streams records to Gemini in optimized chunks of **25 records per batch**. Each batch applies the confirmed header mapping, normalizes fields, and enforces strict enum rules. This approach guarantees **100% schema compliance, linear scalability, and zero token waste**.

### 2. Auto-Repair & Fuzzy Matching Engine (`src/lib/repair.ts`)
Real-world CRM data often contains informal or typo-ridden status codes. Our system enforces GrowEasy's strict enum rules without losing leads:
- **Strict Enum Enforcement:** Validates against the 4 required statuses: `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, and `SALE_DONE`.
- **Intelligent Fuzzy Repair:** Automatically maps informal terms (e.g., `"Good Lead"`, `"Hot Demo"`, `"Follow up"` → `GOOD_LEAD_FOLLOW_UP`; `"Closed Deal"`, `"Won"` → `SALE_DONE`; `"No Answer"`, `"Busy"` → `DID_NOT_CONNECT`; `"Not Interested"`, `"Junk"` → `BAD_LEAD`).
- **Data Source Normalization:** Converts strings like `"meridian tower"` into lowercase snake_case (`meridian_tower`), and automatically clears unknown or unrecognized campaign sources (Rule 2).

### 3. Contact Normalization & Multi-Value Preservation (`src/lib/normalize.ts`)
A frequent failure point in CRM ingestion is when lead forms contain multiple numbers or emails in a single cell (e.g., `"+91 9876543210 / 022-1234567"` or `"primary@test.com, personal@test.com"`):
- **Phone Splitting:** Automatically extracts the telephone country code (defaulting to `+91`), sets the primary 10-digit number to `mobile_without_country_code`, and preserves any additional alternate numbers by appending them to `crm_note` (Rule 1).
- **Email Splitting:** Isolates the primary email address and saves secondary email contacts safely in `crm_note`.

### 4. Zod Skip Logic & Data Isolation (`src/schemas/crmSchema.ts`)
Rather than failing an entire import due to a few corrupt rows, the system applies Zod schema validation to every individual lead:
- **Contact Rule Enforcement:** Records lacking *both* a primary email and a mobile phone number are marked as `shouldSkip: true` with descriptive failure reasons (`"Missing both Primary Email and Mobile Number"`).
- **Tabbed Dashboard Isolation:** Valid leads are grouped into the **Successfully Imported** table (ready for download), while skipped rows are isolated in a dedicated **Skipped Records Report** with exact row numbers and violation reasons for easy debugging.

---

## ✨ Features & Premium UI/UX Design

- **💎 State-of-the-Art Glassmorphism UI:** Designed with deep dark-mode palettes, subtle gradients, micro-animations, and responsive layouts that wow at first glance.
- **⚡ 1-Click Built-In Test Datasets:** Evaluate the engine immediately without needing to hunt for CSV files! Includes 3 built-in test datasets:
  1. *Facebook Lead Ads Export* (Custom headers like `full_name`, `phone_number`, `campaign_name`).
  2. *Real Estate Builder CRM Spreadsheet* (Multi-phone strings, informal statuses like `"Good Lead"`, custom developer notes).
  3. *GrowEasy Standard Lead Template* (Baseline reference data).
- **⚙️ Interactive Gemini Model Switcher:** Seamlessly switch between `gemini-2.5-flash` (default, lightning fast), `gemini-2.5-pro`, `gemini-1.5-pro`, and `gemini-1.5-flash` directly from the navigation bar.
- **📊 Real-Time Animated Batch Progress:** Watch live processing metrics, rows/second velocity, and immediate import vs. skip counters.
- **📥 Instant Export Utilities:** Download clean data as **GrowEasy CRM JSON**, **GrowEasy CRM CSV**, or export the **Skipped Records Audit Report (.csv)**.

---

## 🛠️ Getting Started & Local Development

### Prerequisites
- Node.js (v18+ recommended)
- A free Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Clone & Install Dependencies
```bash
git clone <repository_url>
cd internship-02
npm install
```

### 2. Environment Setup
Copy the example environment file and add your Gemini API Key:
```bash
cp .env.example .env.local
```
Open `.env.local` and set:
```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
```
*(Note: You can also paste or change your API key dynamically in the application settings modal while running!)*

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to experience the AI CSV Importer.

### 4. Run Automated Verification Suite
We include an automated unit testing script that tests normalization, multi-phone splitting, status fuzzy matching, and Zod skip logic:
```bash
npx tsx scripts/test-validation.ts
```

### 5. Build for Production (Vercel Ready)
```bash
npm run build
npm start
```
The application is stateless and optimized for zero-config serverless deployment on Vercel or Netlify.

---

## 📂 Codebase Structure

```
├── scripts/
│   └── test-validation.ts       # Automated unit verification suite
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── preview/route.ts # Phase 1 API: Gemini Header Mapping
│   │   │   └── import/route.ts  # Phase 2 API: Gemini Batch Extraction & Repair
│   │   ├── globals.css          # Design system & dark mode tokens
│   │   ├── layout.tsx           # App metadata & root layout
│   │   └── page.tsx             # Main multi-step orchestration state machine
│   ├── components/
│   │   ├── common/Header.tsx    # Navigation bar with API key modal & model switcher
│   │   ├── upload/UploadZone.tsx# Drag-and-drop zone & 1-click sample dataset selectors
│   │   ├── preview/PreviewTable.tsx # Raw CSV preview with sticky headers & stats
│   │   ├── mapping/MappingPanel.tsx # Interactive AI schema verification board
│   │   ├── progress/ImportProgress.tsx # Real-time batch progress & speed indicator
│   │   └── result/
│   │       ├── SummaryCards.tsx # Results metrics cards (success rate, processed count)
│   │       └── ResultTable.tsx  # Tabbed table with search, filters & JSON/CSV exports
│   ├── lib/
│   │   ├── batch.ts             # Chunking utilities & exponential backoff retry logic
│   │   ├── constants.ts         # Built-in sample CSV datasets
│   │   ├── gemini.ts            # Google GenAI SDK wrapper
│   │   ├── normalize.ts         # Phone, email & date data cleaning engine
│   │   └── repair.ts            # Fuzzy matching & enum repair rules
│   ├── prompts/
│   │   ├── mappingPrompt.ts     # System prompt for Phase 1 header analysis
│   │   └── extractionPrompt.ts  # System prompt for Phase 2 batch extraction
│   ├── schemas/
│   │   └── crmSchema.ts         # Zod validation schemas & skip rule logic
│   └── types/
│       └── crm.ts               # TypeScript interfaces for GrowEasy CRM records
```

---

## 📜 Assignment Compliance Checklist

- [x] **Intelligent AI Schema Mapping:** Maps arbitrary column names to GrowEasy CRM fields using Gemini AI.
- [x] **Rule 1 — Phone Normalization & Multi-phone Splitting:** Normalizes country code (`+91`), sets primary mobile, and appends extra phone numbers or emails to `crm_note`.
- [x] **Rule 2 — Data Source Formatting:** Converts known campaigns to snake_case (`meridian_tower`) and clears unknown sources.
- [x] **Rule 3 — Skip Logic & Audit Reporting:** Skips records missing both email and mobile, logging exact violation reasons.
- [x] **Strict Enum Enforcement:** Fuzzy matches and repairs statuses into `GOOD_LEAD_FOLLOW_UP`, `SALE_DONE`, `DID_NOT_CONNECT`, and `BAD_LEAD`.
- [x] **Stateless & Scalable Architecture:** Designed with Next.js App Router and streaming batch chunks for reliable serverless execution.
