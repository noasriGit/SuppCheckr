import { describe, expect, it } from "vitest";
import {
  assertNoDisallowedProductFields,
  buildBreadcrumbJsonLd,
  buildArticleJsonLd,
  buildCollectionJsonLd,
  buildGlobalGraphJsonLd,
  buildGuideArticleJsonLd,
  buildIngredientArticleJsonLd,
  buildProductJsonLd,
  buildProductCollectionJsonLd,
  type JsonLdObject,
  REVIEW_BEST_RATING,
  REVIEW_WORST_RATING,
  serializeJsonLd,
} from "@/lib/seo/jsonld";
import {
  getBrands,
  getCategories,
  getGuideBySlug,
  getIngredientBySlug,
  getProductBySlug,
  getProducts,
  isIndexable,
} from "@/lib/content/loader";
import { isPlaceholderProductImage } from "@/lib/product/productImageContext";
import { CANONICAL_ORIGIN } from "@/lib/seo/canonical";

describe("json-ld builders", () => {
  it("serializes script-safe JSON", () => {
    const serialized = serializeJsonLd({
      "@type": "Article",
      headline: "A <script>alert(1)</script> title",
    });
    expect(serialized).toContain("\\u003cscript\\u003e");
    expect(serialized).not.toContain("<script>");
  });

  it("builds Organization and WebSite graph without invented fields", () => {
    const graph = buildGlobalGraphJsonLd();
    const serialized = JSON.stringify(graph);
    expect(serialized).toContain('"Organization"');
    expect(serialized).toContain('"WebSite"');
    expect(serialized).toContain(`"logo":"${CANONICAL_ORIGIN}/apple-touch-icon.png"`);
    expect(serialized).not.toContain("aggregateRating");
    expect(serialized).not.toContain("medicalReviewer");
  });

  it("builds breadcrumbs with canonical host", () => {
    const json = buildBreadcrumbJsonLd([
      { label: "Home", path: "/" },
      { label: "Creatine", path: "/supplements/creatine" },
    ]);
    expect(JSON.stringify(json)).toContain(CANONICAL_ORIGIN);
  });

  it("lists published categories using absolute URLs", () => {
    const categories = getCategories().filter(isIndexable);
    const json = buildCollectionJsonLd({
      name: "Supplement categories",
      path: "/supplements",
      items: categories.map((category) => ({
        "@type": "CollectionPage",
        name: category.pluralName,
        url: `${CANONICAL_ORIGIN}/supplements/${category.slug}`,
      })),
    });
    const list = json.mainEntity as JsonLdObject;
    expect(list["@type"]).toBe("ItemList");
    expect(list.numberOfItems).toBe(categories.length);
    expect(json.url).toBe(`${CANONICAL_ORIGIN}/supplements`);
  });

  it("includes real Product entries and excludes unpublished content from listings", () => {
    const products = getProducts();
    const categories = getCategories();
    const json = buildProductCollectionJsonLd({
      name: "Supplement reviews",
      path: "/supplements",
      products,
      categories,
      brands: getBrands(),
    });
    const list = json.mainEntity as JsonLdObject;
    const entries = list.itemListElement as JsonLdObject[];
    const expected = products.filter((product) => isIndexable(product) &&
      categories.some((category) => category.id === product.categoryId && isIndexable(category)));
    expect(entries).toHaveLength(expected.length);
    expect(entries.length).toBeGreaterThan(0);
    entries.forEach((entry, index) => {
      const product = entry.item as JsonLdObject;
      expect(entry.position).toBe(index + 1);
      expect(product["@type"]).toBe("Product");
      expect(product.name).toBe(expected[index].name);
      expect(product.url).toMatch(/^https:\/\/www\.suppcheckr\.com\/supplements\/[^/]+\/products\//);
      expect(product.review).toBeDefined();
      expect(product).not.toHaveProperty("@context");
      expect(assertNoDisallowedProductFields(product)).toEqual([]);
    });
  });

  it("supports dated editorial articles outside the guide collection", () => {
    const json = buildArticleJsonLd({
      headline: "Review methodology",
      path: "/methodology",
      datePublished: "2026-06-26",
      dateModified: "2026-09-17",
    });
    expect(json["@type"]).toBe("Article");
    expect(json.datePublished).toBe("2026-06-26");
    expect(json.dateModified).toBe("2026-09-17");
    expect(json.mainEntityOfPage).toBe(`${CANONICAL_ORIGIN}/methodology`);
  });

  it("adds Product + editorial Review for published products and excludes placeholder images", () => {
    const product = getProductBySlug("creatine", "nutricost-creatine-monohydrate-500g");
    expect(product).toBeDefined();
    const brand = getBrands().find((b) => b.id === product!.brandId);
    const category = getCategories().find((c) => c.id === product!.categoryId);
    const json = buildProductJsonLd({
      product: product!,
      brand,
      category,
      path: `/supplements/creatine/products/${product!.slug}`,
    });

    expect(json).not.toBeNull();
    const serialized = JSON.stringify(json);
    expect(serialized).toContain('"Product"');
    expect(serialized).toContain('"Review"');
    expect(serialized).toContain(`"bestRating":${REVIEW_BEST_RATING}`);
    expect(serialized).toContain(`"worstRating":${REVIEW_WORST_RATING}`);
    expect(serialized).not.toContain("aggregateRating");
    expect(assertNoDisallowedProductFields(json!)).toEqual([]);
    expect(isPlaceholderProductImage(product!.images.product.src)).toBe(true);
    expect(serialized).not.toContain("placeholder.svg");
    expect(serialized).not.toContain('"image"');
  });

  it("keeps draft, placeholder, and noindexed products out of Product JSON-LD", () => {
    const excluded = getProducts().filter(
      (product) =>
        product.status !== "published" || product.isPlaceholder || product.noindex,
    );
    expect(excluded.length).toBeGreaterThan(0);
    for (const product of excluded) {
      expect(
        buildProductJsonLd({
          product,
          path: `/supplements/${product.categoryId}/products/${product.slug}`,
        }),
      ).toBeNull();
    }
  });

  it("adds Article JSON-LD only for indexable guides and ingredients", () => {
    const guide = getGuideBySlug("what-is-creatine");
    const ingredient = getIngredientBySlug("creatine-monohydrate");
    expect(buildGuideArticleJsonLd(guide!, `/guides/${guide!.slug}`)).not.toBeNull();
    expect(
      buildIngredientArticleJsonLd(ingredient!, `/ingredients/${ingredient!.slug}`),
    ).not.toBeNull();

    const demoGuide = getGuideBySlug("demo-guide-shell");
    if (demoGuide) {
      expect(buildGuideArticleJsonLd(demoGuide, `/guides/${demoGuide.slug}`)).toBeNull();
    }
  });
});
