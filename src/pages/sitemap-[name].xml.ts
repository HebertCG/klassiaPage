import type { APIRoute } from 'astro';
import { sitemapXml } from '../data/sitemaps';

export const prerender = false;

export const GET: APIRoute = ({ params, locals }) => {
  const xml = sitemapXml(params.name ?? '', locals.publicationTime);
  return new Response(xml, {
    status: xml ? 200 : 404,
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
};

export const HEAD = GET;
