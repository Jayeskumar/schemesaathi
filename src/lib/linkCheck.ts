/**
 * Rules for the weekly official-link check (scripts/check-source-links.mjs,
 * .github/workflows/source-links.yml). Government sites often refuse robots
 * or time out, so only a clear answer counts as broken: a 404 or 410, or a
 * host that does not exist. Everything else is "could not check", listed but
 * never reported as broken.
 */

export type LinkResult =
  | { url: string; state: 'ok'; status: number }
  | { url: string; state: 'broken'; status: number | null; reason: string }
  | { url: string; state: 'unchecked'; status: number | null; reason: string };

/** Every distinct external https link in a page, in order of first appearance. */
export function externalLinks(html: string): string[] {
  const seen = new Set<string>();
  for (const match of html.matchAll(/href="(https:\/\/[^"]+)"/g)) {
    const url = (match[1] ?? '').replace(/&amp;/g, '&');
    if (url) seen.add(url);
  }
  return [...seen];
}

export function classifyStatus(url: string, status: number): LinkResult {
  if (status >= 200 && status < 400) return { url, state: 'ok', status };
  if (status === 404 || status === 410) return { url, state: 'broken', status, reason: `HTTP ${status}` };
  return { url, state: 'unchecked', status, reason: `HTTP ${status}` };
}

/** Node's fetch wraps the network error; its code says whether the host exists. */
export function classifyError(url: string, error: unknown): LinkResult {
  const cause = (error as { cause?: { code?: string } } | null)?.cause;
  const code = cause?.code ?? (error as { code?: string } | null)?.code ?? '';
  if (code === 'ENOTFOUND') return { url, state: 'broken', status: null, reason: 'host not found' };
  const name = (error as { name?: string } | null)?.name;
  const reason = name === 'TimeoutError' || name === 'AbortError' ? 'timed out' : code || 'network error';
  return { url, state: 'unchecked', status: null, reason };
}

export function issueBody(results: LinkResult[], checkedOn: string): string {
  const broken = results.filter((result) => result.state === 'broken');
  const unchecked = results.filter((result) => result.state === 'unchecked');
  const lines = [
    `Weekly check of the official links in schemes.html, ${checkedOn}.`,
    '',
    `Broken (${broken.length}): fix the link in src/data/schemes after checking the department's site by hand.`,
    ...broken.map((result) => `- ${result.url} (${'reason' in result ? result.reason : ''})`),
  ];
  if (unchecked.length > 0) {
    lines.push('', `Could not check (${unchecked.length}), often a site refusing automated requests; open these by hand if they stay here:`);
    lines.push(...unchecked.map((result) => `- ${result.url} (${'reason' in result ? result.reason : ''})`));
  }
  return lines.join('\n');
}
