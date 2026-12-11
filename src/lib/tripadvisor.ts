/**
 * Tripadvisor Content API（官方）：只用来找到某家餐厅在 Tripadvisor 上的页面地址。
 * 文档：https://tripadvisor-content-api.readme.io/
 *   1) Location Search：按名称 + 坐标搜索 → location_id
 *   2) Location Details：location_id → web_url（这家店自己的页面）
 */
import { env } from "./env";

const BASE = process.env.TRIPADVISOR_BASE_URL ?? "https://api.content.tripadvisor.com/api/v1";

interface SearchHit {
  location_id: string;
  name: string;
  distance?: string; // 英里（传了 latLong 时才有）
}

const norm = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\b(the|restaurant|cafe|bar|eatery|kitchen|auckland|nz|ltd)\b/g, " ")
    .replace(/[^a-z0-9一-鿿]+/g, " ")
    .trim();

/** 名称相似度：两边词的交集 / 较短一边的词数 */
function similarity(a: string, b: string) {
  const A = new Set(norm(a).split(" ").filter(Boolean));
  const B = new Set(norm(b).split(" ").filter(Boolean));
  if (!A.size || !B.size) return 0;
  let hit = 0;
  for (const w of A) if (B.has(w)) hit++;
  return hit / Math.min(A.size, B.size);
}

async function taFetch<T>(path: string, params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams({ key: env.tripadvisorKey, language: "en", ...params });
  const res = await fetch(`${BASE}${path}?${qs}`, {
    cache: "no-store",
    headers: {
      accept: "application/json",
      // Tripadvisor 的 Key 可以按域名限制，服务器端请求需带上 Referer
      referer: env.siteUrl,
    },
  });
  if (!res.ok) throw new Error(`Tripadvisor ${res.status}`);
  return (await res.json()) as T;
}

/** 找到这家餐厅在 Tripadvisor 上的页面；找不到可靠匹配时返回 null */
export async function findTripadvisorUrl(name: string, ll?: { lat: number; lng: number }): Promise<string | null> {
  if (!env.tripadvisorKey) return null;

  const params: Record<string, string> = { searchQuery: name, category: "restaurants" };
  if (ll) {
    params.latLong = `${ll.lat},${ll.lng}`;
    params.radius = "1";
    params.radiusUnit = "km";
  }
  const { data = [] } = await taFetch<{ data?: SearchHit[] }>("/location/search", params);

  const best = data
    .map((h) => ({ h, score: similarity(name, h.name), dist: h.distance ? Number(h.distance) : null }))
    // 名称至少一半的词对得上；有坐标时距离不超过约 500 m
    .filter((x) => x.score >= 0.5 && (x.dist == null || x.dist <= 0.31))
    .sort((a, b) => b.score - a.score || (a.dist ?? 99) - (b.dist ?? 99))[0];
  if (!best) return null;

  const details = await taFetch<{ web_url?: string }>(`/location/${encodeURIComponent(best.h.location_id)}/details`, {});
  return details.web_url && /^https:\/\/([a-z0-9-]+\.)*tripadvisor\.[a-z.]+\//i.test(details.web_url) ? details.web_url : null;
}
