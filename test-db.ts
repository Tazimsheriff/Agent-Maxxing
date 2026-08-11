import { getDatabaseSchema, executeSafeQuery } from './lib/db/index';

async function main() {
  try {
    const schema = await getDatabaseSchema();
    console.log('CHINOOK TABLES:', schema.tables.map(t => `${t.tableName} (${t.rowCount} rows)`));
    
    const queryRes = await executeSafeQuery('SELECT a.Name, COUNT(t.TrackId) as total_tracks FROM Album al JOIN Artist a ON al.ArtistId = a.ArtistId JOIN Track t ON t.AlbumId = al.AlbumId GROUP BY a.ArtistId ORDER BY total_tracks DESC LIMIT 5;');
    console.log('TOP 5 ARTISTS:', queryRes.rows);
  } catch (err: any) {
    console.error('DB ERROR:', err);
  }
}

main();
