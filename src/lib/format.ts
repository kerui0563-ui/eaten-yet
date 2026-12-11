import { photoUrl } from "./places";
import type { PhotoRef } from "./types";
import type { Locale } from "./i18n";

/** Google 照片地址（浏览器直接加载） */
export const photoSrc = (photo: PhotoRef, w = 800) => photoUrl(photo.name, w);

/** Google 地图上这家店自己的页面：优先用 API 返回的 googleMapsUri，否则按 place_id 直达 */
export const googleMapsLink = (r: { id: string; googleMapsUri?: string }) =>
  r.googleMapsUri ?? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(r.id)}`;

/**
 * Tripadvisor：直达单店页面需要带密钥的 Tripadvisor API（静态网站无法保密），
 * 所以这里打开 Tripadvisor 站内按「店名 + Auckland」的搜索结果。
 */
export const tripadvisorLink = (r: { name: string }) =>
  `https://www.tripadvisor.com/Search?q=${encodeURIComponent(`${r.name} Auckland`)}`;

export const priceLabel = (level: number | null) => (level ? "$".repeat(level) : null);

export const formatCount = (n: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-NZ").format(n);

export const formatDistance = (km: number, locale: Locale) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
