import { z } from "zod";
import { CitationSchema, GovernanceFieldsSchema, SeoFieldsSchema } from "./common";

export const ComparisonSchema = GovernanceFieldsSchema.extend({
  id: z.string(),
  slug: z.string(),
  type: z.enum(["category_ranking", "head_to_head", "form_comparison"]),
  title: z.string(),
  categoryId: z.string().nullable().default(null),
  subtitle: z.string().default(""),
  productIds: z.array(z.string()).default([]),
  comparisonFields: z.array(z.string()).default([]),
  methodologyNote: z.string().default(""),
  filtersEnabled: z.boolean().default(true),
  defaultSort: z.string().default("overallScore"),
  orderingNote: z.string().default(""),
  priceCheckedAt: z.string().default(""),
  productCriterionLabels: z
    .array(
      z.object({
        productId: z.string(),
        labels: z.array(z.string()),
      }),
    )
    .default([]),
  caveats: z.array(z.string()).default([]),
  /**
   * When true, this category table is a locked limited SKU set rather than a
   * complete market ranking. Published comparisons still require every listed
   * product to be published, plus an explicit "not a complete market ranking"
   * disclosure. The default five-product floor remains for full category tables.
   */
  lockedReviewSet: z.boolean().default(false),
  sources: z.array(CitationSchema).default([]),
  seo: SeoFieldsSchema.default({}),
});

export type Comparison = z.output<typeof ComparisonSchema>;

export const GuideSchema = GovernanceFieldsSchema.extend({
  slug: z.string(),
  title: z.string(),
  categoryId: z.string().nullable().default(null),
  excerpt: z.string().default(""),
  seo: SeoFieldsSchema.optional(),
  body: z.string().default(""),
  relatedGuideSlugs: z.array(z.string()).default([]),
  sources: z.array(CitationSchema).default([]),
});

export type Guide = z.output<typeof GuideSchema>;
