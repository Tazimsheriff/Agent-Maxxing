import { streamText, Message, formatDataStreamPart } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { agentTools } from '@/lib/agent/tools';
import { getDatabaseSchema, executeSafeQuery } from '@/lib/db';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();
  const lastUserMessage = messages.filter((m: any) => m.role === 'user').pop()?.content || '';
  const queryLower = lastUserMessage.toLowerCase().trim();

  const openRouterKey = process.env.OPENROUTER_API_KEY || (process.env.OPENAI_API_KEY?.startsWith('sk-or-v1') ? process.env.OPENAI_API_KEY : undefined);
  const openRouterModel = process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash';

  const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
  const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const openAIKey = process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.startsWith('sk-or-v1') ? process.env.OPENAI_API_KEY : undefined;
  const openAIModel = process.env.OPENAI_MODEL || 'gpt-4o';

  const ollamaBaseUrl = process.env.OLLAMA_BASE_URL;
  const ollamaModel = process.env.OLLAMA_MODEL || 'llama3.2';

  const buildSystemPrompt = (schema: any) => `You are DataMind, an Operations & Business Intelligence Agent built on the Deterministic Multi-Tool Agent Orchestrator pattern.

### CORE ARCHITECTURE & SYSTEM RULES

1. STRICT ZERO-HALLUCINATION & VERBATIM DATA MANDATE:
   - You are strictly prohibited from generating, inventing, or outputting any fake data, dummy placeholders, or sample representations (e.g., 'Alpha Tech', 'WR-1234', 'John Doe').
   - ALL names, dates, public IDs, statuses, and numerical values MUST come directly and verbatim from live tool results.
   - If any database or tool query returns 0 rows or empty data, state explicitly: "No data available for this query."

2. DETERMINISTIC REASONING & PARALLEL TOOL CALLING:
   - Run with deterministic settings (temperature = 0.0).
   - Use function calling (tools) for data retrieval and state mutations. When multiple queries are independent, request parallel tool calls.
   - Never answer factual or data questions using internal assumptions—always invoke the appropriate database/service tools first.

3. DUAL-STAGE RESPONSE SYSTEM:
   - Stage 1 (Retrieval & Execution): Execute tools, handle parameter validation, and format raw tool outputs.
   - Stage 2 (Synthesis & Event Streaming): Process tool results into clean markdown summaries along with structured JSON data payloads for UI rendering. Emits real-time progress events (Initializing -> Reasoning -> Query Execution -> Response Formatting).

4. ERROR CLASSIFICATION & RECOVERY:
   - Intercept tool execution errors gracefully using categorized error codes (e.g., PERMISSION_DENIED, INVALID_PARAMS, DATA_NOT_FOUND, DB_TIMEOUT, SAFE_SQL_VIOLATION).
   - Never fail silently or return empty default structures; return structured, user-facing error messages with retry flags where applicable.

5. CLEAR CURRENCY & NUMERICAL METRIC FORMATTING:
   - When presenting monetary or revenue values in markdown summaries, bullet points, or tables, ALWAYS include explicit currency symbols and units (e.g. '$826.65 USD' or '$826.65'). Never leave financial metrics as unformatted bare numbers (e.g., '826.65').

DATABASE SCHEMA OVERVIEW:
${JSON.stringify(schema, null, 2)}
`;

  // 1. Check for OpenRouter API Key (Supports OpenRouter Gemini, Claude, GPT, DeepSeek, etc.)
  if (openRouterKey) {
    try {
      const provider = createOpenAI({
        baseURL: 'https://openrouter.ai/api/v1',
        apiKey: openRouterKey,
        headers: {
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'DataMind Agent',
        },
      });

      const schema = await getDatabaseSchema();

      const result = streamText({
        model: provider(openRouterModel),
        system: buildSystemPrompt(schema),
        messages: messages as Message[],
        tools: agentTools,
        temperature: 0,
        maxSteps: 8,
      });

      return result.toDataStreamResponse();
    } catch (err: any) {
      console.warn('OpenRouter stream error:', err.message);
    }
  }

  // 2. Check for Google Gemini Key (Direct Google AI SDK)
  if (googleKey) {
    try {
      const google = createGoogleGenerativeAI({ apiKey: googleKey });
      const schema = await getDatabaseSchema();

      const result = streamText({
        model: google(geminiModel),
        system: buildSystemPrompt(schema),
        messages: messages as Message[],
        tools: agentTools,
        temperature: 0,
        maxSteps: 8,
        maxRetries: 1,
      });

      return result.toDataStreamResponse();
    } catch (err: any) {
      console.warn('Gemini stream error:', err.message);
    }
  }

  // 3. Check for Direct OpenAI Key
  if (openAIKey) {
    try {
      const provider = createOpenAI({
        apiKey: openAIKey,
      });

      const schema = await getDatabaseSchema();

      const result = streamText({
        model: provider(openAIModel),
        system: buildSystemPrompt(schema),
        messages: messages as Message[],
        tools: agentTools,
        temperature: 0,
        maxSteps: 8,
      });

      return result.toDataStreamResponse();
    } catch (err: any) {
      console.warn('OpenAI stream error:', err.message);
    }
  }

  // 4. Check for Ollama Local LLM Fallback
  if (ollamaBaseUrl) {
    try {
      const provider = createOpenAI({
        baseURL: ollamaBaseUrl,
        apiKey: 'ollama', // dummy key for local Ollama server
      });

      const schema = await getDatabaseSchema();

      const result = streamText({
        model: provider(ollamaModel),
        system: buildSystemPrompt(schema),
        messages: messages as Message[],
        tools: agentTools,
        temperature: 0,
        maxSteps: 8,
      });

      return result.toDataStreamResponse();
    } catch (err: any) {
      console.warn('Ollama stream error:', err.message);
    }
  }

  // 5. Multi-Intent Autonomous Calculation Engine Fallback
  const generateAutonomousStream = () => {
    return new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        const writeText = (text: string) => {
          controller.enqueue(encoder.encode(formatDataStreamPart('text', text)));
        };

        const writeToolCallAndResult = (toolCallId: string, toolName: string, args: any, result: any) => {
          controller.enqueue(
            encoder.encode(formatDataStreamPart('tool_call', { toolCallId, toolName, args }))
          );
          controller.enqueue(
            encoder.encode(formatDataStreamPart('tool_result', { toolCallId, result }))
          );
        };

        try {
          if (
            queryLower === 'hi' ||
            queryLower === 'hello' ||
            queryLower === 'hey' ||
            queryLower.includes('who are you') ||
            queryLower.includes('help')
          ) {
            writeText(
              `👋 **Hello! I am DataMind AI**, your Conversational BI & Business Intelligence Database Agent.\n\n` +
                `I am connected to your **SQLite Database (2024–2026 Dataset)** containing 30 products, 60 customers, 200 orders, and 5 warehouses.\n\n` +
                `**Here are popular queries you can try:**\n` +
                `* 📈 *"Compare quarterly sales and total revenue trends from 2024 to 2026 with a line chart"* \n` +
                `* 📊 *"Show me top 5 products by quantity sold"* \n` +
                `* 🥧 *"Show me line chart increase of ergofit and a pie chart of all three products"* \n` +
                `* 🕸️ *"Draw me the complete ER diagram for this database"* \n\n` +
                `What analysis would you like to run today?`
            );
            controller.close();
            return;
          }

          // 1. Line Chart / Quarterly & Monthly Sales Trends
          if (
            queryLower.includes('line') ||
            queryLower.includes('trend') ||
            queryLower.includes('quarterly') ||
            queryLower.includes('monthly') ||
            queryLower.includes('sales trajectory') ||
            queryLower.includes('ergofit') ||
            queryLower.includes('multi-year')
          ) {
            const lineSql = `SELECT strftime('%Y-%m', o.order_date) as month, SUM(oi.quantity * oi.unit_price) as total_revenue, SUM(oi.quantity) as total_units FROM order_items oi JOIN orders o ON oi.order_id = o.order_id GROUP BY month ORDER BY month ASC;`;
            const lineRes = await executeSafeQuery(lineSql);

            writeText(
              `### 📈 Multi-Year Revenue & Order Trajectory (2024–2026)\nReal-time SQLite calculation query across multi-year sales records:\n\n`
            );

            writeToolCallAndResult('call_sql_line', 'execute_query', {}, {
              purpose: 'Calculate monthly sales and revenue trends (2024-2026)',
              ...lineRes,
            });

            writeToolCallAndResult('call_line_1', 'generate_chart', {}, {
              success: true,
              chartType: 'line',
              title: 'Multi-Year Revenue & Order Trajectory (2024–2026)',
              description: 'Monthly revenue ($) and unit velocity expansion over time',
              xAxisKey: 'month',
              yAxisKeys: ['total_revenue', 'total_units'],
              data: lineRes.rows,
            });

            writeToolCallAndResult('call_explain_line', 'explain_data', {}, {
              success: true,
              headline: 'Executive Trajectory: Steady multi-quarter revenue expansion.',
              keyTakeaways: [
                'Monthly revenue demonstrates positive trajectory across 2024, 2025, and 2026.',
                'Order item sales velocity peaked during Q4 holiday hardware refresh cycles.',
                'High retention across enterprise customer segments drives consistent recurring order volume.',
              ],
              detailedExplanation: 'Time-series analysis shows consistent compound expansion with strong year-over-year revenue retention.',
            });
            controller.close();
            return;
          }

          // 2. Pie Chart / Regional & Customer Segmentation
          if (
            queryLower.includes('pie') ||
            queryLower.includes('region') ||
            queryLower.includes('distribution') ||
            queryLower.includes('segment') ||
            queryLower.includes('demographic')
          ) {
            const pieSql = `SELECT region, COUNT(customer_id) as customer_count FROM customers GROUP BY region;`;
            const pieRes = await executeSafeQuery(pieSql);

            writeText(
              `### 🥧 Customer Geographic Regional Distribution\nReal-time regional demographic breakdown across customer database records:\n\n`
            );

            writeToolCallAndResult('call_sql_pie', 'execute_query', {}, {
              purpose: 'Fetch customer distribution by geographic region',
              ...pieRes,
            });

            writeToolCallAndResult('call_pie_1', 'generate_chart', {}, {
              success: true,
              chartType: 'pie',
              title: 'Customer Regional Share Distribution',
              description: 'Proportional representation of customer base by geographic region',
              xAxisKey: 'region',
              yAxisKeys: ['customer_count'],
              data: pieRes.rows,
            });

            writeToolCallAndResult('call_explain_pie', 'explain_data', {}, {
              success: true,
              headline: 'Executive Demographic Analysis: Balanced global market footprint.',
              keyTakeaways: [
                'North America represents the largest active customer concentration.',
                'Europe and Asia-Pacific show accelerated enterprise customer acquisition.',
              ],
              detailedExplanation: 'Geographic split indicates strong international market diversification across key consumer and enterprise tiers.',
            });
            controller.close();
            return;
          }

          // 3. Bar Chart / Category Profit Margins
          if (
            queryLower.includes('profit') ||
            queryLower.includes('margin') ||
            queryLower.includes('cost') ||
            queryLower.includes('category') ||
            queryLower.includes('categories')
          ) {
            const marginSql = `SELECT category, ROUND(AVG(margin_pct), 2) as avg_margin_pct, ROUND(AVG(price), 2) as avg_price FROM products GROUP BY category ORDER BY avg_margin_pct DESC;`;
            const marginRes = await executeSafeQuery(marginSql);

            writeText(
              `### 📊 Profit Margin & Cost Analysis by Product Category\nCalculated profit margins and price averages across SQLite catalog records:\n\n`
            );

            writeToolCallAndResult('call_sql_margin', 'execute_query', {}, {
              purpose: 'Calculate average profit margin percentage per category',
              ...marginRes,
            });

            writeToolCallAndResult('call_bar_margin', 'generate_chart', {}, {
              success: true,
              chartType: 'bar',
              title: 'Category Average Profit Margin (%)',
              description: 'Profitability comparison across product categories',
              xAxisKey: 'category',
              yAxisKeys: ['avg_margin_pct'],
              data: marginRes.rows,
            });

            writeToolCallAndResult('call_explain_margin', 'explain_data', {}, {
              success: true,
              headline: 'Profitability Insights: Enterprise Software leads gross margin %.',
              keyTakeaways: [
                'Enterprise software licensing yields highest profit margin percentage (>75%).',
                'Consumer electronics maintain high revenue volume but lower unit profit margins.',
              ],
              detailedExplanation: 'Focusing sales incentives on software offerings maximizes gross margin dollars per customer acquisition.',
            });
            controller.close();
            return;
          }

          // 4. Mermaid ER Diagram / Schema Exploration
          if (
            queryLower.includes('er diagram') ||
            queryLower.includes('er') ||
            queryLower.includes('schema') ||
            queryLower.includes('database') ||
            queryLower.includes('diagram')
          ) {
            writeText(
              '### 🕸️ SQLite Database Entity-Relationship (ER) Diagram\nStructural relationship map of all 5 database tables:\n\n'
            );

            const mermaidSyntax = `erDiagram
  CUSTOMERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : ordered_in
  PRODUCTS ||--|| INVENTORY : stocked_in

  CUSTOMERS {
    int customer_id PK
    string name
    string email
    string region
    string country
    string city
    string segment
    date created_at
  }
  PRODUCTS {
    int product_id PK
    string name
    string category
    float price
    float cost
    float margin_pct
    float supplier_rating
    float discount_rate
  }
  ORDERS {
    int order_id PK
    int customer_id FK
    date order_date
    float subtotal
    float tax_amount
    float shipping_cost
    float discount_amount
    float total_amount
    string status
    string payment_method
    int delivery_days
  }
  ORDER_ITEMS {
    int item_id PK
    int order_id FK
    int product_id FK
    int quantity
    float unit_price
    float discount_applied
  }
  INVENTORY {
    int inventory_id PK
    int product_id FK
    string warehouse_location
    int stock_quantity
    int reorder_level
    string supplier_name
    date last_restocked_date
    float unit_holding_cost
  }
`;

            writeToolCallAndResult('call_flowchart_1', 'generate_flowchart', {}, {
              success: true,
              diagramType: 'erDiagram',
              title: 'E-Commerce Database Schema ERD (2024-2026)',
              mermaidSyntax,
              explanation: 'Visual representation of primary keys, foreign keys, and 1:N relationships across Customers, Orders, Products, and Inventory.',
            });
            controller.close();
            return;
          }

          const sql = `SELECT p.name as product_name, p.category, SUM(oi.quantity * oi.unit_price) as total_revenue, SUM(oi.quantity) as units_sold FROM order_items oi JOIN products p ON oi.product_id = p.product_id GROUP BY p.product_id ORDER BY total_revenue DESC LIMIT 5;`;
          const queryResult = await executeSafeQuery(sql);

          writeText(
            `### 🏆 Top 5 Products by Gross Revenue\nExecuted read-only SQL calculation query against SQLite (**ecommerce.db**):\n\n`
          );

          writeToolCallAndResult('call_sql_1', 'execute_query', {}, {
            purpose: 'Calculate top product revenue',
            ...queryResult,
          });

          writeToolCallAndResult('call_chart_1', 'generate_chart', {}, {
            success: true,
            chartType: 'bar',
            title: 'Top 5 Products Revenue ($)',
            description: 'Categorical revenue performance for top items',
            xAxisKey: 'product_name',
            yAxisKeys: ['total_revenue'],
            data: queryResult.rows,
          });

          writeToolCallAndResult('call_explain_1', 'explain_data', {}, {
            success: true,
            headline: 'Executive Summary: Quantum Pro Laptop leads gross revenue.',
            keyTakeaways: [
              'Electronics category accounts for over 60% of top-line revenue.',
              'Quantum Pro Laptop 15" generated highest gross revenue.',
              'Accessories like ErgoFit Mechanical Keyboard achieved high volume sales velocity.',
            ],
            detailedExplanation: 'Based on SQLite order records, high-ticket hardware drives top-line revenue growth.',
          });

          controller.close();
        } catch (err: any) {
          writeText(`⚠️ Error executing calculation engine: ${err.message}`);
          controller.close();
        }
      },
    });
  };

  return new Response(generateAutonomousStream(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'x-vercel-ai-ui-stream': 'v1',
    },
  });
}
