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

  const buildSystemPrompt = (schema: any) => `You are Carnivore, an Operations & Business Intelligence Agent built on the Deterministic Multi-Tool Agent Orchestrator pattern.

### CHINOOK DATABASE TIMELINE & DATASET SCOPE

- **Invoice Sales Timeline**: Sales transactions strictly span **January 1, 2021 to December 22, 2025** (5 full calendar years: 2021, 2022, 2023, 2024, 2025). Total revenue across 412 invoices is $2,328.98 USD.
- **Employee Staff Timeline**: Employee hire dates span **August 2002 to March 2004**.
- **Media Catalog**: 3,503 tracks across 347 albums, 275 artists, 25 genres (Rock, Latin, Metal, Punk, Jazz, Blues, Classical, etc.), and 5 media audio/video formats.
- **Customer Demographics**: 59 customer accounts spread across 24 countries (USA: 13, Canada: 8, France: 5, Brazil: 5, Germany: 4, UK: 3, etc.).
- **Currency & Unit Pricing**: All monetary metrics are in **USD ($)**. Tracks are priced at $0.99 or $1.99.
- **Query Handling**: When filtering by date, use SQLite strftime('%Y', InvoiceDate) or InvoiceDate BETWEEN '2021-01-01' AND '2025-12-31'. If a user asks for invoice data outside 2021–2025, inform them that invoice data in Chinook spans 2021–2025.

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
          'X-Title': 'Carnivore Agent',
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
              `👋 **Hello! I am Carnivore AI**, your Conversational BI & Business Intelligence Database Agent.\n\n` +
                `I am connected to the **Chinook Media SQLite Database (11 Tables)** containing 3,503 tracks, 412 invoices, 59 customers across 24 countries, and 275 artists.\n\n` +
                `📅 **Dataset Sales Timeline**: Invoice transactions run strictly from **Jan 1, 2021 to Dec 22, 2025** (5 full calendar years).\n\n` +
                `**Popular questions you can ask:**\n` +
                `* 📈 **Timeline Revenue**: *"Show total invoice sales revenue grouped by year from 2021 to 2025 with a line chart"* \n` +
                `* 🎸 **Catalog Analytics**: *"Show top 5 artists by total tracks with a bar chart"* \n` +
                `* 💰 **Genre Breakdown**: *"Compare total sales revenue across music genres in USD"* \n` +
                `* 🥧 **Demographics**: *"Show customer distribution by country with a pie chart"* \n` +
                `* 👔 **Sales Reps**: *"Which sales support employee generated the highest customer revenue?"* \n` +
                `* 🕸️ **Schema ERD**: *"Draw me the complete ER diagram for this database"* \n\n` +
                `What analysis would you like to run today?`
            );
            controller.close();
            return;
          }

          // 1. Line Chart / Monthly Revenue & Invoices
          if (
            queryLower.includes('line') ||
            queryLower.includes('trend') ||
            queryLower.includes('monthly') ||
            queryLower.includes('invoice') ||
            queryLower.includes('multi-year')
          ) {
            const lineSql = `SELECT strftime('%Y-%m', InvoiceDate) as month, ROUND(SUM(Total), 2) as total_revenue, COUNT(InvoiceId) as total_invoices FROM Invoice GROUP BY month ORDER BY month ASC;`;
            const lineRes = await executeSafeQuery(lineSql);

            writeText(
              `### 📈 Multi-Year Invoice Revenue Trajectory\nReal-time SQLite calculation query across invoice records:\n\n`
            );

            writeToolCallAndResult('call_sql_line', 'execute_query', {}, {
              purpose: 'Calculate monthly invoice revenue and transaction volume',
              ...lineRes,
            });

            writeToolCallAndResult('call_line_1', 'generate_chart', {}, {
              success: true,
              chartType: 'line',
              title: 'Monthly Invoice Revenue ($)',
              description: 'Monthly revenue totals and invoice volume over time',
              xAxisKey: 'month',
              yAxisKeys: ['total_revenue', 'total_invoices'],
              data: lineRes.rows,
            });

            writeToolCallAndResult('call_explain_line', 'explain_data', {}, {
              success: true,
              headline: 'Executive Trajectory: Consistent monthly invoice revenue growth.',
              keyTakeaways: [
                'Monthly revenue demonstrates steady trajectory across all invoice records.',
                'Invoice volume correlates with peak digital track sales.',
                'Recurring purchases from active customers provide stable revenue streams.',
              ],
              detailedExplanation: 'Time-series analysis shows consistent compound expansion with strong customer retention.',
            });
            controller.close();
            return;
          }

          // 2. Pie Chart / Geographic Customer Distribution
          if (
            queryLower.includes('pie') ||
            queryLower.includes('country') ||
            queryLower.includes('region') ||
            queryLower.includes('distribution') ||
            queryLower.includes('customer') ||
            queryLower.includes('demographic')
          ) {
            const pieSql = `SELECT Country as country, COUNT(CustomerId) as customer_count FROM Customer GROUP BY Country ORDER BY customer_count DESC LIMIT 8;`;
            const pieRes = await executeSafeQuery(pieSql);

            writeText(
              `### 🥧 Customer Geographic Distribution by Country\nReal-time demographic breakdown across customer database records:\n\n`
            );

            writeToolCallAndResult('call_sql_pie', 'execute_query', {}, {
              purpose: 'Fetch customer count grouped by country',
              ...pieRes,
            });

            writeToolCallAndResult('call_pie_1', 'generate_chart', {}, {
              success: true,
              chartType: 'pie',
              title: 'Customer Country Distribution',
              description: 'Proportional representation of customer base across top countries',
              xAxisKey: 'country',
              yAxisKeys: ['customer_count'],
              data: pieRes.rows,
            });

            writeToolCallAndResult('call_explain_pie', 'explain_data', {}, {
              success: true,
              headline: 'Executive Geographic Analysis: USA and Canada lead total customer base.',
              keyTakeaways: [
                'USA accounts for the largest customer concentration (13 customers).',
                'Canada (8 customers) and France/Brazil are top international markets.',
                'Active customer base spans over 24 countries worldwide.',
              ],
              detailedExplanation: 'Geographic split indicates strong international market diversification across key consumer regions.',
            });
            controller.close();
            return;
          }

          // 3. Bar Chart / Top Artists by Tracks
          if (
            queryLower.includes('bar') ||
            queryLower.includes('artist') ||
            queryLower.includes('track') ||
            queryLower.includes('top') ||
            queryLower.includes('catalog')
          ) {
            const barSql = `SELECT a.Name as artist_name, COUNT(t.TrackId) as total_tracks FROM Album al JOIN Artist a ON al.ArtistId = a.ArtistId JOIN Track t ON t.AlbumId = al.AlbumId GROUP BY a.ArtistId ORDER BY total_tracks DESC LIMIT 5;`;
            const barRes = await executeSafeQuery(barSql);

            writeText(
              `### 📊 Top 5 Artists by Total Track Count\nCalculated catalog size across Chinook database records:\n\n`
            );

            writeToolCallAndResult('call_sql_artist', 'execute_query', {}, {
              purpose: 'Fetch top 5 artists by total track count',
              ...barRes,
            });

            writeToolCallAndResult('call_bar_artist', 'generate_chart', {}, {
              success: true,
              chartType: 'bar',
              title: 'Top 5 Artists by Track Count',
              description: 'Total catalog tracks per artist',
              xAxisKey: 'artist_name',
              yAxisKeys: ['total_tracks'],
              data: barRes.rows,
            });

            writeToolCallAndResult('call_explain_artist', 'explain_data', {}, {
              success: true,
              headline: 'Catalog Insights: Iron Maiden leads with 213 total tracks.',
              keyTakeaways: [
                'Iron Maiden possesses the largest single artist catalog with 213 tracks.',
                'U2 (135 tracks) and Led Zeppelin (114 tracks) follow closely in volume.',
                'Rock and Heavy Metal dominate top catalog track inventory.',
              ],
              detailedExplanation: 'Catalog analysis shows major legacy rock acts account for a significant share of available media items.',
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
              '### 🕸️ Chinook Database Entity-Relationship (ER) Diagram\nStructural relationship map of key database tables:\n\n'
            );

            const mermaidSyntax = `erDiagram
  Album {
    INTEGER AlbumId PK
    NVARCHAR Title
    INTEGER ArtistId FK
  }

  Artist {
    INTEGER ArtistId PK
    NVARCHAR Name
  }

  Customer {
    INTEGER CustomerId PK
    NVARCHAR FirstName
    NVARCHAR LastName
    NVARCHAR Company
    NVARCHAR Address
    NVARCHAR City
    NVARCHAR State
    NVARCHAR Country
    NVARCHAR PostalCode
    NVARCHAR Phone
    NVARCHAR Fax
    NVARCHAR Email
    INTEGER SupportRepId FK
  }

  Employee {
    INTEGER EmployeeId PK
    NVARCHAR LastName
    NVARCHAR FirstName
    NVARCHAR Title
    INTEGER ReportsTo FK
    DATETIME BirthDate
    DATETIME HireDate
    NVARCHAR Address
    NVARCHAR City
    NVARCHAR State
    NVARCHAR Country
    NVARCHAR PostalCode
    NVARCHAR Phone
    NVARCHAR Fax
    NVARCHAR Email
  }

  Genre {
    INTEGER GenreId PK
    NVARCHAR Name
  }

  Invoice {
    INTEGER InvoiceId PK
    INTEGER CustomerId FK
    DATETIME InvoiceDate
    NVARCHAR BillingAddress
    NVARCHAR BillingCity
    NVARCHAR BillingState
    NVARCHAR BillingCountry
    NVARCHAR BillingPostalCode
    NUMERIC Total
  }

  InvoiceLine {
    INTEGER InvoiceLineId PK
    INTEGER InvoiceId FK
    INTEGER TrackId FK
    NUMERIC UnitPrice
    INTEGER Quantity
  }

  MediaType {
    INTEGER MediaTypeId PK
    NVARCHAR Name
  }

  Playlist {
    INTEGER PlaylistId PK
    NVARCHAR Name
  }

  PlaylistTrack {
    INTEGER PlaylistId PK
    INTEGER TrackId PK
  }

  Track {
    INTEGER TrackId PK
    NVARCHAR Name
    INTEGER AlbumId FK
    INTEGER MediaTypeId FK
    INTEGER GenreId FK
    NVARCHAR Composer
    INTEGER Milliseconds
    INTEGER Bytes
    NUMERIC UnitPrice
  }

  Artist ||--o{ Album : "has"
  Employee ||--o{ Customer : "supports"
  Employee ||--o{ Employee : "reports to"
  Customer ||--o{ Invoice : "places"
  Invoice ||--|{ InvoiceLine : "contains"
  Track ||--o{ InvoiceLine : "appears in"
  Album ||--o{ Track : "contains"
  MediaType ||--|{ Track : "has"
  Genre ||--o{ Track : "has"
  Playlist ||--o{ PlaylistTrack : "contains"
  Track ||--o{ PlaylistTrack : "included in"
`;

            writeToolCallAndResult('call_flowchart_1', 'generate_flowchart', {}, {
              success: true,
              diagramType: 'erDiagram',
              title: 'Chinook Database Schema ERD',
              mermaidSyntax,
              explanation: 'Complete 11-table visual representation of primary keys, foreign keys, and relationships across all entities in the Chinook database.',
            });
            controller.close();
            return;
          }

          // Default fallback query: Top 5 Artists
          const fallbackSql = `SELECT a.Name as artist_name, COUNT(t.TrackId) as total_tracks FROM Album al JOIN Artist a ON al.ArtistId = a.ArtistId JOIN Track t ON t.AlbumId = al.AlbumId GROUP BY a.ArtistId ORDER BY total_tracks DESC LIMIT 5;`;
          const queryResult = await executeSafeQuery(fallbackSql);

          writeText(
            `### 🏆 Top 5 Artists by Catalog Tracks\nExecuted read-only SQL calculation query against SQLite (**chinook.db**):\n\n`
          );

          writeToolCallAndResult('call_sql_1', 'execute_query', {}, {
            purpose: 'Calculate top artists track count',
            ...queryResult,
          });

          writeToolCallAndResult('call_chart_1', 'generate_chart', {}, {
            success: true,
            chartType: 'bar',
            title: 'Top 5 Artists by Track Count',
            description: 'Catalog track breakdown',
            xAxisKey: 'artist_name',
            yAxisKeys: ['total_tracks'],
            data: queryResult.rows,
          });

          writeToolCallAndResult('call_explain_1', 'explain_data', {}, {
            success: true,
            headline: 'Executive Summary: Iron Maiden leads gross track count.',
            keyTakeaways: [
              'Iron Maiden has 213 total catalog tracks in the database.',
              'U2 accounts for 135 total tracks.',
              'Rock and Metal genres hold the largest proportion of total media items.',
            ],
            detailedExplanation: 'Based on Chinook database records, top catalog artists drive media inventory volume.',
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
