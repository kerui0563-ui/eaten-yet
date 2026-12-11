import type { PhotoRef } from "./types";
import type { Locale } from "./i18n";

/** 照片一律走服务端代理，浏览器看不到 API Key */
export const photoSrc = (photo: PhotoRef, w = 800) =>
  `/api/photo?name=${encodeURIComponent(photo.name)}&w=${w}`;

/** Google 地图上这家店自己的页面：优先用 API 返回的 googleMapsUri，否则按 place_id 直达 */
export const googleMapsLink = (r: { id: string; googleMapsUri?: string }) =>
  r.googleMapsUri ?? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(r.id)}`;

/**
 * Tripadvisor 上这家店自己的页面。
 * 网址里需要 Tripadvisor 自己的 location_id，所以先指向本站的 /go/tripadvisor，
 * 点击时再用官方 Content API 按名称 + 坐标查到那家店，302 跳转到它的页面（只在点击时才消耗额度）。
 */
export const tripadvisorLink = (r: { name: string; location?: { lat: number; lng: number } }) => {
  const p = new URLSearchParams({ name: r.name });
  if (r.location) p.set("ll", `${r.location.lat.toFixed(5)},${r.location.lng.toFixed(5)}`);
  return `/go/tripadvisor?${p}`;
};

export const tripadvisorSearchUrl = (name: string) =>
  `https://www.tripadvisor.com/Search?q=${encodeURIComponent(`${name} Auckland`)}`;

export const priceLabel = (level: number | null) => (level ? "$".repeat(level) : null);

export const formatCount = (n: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-NZ").format(n);

export const formatDistance = (km: number, locale: Locale) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
