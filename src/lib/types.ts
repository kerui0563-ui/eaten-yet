import type { CuisineKey } from "./cuisines";
import type { AreaKey } from "./areas";

export type PriceLevel = 0 | 1 | 2 | 3 | 4; // 0 = 免费 / 未知时用 null

export interface PhotoRef {
  /** Places 照片资源名：places/{placeId}/photos/{photoId}。只用于传给 /api/photo 代理。 */
  name: string;
  widthPx?: number;
  heightPx?: number;
  /** Google 要求展示的照片作者署名 */
  authors: { displayName: string; uri?: string }[];
}

/** 列表页用到的精简数据（每次请求实时从 Google 获取，不落库） */
export interface RestaurantSummary {
  id: string; // place_id —— 唯一允许长期保存的字段
  slug: string;
  name: string;
  address: string;
  area: AreaKey | null; // 由实时坐标推断的最近区域
  location?: { lat: number; lng: number };
  rating: number | null;
  userRatingCount: number;
  priceLevel: PriceLevel | null;
  primaryType?: string;
  cuisines: CuisineKey[];
  openNow: boolean | null;
  photo?: PhotoRef;
  googleMapsUri?: string;
}

export interface Review {
  id: string;
  rating: number;
  text: string;
  languageCode?: string;
  relativeTime: string;
  publishTime?: string;
  author: { displayName: string; uri?: string; photoUri?: string };
  googleMapsUri?: string;
  flagContentUri?: string;
}

export interface RestaurantDetail extends Omit<RestaurantSummary, "area" | "photo"> {
  area: string | null; // 详情页从 addressComponents 取街区名
  phone?: string;
  internationalPhone?: string;
  websiteUri?: string;
  weekdayDescriptions: string[];
  photos: PhotoRef[];
  reviews: Review[];
  reviewsUri?: string;
  directionsUri: string;
  editorialSummary?: string;
}
