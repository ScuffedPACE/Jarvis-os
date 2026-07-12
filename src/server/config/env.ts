import path from 'node:path';
import fs from 'node:fs';

export interface ServerConfig {
  host: string;
  port: number;
  dataDir: string;
  modelProvider: 'mock' | 'anthropic';
  anthropicApiKey: string | null;
  fastModelName: string | null;
  deepModelName: string | null;
  modelTimeoutMs: number;
  isProduction: boolean;
}

let envLoaded = false;

/** Loads .env once if present. Missing .env is fine — defaults apply. */
function loadDotEnv(projectRoot: string): void {
  if (envLoaded) return;
  envLoaded = true;
  const envPath = path.join(projectRoot, '.env');
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

export function loadConfig(overrides: Partial<ServerConfig> = {}): ServerConfig {
  const projectRoot = process.cwd();
  loadDotEnv(projectRoot);

  const rawDataDir = process.env.JARVIS_DATA_DIR ?? '.data';
  const dataDir = path.isAbsolute(rawDataDir) ? rawDataDir : path.resolve(projectRoot, rawDataDir);

  const providerRaw = (process.env.MODEL_PROVIDER ?? 'mock').toLowerCase();
  const modelProvider = providerRaw === 'anthropic' ? 'anthropic' : 'mock';

  const timeout = Number(process.env.MODEL_TIMEOUT_MS ?? 45000);

  return {
    host: process.env.HOST ?? '127.0.0.1',
    port: Number(process.env.PORT ?? 8787),
    dataDir,
    modelProvider,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY?.trim() || null,
    fastModelName: process.env.FAST_MODEL_NAME?.trim() || null,
    deepModelName: process.env.DEEP_MODEL_NAME?.trim() || null,
    modelTimeoutMs: Number.isFinite(timeout) && timeout > 0 ? timeout : 45000,
    isProduction: process.env.NODE_ENV === 'production',
    ...overrides,
  };
}
