// Build step after `vite build`: write static HTML for readers that run no
// JavaScript (src/prerender/pages.tsx), and the Content Security Policy.
//   dist/index.html    the welcome screen inside #root, a <noscript> note,
//                      Open Graph and JSON-LD, and the CSP <meta>
//   dist/schemes.html  every scheme with benefits, papers, official link and
//                      source, in Tamil and English
// The policy allows connections to the Gen 3 backend only when the build has
// AMPLIFY_BACKEND_URL (as `deploy` and `local run` set it).
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const out = join(root, 'dist-ssr');
const indexPath = join(dist, 'index.html');
if (!existsSync(indexPath)) throw new Error('Run `vite build` first: dist/index.html is missing.');

await build({
  root,
  logLevel: 'warn',
  build: { ssr: join(root, 'src/prerender/pages.tsx'), outDir: out, emptyOutDir: true, copyPublicDir: false },
});
const pages = await import(pathToFileURL(join(out, 'pages.js')).href);
rmSync(out, { recursive: true, force: true });

function backendOrigin() {
  const url = process.env.AMPLIFY_BACKEND_URL?.trim();
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;
  const parsed = new URL(url);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && loopback)) {
    throw new Error('AMPLIFY_BACKEND_URL must be https (or http on localhost).');
  }
  return parsed.origin;
}

const origin = backendOrigin();
const csp = `<meta http-equiv="Content-Security-Policy" content="${pages.contentSecurityPolicy(origin)}" />`;

function replaceOnce(html, find, replacement, file) {
  const at = html.indexOf(find);
  if (at < 0 || html.indexOf(find, at + find.length) >= 0) throw new Error(`${file}: expected exactly one ${find}`);
  return html.slice(0, at) + replacement + html.slice(at + find.length);
}

const template = readFileSync(indexPath, 'utf8');
let index = replaceOnce(template, '<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    ${csp}`, 'index.html');
index = replaceOnce(index, '</head>', `    ${pages.welcomeHead()}\n  </head>`, 'index.html');
index = replaceOnce(
  index,
  '<div id="root"></div>',
  `<noscript>${pages.noScriptMarkup()}</noscript>\n    <div id="root">${pages.welcomeMarkup()}</div>`,
  'index.html',
);
writeFileSync(indexPath, index);

// The scheme list shares the app's stylesheet, icon and manifest, and loads no script.
const head = (pattern) => template.match(pattern)?.[0] ?? '';
const stylesheet = head(/<link rel="stylesheet"[^>]*>/);
if (!stylesheet) throw new Error('index.html: no stylesheet link to reuse');
const schemes = `<!doctype html>
<html lang="ta">
  <head>
    <meta charset="UTF-8" />
    ${csp}
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    ${head(/<meta name="theme-color"[^>]*>/)}
    ${head(/<link rel="manifest"[^>]*>/)}
    <title>எல்லாத் திட்டங்களும் · All schemes · SchemeSaathi</title>
    ${head(/<link rel="icon"[^>]*>/)}
    ${stylesheet}
    ${pages.schemesHead()}
  </head>
  <body>
    ${pages.schemesBodyMarkup()}
  </body>
</html>
`;
writeFileSync(join(dist, 'schemes.html'), schemes);

const { count, version, reviewedOn } = pages.catalogStamp;
console.log(
  `prerender: index.html welcome shell, schemes.html with ${count} schemes (catalog ${version}, reviewed ${reviewedOn}); ` +
    `connect-src ${origin ?? "'self' only (no backend in this build)"}`,
);
