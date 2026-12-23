import type { DismissedEntry, HistoryList, ListItem, Product, Recommendation, Unit } from './types';

/**
 * Simple frequency-and-recency recommendation algorithm.
 * Counts how many distinct past lists contain each product and weights
 * recent lists more heavily using exponential decay (half-life ~45 days).
 */
export function computeRecommendations(
  products: Product[],
  history: HistoryList[],
  activeList: ListItem[],
  dismissed: DismissedEntry[],
  limit = 10
): Recommendation[] {
  const activeIds = new Set(activeList.map((i) => i.productId));
  const dismissedIds = new Set(dismissed.map((d) => d.productId));
  const productMap = new Map(products.map((p) => [p.id, p]));

  const sortedHistory = [...history].sort((a, b) => b.createdAt - a.createdAt);
  const now = Date.now();
  const DAY = 86400000;

  interface Stat {
    count: number;
    score: number;
    lastQty: number;
    lastUnit: Unit;
    lastNote: string;
  }

  const stats = new Map<string, Stat>();

  for (let idx = 0; idx < sortedHistory.length; idx++) {
    const list = sortedHistory[idx];
    const ageDays = Math.max(0, (now - list.createdAt) / DAY);
    // Exponential recency weight: recent lists get ~1.0, 45 days ago ~0.5, older tapers off
    const recencyWeight = 0.35 + 0.65 * Math.pow(0.5, ageDays / 45);
    const seenInList = new Set<string>();

    for (const item of list.items) {
      if (seenInList.has(item.productId)) continue;
      seenInList.add(item.productId);

      const existing = stats.get(item.productId);
      if (!existing) {
        stats.set(item.productId, {
          count: 1,
          score: recencyWeight,
          lastQty: item.qty,
          lastUnit: item.unit,
          lastNote: item.note || '',
        });
      } else {
        existing.count += 1;
        existing.score += recencyWeight;
      }
    }
  }

  const results: Recommendation[] = [];
  for (const [productId, stat] of stats.entries()) {
    if (activeIds.has(productId) || dismissedIds.has(productId)) continue;
    const product = productMap.get(productId);
    if (!product) continue;
    results.push({
      product,
      count: stat.count,
      score: stat.score,
      lastQty: stat.lastQty,
      lastUnit: stat.lastUnit,
      lastNote: stat.lastNote,
    });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.count - a.count;
  });

  return results.slice(0, limit);
}

/**
 * Compute frequently purchased products (including items already in active list)
 * for quick access on Home & Catalogue.
 */
export function getFrequentProducts(
  products: Product[],
  history: HistoryList[],
  limit = 8
): Product[] {
  const counts = new Map<string, number>();
  for (const list of history) {
    const seen = new Set<string>();
    for (const item of list.items) {
      if (seen.has(item.productId)) continue;
      seen.add(item.productId);
      counts.set(item.productId, (counts.get(item.productId) ?? 0) + 1);
    }
  }
  const productMap = new Map(products.map((p) => [p.id, p]));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => productMap.get(id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, limit);
}
