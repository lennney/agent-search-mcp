import { SearchProvider, SearchResult } from '../types.js';
import { withTimeout } from '../infrastructure/abort.js';
import { logger } from '../infrastructure/logger.js';
import { EngineAdapterError } from './engine-error.js';
import { providerCatalog } from './provider-catalog.js';

/**
 * Exa's public MCP endpoint answers without any API key. It is a JSON-RPC
 * `tools/call` over HTTP (plain JSON or an SSE stream), so it never touches a
 * search-results HTML page and therefore never trips an anti-bot challenge.
 */
export const exaKeylessProvider = providerCatalog.exa_keyless;

const EXA_MCP_URL = 'https://mcp.exa.ai/mcp';
const DEFAULT_TIMEOUT_MS = 15_000;

interface McpEnvelope {
  result?: { content?: Array<{ text?: string }> };
  error?: { message?: string };
}

function envelopeText(envelope: McpEnvelope): string {
  const parts: string[] = [];
  for (const item of envelope.result?.content ?? []) {
    if (item.text) parts.push(item.text);
  }
  return parts.join('\n');
}

/** Both transport shapes carry the payload at `result.content[].text`. */
export function extractMcpText(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as McpEnvelope;
      if (parsed.error?.message) {
        throw new EngineAdapterError('upstream_5xx', parsed.error.message, { retryable: false, suggestion: 'Retry later or configure EXA_API_KEY' });
      }
      return envelopeText(parsed);
    } catch (error) {
      if (error instanceof EngineAdapterError) throw error;
      return '';
    }
  }
  // SSE stream: one `data:` frame per JSON-RPC message.
  const chunks: string[] = [];
  for (const line of trimmed.split('\n')) {
    if (!line.startsWith('data:')) continue;
    const body = line.slice(5).trim();
    if (!body || body === '[DONE]') continue;
    try {
      const parsed = JSON.parse(body) as McpEnvelope;
      const text = envelopeText(parsed);
      if (text) chunks.push(text);
    } catch {
      // Partial frame; the next `data:` line completes the message.
    }
  }
  return chunks.join('\n');
}

export interface ExaTextRow {
  title: string;
  url: string;
  snippet: string;
}

const FIELD_PREFIX = /^(Title|URL|Published|Author|Highlights):/;

/** Exa returns `---`-separated blocks of `Title:/URL:/Published:/Author:/Highlights:` lines. */
export function parseExaTextBlocks(text: string, limit: number): ExaTextRow[] {
  const rows: ExaTextRow[] = [];
  for (const block of text.split('\n---\n')) {
    let title = '';
    let url = '';
    const highlights: string[] = [];
    let inHighlights = false;
    for (const stripped of block.split('\n').map((line) => line.trim())) {
      if (stripped.startsWith('Title:')) {
        title = stripped.slice('Title:'.length).trim();
      } else if (stripped.startsWith('URL:')) {
        url = stripped.slice('URL:'.length).trim();
      }
      if (FIELD_PREFIX.test(stripped)) {
        inHighlights = stripped.startsWith('Highlights:');
        continue;
      }
      if (inHighlights && stripped) highlights.push(stripped);
    }
    if (!url) continue;
    rows.push({ title, url, snippet: highlights.join(' ').slice(0, 400) });
    if (limit && rows.length >= limit) break;
  }
  return rows;
}

export async function searchExaKeyless(options: {
  query: string;
  count?: number;
  signal?: AbortSignal;
  throwOnError?: boolean;
}): Promise<SearchResult[]> {
  const { query, count = 10, signal, throwOnError } = options;

  try {
    const response = await fetch(EXA_MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'User-Agent': 'agent-search-mcp',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'web_search_exa',
          arguments: { query, numResults: count },
        },
      }),
      signal: withTimeout(signal, DEFAULT_TIMEOUT_MS),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      if (throwOnError) {
        throw new EngineAdapterError('upstream_5xx', `Exa MCP HTTP ${response.status}: ${body.slice(0, 200)}`, { retryable: response.status >= 500, suggestion: 'Retry later or configure EXA_API_KEY' });
      }
      logger.warn({ status: response.status }, 'Exa keyless MCP HTTP error');
      return [];
    }

    const text = extractMcpText(await response.text());

    return parseExaTextBlocks(text, count).map((row) => ({
      title: row.title,
      url: row.url,
      snippet: row.snippet,
      source: 'Exa (keyless)',
      engines: ['exa_keyless'] as SearchProvider[],
    }));
  } catch (error) {
    signal?.throwIfAborted();
    if (throwOnError) throw error;
    logger.warn(
      { err: error instanceof Error ? error.message : String(error) },
      'Exa keyless search failed',
    );
    return [];
  }
}
