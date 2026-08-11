# 🧠 DataMind - Intelligent LLM Agent for Database Interaction & Visualization

> **Hackathon Submission:** End-to-End Conversational AI System for Natural Language SQL Querying, Dynamic Visualizations, and Business Intelligence Insights.

DataMind bridges the gap between non-technical business users and complex SQL databases. By providing a ChatGPT-like conversational UI powered by Vercel AI SDK and the Vercel Eve agent pattern, DataMind automatically translates natural language into structured read-only SQL queries, renders dynamic data charts (Bar, Line, Pie, Scatter), generates Mermaid.js flowcharts/ER diagrams, and delivers executive summaries.

---

## 🌟 Key Features

* **💬 ChatGPT-Style Interface:** Real-time message streaming with multi-turn conversation memory and pre-built sample hackathon prompts.
* **🛡️ Safe Read-Only SQL Engine:** Strictly enforces `SELECT` / `WITH` statement execution with keyword blocklists (`DROP`, `DELETE`, `UPDATE` prevention) and injection safeguards.
* **📊 Dynamic Data Visualizations (Recharts):**
  * **Bar Chart:** Categorical revenue & sales comparisons.
  * **Line Chart:** Trends over time (monthly sales velocity).
  * **Pie Chart:** Proportional category distribution.
  * **Scatter Plot:** Price vs. volume correlation analysis.
* **🕸️ Flowcharts & Diagrams (Mermaid.js):**
  * **Entity-Relationship (ER) Diagrams:** Visualizes tables, primary keys, foreign key constraints, and cardinalities.
  * **Process Flow Diagrams:** Illustrates e-commerce order workflows (Placement ➔ Processing ➔ Warehouse ➔ Shipping).
* **🔍 Complete SQL Transparency:** Expandable accordions displaying exact executed SQL queries, execution latency (ms), row counts, and raw tabular data inspection.
* **⚡ Cross-Platform Zero-Native Build SQLite:** Built on `@libsql/client` for fast in-process execution across Windows, Linux, macOS, Docker, and Cloud serverless runtimes.
* **🐳 First-Class Docker & Railway Support:** Multi-stage production containerization with volume mounting for database disk persistence.

---

## 🛠️ Required Agent Tools Architecture

DataMind implements all 5 specified tools adhering to strict Zod parameter validation schemas:

| Tool Name | Purpose | Output Format |
| :--- | :--- | :--- |
| `get_schema` | Inspects database structure (tables, columns, types, primary keys, foreign keys, row counts) | JSON Schema Object |
| `execute_query` | Safely executes read-only SQL SELECT queries with execution timing metrics | JSON Tabular Data + Row Count |
| `generate_chart` | Produces structured data series for interactive rendering | Recharts Component Spec (Bar/Line/Pie/Scatter) |
| `generate_flowchart` | Formats database relationships and process flows | Mermaid.js Syntax (`erDiagram`, `graph TD`) |
| `explain_data` | Synthesizes raw database records into strategic business takeaways | Natural Language Executive Summary |

---

## 🚀 Quick Start Guide

### Prerequisites
* **Node.js:** v18.0.0 or higher
* **npm:** v9.0.0 or higher
* **API Key:** OpenRouter (`OPENROUTER_API_KEY`), Google Gemini (`GOOGLE_GENERATIVE_AI_API_KEY`), or OpenAI (`OPENAI_API_KEY`)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-repo/datamind-agent.git
cd datamind-agent
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory:

**Option A: OpenRouter (Recommended for Gemini / Claude / DeepSeek via OpenRouter)**
```env
OPENROUTER_API_KEY=sk-or-v1-your_openrouter_key_here
OPENROUTER_MODEL=google/gemini-2.5-flash
DATABASE_PATH=./data/ecommerce.db
```

**Option B: Direct Google Gemini API**
```env
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
DATABASE_PATH=./data/ecommerce.db
```

### 3. Seed & Setup Chinook Database
Download or set up the official Chinook SQLite sample database (`11 tables`, `15,000+ records`):
```bash
npm run db:setup
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎵 Chinook Database Overview & Timeline

DataMind queries the industry-standard **Chinook Media SQLite Database**.

### 📅 Dataset Timeline & Record Scope
* **💰 Invoice Sales Timeline:** Transactions strictly span **January 1, 2021 to December 22, 2025** (5 full calendar years). Total revenue across **412 invoices** is **$2,328.98 USD**.
* **👔 Staff Hires:** Store employees were hired between **August 2002 and March 2004**.
* **🎧 Music Catalog:** 3,503 music tracks across 347 albums, 275 artists, 25 genres (Rock, Latin, Metal, Jazz, Blues, Classical, Pop, etc.), and 5 media audio/video formats.
* **🌍 Demographics:** 59 store customer accounts across 24 countries (USA: 13, Canada: 8, France: 5, Brazil: 5, Germany: 4, UK: 3, etc.).
* **💲 Currency:** All monetary amounts are in **USD ($)**, with individual track prices at **$0.99** or **$1.99**.

---

## 🧪 Valid Question Categories & Timeline Sample Queries

### 1. 📅 Timeline & Financial Revenue Trends (2021–2025)
* *"Show total invoice sales revenue grouped by year from 2021 to 2025 with a line chart"*
* *"Compare monthly sales revenue and invoice transaction volume over time with a line chart"*

### 2. 🎸 Music Catalog & Genre Analytics
* *"Show top 5 artists by total tracks with a bar chart"*
* *"Compare total sales revenue across music genres in USD with a bar chart"*
* *"What are the top 5 longest music tracks by duration in minutes?"*
* *"Show the track count distribution across media audio formats with a pie chart"*

### 3. 🌍 Customer Demographics & Top Billing Regions
* *"Show customer distribution by country with a pie chart"*
* *"Which top 5 cities generated the highest invoice sales revenue in USD?"*
* *"Show the top 5 highest spending customers by total invoice amount with a bar chart"*

### 4. 👔 Sales Support Representative Performance
* *"Which sales support employee generated the highest total customer invoice revenue?"*
* *"Compare total customer revenue managed by Jane Peacock, Margaret Park, and Steve Johnson"*

### 5. 🕸️ Database Schema & ER Diagrams
* *"Draw me the complete ER diagram for this Chinook database showing all relationships, foreign keys, and tables"*

---

## 🐳 Docker Deployment

DataMind includes production-ready Docker configuration featuring multi-stage builds and persistent volume mounting.

### Run with Docker Compose (Recommended)
```bash
# Build and start container with persistent SQLite volume
docker compose up --build
```
The application will be accessible at [http://localhost:3000](http://localhost:3000).

### Run manually with Docker CLI
```bash
# 1. Build image
docker build -t datamind-agent .

# 2. Run container with API key
docker run -p 3000:3000 \
  -e GOOGLE_GENERATIVE_AI_API_KEY=your_api_key \
  -v $(pwd)/data:/app/data \
  datamind-agent
```

---

## 🚆 Railway Deployment

DataMind is optimized for 1-click Railway container deployment with disk persistence:

1. Push your repository to GitHub.
2. Log into **Railway** and create a **New Project** ➔ **Deploy from GitHub repo**.
3. Railway automatically detects `railway.json` and builds via the multi-stage `Dockerfile`.
4. Add environment variable `GOOGLE_GENERATIVE_AI_API_KEY` or `OPENAI_API_KEY` in Railway dashboard.
5. (Optional) Attach a Railway Persistent Volume mounted to `/app/data`.

---

## 🧪 Sample Use Cases & Demo Queries

### Use Case 1: Sales & Product Performance
* **Query:** *"Show me the top 5 products by revenue this quarter"*
* **Agent Flow:** `execute_query` ➔ `generate_chart` (Bar) ➔ `explain_data` (Executive summary)

### Use Case 2: Database Schema & ER Diagramming
* **Query:** *"Draw me the ER diagram for this database"*
* **Agent Flow:** `get_schema` ➔ `generate_flowchart` (Mermaid ERD)

### Use Case 3: Process Flow Visualization
* **Query:** *"Create a flowchart showing how orders flow through our system"*
* **Agent Flow:** `generate_flowchart` (Mermaid Process Flow)

---

## 📂 Project Structure

```
├── app/
│   ├── api/
│   │   ├── chat/route.ts        # AI SDK streamText route with multi-step tool calls
│   │   └── schema/route.ts      # Real-time database schema inspector API
│   ├── globals.css              # Glassmorphism & dark theme utilities
│   ├── layout.tsx               # Root layout & metadata
│   └── page.tsx                 # ChatGPT UI with sidebar & prompt shortcuts
├── components/
│   ├── chat/
│   │   └── chat-messages.tsx    # Generative UI message renderer
│   ├── schema/
│   │   └── schema-drawer.tsx    # Slide-over database schema explorer
│   ├── ui/
│   │   └── sql-accordion.tsx    # SQL transparency & raw tabular view
│   └── visualizations/
│       ├── chart-renderer.tsx   # Recharts Bar/Line/Pie/Scatter component
│       └── mermaid-renderer.tsx # Mermaid.js ERD & flowchart component
├── lib/
│   ├── agent/
│   │   └── tools.ts             # 5 required agent tool definitions (Zod schemas)
│   └── db/
│       ├── index.ts             # @libsql/client connector & safe SQL engine
│       └── seed.ts              # SQLite database seeder script
├── Dockerfile                   # Multi-stage production container build
├── docker-compose.yml           # One-command container execution
├── railway.json                 # Railway cloud configuration
└── package.json
```

---

## 📜 License
MIT License. Built for the Intelligent LLM Database Agent Hackathon.
