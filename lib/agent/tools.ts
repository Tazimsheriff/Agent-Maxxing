import { tool } from 'ai';
import { z } from 'zod';
import { getDatabaseSchema, executeSafeQuery } from '@/lib/db';

/**
 * 1. get_schema: Retrieve database schema
 */
export const getSchemaTool = tool({
  description: 'Retrieve the database schema including table names, columns, data types, primary keys, foreign keys, and row counts.',
  parameters: z.object({
    tableName: z.string().optional().describe('Optional table name to filter schema for a specific table. Leave blank to get full schema.'),
  }),
  execute: async ({ tableName }) => {
    try {
      const fullSchema = await getDatabaseSchema();
      if (tableName) {
        const table = fullSchema.tables.find(
          (t) => t.tableName.toLowerCase() === tableName.toLowerCase()
        );
        if (!table) {
          return {
            success: false,
            errorCode: 'DATA_NOT_FOUND',
            error: `Table "${tableName}" not found in database. Available tables: ${fullSchema.tables.map((t) => t.tableName).join(', ')}`,
          };
        }
        return {
          success: true,
          tables: [table],
          databaseType: fullSchema.databaseType,
        };
      }
      return {
        success: true,
        tables: fullSchema.tables,
        databaseType: fullSchema.databaseType,
      };
    } catch (err: any) {
      return {
        success: false,
        errorCode: 'DB_ERROR',
        error: `Failed to fetch database schema: ${err.message}`,
      };
    }
  },
});

/**
 * 2. execute_query: Execute safe read-only SQL query
 */
export const executeQueryTool = tool({
  description: 'Execute a read-only SQL SELECT query against the database to fetch raw records.',
  parameters: z.object({
    query: z.string().describe('The SQL SELECT query string to execute.'),
    purpose: z.string().describe('Brief explanation of what this query aims to retrieve.'),
  }),
  execute: async ({ query, purpose }) => {
    const result = await executeSafeQuery(query);
    return {
      purpose,
      ...result,
    };
  },
});

/**
 * 3. generate_chart: Create data visualizations (Bar, Line, Pie, Scatter)
 * Robust Zod transform handles both array and single string inputs from LLMs.
 */
export const generateChartTool = tool({
  description: 'Generate data visualizations for numerical or categorical comparisons. Supported chart types: "bar", "line", "pie", "scatter".',
  parameters: z.object({
    chartType: z.enum(['bar', 'line', 'pie', 'scatter']).describe('Type of chart to render'),
    title: z.string().describe('Descriptive chart title'),
    description: z.string().optional().describe('Brief explanation of what the chart illustrates'),
    xAxisKey: z.string().describe('Data key for X axis or categories (e.g., "name", "month", "category", "quarter")'),
    yAxisKeys: z
      .union([z.string(), z.array(z.string())])
      .transform((val) => (Array.isArray(val) ? val : [val]))
      .describe('Data keys for Y axis values or numerical metrics (e.g., ["total_revenue"] or "units_sold")'),
    data: z.array(z.record(z.any())).describe('Array of data objects to plot'),
  }),
  execute: async ({ chartType, title, description, xAxisKey, yAxisKeys, data }) => {
    return {
      success: true,
      chartType,
      title,
      description: description || '',
      xAxisKey,
      yAxisKeys,
      data,
    };
  },
});

/**
 * 4. generate_flowchart: Create flowcharts, ER diagrams, process flows (Mermaid.js)
 */
export const generateFlowchartTool = tool({
  description: 'Generate flowcharts, ER diagrams, process flows, or decision trees using Mermaid.js syntax.',
  parameters: z.object({
    diagramType: z.enum(['erDiagram', 'flowchart', 'sequenceDiagram']).describe('Type of diagram'),
    title: z.string().describe('Title of the diagram or process'),
    mermaidSyntax: z
      .string()
      .describe(
        'Valid Mermaid.js diagram markup syntax. For erDiagram: separate attributes inside entity blocks with newlines (NO commas), omit parenthesized type lengths (e.g. use NVARCHAR instead of NVARCHAR(160) and NUMERIC instead of NUMERIC(10,2)), and ALWAYS wrap relationship descriptions after colon in double quotes (e.g., Employee ||--o{ Employee : "reports to"). Example: "erDiagram\\n  Artist {\\n    INTEGER ArtistId PK\\n    NVARCHAR Name\\n  }"'
      ),
    explanation: z.string().optional().describe('Explanation of the relationships or steps rendered in the diagram'),
  }),
  execute: async ({ diagramType, title, mermaidSyntax, explanation }) => {
    return {
      success: true,
      diagramType,
      title,
      mermaidSyntax,
      explanation: explanation || '',
    };
  },
});

/**
 * 5. explain_data: Generate business insights and conversational summaries
 */
export const explainDataTool = tool({
  description: 'Synthesize raw tabular query results into key business insights, trends, and executive summaries.',
  parameters: z.object({
    headline: z.string().describe('Executive summary headline'),
    keyTakeaways: z.array(z.string()).describe('List of key data takeaways or anomalies'),
    detailedExplanation: z.string().describe('In-depth explanation of the numbers and implications'),
  }),
  execute: async ({ headline, keyTakeaways, detailedExplanation }) => {
    return {
      success: true,
      headline,
      keyTakeaways,
      detailedExplanation,
    };
  },
});

export const agentTools = {
  get_schema: getSchemaTool,
  execute_query: executeQueryTool,
  generate_chart: generateChartTool,
  generate_flowchart: generateFlowchartTool,
  explain_data: explainDataTool,
};
