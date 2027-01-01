import {
  CartItem,
  CategoryItem,
  OrderRecord,
  Product,
  UserActivityItem,
} from "@/types/ecommerce";

export type PriceRangeFilter = "all" | "under_1000" | "1000_1500" | "above_1500";
export type SortOptionFilter =
  | "smart"
  | "price_asc"
  | "price_desc"
  | "newest"
  | "rating";

export interface SearchFilterState {
  query: string;
  category: string;
  priceRange: PriceRangeFilter;
  sortBy: SortOptionFilter;
  inStockOnly: boolean;
}

export const DEFAULT_SEARCH_FILTERS: SearchFilterState = {
  query: "",
  category: "all",
  priceRange: "all",
  sortBy: "smart",
  inStockOnly: false,
};

export interface UserInterestProfile {
  recentSearches: string[];
  categoryWeights: Map<string, number>;
  productAffinity: Map<string, number>;
  keywordTokens: string[];
  preferredPriceAvg: number | null;
  hasSignals: boolean;
}

export interface RecommendedProductItem {
  product: Product;
  score: number;
  reasonLabel: string;
}

function normalizeText(value?: string | null): string {
  return (value || "").toLowerCase().trim();
}

function extractQueryFromActivity(act: UserActivityItem): string {
  const metaQuery =
    act.metadata && typeof act.metadata.query === "string"
      ? act.metadata.query
      : "";
  if (metaQuery.trim()) return metaQuery.trim();
  const quoted = act.title.match(/["“](.+?)["”]/);
  if (quoted?.[1]) return quoted[1].trim();
  return act.title
    .replace(/^সার্চ(?:\s+করেছেন)?\s*[:：]?\s*/i, "")
    .trim();
}

function tokenize(text: string): string[] {
  const norm = normalizeText(text).replace(/[^\p{L}\p{N}\s-]+/gu, " ");
  if (!norm) return [];
  return norm.split(/[\s-]+/).filter((tok) => tok.length >= 2);
}

function boundedEditDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);

  for (let i = 1; i <= m; i++) {
    let prevDiag = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prevDiag + cost);
      prevDiag = temp;
    }
  }
  return dp[n];
}

function authenticWordMatchScore(queryTok: string, word: string): number {
  if (word === queryTok) return 32;
  if (word.startsWith(queryTok)) return 26;
  if (queryTok.length >= 3 && word.includes(queryTok)) return 22;

  if (queryTok.length >= 4 && word.length >= 4) {
    const maxDist = queryTok.length >= 7 ? 2 : 1;
    if (queryTok[0] === word[0] || queryTok.slice(-2) === word.slice(-2)) {
      const dist = boundedEditDistance(queryTok, word);
      if (dist <= maxDist) return 18;
    }
    if (word.startsWith(queryTok.slice(0, 4))) {
      return 14;
    }
  }
  return 0;
}

function getLiveReviewCount(p: Product): number {
  if (typeof p.reviewsCount === "number") return p.reviewsCount;
  return Array.isArray(p.reviews) ? p.reviews.length : 0;
}

export function compareProductsByEngagement(a: Product, b: Product): number {
  const revA = getLiveReviewCount(a);
  const revB = getLiveReviewCount(b);
  if (revB !== revA) return revB - revA;

  if (revA > 0 || revB > 0) {
    const ratingDiff = (b.rating || 0) - (a.rating || 0);
    if (Math.abs(ratingDiff) > 0.01) return ratingDiff;
  }

  const viewDiff = (b.viewerCount || 0) - (a.viewerCount || 0);
  if (viewDiff !== 0) return viewDiff;

  const badgeDiff =
    Number(Boolean(b.isTopSelling || b.isFeatured)) -
    Number(Boolean(a.isTopSelling || a.isFeatured));
  if (badgeDiff !== 0) return badgeDiff;

  return 0;
}

export function sortProductsByEngagement(products: Product[]): Product[] {
  return [...products].sort(compareProductsByEngagement);
}

export function scoreProductSearchMatch(
  p: Product,
  rawQuery?: string | null,
): number {
  const q = normalizeText(rawQuery).replace(/[^\p{L}\p{N}\s-]+/gu, " ").trim();
  if (!q) return 0;

  const nameNorm = normalizeText(p.name).replace(/[^\p{L}\p{N}\s-]+/gu, " ").trim();
  const metaNorm = normalizeText(
    `${p.category || ""} ${p.categorySlug || ""} ${p.subcategory || ""} ${p.fabric || ""} ${p.sku || ""} ${p.slug || ""} ${(p.tags || []).join(" ")} ${(p.sizes || []).join(" ")} ${(p.packageOptions || []).map((o) => o.label).join(" ")} ${(p.colors || []).map((c) => c.name).join(" ")}`,
  )
    .replace(/[^\p{L}\p{N}\s-]+/gu, " ")
    .trim();
  const bodyNorm = normalizeText(
    `${p.shortHeadline || ""} ${p.description || ""} ${(p.bengaliHighlights || []).join(" ")}`,
  )
    .replace(/[^\p{L}\p{N}\s-]+/gu, " ")
    .trim();

  let score = 0;
  if (nameNorm === q) score += 200;
  else if (nameNorm.startsWith(q)) score += 160;
  else if (nameNorm.includes(q)) score += 120;

  if (metaNorm.includes(q)) score += 80;
  if (bodyNorm.includes(q)) score += 45;

  const tokens = tokenize(q);
  if (tokens.length === 0) return score;

  const nameWords = tokenize(nameNorm);
  const metaWords = tokenize(metaNorm);
  const bodyWords = tokenize(bodyNorm);

  let matchedTokens = 0;

  for (const tok of tokens) {
    let tokScore = 0;

    if (nameNorm.includes(tok)) {
      tokScore = Math.max(tokScore, 48);
    } else {
      for (const w of nameWords) {
        tokScore = Math.max(tokScore, authenticWordMatchScore(tok, w));
      }
    }

    if (metaNorm.includes(tok)) {
      tokScore = Math.max(tokScore, 34);
    } else {
      for (const w of metaWords) {
        tokScore = Math.max(
          tokScore,
          Math.round(authenticWordMatchScore(tok, w) * 0.85),
        );
      }
    }

    if (bodyNorm.includes(tok)) {
      tokScore = Math.max(tokScore, 20);
    } else {
      for (const w of bodyWords) {
        tokScore = Math.max(
          tokScore,
          Math.round(authenticWordMatchScore(tok, w) * 0.65),
        );
      }
    }

    if (tokScore > 0) {
      matchedTokens += 1;
      score += tokScore;
    }
  }

  if (matchedTokens === tokens.length && tokens.length > 1) {
    score += 45;
  }

  return matchedTokens > 0 ? score : 0;
}

export function buildUserInterestProfile({
  activities,
  products,
  wishlist,
  cart,
  orders,
}: {
  activities: UserActivityItem[];
  products: Product[];
  wishlist: string[];
  cart: CartItem[];
  orders?: OrderRecord[];
}): UserInterestProfile {
  const productById = new Map(products.map((p) => [p.id, p]));
  const recentSearches: string[] = [];
  const seenSearchLower = new Set<string>();
  const categoryWeights = new Map<string, number>();
  const productAffinity = new Map<string, number>();
  const tokenSet = new Set<string>();
  const priceSamples: number[] = [];

  const bumpCategory = (catKey?: string | null, weight = 10) => {
    const k = normalizeText(catKey);
    if (!k) return;
    categoryWeights.set(k, (categoryWeights.get(k) || 0) + weight);
  };

  const bumpProduct = (pid: string | undefined, weight: number) => {
    if (!pid) return;
    productAffinity.set(pid, (productAffinity.get(pid) || 0) + weight);
    const p = productById.get(pid);
    if (p) {
      bumpCategory(p.category, weight * 0.7);
      bumpCategory(p.categorySlug, weight * 0.7);
      if (p.fabric) {
        for (const t of tokenize(p.fabric)) tokenSet.add(t);
      }
      for (const t of tokenize(p.name).slice(0, 3)) tokenSet.add(t);
      priceSamples.push(p.price);
    }
  };

  activities.slice(0, 40).forEach((act, idx) => {
    const recencyMultiplier = Math.max(0.45, 1 - idx * 0.025);
    if (act.actionType === "SEARCH") {
      const q = extractQueryFromActivity(act);
      const qLower = q.toLowerCase();
      if (q.length >= 2 && !seenSearchLower.has(qLower)) {
        seenSearchLower.add(qLower);
        recentSearches.push(q);
      }
      for (const t of tokenize(q)) tokenSet.add(t);
      return;
    }

    if (act.actionType === "ADD_TO_CART" || act.actionType === "ORDER_PLACED") {
      bumpProduct(act.productId || undefined, 26 * recencyMultiplier);
    } else if (act.actionType === "WISHLIST_ADD") {
      bumpProduct(act.productId || undefined, 22 * recencyMultiplier);
    } else if (act.actionType === "VIEW_PRODUCT") {
      bumpProduct(act.productId || undefined, 14 * recencyMultiplier);
    } else {
      bumpProduct(act.productId || undefined, 6 * recencyMultiplier);
    }
  });

  wishlist.forEach((pid) => bumpProduct(pid, 24));
  cart.forEach((item) => bumpProduct(item.product.id, 30));
  orders?.slice(0, 10).forEach((ord) => {
    ord.items?.forEach((item) => {
      if (item.productId) bumpProduct(item.productId, 20);
    });
  });

  const preferredPriceAvg =
    priceSamples.length > 0
      ? Math.round(
          priceSamples.reduce((a, b) => a + b, 0) / priceSamples.length,
        )
      : null;

  const hasSignals =
    recentSearches.length > 0 ||
    categoryWeights.size > 0 ||
    productAffinity.size > 0;

  return {
    recentSearches: recentSearches.slice(0, 6),
    categoryWeights,
    productAffinity,
    keywordTokens: Array.from(tokenSet).slice(0, 14),
    preferredPriceAvg,
    hasSignals,
  };
}

export function getSmartRecommendations({
  products,
  activities,
  wishlist,
  cart,
  orders,
  excludeProductId,
  anchorProduct,
  limit = 8,
}: {
  products: Product[];
  activities: UserActivityItem[];
  wishlist: string[];
  cart: CartItem[];
  orders?: OrderRecord[];
  excludeProductId?: string;
  anchorProduct?: Product | null;
  limit?: number;
}): RecommendedProductItem[] {
  const profile = buildUserInterestProfile({
    activities,
    products,
    wishlist,
    cart,
    orders,
  });

  const activeProducts = products.filter(
    (p) => p.isActive !== false && p.id !== excludeProductId,
  );

  const scored: RecommendedProductItem[] = activeProducts.map((p) => {
    let score = 0;
    let reasonLabel = "জনপ্রিয় কালেকশন";

    const haystack = normalizeText(
      `${p.name} ${p.category} ${p.categorySlug || ""} ${p.subcategory || ""} ${p.fabric || ""} ${(p.tags || []).join(" ")}`,
    );

    // 1. Anchor product similarity (on Product Detail page)
    if (anchorProduct) {
      if (
        normalizeText(p.category) === normalizeText(anchorProduct.category) ||
        (p.categorySlug && p.categorySlug === anchorProduct.categorySlug)
      ) {
        score += 36;
        reasonLabel = "একই ক্যাটাগরির প্রোডাক্ট";
      }
      if (
        anchorProduct.fabric &&
        p.fabric &&
        normalizeText(p.fabric) === normalizeText(anchorProduct.fabric)
      ) {
        score += 22;
      }
    }

    // 2. Search keywords match (strongest intent signal)
    const searchMatched = profile.recentSearches.some((q) =>
      haystack.includes(normalizeText(q)),
    );
    const tokenHits = profile.keywordTokens.filter((tok) =>
      haystack.includes(tok),
    ).length;

    if (searchMatched) {
      score += 42;
      reasonLabel = "আপনার সাম্প্রতিক সার্চ অনুযায়ী";
    } else if (tokenHits > 0) {
      score += Math.min(34, tokenHits * 14);
      reasonLabel = "আপনার সার্চ ও আগ্রহের সাথে মিল";
    }

    // 3. Category & browsing affinity
    const catWeight = Math.max(
      profile.categoryWeights.get(normalizeText(p.category)) || 0,
      profile.categoryWeights.get(normalizeText(p.categorySlug)) || 0,
    );
    if (catWeight > 0) {
      score += Math.min(38, catWeight);
      if (!searchMatched && !anchorProduct) {
        reasonLabel = "আপনার অ্যাক্টিভিটি অনুযায়ী সেরা পছন্দ";
      }
    }

    // 4. Direct wishlist / viewed affinity boost (slight preference to complementary items too)
    if (wishlist.includes(p.id)) {
      score += 26;
      reasonLabel = "আপনার উইশলিস্টে রয়েছে";
    } else if ((profile.productAffinity.get(p.id) || 0) > 0) {
      score += 18;
      reasonLabel = "আপনি সম্প্রতি দেখেছেন";
    }

    // 5. Price range alignment
    if (profile.preferredPriceAvg && profile.preferredPriceAvg > 0) {
      const diffRatio =
        Math.abs(p.price - profile.preferredPriceAvg) /
        profile.preferredPriceAvg;
      if (diffRatio <= 0.25) score += 12;
    }

    // 6. Authentic reviews, view popularity & availability signals
    const realReviews = getLiveReviewCount(p);
    const realRating = realReviews > 0 && (p.rating || 0) > 0 ? p.rating || 0 : 0;
    if (p.inStock === false) score -= 35;
    if (p.isTopSelling) score += 10;
    if (p.isFeatured) score += 7;
    if (p.isNew) {
      score += 5;
      if (!profile.hasSignals && !anchorProduct) reasonLabel = "নতুন কালেকশন";
    }
    score += Math.min(28, realReviews * 12 + realRating * 2);
    score += Math.min(16, Math.round((p.viewerCount || 0) * 0.2));
    if ((p.discountPercentage || 0) >= 20) score += 4;

    return { product: p, score, reasonLabel };
  });

  scored.sort(
    (a, b) =>
      b.score - a.score || compareProductsByEngagement(a.product, b.product),
  );
  return scored.slice(0, limit);
}

export function getSuggestedSearchQueries({
  products,
  categories,
  activities,
}: {
  products: Product[];
  categories: CategoryItem[];
  activities: UserActivityItem[];
}): { recent: string[]; trending: string[] } {
  const recent: string[] = [];
  const seen = new Set<string>();

  for (const act of activities) {
    if (act.actionType === "SEARCH") {
      const q = extractQueryFromActivity(act);
      const lower = q.toLowerCase();
      if (q.length >= 2 && !seen.has(lower)) {
        seen.add(lower);
        recent.push(q);
      }
      if (recent.length >= 5) break;
    }
  }

  const popularSortedProducts = sortProductsByEngagement(
    products.filter((p) => p.isActive !== false),
  );
  const trendingCandidates = [
    ...categories.filter((c) => c.isActive !== false).map((c) => c.name),
    ...popularSortedProducts
      .slice(0, 6)
      .map((p) => p.fabric || p.name.split(" ").slice(0, 2).join(" ")),
  ];

  const trending: string[] = [];
  for (const label of trendingCandidates) {
    const clean = label.trim();
    const lower = clean.toLowerCase();
    if (clean.length >= 2 && !seen.has(lower)) {
      seen.add(lower);
      trending.push(clean);
    }
    if (trending.length >= 6) break;
  }

  return { recent, trending };
}

export function filterAndSortProducts({
  products,
  filters,
  activities,
  wishlist,
  cart,
  orders,
}: {
  products: Product[];
  filters: SearchFilterState;
  activities: UserActivityItem[];
  wishlist: string[];
  cart: CartItem[];
  orders?: OrderRecord[];
}): Product[] {
  const q = normalizeText(filters.query);

  const filtered = products.filter((p) => {
    if (p.isActive === false) return false;
    if (filters.inStockOnly && p.inStock === false) return false;

    if (filters.category !== "all") {
      const catTarget = normalizeText(filters.category);
      const slugMatch = normalizeText(p.categorySlug) === catTarget;
      const nameMatch = normalizeText(p.category) === catTarget;
      const fuzzyMatch = normalizeText(p.category).includes(
        catTarget.replace(/-/g, " "),
      );
      if (!slugMatch && !nameMatch && !fuzzyMatch) return false;
    }

    if (filters.priceRange === "under_1000" && p.price >= 1000) return false;
    if (
      filters.priceRange === "1000_1500" &&
      (p.price < 1000 || p.price > 1500)
    ) {
      return false;
    }
    if (filters.priceRange === "above_1500" && p.price <= 1500) return false;

    if (q) {
      return scoreProductSearchMatch(p, filters.query) > 0;
    }

    return true;
  });

  if (filters.sortBy === "price_asc") {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (filters.sortBy === "price_desc") {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  if (filters.sortBy === "rating") {
    return sortProductsByEngagement(filtered);
  }
  if (filters.sortBy === "newest") {
    return [...filtered].sort(
      (a, b) =>
        Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) ||
        compareProductsByEngagement(a, b),
    );
  }

  // "smart": personalize order using user activity + authentic search relevance + popularity
  const recs = getSmartRecommendations({
    products: filtered,
    activities,
    wishlist,
    cart,
    orders,
    limit: filtered.length,
  });

  if (!q) {
    return recs.map((r) => r.product);
  }

  return recs
    .sort((a, b) => {
      const sA = scoreProductSearchMatch(a.product, filters.query);
      const sB = scoreProductSearchMatch(b.product, filters.query);
      if (sB !== sA) return sB - sA;
      return b.score - a.score || compareProductsByEngagement(a.product, b.product);
    })
    .map((r) => r.product);
}
