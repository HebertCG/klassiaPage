import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blogArticles, blogPath, publicationCacheSeconds, publishedArticles } from '../src/data/blog.ts';
import { sitemapGroups, sitemapPath, sitemapXml } from '../src/data/sitemaps.ts';

const dist = fileURLToPath(new URL('../dist/client/', import.meta.url));
const failures = [];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  });
}

function capture(html, pattern) {
  return html.match(pattern)?.[1]?.trim() ?? '';
}

function fail(page, message) {
  failures.push(`${page}: ${message}`);
}

const pages = walk(dist).filter((file) => file.endsWith(`${sep}index.html`));
const titles = new Map();
const descriptions = new Map();
const canonicals = new Set();
const legalPages = new Set(['/aviso-legal/', '/cookies/', '/privacidad/', '/terminos/']);
const guidePath = '/recursos/elegir-software-educativo-peru/';
const acquisitionPages = ['/para-academias/', '/para-colegios/', guidePath, '/blog/'];

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const page = `/${relative(dist, file).split(sep).join('/').replace(/index\.html$/, '')}`;
  const title = capture(html, /<title>(.*?)<\/title>/is);
  const description = capture(html, /<meta name="description" content="([^"]+)"/i);
  const canonical = capture(html, /<link rel="canonical" href="([^"]+)"/i);
  const robots = capture(html, /<meta name="robots" content="([^"]+)"/i);
  const lang = capture(html, /<html lang="([^"]+)"/i);
  const h1Count = (html.match(/<h1(?:\s|>)/gi) ?? []).length;
  const schemaText = capture(html, /<script type="application\/ld\+json">(.*?)<\/script>/is);
  const socialImage = capture(html, /<meta property="og:image" content="([^"]+)"/i);
  const socialWidth = Number(capture(html, /<meta property="og:image:width" content="([^"]+)"/i));
  const socialHeight = Number(capture(html, /<meta property="og:image:height" content="([^"]+)"/i));
  const socialType = capture(html, /<meta property="og:image:type" content="([^"]+)"/i);
  const socialAlt = capture(html, /<meta property="og:image:alt" content="([^"]+)"/i);

  if (!socialImage.startsWith('https://klassia.lat/')) {
    fail(page, 'og:image debe ser una URL HTTPS absoluta del sitio');
  } else {
    const imagePath = new URL(socialImage).pathname;
    if (!existsSync(join(dist, imagePath.slice(1)))) fail(page, `imagen social ausente: ${imagePath}`);
    const expectedType = imagePath.endsWith('.jpg') ? 'image/jpeg' : imagePath.endsWith('.webp') ? 'image/webp' : '';
    if (!expectedType || socialType !== expectedType) fail(page, 'tipo de imagen social incorrecto');
  }
  if (!(socialWidth > 0 && socialHeight > 0)) fail(page, 'dimensiones de imagen social ausentes o inválidas');
  if (!socialAlt) fail(page, 'falta texto alternativo de imagen social');
  if (capture(html, /<meta name="twitter:image" content="([^"]+)"/i) !== socialImage) {
    fail(page, 'Twitter y Open Graph deben apuntar a la misma imagen');
  }
  if (page === '/' && socialImage !== 'https://klassia.lat/brand/klassia-social-hero-v2.jpg') {
    fail(page, 'Inicio debe compartir la tarjeta del hero de Klassia');
  }

  if (!title) fail(page, 'falta <title>');
  if (!description) fail(page, 'falta meta description');
  if (!canonical.startsWith('https://klassia.lat/')) fail(page, `canonical inválido: ${canonical || 'vacío'}`);
  if (!robots.includes('index,follow')) fail(page, `robots no indexable: ${robots || 'vacío'}`);
  if (lang !== 'es-PE') fail(page, `idioma inesperado: ${lang || 'vacío'}`);
  if (h1Count !== 1) fail(page, `se esperaban 1 H1 y hay ${h1Count}`);

  if (titles.has(title)) fail(page, `título duplicado con ${titles.get(title)}`);
  if (descriptions.has(description)) fail(page, `descripción duplicada con ${descriptions.get(description)}`);
  if (canonicals.has(canonical)) fail(page, `canonical duplicado: ${canonical}`);
  titles.set(title, page);
  descriptions.set(description, page);
  canonicals.add(canonical);

  try {
    const schema = JSON.parse(schemaText);
    const types = schema['@graph'].flatMap((node) => node['@type']);
    const primaryImage = schema['@graph'].find((node) => ['WebPage', 'AboutPage'].includes(node['@type']))?.primaryImageOfPage;
    if (primaryImage?.url !== socialImage || primaryImage?.contentUrl !== socialImage || primaryImage?.width !== socialWidth || primaryImage?.height !== socialHeight) {
      fail(page, 'la imagen principal en JSON-LD no coincide con Open Graph');
    }
    if (!types.includes('WebPage') && !types.includes('AboutPage')) fail(page, 'falta WebPage en JSON-LD');
    if (page === '/' && (!types.includes('Organization') || !types.includes('WebSite') || !types.includes('SoftwareApplication'))) {
      fail(page, 'faltan entidades principales en JSON-LD');
    }
    if (page !== '/' && !types.includes('BreadcrumbList')) fail(page, 'falta BreadcrumbList en JSON-LD');
    if (page === guidePath) {
      const article = schema['@graph'].find((node) => node['@type'] === 'Article');
      const headline = capture(html, /<h1\b[^>]*>([^<]+)<\/h1>/i);
      if (!headline || article?.headline !== headline || article?.mainEntityOfPage?.['@id'] !== `${canonical}#webpage`) {
        fail(page, 'Article debe describir el título visible y la página canónica');
      }
    }
  } catch {
    fail(page, 'JSON-LD ausente o inválido');
  }

  if (html.includes('href="/#demo"') || html.includes('href="#demo"')) {
    fail(page, 'CTA comercial todavía apunta a la sección demo en vez de WhatsApp');
  }
  if (!legalPages.has(page) && !/href="https:\/\/wa\.me\/\d+/i.test(html)) {
    fail(page, 'falta enlace comercial de WhatsApp');
  }
  if (!legalPages.has(page) && /href="mailto:/i.test(html)) {
    fail(page, 'un enlace comercial todavía apunta a correo');
  }
  if (/href="https?:\/\/nivela1\.klassia\.lat(?:[\/"])/i.test(html)) {
    fail(page, 'todavía enlaza al subdominio antiguo nivela1.klassia.lat');
  }
  if (page === '/') {
    const main = capture(html, /<main\b[^>]*>([\s\S]*?)<\/main>/i);
    for (const route of acquisitionPages) {
      if (!main.includes(`href="${route}"`)) fail(page, `falta enlace editorial a ${route}`);
    }
  }

  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    const href = match[1];
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const pathname = href.split(/[?#]/, 1)[0];
    if (!pathname) continue;
    const target = pathname.endsWith('/')
      ? join(dist, pathname.slice(1), 'index.html')
      : join(dist, pathname.slice(1));
    if (pathname !== '/blog/' && !existsSync(target)) fail(page, `enlace interno roto: ${href}`);
  }
}

const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
if (!robots.includes('https://klassia.lat/sitemap-index.xml')) fail('/robots.txt', 'no referencia el sitemap index');
for (const bot of ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) {
  const group = new RegExp(`^User-agent: ${bot}\\r?\\nAllow: \\/[ \\t]*\\r?$`, 'im');
  if (!group.test(robots)) fail('/robots.txt', `falta el permiso de rastreo para ${bot}`);
}

const timestamps = [...new Set(blogArticles.map(({ publishedAt }) => Date.parse(publishedAt)))].sort((a, b) => a - b);
const articlesPerDay = new Map();
for (const { slug, publishedAt } of blogArticles) {
  if (!Number.isFinite(Date.parse(publishedAt))) fail(blogPath(slug), 'fecha de publicación inválida');
  const day = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima' }).format(new Date(publishedAt));
  articlesPerDay.set(day, (articlesPerDay.get(day) ?? 0) + 1);
}
for (const [day, count] of articlesPerDay) {
  if (count > 2) fail('/blog/', `${day} tiene ${count} artículos programados`);
}

const getLocations = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
for (const timestamp of timestamps.flatMap((time) => [time - 1000, time])) {
  const now = new Date(timestamp);
  const groups = sitemapGroups(now);
  const index = sitemapXml('index', now);
  const sitemapUrls = [...groups.keys()].flatMap((key) => getLocations(sitemapXml(key, now)));
  const expected = new Set([
    ...canonicals,
    'https://klassia.lat/blog/',
    ...blogArticles.filter(({ publishedAt }) => Date.parse(publishedAt) <= timestamp)
      .map(({ slug }) => `https://klassia.lat${blogPath(slug)}`)
  ]);
  if (sitemapUrls.length !== expected.size || sitemapUrls.some((url) => !expected.delete(url)) || expected.size) {
    fail('/sitemap-index.xml', `URLs incorrectas a las ${now.toISOString()}`);
  }
  if (getLocations(index).length !== groups.size ||
    [...groups.keys()].some((key) => !index.includes(`https://klassia.lat${sitemapPath(key)}`))) {
    fail('/sitemap-index.xml', 'el índice debe referenciar todos sus sitemaps hijos');
  }
  if ([...groups.values()].some((list) => list.length > 25)) fail('/sitemap-index.xml', 'un sitemap hijo excede 25 URLs');
  const expectedTtl = Math.min(604800, ((timestamps.find((time) => time > timestamp) ?? Infinity) - timestamp) / 1000);
  if (publicationCacheSeconds(now) !== expectedTtl) fail('/blog/', 'la caché excede la próxima publicación');
  if (getLocations(sitemapXml('0', now)).length !== sitemapUrls.length) fail('/sitemap-0.xml', 'sitemap anterior incompleto');
}

if (process.env.SEO_AUDIT_URL) {
  const origin = new URL(process.env.SEO_AUDIT_URL);
  const now = new Date();
  for (const [name] of sitemapGroups(now)) {
    const pathname = sitemapPath(name);
    const response = await fetch(new URL(pathname, origin));
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/xml') ||
      response.headers.get('cache-control') !== 'no-store' ||
      await response.text() !== sitemapXml(name, now)) {
      fail(pathname, 'el sitemap servido, su tipo o su caché no son correctos');
    }
  }
  const index = await fetch(new URL('/sitemap-index.xml', origin));
  if (!index.ok || await index.text() !== sitemapXml('index', now)) fail('/sitemap-index.xml', 'índice HTTP incorrecto');
  const listing = await fetch(new URL('/blog/', origin));
  const listingHtml = await listing.text();
  const published = new Set(publishedArticles(now).map(({ slug }) => slug));
  if (!listing.ok || listing.headers.get('cache-control') !== 'no-store' ||
    !listingHtml.includes('<h1>Blog de gestión educativa</h1>')) fail('/blog/', 'HTML o caché del blog incorrectos');
  for (const { slug, title } of blogArticles) {
    const pathname = blogPath(slug);
    const response = await fetch(new URL(pathname, origin));
    const html = await response.text();
    if (published.has(slug)) {
      if (response.status !== 200 || !listingHtml.includes(`href="${pathname}"`) ||
        !html.includes(`<h1 id="article-title">${title}</h1>`) || !html.includes('"@type":"Article"')) {
        fail(pathname, 'el artículo publicado falta en el blog o el HTML');
      }
    } else if (response.status !== 404 || html.includes(title) || listingHtml.includes(slug) ||
      response.headers.get('cache-control') !== 'no-store') {
      fail(pathname, 'el artículo futuro se expone o su 404 es cacheable');
    }
  }
}

const notFoundPath = join(dist, '404.html');
if (!existsSync(notFoundPath)) {
  fail('/404.html', 'falta la página de error personalizada');
} else {
  const notFoundHtml = readFileSync(notFoundPath, 'utf8');
  const notFoundRobots = capture(notFoundHtml, /<meta name="robots" content="([^"]+)"/i);
  const notFoundH1Count = (notFoundHtml.match(/<h1(?:\s|>)/gi) ?? []).length;

  if (!notFoundRobots.includes('noindex')) fail('/404.html', 'debe incluir noindex');
  if (notFoundH1Count !== 1) fail('/404.html', `se esperaban 1 H1 y hay ${notFoundH1Count}`);
}

if (failures.length) {
  console.error(`SEO audit failed with ${failures.length} issue(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}

console.log(`SEO audit passed: ${pages.length} páginas estáticas y ${blogArticles.length} artículos programados verificados.`);
