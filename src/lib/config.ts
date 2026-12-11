/**
 * 静态网站（GitHub Pages）配置。全部在构建时写进页面，所以这里不能放任何需要保密的东西。
 *
 * NEXT_PUBLIC_GOOGLE_MAPS_KEY：浏览器端 Google Maps Platform 密钥。
 *   它一定会出现在页面里，所以必须在 Google Cloud 后台：
 *   - 应用限制选「网站」，只允许 https://<你的用户名>.github.io/*（本地测试再加 http://localhost:3000/*）；
 *   - API 限制只勾选 Places API (New) 和 Maps Embed API。
 *   这样别人复制了 Key 也无法在其他网站上使用。
 */
const int = (v: string | undefined, d: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? n : d;
};

export const config = {
  mapsKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "",
  /** 部署在 https://user.github.io/eaten-yet/ 时为 "/eaten-yet" */
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  rankingMinVotes: int(process.env.NEXT_PUBLIC_RANKING_MIN_VOTES, 100),
  /** 只用于本地测试时指向 mock 服务 */
  placesBase: process.env.NEXT_PUBLIC_PLACES_BASE_URL ?? "https://places.googleapis.com/v1",
};

/** public/ 里的静态文件加上 basePath（<img> 不会自动加） */
export const asset = (path: string) => `${config.basePath}${path}`;
