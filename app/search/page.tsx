import { buildPageMetadata } from "@/lib/seo/metadata";
import { SearchClient } from "@/components/search/SearchClient";
import { getSearchIndexEntries } from "@/lib/seo/searchIndex";

export const metadata = buildPageMetadata({
  title: "Search",
  description: "Search published SuppCheckr product reviews, supplement guides, ingredient references, brand profiles, and comparison tables by keyword or product name.",
  path: "/search",
});

export default function SearchPage() {
  return <SearchClient index={getSearchIndexEntries()} />;
}
