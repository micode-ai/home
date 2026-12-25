import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { execFileSync } from 'child_process';
import { localizeHeadJsonLd, jsonLdTypes } from './seo-jsonld.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const products = JSON.parse(readFileSync(join(root, 'src/data/products.json'), 'utf8'));
const industries = JSON.parse(readFileSync(join(root, 'src/data/industries.json'), 'utf8'));
const blogPosts = JSON.parse(readFileSync(join(root, 'src/data/blog-posts.json'), 'utf8'));
const homeMeta = JSON.parse(readFileSync(join(root, 'src/data/seo-home.json'), 'utf8'));

const translations = {
  pl: JSON.parse(readFileSync(join(root, 'src/data/pl.json'), 'utf8')),
  en: JSON.parse(readFileSync(join(root, 'src/data/en.json'), 'utf8')),
  ru: JSON.parse(readFileSync(join(root, 'src/data/ru.json'), 'utf8')),
};

// Resolve a dot-notation i18n key for a locale (returns the key if unresolved,
// matching src/services/i18n.ts behaviour).
function t(key, lang) {
  const value = key.split('.').reduce((acc, part) => (acc == null ? acc : acc[part]), translations[lang]);
  return typeof value === 'string' ? value : key;
}

const SITE = 'https://mi-code.pl/';
const LOCALES = ['pl', 'en', 'ru'];
const OG_LOCALE = { pl: 'pl_PL', en: 'en_US', ru: 'ru_RU' };

// Absolute canonical URL for a route (urlPath is '' for home, or e.g. 'products/x/')
// in a given locale. Polish lives at the root; en/ru live under /en/ and /ru/.
function canonicalFor(urlPath, lang) {
  return SITE + (lang === 'pl' ? '' : `${lang}/`) + urlPath;
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Set (or add) the lang attribute on the <html> element.
function setHtmlLang(html, lang) {
  if (/<html\b[^>]*\slang="[^"]*"/.test(html)) {
    return html.replace(/(<html\b[^>]*?)\slang="[^"]*"/, `$1 lang="${lang}"`);
  }
  return html.replace(/<html\b/, `<html lang="${lang}"`);
}

// Replace the canonical/hreflang/og:url/og:locale for this route + locale.
// Strips any existing equivalents first so nothing is duplicated.
function injectSeo(html, urlPath, lang) {
  html = html
    .replace(/\s*<link rel="canonical"[^>]*>/g, '')
    .replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*>/g, '')
    .replace(/\s*<meta property="og:url"[^>]*>/g, '')
    .replace(/\s*<meta property="og:locale"[^>]*>/g, '');

  const canonical = canonicalFor(urlPath, lang);
  const lines = [
    `<link rel="canonical" href="${canonical}" />`,
    ...LOCALES.map(
      (l) => `<link rel="alternate" hreflang="${l}" href="${canonicalFor(urlPath, l)}" />`
    ),
    `<link rel="alternate" hreflang="x-default" href="${canonicalFor(urlPath, 'pl')}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
  ];
  return html.replace('</head>', `    ${lines.join('\n    ')}\n  </head>`);
}

// Inline script (Polish home only) that redirects a returning visitor to their
// remembered language before hydration. Crawlers have empty localStorage, so
// they see Polish at `/` and index it normally.
const LANGUAGE_REDIRECT_SCRIPT =
  `<script>(function(){try{var l=localStorage.getItem('micode_language');` +
  `if(l==='en'||l==='ru'){location.replace('/'+l+'/'+location.search+location.hash);}}catch(e){}})();</script>`;

function injectLanguageRedirect(html) {
  return html.replace('</head>', `    ${LANGUAGE_REDIRECT_SCRIPT}\n  </head>`);
}

// Replace the <title>/description and matching OG/Twitter tags. `meta` may
// provide `ogTitle`/`ogDescription`; otherwise title/description are reused.
// Missing tags are simply skipped (regex no-op), so it is safe on any page.
function replaceMeta(html, meta) {
  const title = meta.title;
  const description = meta.description;
  const ogTitle = meta.ogTitle ?? title;
  const ogDescription = meta.ogDescription ?? description;

  if (title != null) {
    const escTitle = escapeAttr(title);
    const escOgTitle = escapeAttr(ogTitle);
    html = html
      .replace(/<title>[^<]*<\/title>/, () => `<title>${escTitle}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, (_, a, b) => a + escOgTitle + b)
      .replace(/(<meta name="twitter:title" content=")[^"]*(")/, (_, a, b) => a + escOgTitle + b);
  }
  if (description != null) {
    const escDescription = escapeAttr(description);
    const escOgDescription = escapeAttr(ogDescription);
    html = html
      .replace(/(<meta name="description" content=")[^"]*(")/, (_, a, b) => a + escDescription + b)
      .replace(
        /(<meta property="og:description" content=")[^"]*(")/,
        (_, a, b) => a + escOgDescription + b
      )
      .replace(
        /(<meta name="twitter:description" content=")[^"]*(")/,
        (_, a, b) => a + escOgDescription + b
      );
  }
  return html;
}

// Replace og:image, twitter:image and the JSON-LD "image" field with an
// article-specific image. Regex, not /g — a blog post's JSON-LD has exactly
// one "image" key (BlogPosting), so a single replace is enough and can't
// accidentally touch an unrelated "image" field elsewhere in the document.
function injectOgImage(html, absoluteUrl) {
  return html
    .replace(/(<meta property="og:image" content=")[^"]*(")/, (_, a, b) => a + absoluteUrl + b)
    .replace(/(<meta name="twitter:image" content=")[^"]*(")/, (_, a, b) => a + absoluteUrl + b)
    .replace(/("image":\s*")[^"]*(")/, (_, a, b) => a + absoluteUrl + b);
}

// Per-article, per-locale OG image generated by scripts/generate-og-images.mjs
// (written to public/og/, copied verbatim into dist/og/ by `vite build`).
// Returns null (meaning: keep whatever image the static template already has,
// i.e. the shared og-image.png) if generation failed/skipped for this slug.
function ogImageFor(slug, lang) {
  const relPath = `og/${slug}-${lang}.png`;
  return existsSync(join(root, 'dist', relPath)) ? SITE + relPath : null;
}

// Date (YYYY-MM-DD) of the last commit touching any of `paths`, for <lastmod>. Null when git is
// unavailable or the checkout is shallow — a shallow clone would date every file to the tip
// commit, which is the build-date lie this replaces. Omitting <lastmod> is honest; a wrong one
// teaches crawlers to ignore the field.
let shallowCheckout;
function gitDate(paths) {
  try {
    shallowCheckout ??=
      execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: root, encoding: 'utf8' }).trim() === 'true';
    if (shallowCheckout) return null;
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...paths], { cwd: root, encoding: 'utf8' }).trim();
    return out || null;
  } catch {
    return null;
  }
}

// When a post was last changed: its explicit dateModified, else its publish date.
function postModified(post) {
  return post.dateModified ?? post.date;
}

// Head JSON-LD edit for a simple page (WebPage + two-step breadcrumb) in a non-Polish locale.
// The authored description stays Polish, so it is dropped rather than served under `en`/`ru`.
function webPageJsonLd(title) {
  return (node) => {
    if (node['@type'] === 'WebPage') {
      node.name = `${title} — MiCode Sp. z o.o.`;
      delete node.description;
    } else if (node['@type'] === 'BreadcrumbList') {
      const last = (node.itemListElement ?? []).at(-1);
      if (last) last.name = title;
    }
  };
}

// Render every locale variant of one route from the built (Polish) client shell.
function processRoute({ distRoute, urlPath, render, metaFor, jsonLdFor }) {
  const templatePath = join(root, 'dist', distRoute);
  const template = readFileSync(templatePath, 'utf8');
  const marker = '<div id="app"></div>';
  if (!template.includes(marker)) {
    throw new Error(`Could not find ${marker} in ${distRoute}`);
  }

  for (const lang of LOCALES) {
    const appHtml = render(lang).html;
    let html = template.replace(marker, `<div id="app">${appHtml}</div>`);
    html = setHtmlLang(html, lang);
    html = injectSeo(html, urlPath, lang);
    const meta = metaFor ? metaFor(lang) : null;
    if (meta) html = replaceMeta(html, meta);
    // Head JSON-LD: drop what the rendered body already emits per locale, localize the rest.
    // SoftwareApplication is kept and merged with the body node by @id (see the product route).
    html = localizeHeadJsonLd(html, {
      lang,
      drop: new Set([...jsonLdTypes(appHtml)].filter((type) => type !== 'SoftwareApplication')),
      edit: jsonLdFor ? jsonLdFor(lang) : undefined,
    });
    if (meta?.ogImage) html = injectOgImage(html, meta.ogImage);
    if (urlPath === '' && lang === 'pl') html = injectLanguageRedirect(html);

    const outRel = lang === 'pl' ? distRoute : join(lang, distRoute);
    const outPath = join(root, 'dist', outRel);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, html);
    console.log(`  ${outRel.replace(/\\/g, '/')} (${appHtml.length} chars)`);
  }
}

// Build a localized sitemap: one <url> per (route, locale) with hreflang
// alternates. Written to both dist/ (deployed) and public/ (source of truth).
function generateSitemap(routes) {
  const entries = [];
  for (const route of routes) {
    for (const lang of LOCALES) {
      const alternates = [
        ...LOCALES.map(
          (l) =>
            `      <xhtml:link rel="alternate" hreflang="${l}" href="${canonicalFor(route.urlPath, l)}" />`
        ),
        `      <xhtml:link rel="alternate" hreflang="x-default" href="${canonicalFor(route.urlPath, 'pl')}" />`,
      ].join('\n');
      entries.push(
        `  <url>\n` +
          `    <loc>${canonicalFor(route.urlPath, lang)}</loc>\n` +
          (route.lastmod ? `    <lastmod>${route.lastmod}</lastmod>\n` : '') +
          `    <changefreq>${route.changefreq}</changefreq>\n` +
          `    <priority>${route.priority}</priority>\n` +
          `${alternates}\n` +
          `  </url>`
      );
    }
  }
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n\n` +
    entries.join('\n\n') +
    `\n\n</urlset>\n`;

  writeFileSync(join(root, 'dist/sitemap.xml'), xml);
  writeFileSync(join(root, 'public/sitemap.xml'), xml);
  console.log(`  sitemap.xml (${routes.length * LOCALES.length} URLs)`);
}

async function run() {
  const { renderPage: renderHome } = await import('../dist-ssr/home.js');
  const { renderPage: renderProduct } = await import('../dist-ssr/product.js');
  const { renderPage: renderBlog } = await import('../dist-ssr/blog.js');
  const { renderPage: renderArticle } = await import('../dist-ssr/article.js');
  const { renderPage: renderPrivacyPolicy } = await import('../dist-ssr/privacyPolicy.js');
  const { renderPage: renderPress } = await import('../dist-ssr/press.js');
  const { renderPage: renderResources } = await import('../dist-ssr/resources.js');
  const { renderPage: renderPartners } = await import('../dist-ssr/partners.js');
  const { renderPage: renderDreamingLog } = await import('../dist-ssr/dreamingLog.js');
  const { renderPage: renderIndustry } = await import('../dist-ssr/industry.js');
  const { renderPage: renderGlossary } = await import('../dist-ssr/glossary.js');

  // metaFor(lang) returns localized {title, description, ...} to inject, or null
  // to keep the page's static (Polish) meta. Polish variants return null since
  // their static index.html meta is already correct/bespoke.
  const suffix = (l) => (l === 'en' ? 'En' : 'Ru'); // blog-posts.json field suffix

  const routes = [
    {
      distRoute: 'index.html',
      urlPath: '',
      priority: '1.0',
      lastmod: gitDate(['index.html', 'src/App.svelte', 'src/data/seo-home.json', 'src/data/products.json']),
      changefreq: 'monthly',
      render: (l) => renderHome(l),
      metaFor: (l) =>
        homeMeta[l]
          ? {
              title: homeMeta[l].title,
              description: homeMeta[l].description,
              ogTitle: homeMeta[l].ogTitle,
              ogDescription: homeMeta[l].ogDescription,
            }
          : null,
    },
    ...products.map((p) => ({
      distRoute: `products/${p.id}/index.html`,
      urlPath: `products/${p.id}/`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: gitDate([`products/${p.id}`, 'src/data/products.json', 'src/components/ProductPage.svelte']),
      render: (l) => renderProduct(p.id, l),
      metaFor: (l) =>
        l === 'pl'
          ? null
          : { title: `${t(p.nameKey, l)} — MiCode`, description: t(p.descriptionKey, l) },
      // The head SoftwareApplication is hand-written in English and carries facts the body one
      // lacks (OS, category, download, offers). Localize its text and give it the same @id as
      // the body node (ProductPage.svelte) so crawlers merge the two into one entity.
      jsonLdFor: (l) => (node) => {
        if (node['@type'] !== 'SoftwareApplication') return;
        node['@id'] = `${canonicalFor(`products/${p.id}/`, l)}#software`;
        node.name = t(p.nameKey, l);
        node.description = t(p.descriptionKey, l);
        node.inLanguage = l;
        if (p.features?.length) node.featureList = p.features.map((key) => t(key, l));
        if (node.offers?.description && l !== 'en') delete node.offers.description;
      },
    })),
    {
      distRoute: 'blog/index.html',
      urlPath: 'blog/',
      priority: '0.7',
      changefreq: 'weekly',
      lastmod: blogPosts.map(postModified).sort().at(-1),
      render: (l) => renderBlog(l),
      metaFor: (l) => (l === 'pl' ? null : { title: `${t('blog.title', l)} — MiCode` }),
    },
    ...blogPosts.map((post) => ({
      distRoute: `blog/${post.slug}/index.html`,
      urlPath: `blog/${post.slug}/`,
      priority: '0.6',
      changefreq: 'monthly',
      lastmod: postModified(post),
      render: (l) => renderArticle(post.slug, l),
      // Prefer an explicit SERP-length meta override (metaTitle*/metaDescription*) when a
      // post defines one — falls back to the full title/summary otherwise. The visible H1
      // (title*) and card summary (summary*) are never touched by this. ogImage is looked up
      // independently of title/description and applies to every locale including pl.
      metaFor: (l) => {
        const ogImage = ogImageFor(post.slug, l);
        if (l === 'pl') return ogImage ? { ogImage } : null;
        return {
          title: post[`metaTitle${suffix(l)}`] ?? post[`title${suffix(l)}`],
          description: post[`metaDescription${suffix(l)}`] ?? post[`summary${suffix(l)}`],
          ...(ogImage ? { ogImage } : {}),
        };
      },
      // BlogPosting (TechArticle on one post) + BreadcrumbList are authored in Polish; dates come from the post on every
      // locale so an edit (dateModified) reaches the structured data without touching the HTML.
      jsonLdFor: (l) => (node) => {
        const title = l === 'pl' ? null : post[`title${suffix(l)}`];
        if (node['@type'] === 'BlogPosting' || node['@type'] === 'TechArticle') {
          node.datePublished = post.date;
          node.dateModified = postModified(post);
          if (title) {
            node.headline = title;
            node.description = post[`metaDescription${suffix(l)}`] ?? post[`summary${suffix(l)}`];
          }
        } else if (node['@type'] === 'BreadcrumbList' && title) {
          const items = node.itemListElement ?? [];
          if (items[1]) items[1].name = t('blog.title', l);
          if (items[2]) items[2].name = title;
        }
      },
    })),
    {
      distRoute: 'privacy-policy/index.html',
      urlPath: 'privacy-policy/',
      priority: '0.3',
      changefreq: 'yearly',
      lastmod: gitDate(['privacy-policy', 'src/components/PrivacyPolicyPage.svelte']),
      render: (l) => renderPrivacyPolicy(l),
      jsonLdFor: (l) => (l === 'pl' ? undefined : webPageJsonLd(t('legal.privacyPolicy.title', l))),
      metaFor: (l) => {
        if (l === 'pl') return null;
        const descriptions = {
          en: "MiCode's privacy policy: what data we collect, the legal basis, how long we keep it, and your rights under GDPR.",
          ru: 'Политика конфиденциальности MiCode: какие данные мы собираем, на каком основании, как долго храним и какие у вас права по GDPR.',
        };
        return {
          title: `${t('legal.privacyPolicy.title', l)} — MiCode`,
          description: descriptions[l],
        };
      },
    },
    {
      distRoute: 'press/index.html',
      urlPath: 'press/',
      priority: '0.4',
      changefreq: 'yearly',
      lastmod: gitDate(['press', 'src/components/PressKitPage.svelte', 'src/data/press-kit.json']),
      render: (l) => renderPress(l),
      jsonLdFor: (l) => (l === 'pl' ? undefined : webPageJsonLd(t('press.title', l))),
      metaFor: (l) =>
        l === 'pl' ? null : { title: `${t('press.title', l)} — MiCode`, description: t('press.metaDesc', l) },
    },
    {
      distRoute: 'resources/index.html',
      urlPath: 'resources/',
      priority: '0.6',
      changefreq: 'monthly',
      lastmod: gitDate(['resources', 'src/components/ResourcesPage.svelte', 'src/data/resources.json', 'public/downloads/resources']),
      render: (l) => renderResources(l),
      jsonLdFor: (l) => (l === 'pl' ? undefined : webPageJsonLd(t('resources.title', l))),
      metaFor: (l) =>
        l === 'pl' ? null : { title: `${t('resources.title', l)} — MiCode`, description: t('resources.metaDesc', l) },
    },
    {
      distRoute: 'partners/index.html',
      urlPath: 'partners/',
      priority: '0.6',
      changefreq: 'monthly',
      lastmod: gitDate(['partners', 'src/components/PartnersPage.svelte', 'src/components/PartnerForm.svelte']),
      render: (l) => renderPartners(l),
      jsonLdFor: (l) => (l === 'pl' ? undefined : webPageJsonLd(t('partners.title', l))),
      metaFor: (l) =>
        l === 'pl' ? null : { title: `${t('partners.title', l)} — MiCode`, description: t('partners.metaDesc', l) },
    },
    {
      distRoute: 'ai-dreaming/index.html',
      urlPath: 'ai-dreaming/',
      priority: '0.5',
      changefreq: 'weekly',
      lastmod: gitDate(['ai-dreaming', 'src/components/DreamingLogPage.svelte', 'src/data/dreaming-log.json']),
      render: (l) => renderDreamingLog(l),
      jsonLdFor: (l) => (l === 'pl' ? undefined : webPageJsonLd(t('dreaming.title', l))),
      metaFor: (l) =>
        l === 'pl' ? null : { title: `${t('dreaming.title', l)} — MiCode`, description: t('dreaming.metaDesc', l) },
    },
    ...industries.map((ind) => ({
      distRoute: `for/${ind.id}/index.html`,
      urlPath: `for/${ind.id}/`,
      priority: '0.7',
      changefreq: 'monthly',
      lastmod: gitDate([`for/${ind.id}`, 'src/data/industries.json', 'src/components/IndustryPage.svelte']),
      render: (l) => renderIndustry(ind.id, l),
      metaFor: (l) =>
        l === 'pl' ? null : { title: ind.metaTitle[l], description: ind.metaDescription[l] },
    })),
    {
      distRoute: 'glossary/index.html',
      urlPath: 'glossary/',
      priority: '0.5',
      changefreq: 'monthly',
      lastmod: gitDate(['glossary', 'src/data/glossary.json', 'src/components/GlossaryPage.svelte']),
      render: (l) => renderGlossary(l),
      jsonLdFor: (l) => (l === 'pl' ? undefined : webPageJsonLd(t('glossary.title', l))),
      metaFor: (l) => {
        if (l === 'pl') return null;
        const descriptions = {
          en: 'Short, plain-language definitions of the AI and tax terms (RAG, LangGraph, KSeF, AEO, and more) used across the MiCode blog.',
          ru: 'Краткие, понятные определения терминов ИИ и налогового законодательства (RAG, LangGraph, KSeF, AEO и других), используемых в блоге MiCode.',
        };
        return {
          title: `${t('glossary.title', l)} — MiCode`,
          description: descriptions[l],
        };
      },
    },
  ];

  console.log('Prerendering all routes (pl/en/ru)...');
  for (const route of routes) {
    processRoute(route);
  }

  console.log('Generating localized sitemap...');
  generateSitemap(routes);

  console.log('Prerendering complete.');
}

run().catch((err) => {
  console.error('Prerendering failed:', err);
  process.exit(1);
});
