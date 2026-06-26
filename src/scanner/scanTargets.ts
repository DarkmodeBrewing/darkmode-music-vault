import path from 'node:path';
import fg from 'fast-glob';
import type { MusicVaultConfig } from '../config/schema.js';
import type { MusicVaultDatabase } from '../db/client.js';
import { scanFile } from './scanFile.js';

export interface ScanSummary {
  found: number;
  scanned: number;
  skipped: number;
  failed: number;
}

export async function scanTargets(
  database: MusicVaultDatabase,
  config: MusicVaultConfig,
  targetOverride?: string,
): Promise<ScanSummary> {
  const targets = targetOverride ? [targetOverride] : config.scanTargets;
  const summary: ScanSummary = { found: 0, scanned: 0, skipped: 0, failed: 0 };
  const extensions = config.scanner.includeExtensions.map((extension) =>
    extension.replace('.', ''),
  );

  for (const target of targets) {
    const absoluteTarget = path.resolve(target);
    const entries = await fg(
      extensions.map((extension) => `**/*.${extension}`),
      {
        cwd: absoluteTarget,
        absolute: true,
        onlyFiles: true,
        followSymbolicLinks: config.scanner.followSymlinks,
        caseSensitiveMatch: false,
      },
    );

    summary.found += entries.length;

    for (const entry of entries) {
      const result = await scanFile(database, config, absoluteTarget, entry);
      summary[result] += 1;
    }
  }

  return summary;
}
