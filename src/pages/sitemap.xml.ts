import type { APIRoute } from 'astro';
import { pageUrls } from '@/site';

const urlEntry = (url: string) => `  <url><loc>${url}</loc></url>`;

export const GET = (() =>
  new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pageUrls().map(urlEntry),
      '</urlset>',
      ''
    ].join('\n'),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  )) satisfies APIRoute;
