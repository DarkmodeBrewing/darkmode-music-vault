#!/usr/bin/env node
import { copyFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { count, eq, gt, sql, sum } from 'drizzle-orm';
import { Command } from 'commander';
import { createDatabase } from '../db/client.js';
import { loadConfig } from '../config/loadConfig.js';
import { duplicateCandidates, scanErrors, tracks } from '../db/schema.js';
import { scanTargets } from '../scanner/scanTargets.js';
import { findChecksumDuplicates } from '../duplicates/findChecksumDuplicates.js';
import { findFilenameDuplicates } from '../duplicates/findFilenameDuplicates.js';
import { logger } from '../shared/logger.js';

const program = new Command();

async function runMigrations(databasePath: string): Promise<void> {
  const { default: Database } = await import('better-sqlite3');
  const sqlite = new Database(databasePath);
  const migration = await readFile(
    new URL('../db/migrations/0001_initial.sql', import.meta.url),
    'utf8',
  );
  sqlite.exec(migration);
  sqlite.close();
}

program.name('music-vault').description('Scan and index local music libraries.').version('0.1.0');

program
  .command('init')
  .description('Create the default config file.')
  .action(async () => {
    if (existsSync('music-vault.config.yaml')) {
      logger.info('music-vault.config.yaml already exists');
      return;
    }
    await copyFile('music-vault.config.example.yaml', 'music-vault.config.yaml');
    const config = await loadConfig();
    await runMigrations(config.database.path);
    logger.info('Created music-vault.config.yaml and initialized database');
  });

program
  .command('scan')
  .description('Scan configured music folders.')
  .option('--target <path>')
  .action(async (options: { target?: string }) => {
    const config = await loadConfig();
    await runMigrations(config.database.path);
    const database = createDatabase(config.database.path);
    const startedAt = Date.now();
    const summary = await scanTargets(database, config, options.target);
    logger.info({ ...summary, elapsedMs: Date.now() - startedAt }, 'Scan complete');
  });

program
  .command('find-dupes')
  .description('Find duplicate candidates from indexed track facts.')
  .action(async () => {
    const config = await loadConfig();
    await runMigrations(config.database.path);
    const database = createDatabase(config.database.path);
    const checksumSummary = await findChecksumDuplicates(database);
    const filenameSummary = await findFilenameDuplicates(database);
    logger.info(
      { checksum: checksumSummary, filename: filenameSummary },
      'Duplicate detection complete',
    );
  });

program
  .command('stats')
  .description('Show indexed library statistics.')
  .action(async () => {
    const config = await loadConfig();
    await runMigrations(config.database.path);
    const database = createDatabase(config.database.path);
    const [trackStats] = await database
      .select({ totalFiles: count(), totalSizeBytes: sum(tracks.fileSizeBytes) })
      .from(tracks);
    const [scanned] = await database
      .select({ count: count() })
      .from(tracks)
      .where(eq(tracks.scanStatus, 'scanned'));
    const [failed] = await database.select({ count: count() }).from(scanErrors);
    const duplicateRows = await database
      .select({ sha256: tracks.sha256, count: count() })
      .from(tracks)
      .where(sql`${tracks.sha256} IS NOT NULL`)
      .groupBy(tracks.sha256)
      .having(gt(count(), 1));
    const [duplicateCandidateStats] = await database
      .select({ count: count() })
      .from(duplicateCandidates);

    console.log(`Total files: ${trackStats.totalFiles}`);
    console.log(`Total size: ${trackStats.totalSizeBytes ?? 0} bytes`);
    console.log(`Scanned files: ${scanned.count}`);
    console.log(`Failed files: ${failed.count}`);
    console.log(`Possible checksum duplicate groups: ${duplicateRows.length}`);
    console.log(`Duplicate candidates: ${duplicateCandidateStats.count}`);
  });

await program.parseAsync();
