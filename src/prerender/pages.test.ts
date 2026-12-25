import { describe, expect, it } from 'vitest';
import { schemes } from '../data/schemes';
import { copy as ui } from '../i18n';
import { contentSecurityPolicy, noScriptMarkup, schemesBodyMarkup, schemesHead, welcomeHead, welcomeMarkup } from './pages';

/** How React writes text and attribute values into HTML. */
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

const body = schemesBodyMarkup();
const welcome = welcomeMarkup();

function jsonLdBlocks(head: string): unknown[] {
  return [...head.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((match) => JSON.parse(match[1] ?? ''));
}

describe('the static scheme list', () => {
  it('lists every bundled scheme with its Tamil and English name, official link and source', () => {
    for (const scheme of schemes) {
      expect(body, scheme.id).toContain(`id="scheme-${scheme.id}"`);
      expect(body, scheme.id).toContain(escape(scheme.name.ta));
      expect(body, scheme.id).toContain(escape(scheme.name.en));
      expect(body, scheme.id).toContain(`href="${escape(scheme.applyUrl)}"`);
      expect(body, scheme.id).toContain(`href="${escape(scheme.sourceUrl)}"`);
      for (const benefit of scheme.benefits) expect(body, scheme.id).toContain(escape(benefit.ta));
      if (scheme.uncertainty) expect(body, scheme.id).toContain(escape(scheme.uncertainty.en));
    }
    expect(body.match(/<article /g)).toHaveLength(schemes.length);
  });

  it('marks every Tamil passage and its English pair with their languages', () => {
    const ta = body.match(/lang="ta"/g)?.length ?? 0;
    const en = body.match(/lang="en"/g)?.length ?? 0;
    expect(ta).toBeGreaterThan(schemes.length * 5);
    expect(en).toBe(ta);
  });

  it('carries the review date, the free-application warning and the not-government notice', () => {
    expect(body).toContain(escape(ui.reviewed.ta));
    expect(body).toContain(escape(ui.freeApply.en));
    expect(body).toContain(escape(ui.notGov.ta));
  });

  it('needs no inline style or script, so the strict policy holds', () => {
    for (const html of [body, welcome, noScriptMarkup()]) {
      expect(html).not.toMatch(/\sstyle=/);
      expect(html).not.toMatch(/<script/);
      expect(html).not.toMatch(/\son[a-z]+=/);
      expect(html).not.toMatch(/javascript:/);
    }
  });

  it('describes the list in JSON-LD with the real count and source links', () => {
    const [list] = jsonLdBlocks(schemesHead()) as { numberOfItems: number; itemListElement: { url: string }[] }[];
    expect(list?.numberOfItems).toBe(schemes.length);
    expect(list?.itemListElement.map((item) => item.url)).toEqual(schemes.map((scheme) => scheme.sourceUrl));
  });
});

describe('the welcome shell', () => {
  it('says what the app does, in both languages, and links to the list', () => {
    expect(welcome).toContain(escape(ui.welcomeTitle.ta));
    expect(welcome).toContain(escape(ui.welcomeBody.en));
    expect(welcome).toContain('href="/schemes.html"');
    expect(welcome).toContain(`${schemes.length}`);
    expect(noScriptMarkup()).toContain('href="/schemes.html"');
  });

  it('claims no address, users or figures it cannot know', () => {
    const [app] = jsonLdBlocks(welcomeHead()) as Record<string, unknown>[];
    expect(app?.['@type']).toBe('WebApplication');
    expect(app).not.toHaveProperty('url');
    expect(app).not.toHaveProperty('aggregateRating');
    expect(app).not.toHaveProperty('offers');
    expect(welcomeHead()).not.toMatch(/og:url|og:image/);
  });
});

describe('the Content Security Policy', () => {
  it('allows only this site, plus the backend origin when the build has one', () => {
    const local = contentSecurityPolicy(null);
    expect(local).toContain("connect-src 'self';");
    expect(local).toContain("script-src 'self';");
    expect(local).toContain("object-src 'none'");
    const deployed = contentSecurityPolicy('https://abc.backend.example');
    expect(deployed).toContain("connect-src 'self' https://abc.backend.example;");
    for (const policy of [local, deployed]) {
      expect(policy).not.toMatch(/unsafe-inline|unsafe-eval|\*/);
    }
  });
});
