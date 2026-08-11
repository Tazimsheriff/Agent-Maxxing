import { createClient } from '@libsql/client';
import path from 'path';
import fs from 'fs';

async function main() {
  const dbPath = path.resolve(process.cwd(), 'data/chinook.db');
  console.log('Downloading Chinook SQLite database binary...');
  
  // Download official Chinook SQLite file
  const response = await fetch('https://github.com/lerocha/chinook-database/raw/master/ChinookDatabase/DataSources/Chinook_Sqlite.sqlite');
  if (!response.ok) {
    throw new Error(`Failed to download Chinook database: ${response.statusText}`);
  }
  
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  fs.writeFileSync(dbPath, buffer);
  console.log(`✅ Downloaded Chinook SQLite database (${buffer.length} bytes) to ${dbPath}`);

  // Test executing a query on Chinook database
  const formattedPath = dbPath.replace(/\\/g, '/');
  const client = createClient({ url: `file:${formattedPath}` });

  const res = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
  console.log('Chinook Tables:', res.rows.map(r => r.name));

  const artistRes = await client.execute("SELECT a.Name, COUNT(t.TrackId) as total_tracks FROM Album al JOIN Artist a ON al.ArtistId = a.ArtistId JOIN Track t ON t.AlbumId = al.AlbumId GROUP BY a.ArtistId ORDER BY total_tracks DESC LIMIT 5");
  console.log('Top 5 Chinook Artists:', artistRes.rows);
}

main().catch(console.error);
