// Checks every official and source link in dist/schemes.html (run
// `npm run build` first). Writes a Markdown report to the file named by
// LINK_REPORT (default link-report.md) and exits 1 only when a link is
// clearly broken (404, 410, or a host that does not exist).
// Used by .github/workflows/source-links.yml; safe to run by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { classifyError, classifyStatus, externalLinks, issueBody } from '../src/lib/linkCheck.ts';

const html = readFileSync(new URL('../dist/schemes.html', import.meta.url), 'utf8');
const urls = externalLinks(html);

async function check(url) {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20_000),
      headers: { 'user-agent': 'SchemeSaathi-link-check/1.0', accept: 'text/html,application/pdf;q=0.9,*/*;q=0.8' },
    });
    await response.body?.cancel();
    return classifyStatus(url, response.status);
  } catch (error) {
    return classifyError(url, error);
  }
}

const results = [];
for (let index = 0; index < urls.length; index += 4) {
  results.push(...(await Promise.all(urls.slice(index, index + 4).map(check))));
}
const broken = results.filter((result) => result.state === 'broken').length;
const unchecked = results.filter((result) => result.state === 'unchecked').length;
writeFileSync(process.env.LINK_REPORT ?? 'link-report.md', `${issueBody(results, new Date().toISOString().slice(0, 10))}\n`);
console.log(`${urls.length} links: ${urls.length - broken - unchecked} ok, ${broken} broken, ${unchecked} could not be checked`);
process.exitCode = broken > 0 ? 1 : 0;
