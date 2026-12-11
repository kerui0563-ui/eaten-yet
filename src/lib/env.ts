// 只在服务端模块中导入本文件。
const int = (v: string | undefined, d: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? n : d;
};

export const env = {
  placesKey: process.env.GOOGLE_PLACES_API_KEY ?? "",
  embedKey: process.env.GOOGLE_MAPS_EMBED_KEY ?? "",
  tripadvisorKey: process.env.TRIPADVISOR_API_KEY ?? "",
  siteUrl: process.env.SITE_URL ?? "http://localhost:3000",
  rankingMinVotes: int(process.env.RANKING_MIN_VOTES, 100),
  cacheSeconds: Math.max(0, int(process.env.PLACES_CACHE_SECONDS, 0)),
  aiEnabled: Boolean(process.env.ANTHROPIC_API_KEY),
};
