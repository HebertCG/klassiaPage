import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { publicationCacheSeconds, publishedArticles } from './data/blog';

const canonicalOrigin = 'https://klassia.lat';
const sitemapRoute = /^\/sitemap-[a-z0-9-]+\.xml$/;

export const onRequest = defineMiddleware(async (context, next) => {
  const { locals, url, request } = context;
  if (!url.pathname.startsWith('/blog/') && !sitemapRoute.test(url.pathname)) return next();

  const now = new Date();
  locals.publicationTime = now;
  const canShare = !request.headers.has('Authorization') && !request.headers.has('Cookie');
  const version = env.CF_VERSION_METADATA?.id;
  const edgeCache = url.origin === canonicalOrigin && version && canShare && request.method === 'GET'
    ? (caches as CacheStorage & { default?: Cache }).default
    : undefined;

  let cacheKey: string | undefined;
  if (edgeCache && version) {
    const key = new URL(url.pathname, canonicalOrigin);
    key.searchParams.set('version', version);
    key.searchParams.set('articles', String(publishedArticles(now).length));
    cacheKey = key.href;
    const cached = await edgeCache.match(cacheKey).catch(() => undefined);
    if (cached) {
      const response = new Response(cached.body, cached);
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('Cache-Status', 'Klassia; hit');
      return response;
    }
  }

  const response = await next();
  const ttl = publicationCacheSeconds(now);
  const cacheable = response.status === 200 && ttl > 0 && canShare && !response.headers.has('Set-Cookie');
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (url.hostname.endsWith('.workers.dev') || url.hostname.endsWith('.pages.dev') || response.status === 404) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  if (edgeCache && cacheKey && cacheable) {
    // Use a separate entry so the zone's browser TTL cannot delay a scheduled release.
    const entry = response.clone();
    entry.headers.set('Cache-Control', `public, max-age=${ttl}`);
    locals.cfContext.waitUntil(edgeCache.put(cacheKey, entry).catch(() => undefined));
  }
  return response;
});
