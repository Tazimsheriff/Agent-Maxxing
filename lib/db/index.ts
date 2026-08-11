import { createClient, Client } from '@libsql/client';
import path from 'path';
import fs from 'fs';

// Automatically load .env.local if present
if (fs.existsSync('.env.local')) {
  const envContent = fs.readFileSync('.env.local', 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [key, ...valParts] = trimmed.split('=');
      const val = valParts.join('=').trim();
      if (key.trim() && !process.env[key.trim()]) {
        process.env[key.trim()] = val;
      }
    }
  }
}

// Database file path
const rawDbPath = process.env.DATABASE_PATH || path.join('data', 'chinook.db');
const DB_PATH = path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(process.cwd(), rawDbPath);

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let clientInstance: Client | null = null;

export function getDb(): Client {
  if (!clientInstance) {
    const formattedPath = DB_PATH.replace(/\\/g, '/');
    const fileUrl = formattedPath.startsWith('/') ? `file:${formattedPath}` : `file:${formattedPath}`;

    clientInstance = createClient({
      url: process.env.TURSO_DATABASE_URL || fileUrl,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return clientInstance;
}

export interface ColumnInfo {
  name: string;
  type: string;
  notNull: boolean;
  isPrimaryKey: boolean;
  defaultValue?: string;
}

export interface ForeignKeyInfo {
  column: string;
  referencedTable: string;
  referencedColumn: string;
}

export interface TableSchema {
  tableName: string;
  columns: ColumnInfo[];
  foreignKeys: ForeignKeyInfo[];
  rowCount: number;
}

export interface DatabaseSchema {
  tables: TableSchema[];
  databaseType: string;
  generatedAt: string;
}

/**
 * Discovers complete database schema (tables, columns, types, primary keys, foreign keys, row counts)
 */
export async function getDatabaseSchema(): Promise<DatabaseSchema> {
  const db = getDb();
  
  // Fetch all user tables
  const tablesRes = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  const tableNames = tablesRes.rows.map((row) => String(row.name));

  const schemaTables: TableSchema[] = [];

  for (const tableName of tableNames) {
    // Columns info
    const columnsRes = await db.execute(`PRAGMA table_info("${tableName}")`);
    const columns: ColumnInfo[] = columnsRes.rows.map((col: any) => ({
      name: String(col.name),
      type: String(col.type),
      notNull: col.notnull === 1 || col.notnull === 1n,
      isPrimaryKey: Number(col.pk) > 0,
      defaultValue: col.dflt_value !== null ? String(col.dflt_value) : undefined,
    }));

    // Foreign Keys info
    const fkRes = await db.execute(`PRAGMA foreign_key_list("${tableName}")`);
    const foreignKeys: ForeignKeyInfo[] = fkRes.rows.map((fk: any) => ({
      column: String(fk.from),
      referencedTable: String(fk.table),
      referencedColumn: String(fk.to),
    }));

    // Row Count
    const countRes = await db.execute(`SELECT COUNT(*) as count FROM "${tableName}"`);
    const rowCount = countRes.rows.length > 0 ? Number(countRes.rows[0].count) : 0;

    schemaTables.push({
      tableName,
      columns,
      foreignKeys,
      rowCount,
    });
  }

  return {
    tables: schemaTables,
    databaseType: 'SQLite / LibSQL',
    generatedAt: new Date().toISOString(),
  };
}

export interface QueryResult {
  success: boolean;
  sql: string;
  executionTimeMs: number;
  rowCount: number;
  columns: string[];
  rows: Record<string, any>[];
  message?: string;
  error?: string;
  errorCode?: 'INVALID_PARAMS' | 'DATA_NOT_FOUND' | 'DB_TIMEOUT' | 'SAFE_SQL_VIOLATION' | 'DB_ERROR';
}

/**
 * Safely executes a read-only SQL query against the SQLite database.
 */
export async function executeSafeQuery(querySql: string): Promise<QueryResult> {
  const startTime = Date.now();
  const sqlTrimmed = querySql.trim();

  if (!sqlTrimmed) {
    return {
      success: false,
      sql: querySql,
      executionTimeMs: Date.now() - startTime,
      rowCount: 0,
      columns: [],
      rows: [],
      error: 'Invalid parameter: SQL query string cannot be empty.',
      errorCode: 'INVALID_PARAMS',
    };
  }

  // Security Check: Enforce strictly SELECT / WITH (read-only queries)
  const forbiddenKeywords = [/DROP\s+/i, /DELETE\s+/i, /INSERT\s+/i, /UPDATE\s+/i, /ALTER\s+/i, /CREATE\s+/i, /TRUNCATE\s+/i, /EXEC\s+/i];
  
  for (const regex of forbiddenKeywords) {
    if (regex.test(sqlTrimmed)) {
      return {
        success: false,
        sql: querySql,
        executionTimeMs: Date.now() - startTime,
        rowCount: 0,
        columns: [],
        rows: [],
        error: `Security Error: Non-read-only statement detected. Queries must be read-only SELECT statements.`,
        errorCode: 'SAFE_SQL_VIOLATION',
      };
    }
  }

  // Prevent multi-statement injection
  if (sqlTrimmed.split(';').filter((s) => s.trim().length > 0).length > 1) {
    return {
      success: false,
      sql: querySql,
      executionTimeMs: Date.now() - startTime,
      rowCount: 0,
      columns: [],
      rows: [],
      error: `Security Error: Executing multiple SQL statements in a single call is prohibited.`,
      errorCode: 'SAFE_SQL_VIOLATION',
    };
  }

  try {
    const db = getDb();
    const res = await db.execute(sqlTrimmed);
    const executionTimeMs = Date.now() - startTime;
    const columns = res.columns;
    
    // Map rows to plain JavaScript objects
    const rows = res.rows.map((row) => {
      const obj: Record<string, any> = {};
      columns.forEach((colName, idx) => {
        const val = row[idx];
        obj[colName] = typeof val === 'bigint' ? Number(val) : val;
      });
      return obj;
    });

    const isZeroRows = rows.length === 0;

    return {
      success: true,
      sql: querySql,
      executionTimeMs,
      rowCount: rows.length,
      columns,
      rows,
      message: isZeroRows ? 'No data available for this query.' : undefined,
    };
  } catch (err: any) {
    const errMsg = err.message || String(err);
    let errorCode: 'INVALID_PARAMS' | 'DATA_NOT_FOUND' | 'DB_TIMEOUT' | 'SAFE_SQL_VIOLATION' | 'DB_ERROR' = 'DB_ERROR';
    
    if (errMsg.includes('syntax') || errMsg.includes('no such table') || errMsg.includes('no such column')) {
      errorCode = 'INVALID_PARAMS';
    } else if (errMsg.includes('timeout')) {
      errorCode = 'DB_TIMEOUT';
    }

    return {
      success: false,
      sql: querySql,
      executionTimeMs: Date.now() - startTime,
      rowCount: 0,
      columns: [],
      rows: [],
      error: errMsg,
      errorCode,
    };
  }
}
