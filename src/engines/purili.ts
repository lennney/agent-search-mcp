import type { EngineSearchOptions, SearchResult } from '../types.js';
import { decodeHTMLTags } from '../infrastructure/html-utils.js';
import { EngineAdapterError } from './engine-error.js';
import { asJsonObject, fetchSearchJson, isWebUrl, readString } from './json-search-api.js';
import { providerCatalog } from './provider-catalog.js';

export const puriliProvider = providerCatalog.purili;

function parsePuriliResponse(value: unknown, count: number): SearchResult[] {
  const payload = asJsonObject(value);
  if (!Array.isArray(payload?.results)) {
    throw new EngineAdapterError('parse_error', 'Purili returned an invalid result payload', {
      retryable: false,
      suggestion: 'Use another provider while the response schema is checked',
    });
  }

  const results: SearchResult[] = [];
  for (const raw of payload.results) {
    const item = asJsonObject(raw);
    if (!item) continue;
    const url = readString(item.url);
    const title = decodeHTMLTags(readString(item.title)).trim();
    if (!title || !isWebUrl(url)) continue;

    results.push({
      title,
      url,
      snippet: decodeHTMLTags(readString(item.description)),
      source: new URL(url).hostname,
      engines: ['purili'],
    });
    if (results.length >= count) break;
  }
  return results;
}

export async function searchPurili(
  query: string,
  count: number = 10,
  options?: EngineSearchOptions,
): Promise<SearchResult[]> {
  try {
    options?.signal?.throwIfAborted();
    if (!query.trim() || count < 1 || !Number.isFinite(count)) return [];
    // The public API returns up to ten results on the first page. Avoid
    // pagination or automatic upstream retries on this shared service.
    const data = await fetchSearchJson({
      provider: 'Purili',
      url: 'https://puri.li/api/search',
      init: {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: query, page: 1, exact: false }),
        redirect: 'error',
      },
      signal: options?.signal,
      timeoutMs: 8_000,
      retryServerErrors: false,
    });
    return parsePuriliResponse(data, Math.min(10, Math.floor(count)));
  } catch (error) {
    options?.signal?.throwIfAborted();
    if (options?.throwOnError) throw error;
    return [];
  }
}
