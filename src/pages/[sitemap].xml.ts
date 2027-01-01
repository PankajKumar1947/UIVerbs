import type { APIRoute } from "astro";
import { patterns, libraryPages, patternUrl } from "../lib/catalog";
export const getStaticPaths = () =>
  process.env.SITE_URL || process.env.CF_PAGES_URL
    ? [{ params: { sitemap: "sitemap" } }]
    : [];
export const GET: APIRoute = ({ site }) => {
  const paths = [
    "/",
    ...libraryPages.map((s) => s.url),
    ...patterns.map(patternUrl),
  ];
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths
        .map((path) => "<url><loc>" + new URL(path, site).href + "</loc></url>")
        .join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
};
