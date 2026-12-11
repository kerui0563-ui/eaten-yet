import type { RestaurantSummary } from "./types";
import type { CuisineKey } from "./cuisines";
import type { AreaKey } from "./areas";

export const SORTS = ["score", "rating", "reviews", "distance"] as const;
export type SortKey = (typeof SORTS)[number];

export interface Filters {
  cuisines: CuisineKey[];
  area: AreaKey | null;
  prices: number[]; // 1–4
  openNow: boolean;
  q: string;
  sort: SortKey;
  m: number;
}

/** C：全部有评分餐厅的平均分 */
export function meanRating(list: RestaurantSummary[]) {
  const rated = list.filter((r) => r.rating != null && r.userRatingCount > 0);
  if (!rated.length) return 0;
  return rated.reduce((s, r) => s + (r.rating as number), 0) / rated.length;
}

/**
 * 贝叶斯加权综合得分：(v / (v + m)) × R + (m / (v + m)) × C
 * 评价很少的店会被"拉向"全体平均分，评价越多越接近自身评分。
 */
export function bayesianScore(R: number | null, v: number, m: number, C: number) {
  if (R == null || v <= 0) return C * (m / (v + m || 1));
  return (v / (v + m)) * R + (m / (v + m)) * C;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export interface RankedRestaurant extends RestaurantSummary {
  score: number;
  distanceKm: number | null;
}

/**
 * 对已搜到的结果排序（筛选已在 Google 搜索时完成）。
 * C 取当前结果集的平均分。
 */
export function rankRestaurants(
  list: RestaurantSummary[],
  f: Pick<Filters, "sort" | "m">,
  near: { lat: number; lng: number } | null,
): RankedRestaurant[] {
  const C = meanRating(list);

  const ranked = list
    .map((r) => ({
      ...r,
      score: bayesianScore(r.rating, r.userRatingCount, f.m, C),
      distanceKm: near && r.location ? haversineKm(near, r.location) : null,
    }));

  const by: Record<SortKey, (a: RankedRestaurant, b: RankedRestaurant) => number> = {
    score: (a, b) => b.score - a.score,
    rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.userRatingCount - a.userRatingCount,
    reviews: (a, b) => b.userRatingCount - a.userRatingCount,
    distance: (a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
  };
  const sort = f.sort === "distance" && !near ? "score" : f.sort;
  return ranked.sort(by[sort]);
}
