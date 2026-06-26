import { z } from 'zod';

export const configSchema = z.object({
  database: z.object({
    provider: z.literal('sqlite'),
    path: z.string().min(1),
  }),
  scanTargets: z.array(z.string().min(1)).min(1),
  output: z.object({
    root: z.string().min(1),
    structure: z.string().min(1),
  }),
  scanner: z.object({
    includeExtensions: z.array(z.string().min(1)).default(['mp3']),
    followSymlinks: z.boolean().default(false),
    calculateChecksum: z.boolean().default(true),
    checksumAlgorithm: z.literal('sha256').default('sha256'),
    readAudioProperties: z.boolean().default(true),
    readId3Tags: z.boolean().default(true),
  }),
  duplicates: z.object({
    durationToleranceSeconds: z.number().nonnegative().default(2),
    fuzzyTitleThreshold: z.number().min(0).max(1).default(0.92),
    fuzzyArtistThreshold: z.number().min(0).max(1).default(0.92),
  }),
  apply: z.object({
    defaultMode: z.enum(['dry-run', 'apply']).default('dry-run'),
    allowDelete: z.boolean().default(false),
    collisionStrategy: z.literal('append-counter').default('append-counter'),
  }),
});

export type MusicVaultConfig = z.infer<typeof configSchema>;
