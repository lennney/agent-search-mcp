import { SearchProvider, SearchResult } from '../types.js';
import { withTimeout } from '../infrastructure/abort.js';
import { logger } from '../infrastructure/logger.js';
import { EngineAdapterError } from './engine-error.js';
import { providerCatalog } from './provider-catalog.js';

/**
 * Firecrawl's cloud search endpoint answers without an API key when no
 * `Authorization` header is sent. It returns JSON, so no SERP HTML is parsed.
 */
export const firecrawlKeylessProvider = providerCatalog.firecrawl_keyless;

const FIRECRAWL_URL = 'https://api.firecrawl.dev/v2/search';
const DEFAULT_TIMEOUT_MS = 30_000;

interface FirecrawlRow {
  title?: string;
  url?: string;
  description?: string;
  snippet?: string;
}

interface FirecrawlResponse {
  success?: boolean;
  data?: FirecrawlRow[] | { web?: FirecrawlRow[]; results?: FirecrawlRow[] };
  error?: string;
}

function rowsFrom(data: FirecrawlResponse['data']): FirecrawlRow[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return data.web ?? data.results ?? [];
}

export async function searchFirecrawlKeyless(options: {
  query: string;
  count?: number;
  signal?: AbortSignal;
  throwOnError?: boolean;
}): Promise<SearchResult[]> {
  const { query, count = 10, signal, throwOnError } = options;

  try {
    const response = await fetch(FIRECRAWL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, limit: count }),
      signal: withTimeout(signal, DEFAULT_TIMEOUT_MS),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      if (throwOnError) {
        throw new EngineAdapterError('upstream_5xx', `Firecrawl HTTP ${response.status}: ${body.slice(0, 200)}`, {
          retryable: response.status >= 500,
          suggestion: 'Retry later or configure FIRECRAWL_API_KEY',
        });
      }
      logger.warn({ status: response.status }, 'Firecrawl keyless HTTP error');
      return [];
    }

    const data = (await response.json()) as FirecrawlResponse;

    return rowsFrom(data.data).slice(0, count).filter((row) => row.url).map((row) => ({
      title: row.title ?? '',
      url: row.url as string,
      snippet: (row.description ?? row.snippet ?? '').slice(0, 400),
      source: 'Firecrawl (keyless)',
      engines: ['firecrawl_keyless'] as SearchProvider[],
    }));
  } catch (error) {
    signal?.throwIfAborted();
    if (throwOnError) throw error;
    logger.warn(
      { err: error instanceof Error ? error.message : String(error) },
      'Firecrawl keyless search failed',
    );
    return [];
  }
}
