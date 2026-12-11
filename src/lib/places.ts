/**
 * Google Places API (New) 服务端客户端。
 * - API Key 只在这里使用，永远不会发送到浏览器。
 * - 默认 cache: "no-store"：评分、评论等内容每次实时获取，不长期缓存（只有 place_id 可以保存）。
 */
import { cache } from "react";
import { getArea, nearestArea, searchRectangle } from "./areas";
import { classifyCuisines, getCuisine, MAX_CUISINES, type CuisineKey } from "./cuisines";
import type { Filters } from "./ranking";
import { env } from "./env";
import { toSlug } from "./slug";
import type { PhotoRef, PriceLevel, RestaurantDetail, RestaurantSummary, Review } from "./types";
import type { Locale } from "./i18n";

// 可用环境变量指向本地 mock 服务做测试；生产环境不要设置
const BASE = process.env.GOOGLE_PLACES_BASE_URL ?? "https://places.googleapis.com/v1";

export class PlacesError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: "NO_KEY" | "NOT_FOUND" | "QUOTA" | "UPSTREAM",
  ) {
    super(message);
  }
}

// ── Google 原始响应类型（只列我们用到的字段）──────────────────────────
interface GPhoto {
  name: string;
  widthPx?: number;
  heightPx?: number;
  authorAttributions?: { displayName: string; uri?: string; photoUri?: string }[];
}
interface GReview {
  name: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: { text: string; languageCode?: string };
  originalText?: { text: string; languageCode?: string };
  authorAttribution?: { displayName: string; uri?: string; photoUri?: string };
  publishTime?: string;
  flagContentUri?: string;
  googleMapsUri?: string;
}
interface GPlace {
  id: string;
  displayName?: { text: string; languageCode?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
  primaryType?: string;
  types?: string[];
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  photos?: GPhoto[];
  googleMapsUri?: string;
  googleMapsLinks?: { directionsUri?: string; reviewsUri?: string; placeUri?: string };
  websiteUri?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  reviews?: GReview[];
  editorialSummary?: { text: string };
  addressComponents?: { longText: string; shortText?: string; types: string[] }[];
  businessStatus?: string;
}

const PRICE: Record<string, PriceLevel> = {
  PRICE_LEVEL_FREE: 0,
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

const FOOD_TYPES = /restaurant|cafe|coffee|bakery|food|meal_|brunch|breakfast|dessert|bar_and_grill|tea_house|diner/;

export const googleLanguage = (locale: Locale) => (locale === "zh" ? "zh-CN" : "en");

function fetchOptions(): RequestInit & { next?: { revalidate: number } } {
  return env.cacheSeconds > 0 ? { next: { revalidate: env.cacheSeconds } } : { cache: "no-store" };
}

async function placesFetch<T>(path: string, init: RequestInit & { fieldMask: string }): Promise<T> {
  if (!env.placesKey) throw new PlacesError("GOOGLE_PLACES_API_KEY is not set", 500, "NO_KEY");
  const { fieldMask, headers, ...rest } = init;
  const res = await fetch(`${BASE}${path}`, {
    ...rest,
    ...fetchOptions(),
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": env.placesKey,
      "X-Goog-FieldMask": fieldMask,
      ...headers,
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`[places] ${res.status} ${path}: ${body.slice(0, 500)}`);
    const code = res.status === 404 ? "NOT_FOUND" : res.status === 429 ? "QUOTA" : "UPSTREAM";
    throw new PlacesError(`Places API ${res.status}`, res.status, code);
  }
  return (await res.json()) as T;
}

const toPhoto = (p: GPhoto): PhotoRef => ({
  name: p.name,
  widthPx: p.widthPx,
  heightPx: p.heightPx,
  authors: (p.authorAttributions ?? []).map((a) => ({ displayName: a.displayName, uri: a.uri })),
});

// ── 列表：Text Search (New) ─────────────────────────────────────────
const SEARCH_FIELDS = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.shortFormattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.priceLevel",
  "places.primaryType",
  "places.types",
  "places.currentOpeningHours.openNow",
  "places.photos",
  "places.googleMapsUri",
  "places.businessStatus",
  "nextPageToken",
].join(",");

const PRICE_ENUM = ["", "PRICE_LEVEL_INEXPENSIVE", "PRICE_LEVEL_MODERATE", "PRICE_LEVEL_EXPENSIVE", "PRICE_LEVEL_VERY_EXPENSIVE"];

export type Near = { lat: number; lng: number } | null;
/** 每个子查询的下一页令牌（"load more" 用）。键：菜系 key，或 "_" 表示不限菜系 */
export type PageTokens = Record<string, string>;
export interface SearchResult {
  results: RestaurantSummary[];
  tokens: PageTokens;
}

/**
 * 把筛选条件翻译成 Google Text Search 请求——搜索范围是整个奥克兰（或选定区域），
 * 而不是预先抓好的一小批店。每个选中的菜系 = 一个子查询，并行发出。
 * 同一组筛选条件必须生成完全相同的请求体，否则 nextPageToken 会失效。
 */
function buildQueries(f: Filters, near: Near) {
  const area = near ? undefined : getArea(f.area);
  const place = area ? ` in ${area.en}, Auckland` : near ? "" : " in Auckland";
  const q = f.q.trim();
  const cuisines: (CuisineKey | "_")[] = f.cuisines.length ? f.cuisines.slice(0, MAX_CUISINES) : ["_"];

  return cuisines.map((key) => {
    const what = key === "_" ? q || "restaurants and cafes" : `${q ? `${q} ` : ""}${getCuisine(key).query}`;
    const body: Record<string, unknown> = {
      textQuery: `${what}${place}`,
      // 列表统一用英文店名：奥克兰的餐厅基本以英文名注册，也保证中英文页面的网址一致
      languageCode: "en",
      regionCode: "NZ",
      pageSize: 20,
    };
    if (near) {
      // 按距离：以用户位置为中心，Google 按远近排序
      body.locationBias = { circle: { center: { latitude: near.lat, longitude: near.lng }, radius: 5000 } };
      body.rankPreference = "DISTANCE";
    } else {
      body.locationRestriction = { rectangle: searchRectangle(area) };
    }
    if (f.openNow) body.openNow = true;
    if (f.prices.length) body.priceLevels = [...f.prices].sort().map((p) => PRICE_ENUM[p]);
    return { key, body };
  });
}

function toSummary(p: GPlace): RestaurantSummary {
  const name = p.displayName?.text ?? "Unnamed";
  const location = p.location ? { lat: p.location.latitude, lng: p.location.longitude } : undefined;
  return {
    id: p.id,
    slug: toSlug(name, p.id),
    name,
    address: p.shortFormattedAddress ?? p.formattedAddress ?? "",
    area: nearestArea(location),
    location,
    rating: p.rating ?? null,
    userRatingCount: p.userRatingCount ?? 0,
    priceLevel: p.priceLevel ? (PRICE[p.priceLevel] ?? null) : null,
    primaryType: p.primaryType,
    cuisines: classifyCuisines(p.primaryType, p.types),
    openNow: p.currentOpeningHours?.openNow ?? null,
    photo: p.photos?.[0] ? toPhoto(p.photos[0]) : undefined,
    googleMapsUri: p.googleMapsUri,
  };
}

/**
 * 实时搜索。
 * - tokens 为空：取每个子查询的第 1 页（首屏）。
 * - tokens 不为空：只对还有下一页的子查询取下一页（"加载更多"）。
 * 每个子查询最多 3 页 × 20 = 60 家（Google 的上限）；要看更多，就用更具体的区域/菜系/关键词。
 */
export async function searchRestaurants(f: Filters, near: Near = null, tokens: PageTokens | null = null): Promise<SearchResult> {
  const queries = buildQueries(f, near).filter((q) => !tokens || tokens[q.key]);
  const settled = await Promise.allSettled(
    queries.map(async ({ key, body }) => {
      const data = await placesFetch<{ places?: GPlace[]; nextPageToken?: string }>("/places:searchText", {
        method: "POST",
        fieldMask: SEARCH_FIELDS,
        body: JSON.stringify(tokens ? { ...body, pageToken: tokens[key] } : body),
      });
      return { key, data };
    }),
  );

  const ok = settled.filter((s) => s.status === "fulfilled").map((s) => s.value);
  if (queries.length && !ok.length) throw (settled[0] as PromiseRejectedResult).reason;

  const seen = new Map<string, RestaurantSummary>();
  const nextTokens: PageTokens = {};
  for (const { key, data } of ok) {
    if (data.nextPageToken) nextTokens[key] = data.nextPageToken;
    for (const p of data.places ?? []) {
      if (p.businessStatus && p.businessStatus !== "OPERATIONAL") continue;
      if (!FOOD_TYPES.test([p.primaryType, ...(p.types ?? [])].join(" "))) continue;
      const r = toSummary(p);
      // 选了菜系时，丢掉被明确识别为其他菜系的店（比如搜"中餐"冒出来的日料），未识别的保留
      if (key !== "_" && !r.cuisines.includes(key) && !r.cuisines.includes("other")) continue;
      if (!seen.has(r.id)) seen.set(r.id, r);
    }
  }
  return { results: [...seen.values()], tokens: nextTokens };
}

// ── 详情：Place Details (New) ───────────────────────────────────────
const DETAIL_FIELDS = [
  "id",
  "displayName",
  "formattedAddress",
  "shortFormattedAddress",
  "addressComponents",
  "location",
  "rating",
  "userRatingCount",
  "priceLevel",
  "primaryType",
  "types",
  "currentOpeningHours",
  "regularOpeningHours",
  "nationalPhoneNumber",
  "internationalPhoneNumber",
  "websiteUri",
  "googleMapsUri",
  "googleMapsLinks",
  "photos",
  "reviews",
  "editorialSummary",
].join(",");

export const getRestaurant = cache(async (placeId: string, locale: Locale): Promise<RestaurantDetail> => {
  const lang = googleLanguage(locale);
  const p = await placesFetch<GPlace>(
    `/places/${encodeURIComponent(placeId)}?languageCode=${lang}&regionCode=NZ`,
    { method: "GET", fieldMask: DETAIL_FIELDS },
  );
  const name = p.displayName?.text ?? "Unnamed";
  const comps = p.addressComponents ?? [];
  const area =
    comps.find((c) => c.types.includes("sublocality_level_1") || c.types.includes("neighborhood"))?.longText ??
    comps.find((c) => c.types.includes("locality"))?.longText ??
    null;

  const reviews: Review[] = (p.reviews ?? [])
    .map((r) => ({
      id: r.name,
      rating: r.rating ?? 0,
      // 评论按原文显示
      text: r.originalText?.text ?? r.text?.text ?? "",
      languageCode: r.originalText?.languageCode ?? r.text?.languageCode,
      relativeTime: r.relativePublishTimeDescription ?? "",
      publishTime: r.publishTime,
      author: {
        displayName: r.authorAttribution?.displayName ?? "Google user",
        uri: r.authorAttribution?.uri,
        photoUri: r.authorAttribution?.photoUri,
      },
      googleMapsUri: r.googleMapsUri,
      flagContentUri: r.flagContentUri,
    }))
    // Places API 最多返回 5 条"最相关"评论，这里按发布时间倒序显示
    .sort((a, b) => (b.publishTime ?? "").localeCompare(a.publishTime ?? ""))
    .slice(0, 5);

  const hours = p.currentOpeningHours ?? p.regularOpeningHours;
  const directionsUri =
    p.googleMapsLinks?.directionsUri ??
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name)}&destination_place_id=${p.id}`;

  return {
    id: p.id,
    slug: toSlug(name, p.id),
    name,
    address: p.formattedAddress ?? "",
    area,
    location: p.location ? { lat: p.location.latitude, lng: p.location.longitude } : undefined,
    rating: p.rating ?? null,
    userRatingCount: p.userRatingCount ?? 0,
    priceLevel: p.priceLevel ? (PRICE[p.priceLevel] ?? null) : null,
    primaryType: p.primaryType,
    cuisines: classifyCuisines(p.primaryType, p.types),
    openNow: p.currentOpeningHours?.openNow ?? null,
    googleMapsUri: p.googleMapsUri,
    phone: p.nationalPhoneNumber,
    internationalPhone: p.internationalPhoneNumber,
    websiteUri: p.websiteUri,
    weekdayDescriptions: hours?.weekdayDescriptions ?? [],
    photos: (p.photos ?? []).slice(0, 8).map(toPhoto),
    reviews,
    reviewsUri: p.googleMapsLinks?.reviewsUri ?? p.googleMapsUri,
    directionsUri,
    editorialSummary: p.editorialSummary?.text,
  };
});

// ── 照片：Place Photos (New)，只在 /api/photo 路由中调用 ─────────────
export async function getPhotoUri(photoName: string, maxWidthPx: number): Promise<string> {
  if (!env.placesKey) throw new PlacesError("GOOGLE_PLACES_API_KEY is not set", 500, "NO_KEY");
  const url = `${BASE}/${photoName}/media?maxWidthPx=${maxWidthPx}&skipHttpRedirect=true`;
  const res = await fetch(url, { cache: "no-store", headers: { "X-Goog-Api-Key": env.placesKey } });
  if (!res.ok) throw new PlacesError(`Photo ${res.status}`, res.status, res.status === 404 ? "NOT_FOUND" : "UPSTREAM");
  const data = (await res.json()) as { photoUri?: string };
  if (!data.photoUri) throw new PlacesError("No photoUri", 502, "UPSTREAM");
  return data.photoUri;
}
