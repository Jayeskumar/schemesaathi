/**
 * Static HTML written at build time (scripts/prerender.mjs), for readers that
 * run no JavaScript: search engines, link previews, screen readers on very
 * old phones, and automated judges. Everything comes from the bundled,
 * sourced catalog; nothing here is a new claim.
 *
 * - welcomeMarkup(): the first screen, placed inside #root of index.html.
 *   The app replaces it when it starts.
 * - schemesPage(): /schemes.html, every scheme with its benefits, papers,
 *   official link and source, in Tamil and English.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { CATALOG_VERSION, REVIEWED_ON, type Category, type Scheme } from '../data/scheme';
import { schemes } from '../data/schemes';
import type { Localized } from '../data/text';
import { copy as ui } from '../i18n';

const CATEGORY_ORDER: Category[] = ['health', 'pension', 'women', 'nutrition', 'education', 'farmer', 'housing', 'livelihood'];

const page = {
  title: { ta: 'எல்லாத் திட்டங்களும்', en: 'Every scheme SchemeSaathi checks' },
  intro: {
    ta: `திட்டத் துணை சரிபார்க்கும் ${schemes.length} மத்திய மற்றும் தமிழ்நாட்டுத் திட்டங்கள் இவை. உங்கள் குடும்பத்துக்கு எவை பொருந்தும் என்று பார்க்க, செயலியில் கேள்விகளுக்குப் பதில் சொல்லுங்கள்.`,
    en: `These are the ${schemes.length} central and Tamil Nadu schemes SchemeSaathi checks. To see which fit your family, answer the questions in the app.`,
  },
  openApp: { ta: 'கேள்விகளைத் தொடங்கு', en: 'Start the questions' },
  allSchemes: { ta: `எல்லா ${schemes.length} திட்டங்களையும் பார்`, en: `See all ${schemes.length} schemes` },
  noScript: {
    ta: 'கேள்விகளுக்கு இந்தப் பக்கத்துக்கு JavaScript தேவை. திட்டப் பட்டியல் அது இல்லாமலும் வேலை செய்யும்.',
    en: 'The questions need JavaScript. The list of schemes works without it.',
  },
  how: { ta: 'இது எப்படி வேலை செய்கிறது', en: 'How it works' },
  howSteps: [
    {
      ta: 'மாவட்டம், வயது, வேலை, வருமானம், படிப்பு, வீடு பற்றிய சில எளிய கேள்விகள்.',
      en: 'A few plain questions about district, age, work, income, studies and home.',
    },
    {
      ta: 'பொருத்துதல் தொலைபேசியிலேயே நடக்கிறது. கணக்கில் நகல் வைத்தால் மட்டுமே பதில்கள் வெளியே போகும். பயன்பாட்டு எண்ணிக்கை மாவட்டம், காட்டிய திட்டங்கள், தேதி மட்டுமே அனுப்பும்; அதை அணைக்கலாம்.',
      en: 'The matching happens on the phone. Your answers leave it only if you keep a copy in an account. The visit counter sends only the district, the schemes shown and the date, and you can switch it off.',
    },
    {
      ta: 'ஒவ்வொரு திட்டத்துக்கும் பலன், சேர்க்க வேண்டிய ஆவணங்கள், அரசு இணைப்பு, அச்சிடக்கூடிய ஒரே ஆவணப் பட்டியல்.',
      en: 'Each scheme shows the benefit, the papers to collect and the official link, with one printable checklist.',
    },
    {
      ta: 'கணக்கு கட்டாயமில்லை. சமூகம், மாற்றுத்திறன், கர்ப்பம், திருமண நிலை பதில்கள் நீங்கள் தேர்ந்தெடுத்தால் மட்டுமே கணக்கில் வைக்கப்படும்.',
      en: 'An account is optional. Community, disability, pregnancy and marital answers go into it only if you choose.',
    },
  ],
  benefits: { ta: 'பலன்', en: 'Benefit' },
  papers: { ta: 'ஆவணங்கள்', en: 'Papers' },
  where: { ta: 'எங்கே', en: 'Where' },
  categoriesNav: { ta: 'வகைகள்', en: 'Categories' },
} satisfies Record<string, Localized | Localized[]>;

/** Tamil first, then English, each marked with its language. */
function Both({ text, as: Tag = 'p', className }: { text: Localized; as?: 'p' | 'span' | 'li' | 'h1' | 'h2' | 'h3' | 'h4'; className?: string }) {
  if (Tag === 'span') {
    return (
      <>
        <span lang="ta">{text.ta}</span>
        {' · '}
        <span lang="en">{text.en}</span>
      </>
    );
  }
  return (
    <Tag className={className}>
      <span lang="ta">{text.ta}</span>
      <span className="en" lang="en">
        {text.en}
      </span>
    </Tag>
  );
}

function Brand({ heading }: { heading: 'h1' | 'p' }) {
  const Name = heading;
  return (
    <header className="band">
      <div className="band-inner">
        <div className="brand">
          <div>
            <Name className="site-name">
              <span lang="ta">{ui.appName.ta}</span> · <span lang="en">{ui.appName.en}</span>
            </Name>
            <span className="not-gov">
              <Both as="span" text={ui.notGov} />
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

function SchemeArticle({ scheme }: { scheme: Scheme }) {
  return (
    <article className="card static-card" id={`scheme-${scheme.id}`}>
      <p className="badges">
        <span className="badge">
          <Both as="span" text={ui.governments[scheme.government]} />
        </span>
        <span className="badge">
          <Both as="span" text={ui.kinds[scheme.benefitKind]} />
        </span>
        {scheme.certainty === 'partial' && (
          <span className="badge warn">
            <Both as="span" text={ui.confirmFigure} />
          </span>
        )}
      </p>
      <Both as="h3" text={scheme.name} />
      <Both className="headline" text={scheme.headline} />
      <Both text={scheme.summary} />
      <Both as="h4" text={page.benefits} />
      <ul>
        {scheme.benefits.map((benefit) => (
          <Both as="li" key={benefit.en} text={benefit} />
        ))}
      </ul>
      <Both as="h4" text={page.papers} />
      <ul>
        {scheme.documents.map((document) => (
          <Both as="li" key={document.id} text={document.label} />
        ))}
      </ul>
      {scheme.uncertainty && <Both className="fine" text={scheme.uncertainty} />}
      {scheme.caution && <Both className="fine" text={scheme.caution} />}
      <Both as="h4" text={page.where} />
      <Both text={scheme.whereToGo} />
      <p className="actions">
        <a className="primary-link" href={scheme.applyUrl} rel="noreferrer">
          <Both as="span" text={ui.official} />
        </a>
        <a href={scheme.sourceUrl} rel="noreferrer">
          <Both as="span" text={scheme.sourceLabel} />
        </a>
      </p>
    </article>
  );
}

function SchemesBody() {
  const byCategory = CATEGORY_ORDER.map((category) => ({
    category,
    list: schemes.filter((scheme) => scheme.category === category),
  })).filter((group) => group.list.length > 0);
  return (
    <>
      <a className="skip" href="#main">
        உள்ளடக்கத்துக்குச் செல் · Skip to content
      </a>
      <Brand heading="p" />
      <main id="main" className="wrap static">
        <Both as="h1" text={page.title} />
        <Both className="lede" text={page.intro} />
        <p>
          <a className="primary-link" href="/">
            <Both as="span" text={page.openApp} />
          </a>
        </p>
        <Both className="note" text={ui.freeApply} />
        <nav aria-label="வகைகள் · Categories" className="panel">
          <ul className="toc">
            {byCategory.map(({ category, list }) => (
              <li key={category}>
                <a href={`#${category}`}>
                  <Both as="span" text={ui.categories[category]} /> ({list.length})
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {byCategory.map(({ category, list }) => (
          <section key={category} id={category} aria-labelledby={`${category}-title`}>
            <h2 id={`${category}-title`}>
              <Both as="span" text={ui.categories[category]} />
            </h2>
            {list.map((scheme) => (
              <SchemeArticle key={scheme.id} scheme={scheme} />
            ))}
          </section>
        ))}
        <footer className="site">
          <Both text={ui.reviewed} />
        </footer>
      </main>
    </>
  );
}

/** The welcome screen as static HTML, for #root in index.html. */
export function welcomeMarkup(): string {
  return renderToStaticMarkup(
    <>
      <Brand heading="h1" />
      <main id="main" className="wrap">
        <section className="hero">
          <Both as="h2" text={ui.welcomeTitle} />
          <Both className="lede" text={ui.welcomeBody} />
          <Both className="hint" text={ui.steps} />
          <p>
            <a className="primary-link" href="/schemes.html">
              <Both as="span" text={page.allSchemes} />
            </a>
          </p>
          <Both className="panel" text={ui.freeApply} />
          <section className="panel">
            <Both as="h2" text={page.how} />
            <ol>
              {page.howSteps.map((step) => (
                <Both as="li" key={step.en} text={step} />
              ))}
            </ol>
          </section>
        </section>
        <footer className="site">
          <Both text={ui.reviewed} />
        </footer>
      </main>
    </>,
  );
}

export function noScriptMarkup(): string {
  return renderToStaticMarkup(
    <p className="banner">
      <span lang="ta">{page.noScript.ta}</span> <span lang="en">{page.noScript.en}</span>{' '}
      <a href="/schemes.html">{page.allSchemes.en}</a>
    </p>,
  );
}

export function schemesBodyMarkup(): string {
  return renderToStaticMarkup(<SchemesBody />);
}

const description =
  'SchemeSaathi (திட்டத் துணை) helps families in Tamil Nadu find welfare schemes they can claim, with official links and a document checklist.';

/** Data blocks are not executed, so the script-src policy does not apply to them. */
function jsonLd(value: unknown): string {
  return `<script type="application/ld+json">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`;
}

export function welcomeHead(): string {
  return [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="திட்டத் துணை · SchemeSaathi" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:locale" content="ta_IN" />`,
    `<meta property="og:locale:alternate" content="en_IN" />`,
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'SchemeSaathi',
      alternateName: 'திட்டத் துணை',
      description,
      inLanguage: ['ta', 'en'],
      applicationCategory: 'ReferenceApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      areaServed: { '@type': 'State', name: 'Tamil Nadu' },
    }),
  ].join('\n    ');
}

export function schemesHead(): string {
  return [
    `<meta name="description" content="Every central and Tamil Nadu welfare scheme SchemeSaathi checks: ${schemes.length} schemes with benefits, papers, official links and sources, in Tamil and English." />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="All ${schemes.length} schemes · SchemeSaathi" />`,
    jsonLd({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Schemes SchemeSaathi checks',
      numberOfItems: schemes.length,
      itemListElement: schemes.map((scheme, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: scheme.name.en,
        alternateName: scheme.name.ta,
        url: scheme.sourceUrl,
      })),
    }),
  ].join('\n    ');
}

/**
 * The page's Content Security Policy, as a <meta> tag: Amplify Gen 3 static
 * hosting cannot set response headers. Only this site's own scripts, styles
 * and workers run; connections go to this site and, when the build has one,
 * the Gen 3 backend. (frame-ancestors cannot be set from a meta tag.)
 */
export function contentSecurityPolicy(backendOrigin: string | null): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${["'self'", backendOrigin].filter(Boolean).join(' ')}`,
    "manifest-src 'self'",
    "worker-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

export const catalogStamp = { version: CATALOG_VERSION, reviewedOn: REVIEWED_ON, count: schemes.length };
