import { describe, expect, it } from 'vitest';
import { classifyError, classifyStatus, externalLinks, issueBody } from './linkCheck';

describe('the weekly link check', () => {
  it('collects each external https link once, unescaped', () => {
    const html = '<a href="https://a.gov.in/x?y=1&amp;z=2">a</a><a href="/schemes.html">b</a><a href="https://a.gov.in/x?y=1&amp;z=2">c</a><a href="http://old.example">d</a>';
    expect(externalLinks(html)).toEqual(['https://a.gov.in/x?y=1&z=2']);
  });

  it('calls a link broken only on a clear answer', () => {
    expect(classifyStatus('u', 200).state).toBe('ok');
    expect(classifyStatus('u', 301).state).toBe('ok');
    expect(classifyStatus('u', 404).state).toBe('broken');
    expect(classifyStatus('u', 410).state).toBe('broken');
    expect(classifyStatus('u', 403).state).toBe('unchecked');
    expect(classifyStatus('u', 503).state).toBe('unchecked');
    expect(classifyError('u', Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } })).state).toBe('broken');
    expect(classifyError('u', Object.assign(new Error('t'), { name: 'TimeoutError' }))).toMatchObject({ state: 'unchecked', reason: 'timed out' });
    expect(classifyError('u', Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNRESET' } }))).toMatchObject({
      state: 'unchecked',
      reason: 'ECONNRESET',
    });
  });

  it('writes an issue that separates broken links from ones it could not check', () => {
    const body = issueBody([classifyStatus('https://a/1', 404), classifyStatus('https://b/2', 403), classifyStatus('https://c/3', 200)], '2027-01-04');
    expect(body).toContain('Broken (1)');
    expect(body).toContain('- https://a/1 (HTTP 404)');
    expect(body).toContain('Could not check (1)');
    expect(body).not.toContain('https://c/3');
  });
});
