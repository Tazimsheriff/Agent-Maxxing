# 🥩 Carnivore - Autonomous Conversational BI Agent & LLM Database Orchestrator

> **Hackathon Submission:** An enterprise-grade, end-to-end Conversational Business Intelligence (BI) Agent built with **Next.js 15**, **Vercel AI SDK**, **LibSQL / SQLite**, **Recharts**, and **Mermaid.js**. Carnivore translates natural language requests into safe SQL, streams real-time data visualizations, renders live SVG Entity-Relationship (ER) diagrams, and delivers strategic executive takeaways.

---

## 📑 Table of Contents
- [🥩 Carnivore - Autonomous Conversational BI Agent \& LLM Database Orchestrator](#-carnivore---autonomous-conversational-bi-agent--llm-database-orchestrator)
  - [📑 Table of Contents](#-table-of-contents)
  - [🌟 Executive Summary \& Vision](#-executive-summary--vision)
  - [✨ Key Architecture \& Capabilities](#-key-architecture--capabilities)
  - [🛠️ Comprehensive Tech Stack \& Framework Breakdown](#️-comprehensive-tech-stack--framework-breakdown)
  - [🤖 Agent Framework \& Multi-Provider AI Architecture](#-agent-framework--multi-provider-ai-architecture)
  - [🔧 Deep Dive: The 5 Core Agent Tools](#-deep-dive-the-5-core-agent-tools)
    - [1. `get_schema`](#1-get_schema)
    - [2. `execute_query`](#2-execute_query)
    - [3. `generate_chart`](#3-generate_chart)
    - [4. `generate_flowchart`](#4-generate_flowchart)
    - [5. `explain_data`](#5-explain_data)
  - [🗄️ Database Architecture \& Dataset Details](#️-database-architecture--dataset-details)
    - [Chinook Media SQLite Database Specifications](#chinook-media-sqlite-database-specifications)
    - [Chinook Table Schema Overview (11 Tables)](#chinook-table-schema-overview-11-tables)
  - [🛡️ Security \& Read-Only SQL Guardrails](#️-security--read-only-sql-guardrails)
  - [🔄 End-to-End System Workflow](#-end-to-end-system-workflow)
  - [🚀 Quick Start \& Local Setup Guide](#-quick-start--local-setup-guide)
    - [Prerequisites](#prerequisites)
    - [1. Clone Repository \& Install Dependencies](#1-clone-repository--install-dependencies)
    - [2. Configure Environment Variables](#2-configure-environment-variables)
    - [3. Verify \& Seed Database](#3-verify--seed-database)
    - [4. Launch Development Server](#4-launch-development-server)
  - [⚙️ Environment Configuration Guide](#️-environment-configuration-guide)
  - [🐳 Docker \& Cloud Deployment](#-docker--cloud-deployment)
    - [Option A: Docker Compose (Recommended)](#option-a-docker-compose-recommended)
    - [Option B: Manual Docker CLI](#option-b-manual-docker-cli)
    - [Option C: Railway Cloud 1-Click Deployment](#option-c-railway-cloud-1-click-deployment)
  - [🧪 Valid Query Categories \& Sample Prompts](#-valid-query-categories--sample-prompts)
  - [📂 Project Directory Layout](#-project-directory-layout)
  - [📜 License](#-license)

---

## 🌟 Executive Summary & Vision

Traditional Business Intelligence tools require non-technical stakeholders to rely on data engineering teams to craft SQL queries, build custom dashboards, and prepare static reports. **Carnivore** eliminates this friction by serving as an autonomous, conversational interface directly connected to relational database engines.

By combining deterministic multi-tool AI orchestration with generative client hydration, Carnivore allows users to ask complex analytical questions—such as *"Compare total invoice sales across genres from 2021 to 2025 with a line chart and draw an ER diagram"*—and receive immediate, multi-modal answers:

1. **Exact, Safe Read-Only SQL Statements** with performance timing metrics and raw inspectable table rows.
2. **Interactive Recharts Data Visualizations** (Bar, Line, Pie, Scatter Plots).
3. **Live SVG Diagrams** (Mermaid.js Entity-Relationship Diagrams & Process Workflows).
4. **Executive Business Summaries** synthesizing key takeaways and anomaly detections.

---

## ✨ Key Architecture & Capabilities

* **💬 Generative UI & Real-Time Tool Streaming:** Powered by Vercel AI SDK `streamText` with progressive event streaming (`x-vercel-ai-ui-stream`). UI elements render incrementally as the agent executes tool steps.
* **🛡️ Safe Read-Only Execution Engine:** Enforces strict read-only query rules using regex blocklists (`DROP`, `DELETE`, `UPDATE`, `INSERT`, `ALTER`, `TRUNCATE`, `EXEC`), preventing database state mutation or multi-statement SQL injection.
* **📊 Dynamic Multi-Type Data Visualizations (Recharts):**
  * **Bar Chart:** Categorical revenue, track count, and sales rep comparison.
  * **Line Chart:** Multi-year monthly sales velocity and revenue trends.
  * **Pie Chart:** Geographic customer demographic distribution.
  * **Scatter Plot:** Correlation analysis between pricing and sales volume.
* **🕸️ Dynamic Flowcharts & ERDs (Mermaid.js):**
  * **ER Diagrams (`erDiagram`):** Client-side SVG generation displaying primary keys, foreign key constraints, and 1:N cardinalities across database tables.
  * **Process Flow Diagrams (`flowchart`):** Visualizes operational business workflows.
* **🔍 Full Transparency Accordions:** Every AI-generated query features an expandable container displaying the executed SQL code, execution duration in milliseconds (`executionTimeMs`), returned row counts, and an interactive raw data table.
* **⚡ Zero-Native Binary Cross-Platform Database:** Built on `@libsql/client` (LibSQL / SQLite engine), enabling lightweight, zero-dependency deployment across Windows, Linux, macOS, Docker containers, and Vercel serverless environments.
* **🎯 Deterministic Multi-Intent Fallback Engine:** Includes an autonomous calculation stream fallback that processes multi-intent queries natively even if LLM provider keys are unavailable or rate-limited.

---

## 🛠️ Comprehensive Tech Stack & Framework Breakdown

| Layer | Technology | Version | Purpose & Usage in Project |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router)** | `v15.5.22` | Core application framework providing React Server Components, Client Components, and API Edge Routes. |
| **UI Library** | **React** | `v19.0.0` | High-performance reactive UI rendering with strict state separation and client hooks. |
| **Agent Framework** | **Vercel AI SDK (`ai`)** | `v4.1.17` | Core agentic loop orchestration, tool execution streaming (`streamText`), and message handling. |
| **AI Provider SDK (Google)** | **`@ai-sdk/google`** | `v1.1.8` | Native Google Generative AI integration for Gemini 2.5 Flash and Gemini 1.5 Pro models. |
| **AI Provider SDK (OpenAI)** | **`@ai-sdk/openai`** | `v1.1.9` | OpenAI GPT-4o integration and OpenRouter unified API provider routing. |
| **Database Client** | **`@libsql/client`** | `v0.14.0` | Cross-platform SQLite & Turso database client supporting local files and cloud database sync. |
| **Database Engine** | **SQLite (Chinook DB)** | 3.x | In-process relational database engine holding 11 tables and 15,000+ records. |
| **Chart Visualization** | **Recharts** | `v2.15.1` | Declarative SVG chart library rendering responsive Bar, Line, Pie, and Scatter components. |
| **Diagram Engine** | **Mermaid.js** | `v11.4.1` | Client-side diagram parsing engine generating dynamic SVG ERDs and flowcharts. |
| **Markdown Parsing** | **Marked** | `v15.0.6` | Fast markdown compiler for formatting AI text responses with safe HTML rendering. |
| **Data Validation** | **Zod** | `v3.24.1` | Strict runtime parameter validation for all 5 agent tool definitions and LLM responses. |
| **Styling & Design** | **Tailwind CSS** | `v3.4.17` | Utility-first CSS framework combined with custom glassmorphism design system utilities. |
| **Icons** | **Lucide React** | `v0.474.0` | Modern, lightweight icon suite for UI components and status indicators. |
| **Dev Engine** | **TypeScript & TSX** | `v5.7.3` | End-to-end type safety, interfaces, and direct script execution for database seeding (`tsx`). |
| **Containerization** | **Docker & Compose** | Multi-Stage | Production-ready Linux container build with persistent disk volume mounts for SQLite. |
| **Cloud Hosting** | **Railway Cloud** | Configuration | Configured via `railway.json` for 1-click cloud container hosting with persistent storage. |

---

## 🤖 Agent Framework & Multi-Provider AI Architecture

Carnivore implements a flexible, multi-provider LLM pipeline in `app/api/chat/route.ts`. The orchestrator executes tools in an iterative, multi-step agent loop (`maxSteps: 8`) with deterministic temperature controls (`temperature: 0`).

```
[ User Request ]
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│                 Next.js API Route (/api/chat)               │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Multi-Provider Fallback Router              │
│  1. OpenRouter (Gemini 2.5 / Claude / DeepSeek)             │
│  2. Direct Google Gemini API (@ai-sdk/google)                │
│  3. Direct OpenAI API (@ai-sdk/openai)                      │
│  4. Local Ollama Fallback (llama3.2)                        │
│  5. Autonomous Calculation Engine (Zero-Key Fallback)       │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│               Vercel AI SDK Tool Loop (maxSteps: 8)         │
│  ┌──────────────┐ ┌───────────────┐ ┌────────────────────┐   │
│  │  get_schema  │ │ execute_query │ │   generate_chart   │   │
│  └──────────────┘ └───────────────┘ └────────────────────┘   │
│  ┌────────────────────┐ ┌─────────────────────┐             │
│  │ generate_flowchart │ │     explain_data    │             │
│  └────────────────────┘ └─────────────────────┘             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│             Real-Time Data Stream to Client UI              │
│  (Hydrates SqlAccordion, ChartRenderer, MermaidRenderer)     │
└──────────────────────────────┬──────────────────────────────┘
```

---

## 🔧 Deep Dive: The 5 Core Agent Tools

Carnivore defines 5 modular agent tools in [`lib/agent/tools.ts`](file:///t:/agent%20maxxing/lib/agent/tools.ts), backed by strict Zod schemas:

### 1. `get_schema`
* **Description:** Retrieves the database structure including table names, column details, data types, primary keys, foreign key constraints, and live row counts.
* **Zod Parameters:**
  ```typescript
  z.object({
    tableName: z.string().optional().describe('Optional table name to filter schema. Omit for full schema.')
  })
  ```
* **Return Format:** JSON schema object detailing all 11 tables and column metadata.

### 2. `execute_query`
* **Description:** Safely executes a read-only SQL `SELECT` query against the SQLite database with execution latency measurements.
* **Zod Parameters:**
  ```typescript
  z.object({
    query: z.string().describe('The SQL SELECT query string to execute.'),
    purpose: z.string().describe('Brief explanation of query purpose.')
  })
  ```
* **Return Format:** `{ success, sql, executionTimeMs, rowCount, columns, rows, purpose }`

### 3. `generate_chart`
* **Description:** Generates structured dataset payloads for rendering interactive Recharts visualizations (Bar, Line, Pie, Scatter).
* **Zod Parameters:**
  ```typescript
  z.object({
    chartType: z.enum(['bar', 'line', 'pie', 'scatter']),
    title: z.string(),
    description: z.string().optional(),
    xAxisKey: z.string(),
    yAxisKeys: z.union([z.string(), z.array(z.string())]).transform((v) => (Array.isArray(v) ? v : [v])),
    data: z.array(z.record(z.any()))
  })
  ```
* **Return Format:** Standardized chart spec hydrated by `ChartRenderer.tsx`.

### 4. `generate_flowchart`
* **Description:** Formats Mermaid.js diagram markup (`erDiagram`, `flowchart`, `sequenceDiagram`) for dynamic client-side SVG rendering.
* **Zod Parameters:**
  ```typescript
  z.object({
    diagramType: z.enum(['erDiagram', 'flowchart', 'sequenceDiagram']),
    title: z.string(),
    mermaidSyntax: z.string().describe('Valid Mermaid.js diagram markup syntax.'),
    explanation: z.string().optional()
  })
  ```
* **Return Format:** Diagram specification hydrated by `MermaidRenderer.tsx`.

### 5. `explain_data`
* **Description:** Synthesizes raw database records into strategic business takeaways, key bullet points, and executive summaries.
* **Zod Parameters:**
  ```typescript
  z.object({
    headline: z.string().describe('Executive summary headline.'),
    keyTakeaways: z.array(z.string()).describe('List of key data takeaways.'),
    detailedExplanation: z.string().describe('In-depth business context.')
  })
  ```
* **Return Format:** Formatted insight card with bulleted points and summary text.

---

## 🗄️ Database Architecture & Dataset Details

Carnivore operates on the industry-standard **Chinook Media SQLite Database**.

### Chinook Media SQLite Database Specifications

* **Invoice Sales Timeline:** Transactions span **January 1, 2021 to December 22, 2025** (5 full calendar years: 2021, 2022, 2023, 2024, 2025). Total revenue across **412 invoices** is **$2,328.98 USD**.
* **Media Catalog:** **3,503 audio/video tracks** across **347 albums**, **275 artists**, **25 music genres**, and **5 media audio/video formats**.
* **Global Customer Base:** **59 customer accounts** spread across **24 countries** (USA: 13, Canada: 8, France: 5, Brazil: 5, Germany: 4, UK: 3, etc.).
* **Employee Roster:** Store support employees hired between **August 2002 and March 2004**.
* **Currency:** All pricing and invoice amounts are strictly stored in **USD ($)** ($0.99 or $1.99 per track).

### Chinook Table Schema Overview (11 Tables)

```
  ┌──────────┐        ┌──────────┐        ┌───────────┐
  │  Artist  ├──1:N───┤  Album   ├──1:N───┤   Track   │
  └──────────┘        └──────────┘        └─────┬─────┘
                                                │
                                 ┌──────────────┼──────────────┐
                                 │ 1:N          │ 1:N          │ 1:N
                                 ▼              ▼              ▼
                          ┌────────────┐  ┌───────────┐  ┌───────────┐
                          │InvoiceLine │  │   Genre   │  │ MediaType │
                          └─────┬──────┘  └───────────┘  └───────────┘
                                │ N:1
                                ▼
                          ┌────────────┐        ┌───────────┐
                          │  Invoice   ├──N:1───┤ Customer  │
                          └────────────┘        └─────┬─────┘
                                                      │ N:1
                                                      ▼
                                                ┌───────────┐
                                                │ Employee  │
                                                └───────────┘
```

---

## 🛡️ Security & Read-Only SQL Guardrails

Carnivore implements strict defense-in-depth safety controls in [`lib/db/index.ts`](file:///t:/agent%20maxxing/lib/db/index.ts) to guarantee zero state mutation:

1. **Keyword Blocklist Enforcement:**
   Regexp checks block destructive SQL statements prior to execution:
   ```typescript
   const forbiddenKeywords = [
     /DROP\s+/i, /DELETE\s+/i, /INSERT\s+/i, 
     /UPDATE\s+/i, /ALTER\s+/i, /CREATE\s+/i, 
     /TRUNCATE\s+/i, /EXEC\s+/i
   ];
   ```
2. **Anti-Injection Multi-Statement Prevention:**
   Queries containing semicolons intended for multi-statement execution are rejected:
   ```typescript
   if (sqlTrimmed.split(';').filter((s) => s.trim().length > 0).length > 1) {
     throw new Error("Security Error: Multi-statement execution prohibited.");
   }
   ```
3. **Structured Error Interception:**
   Errors are classified into explicit categories (`SAFE_SQL_VIOLATION`, `INVALID_PARAMS`, `DATA_NOT_FOUND`, `DB_TIMEOUT`, `DB_ERROR`) without crashing the server process.

---

## 🔄 End-to-End System Workflow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as Next.js React UI
    participant Route as /api/chat Route
    participant Agent as Vercel AI SDK Orchestrator
    participant DB as LibSQL / SQLite Engine
    participant Renderer as Generative UI Renderers

    User->>UI: Types "Show top 5 artists by tracks with a bar chart"
    UI->>Route: POST /api/chat { messages }
    Route->>Agent: Initialize streamText with system prompt & schema
    Agent->>DB: get_schema()
    DB-->>Agent: Returns 11 database tables schema
    Agent->>DB: execute_query("SELECT a.Name, COUNT(t.TrackId)...")
    DB-->>Agent: Returns 5 rows in 2.4ms
    Agent->>Agent: generate_chart(chartType: 'bar', data: [...])
    Agent->>Agent: explain_data(headline: 'Catalog Insights', ...)
    Agent-->>UI: Streams text & tool results
    UI->>Renderer: Hydrates SqlAccordion, ChartRenderer, Insight Card
    Renderer-->>User: Displays interactive Bar Chart & SQL transparency
```

---

## 🚀 Quick Start & Local Setup Guide

### Prerequisites
* **Node.js:** `v18.17.0` or higher
* **npm:** `v9.0.0` or higher
* **Git:** Installed on system

### 1. Clone Repository & Install Dependencies
```bash
git clone https://github.com/Tazimsheriff/Agent-Maxxing.git
cd Agent-Maxxing
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory:
```bash
cp .env.example .env.local
```
Add your preferred API key (see [Environment Configuration Guide](#️-environment-configuration-guide)).

### 3. Verify & Seed Database
Verify database connection and test sample queries:
```bash
npx tsx test-db.ts
```
*(Optional)* To reset or re-seed the SQLite database:
```bash
npm run db:seed
```

### 4. Launch Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Environment Configuration Guide

Carnivore supports multiple LLM providers seamlessly. Configure `.env.local` with one of the following setups:

| Provider | Environment Variable | Model Variable | Default Model |
| :--- | :--- | :--- | :--- |
| **OpenRouter (Recommended)** | `OPENROUTER_API_KEY` | `OPENROUTER_MODEL` | `google/gemini-2.5-flash` |
| **Google Gemini Direct** | `GOOGLE_GENERATIVE_AI_API_KEY` | `GEMINI_MODEL` | `gemini-2.5-flash` |
| **OpenAI Direct** | `OPENAI_API_KEY` | `OPENAI_MODEL` | `gpt-4o` |
| **Local Ollama** | `OLLAMA_BASE_URL` | `OLLAMA_MODEL` | `llama3.2` |

**Sample `.env.local`:**
```env
# OpenRouter (Recommended for access to Gemini, Claude, DeepSeek)
OPENROUTER_API_KEY=sk-or-v1-your_openrouter_api_key_here
OPENROUTER_MODEL=google/gemini-2.5-flash

# SQLite Database Location
DATABASE_PATH=./data/chinook.db
```

---

## 🐳 Docker & Cloud Deployment

Carnivore is packaged with production-ready Docker configurations featuring multi-stage builds and persistent volume mounting.

### Option A: Docker Compose (Recommended)
```bash
# Build container and launch service on port 3000
docker compose up --build
```
Access application at `http://localhost:3000`.

### Option B: Manual Docker CLI
```bash
# 1. Build Docker Image
docker build -t carnivore-agent .

# 2. Run Container with Environment Variables
docker run -p 3000:3000 \
  -e GOOGLE_GENERATIVE_AI_API_KEY=your_key_here \
  -v $(pwd)/data:/app/data \
  carnivore-agent
```

### Option C: Railway Cloud 1-Click Deployment
1. Push repository to GitHub.
2. Log into **Railway.app** and select **New Project** ➔ **Deploy from GitHub repo**.
3. Railway automatically detects [`railway.json`](file:///t:/agent%20maxxing/railway.json) and builds using the multi-stage `Dockerfile`.
4. Set environment variable `OPENROUTER_API_KEY` or `GOOGLE_GENERATIVE_AI_API_KEY` in the Railway dashboard.

---

## 🧪 Valid Query Categories & Sample Prompts

| Category | Sample Prompt | Expected Agent Tools Triggered |
| :--- | :--- | :--- |
| **📅 Financial Revenue** | *"Show total invoice sales revenue grouped by year from 2021 to 2025 with a line chart"* | `execute_query` ➔ `generate_chart` (Line) ➔ `explain_data` |
| **🎸 Music Catalog** | *"Show top 5 artists by total catalog tracks with a bar chart"* | `execute_query` ➔ `generate_chart` (Bar) ➔ `explain_data` |
| **🥧 Demographics** | *"Show customer distribution by country with a pie chart"* | `execute_query` ➔ `generate_chart` (Pie) ➔ `explain_data` |
| **👔 Sales Performance** | *"Which sales support employee generated the highest total customer invoice revenue?"* | `execute_query` ➔ `generate_chart` (Bar) ➔ `explain_data` |
| **🕸️ ER Diagramming** | *"Draw me the complete ER diagram for this Chinook database showing tables and foreign keys"* | `get_schema` ➔ `generate_flowchart` (Mermaid ERD) |

---

## 📂 Project Directory Layout

```
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts          # Vercel AI SDK multi-provider streamText API route
│   │   └── schema/
│   │       └── route.ts          # Database schema inspector API endpoint
│   ├── globals.css                # Tailwind CSS & custom glassmorphic utilities
│   ├── layout.tsx                 # Root layout & page metadata
│   └── page.tsx                   # Main chat page & sidebar navigation
├── components/
│   ├── chat/
│   │   └── chat-messages.tsx      # Generative UI message renderer & streaming hooks
│   ├── schema/
│   │   └── schema-drawer.tsx      # Slide-over database schema explorer component
│   ├── ui/
│   │   └── sql-accordion.tsx      # SQL code transparency, execution timing & table grid
│   └── visualizations/
│       ├── chart-renderer.tsx     # Recharts Bar, Line, Pie, and Scatter plot component
│       └── mermaid-renderer.tsx   # Client-side Mermaid.js SVG ERD & flowchart component
├── data/
│   └── chinook.db                 # Chinook SQLite Database file (11 tables, 15,000+ records)
├── lib/
│   ├── agent/
│   │   └── tools.ts               # Definitions & Zod schemas for all 5 agent tools
│   └── db/
│       ├── index.ts               # LibSQL client instance & safe read-only SQL engine
│       └── seed.ts                # Expanded multi-year SQLite seeder script
├── public/                        # Static web assets & public media
├── .dockerignore                  # Docker build exclude rules
├── .env.example                   # Environment variable template
├── Dockerfile                     # Multi-stage production container configuration
├── docker-compose.yml             # Local multi-container execution manifest
├── next.config.mjs                # Next.js framework configuration
├── package.json                   # Project scripts & package dependencies
├── postcss.config.mjs             # PostCSS processing configuration
├── railway.json                   # Railway Cloud deployment manifest
├── tailwind.config.ts             # Tailwind CSS theme & animation extensions
└── tsconfig.json                  # TypeScript compiler settings
```

---

## 📜 License

Distributed under the **MIT License**. Created for the Intelligent LLM Database Agent Hackathon.
