import { blogPath, publishedArticles } from './blog.ts';
import { modules } from './modules.ts';

const site = 'https://klassia.lat';
const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
const maxBlogUrls = 25;

interface SitemapUrl {
  path: string;
  lastmod?: string;
}

// Record the editorial date when page content or its links change substantially.
const pages: SitemapUrl[] = [
  { path: '/', lastmod: '2026-12-01' },
  { path: '/para-academias/', lastmod: '2026-12-01' },
  { path: '/para-colegios/', lastmod: '2026-12-01' },
  { path: '/recursos/elegir-software-educativo-peru/', lastmod: '2026-12-01' },
  { path: '/planes/' },
  { path: '/comparativa/' },
  { path: '/seguridad/' },
  { path: '/nosotros/' },
  { path: '/aviso-legal/' },
  { path: '/cookies/' },
  { path: '/privacidad/' },
  { path: '/terminos/' }
];

const platformPages: SitemapUrl[] = [
  { path: '/plataforma/' },
  ...modules.map(({ slug }) => ({ path: `/plataforma/${slug}/` }))
];

export const sitemapPath = (name: string) => `/sitemap-${name}.xml`;

export function sitemapGroups(now: Date) {
  const articles = publishedArticles(now);
  const blogPages: SitemapUrl[] = [
    { path: '/blog/', lastmod: articles[0]?.publishedAt ?? '2026-12-01' },
    ...articles.map((article) => ({ path: blogPath(article.slug), lastmod: article.publishedAt }))
  ];
  const groups = new Map([
    ['paginas', pages],
    ['plataforma', platformPages]
  ]);

  for (let offset = 0; offset < blogPages.length; offset += maxBlogUrls) {
    const name = `blog-${offset / maxBlogUrls + 1}`;
    groups.set(name, blogPages.slice(offset, offset + maxBlogUrls));
  }

  return groups;
}

function xmlValue(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function sitemapXml(name: string, now: Date) {
  const groups = sitemapGroups(now);
  if (name === 'index') {
    const entries = [...groups.keys()].map((key) => `<sitemap><loc>${site}${sitemapPath(key)}</loc></sitemap>`);
    return `${declaration}\n<sitemapindex xmlns="${namespace}">\n${entries.join('\n')}\n</sitemapindex>\n`;
  }

  const urls = name === '0' ? [...groups.values()].flat() : groups.get(name);
  if (!urls) return null;
  const entries = urls.map(({ path, lastmod }) =>
    `<url><loc>${xmlValue(new URL(path, site).href)}</loc>${lastmod ? `<lastmod>${xmlValue(lastmod)}</lastmod>` : ''}</url>`
  );
  return `${declaration}\n<urlset xmlns="${namespace}">\n${entries.join('\n')}\n</urlset>\n`;
}
