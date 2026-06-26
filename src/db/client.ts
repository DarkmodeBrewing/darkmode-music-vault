import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';

export function createDatabase(databasePath: string) {
  const sqlite = new Database(databasePath);
  sqlite.pragma('journal_mode = WAL');
  return drizzle(sqlite, { schema });
}

export type MusicVaultDatabase = ReturnType<typeof createDatabase>;
