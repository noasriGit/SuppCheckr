import { shouldBlockAllCrawlers } from "@/config/site";

/** Legal pages with LegalReviewBanner — noindex until attorney review. */
export const DRAFT_LEGAL_PATHS = [
  "/privacy-policy",
  "/terms-of-use",
  "/medical-disclaimer",
  "/affiliate-disclosure",
  "/advertising-policy",
] as const;

/** Utility or demo-heavy hubs — excluded from indexing in prelaunch. */
export const NOINDEX_STATIC_PATHS = [
  "/search",
  "/compare",
  "/ingredients",
  "/brands",
] as const;

/**
 * Marketing/trust pages indexable in prelaunch (no fake supplement claims).
 * Also used as the sitemap static page list.
 */
export const INDEXABLE_STATIC_PAGES = [
  { path: "/", title: "Home", description: "SuppCheckr homepage" },
  { path: "/about", title: "About SuppCheckr", description: "Learn about SuppCheckr, an independent supplement comparison site focused on label facts, testing transparency, editorial standards, and dated value." },
  { path: "/methodology", title: "Review Methodology", description: "How SuppCheckr scores supplements using transparent, category-aware criteria including label clarity, testing, and value." },
  { path: "/editorial-policy", title: "Editorial Policy", description: "Read SuppCheckr’s editorial standards for supplement reviews, source selection, corrections, affiliate independence, and conservative health language." },
  { path: "/corrections-policy", title: "Corrections Policy", description: "Learn how to report factual errors, outdated labels, pricing discrepancies, and broken links to SuppCheckr, and how our editorial team reviews corrections." },
  { path: "/source-standards", title: "Source Standards", description: "Learn how SuppCheckr evaluates product labels, research references, certification listings, and retailer sources, with clear limits on marketing claims." },
  { path: "/accessibility", title: "Accessibility Statement", description: "Read SuppCheckr’s accessibility commitment, available site features, known limitations, and how to report barriers or request help using the website." },
  { path: "/contact", title: "Contact", description: "Contact SuppCheckr about corrections, accessibility, editorial feedback, brand submissions, or general questions. Find the appropriate contact details." },
  { path: "/supplements", title: "Supplement Categories", description: "Browse supplement categories" },
  { path: "/guides", title: "Supplement Guides", description: "Educational guides for published categories" },
  { path: "/sitemap", title: "Site Map", description: "Browse all indexable SuppCheckr pages — supplement categories, product reviews, guides, ingredients, brands, and trust pages." },
] as const;

export type IndexableStaticPage = (typeof INDEXABLE_STATIC_PAGES)[number];

export function isDraftLegalPath(path: string): boolean {
  return (DRAFT_LEGAL_PATHS as readonly string[]).includes(path);
}

export function isNoindexStaticPath(path: string): boolean {
  return (
    isDraftLegalPath(path) ||
    (NOINDEX_STATIC_PATHS as readonly string[]).includes(path)
  );
}

export function shouldNoindexStaticPath(path: string): boolean {
  return shouldBlockAllCrawlers() || isNoindexStaticPath(path);
}

export function getSitemapStaticPaths(): string[] {
  return INDEXABLE_STATIC_PAGES.map((p) => p.path);
}

export function getSearchableStaticPages(): IndexableStaticPage[] {
  return [...INDEXABLE_STATIC_PAGES];
}
