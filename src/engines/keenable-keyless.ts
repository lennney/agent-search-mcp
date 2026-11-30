import { SearchProvider, SearchResult } from '../types.js';
import { withTimeout } from '../infrastructure/abort.js';
import { logger } from '../infrastructure/logger.js';
import { EngineAdapterError } from './engine-error.js';
import { providerCatalog } from './provider-catalog.js';

/**
 * Keenable's public search endpoint answers without an API key. Sending the
 * `X-Keenable-Title` header identifies the caller; no credential is involved,
 * so no HTML results page is scraped.
 */
export const keenableKeylessProvider = providerCatalog.keenable_keyless;

const KEENABLE_URL = 'https://api.keenable.ai/v1/search/public';
const DEFAULT_TIMEOUT_MS = 15_000;

interface KeenableRow {
  title?: string;
  url?: string;
  description?: string;
  snippet?: string;
}

interface KeenableResponse {
  query?: string;
  mode?: string;
  results?: KeenableRow[];
}

export async function searchKeenableKeyless(options: {
  query: string;
  count?: number;
  signal?: AbortSignal;
  throwOnError?: boolean;
}): Promise<SearchResult[]> {
  const { query, count = 10, signal, throwOnError } = options;

  try {
    const response = await fetch(KEENABLE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Keenable-Title': 'agent-search-mcp',
      },
      body: JSON.stringify({ query, max_results: count }),
      signal: withTimeout(signal, DEFAULT_TIMEOUT_MS),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      if (throwOnError) {
        throw new EngineAdapterError('upstream_5xx', `Keenable HTTP ${response.status}: ${body.slice(0, 200)}`, {
          retryable: response.status >= 500,
          suggestion: 'Retry later or configure KEENABLE_API_KEY',
        });
      }
      logger.warn({ status: response.status }, 'Keenable keyless HTTP error');
      return [];
    }

    const data = (await response.json()) as KeenableResponse;

    return (data.results ?? []).slice(0, count).filter((row) => row.url).map((row) => ({
      title: row.title ?? '',
      url: row.url as string,
      snippet: (row.description ?? row.snippet ?? '').slice(0, 400),
      source: 'Keenable (keyless)',
      engines: ['keenable_keyless'] as SearchProvider[],
    }));
  } catch (error) {
    signal?.throwIfAborted();
    if (throwOnError) throw error;
    logger.warn(
      { err: error instanceof Error ? error.message : String(error) },
      'Keenable keyless search failed',
    );
    return [];
  }
}
