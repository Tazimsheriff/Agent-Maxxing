import { NextResponse } from 'next/server';
import { getDatabaseSchema } from '@/lib/db';

export async function GET() {
  try {
    const schema = await getDatabaseSchema();
    return NextResponse.json(schema);
  } catch (error: any) {
    console.error('Error fetching database schema:', error);
    return NextResponse.json({
      tables: [],
      databaseType: 'SQLite',
      generatedAt: new Date().toISOString(),
      error: error.message || 'Failed to fetch schema',
    });
  }
}
