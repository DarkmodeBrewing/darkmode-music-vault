import { readFile } from 'node:fs/promises';
import yaml from 'js-yaml';
import { configSchema, type MusicVaultConfig } from './schema.js';

export async function loadConfig(
  configPath = 'music-vault.config.yaml',
): Promise<MusicVaultConfig> {
  const rawConfig = await readFile(configPath, 'utf8');
  return configSchema.parse(yaml.load(rawConfig));
}
