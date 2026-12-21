import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';

const root = process.cwd();
const baseUrl = 'https://meharajourneys.com.au';
const publishedPages = [
  'index.html',
  ...readdirSync(join(root, 'pages'))
    .filter((file) => extname(file) === '.html')
    .sort()
    .map((file) => `pages/${file}`),
];
const checkedPages = [...publishedPages, '404.html', 'thank-you.html'];
const errors = [];
const values = { titles: new Map(), descriptions: new Map(), canonicals: new Map() };

const count = (source, pattern) => [...source.matchAll(pattern)].length;
const capture = (source, pattern) => source.match(pattern)?.[1]?.trim() ?? '';
const recordUnique = (group, value, page) => {
  if (!value) return;
  const previous = values[group].get(value);
  if (previous) errors.push(`${page}: duplicate ${group.slice(0, -1)} also used by ${previous}`);
  values[group].set(value, page);
};

for (const page of checkedPages) {
  const absolutePage = join(root, page);
  const html = readFileSync(absolutePage, 'utf8');
  const title = capture(html, /<title>([\s\S]*?)<\/title>/i);
  const description = capture(html, /<meta\s+name="description"\s+content="([^"]+)"/i);
  const canonical = capture(html, /<link\s+rel="canonical"\s+href="([^"]+)"/i);

  if (count(html, /<title>[\s\S]*?<\/title>/gi) !== 1) errors.push(`${page}: expected exactly one title`);
  if (count(html, /<h1\b/gi) !== 1) errors.push(`${page}: expected exactly one h1`);

  if (publishedPages.includes(page)) {
    const expectedUrl = page === 'index.html' ? `${baseUrl}/` : `${baseUrl}/${page}`;
    if (count(html, /<meta\s+name="description"/gi) !== 1) errors.push(`${page}: expected one meta description`);
    if (count(html, /<link\s+rel="canonical"/gi) !== 1) errors.push(`${page}: expected one canonical URL`);
    if (canonical !== expectedUrl) errors.push(`${page}: canonical should be ${expectedUrl}`);
    for (const property of ['og:title', 'og:description', 'og:url', 'og:image']) {
      if (count(html, new RegExp(`<meta\\s+property="${property}"`, 'gi')) !== 1) {
        errors.push(`${page}: expected one ${property} tag`);
      }
    }
    if (!html.includes('application/ld+json')) errors.push(`${page}: missing JSON-LD structured data`);
    recordUnique('titles', title, page);
    recordUnique('descriptions', description, page);
    recordUnique('canonicals', canonical, page);
  } else if (!html.includes('noindex')) {
    errors.push(`${page}: utility page should be noindex`);
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/gi)].map((match) => match[1]);
  for (const id of new Set(ids)) {
    if (ids.filter((candidate) => candidate === id).length > 1) errors.push(`${page}: duplicate id "${id}"`);
  }

  for (const match of html.matchAll(/\s(?:href|src|action)="([^"]+)"/gi)) {
    const reference = match[1];
    if (/^(?:https?:|mailto:|tel:|data:|#)/i.test(reference) || reference.includes('<?=')) continue;
    const cleanReference = reference.split(/[?#]/)[0];
    if (!cleanReference) continue;
    const target = cleanReference.startsWith('/')
      ? join(root, cleanReference.slice(1))
      : resolve(dirname(absolutePage), cleanReference);
    if (!existsSync(target)) errors.push(`${page}: missing local reference ${reference}`);
  }

  for (const jsonLd of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(jsonLd[1]);
    } catch (error) {
      errors.push(`${page}: invalid JSON-LD (${error.message})`);
    }
  }
}

const allMarkup = checkedPages.map((page) => readFileSync(join(root, page), 'utf8')).join('\n');
if (allMarkup.includes('cdn.tailwindcss.com')) errors.push('Production pages still reference the Tailwind CDN');
if (!existsSync(join(root, 'assets/css/tailwind.min.css'))) errors.push('Missing compiled Tailwind stylesheet');

const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
for (const canonical of values.canonicals.keys()) {
  if (!sitemap.includes(`<loc>${canonical}</loc>`)) errors.push(`sitemap.xml: missing ${canonical}`);
}
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (sitemapUrls.length !== publishedPages.length) errors.push('sitemap.xml: URL count does not match published page count');

if (errors.length) {
  console.error(`Site validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Site validation passed for ${publishedPages.length} indexable pages plus utility pages.`);
