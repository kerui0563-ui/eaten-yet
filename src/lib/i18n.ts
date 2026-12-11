export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const isLocale = (v: string | undefined | null): v is Locale => LOCALES.includes(v as Locale);

/** hreflang 代码 */
export const HREFLANG: Record<Locale, string> = { zh: "zh-Hans", en: "en" };

const zh = {
  siteName: "吃了吗您呐",
  tagline: "奥克兰好吃的，都在这儿",
  heroTitle: "今天，吃了吗？",
  heroSub: "按 Google 真实评分与评价数综合排序的奥克兰餐厅指南",
  searchPlaceholder: "搜索全奥克兰的餐厅、菜品…（如 小笼包、Ramen、店名）",
  search: "搜索",
  cuisine: "菜系",
  area: "区域",
  allAreas: "全奥克兰 All Auckland",
  loadMore: "加载更多",
  loadingMore: "加载中…",
  searching: "搜索中…",
  shown: (n: number) => `已显示 ${n} 家`,
  moreHint: "Google 每次搜索最多返回 60 家。想看更多？选一个具体区域或菜系，或直接搜店名。",
  loadError: "加载失败，请稍后再试。",
  maxCuisines: (n: number) => `最多同时选 ${n} 个菜系`,
  price: "价格",
  openNow: "营业中",
  closed: "已打烊",
  hoursUnknown: "营业时间未知",
  sortBy: "排序",
  sort: { score: "综合排序", rating: "按评分", reviews: "按评价数", distance: "按距离" },
  useMyLocation: "使用我的位置",
  locating: "定位中…",
  locationDenied: "无法获取位置，已改回综合排序",
  clearFilters: "清除筛选",
  results: (n: number) => `共 ${n} 家餐厅`,
  reviews: (n: string) => `${n} 条评价`,
  noRating: "暂无评分",
  noResults: "没有找到符合条件的餐厅，换个条件试试？",
  rankingNote: (m: number, c: string) => `综合排序 = 贝叶斯加权评分（m = ${m}，当前结果平均分 C = ${c}），兼顾评分与评价数量。`,
  minVotes: "最低参考评价数 m",
  advanced: "排序参数",
  // 详情页
  back: "← 返回列表",
  address: "地址",
  phone: "电话",
  hours: "营业时间",
  visitWebsite: "访问官网",
  noWebsite: "暂无官网",
  viewOnGoogle: "在 Google 地图查看",
  viewOnTripadvisor: "在 Tripadvisor 查看",
  googleMapsShort: "Google 地图",
  tripadvisorShort: "Tripadvisor",
  directions: "导航",
  signatureDishes: "招牌菜",
  dishesSourceAi: "根据 Google 评论整理（AI 生成，仅供参考）",
  dishesSourceManual: "编辑推荐",
  dishesEmpty: "暂无招牌菜推荐。",
  mentions: (n: number) => `${n} 条评论提及`,
  latestReviews: "最新 Google 评论",
  allReviewsOnGoogle: "在 Google 查看全部评论 →",
  noReviews: "暂无评论。",
  reviewFrom: "来自 Google 的评论",
  report: "举报",
  location: "位置",
  photoBy: "照片：",
  prev: "上一张",
  next: "下一张",
  // 状态
  errorTitle: "哎呀，饭菜还没端上来",
  errorBody: "暂时无法从 Google 获取餐厅数据，请稍后再试。",
  errorNoKey: "网站尚未配置 Google Maps API Key（在 GitHub 仓库的 Secrets 里添加 GOOGLE_MAPS_KEY 后重新部署）。",
  retry: "重试",
  notFoundTitle: "找不到这家餐厅",
  notFoundBody: "它可能已经歇业，或者网址有误。",
  home: "回到首页",
  poweredBy: "Powered by Google",
  footerNote: "评分、评论与照片均实时来自 Google 地图，版权归原作者所有。",
  switchTo: "EN",
  switchLabel: "Switch to English",
};

export type Dict = typeof zh;

const en: Dict = {
  siteName: "Eaten Yet?",
  tagline: "Auckland's best eats, in one place",
  heroTitle: "Eaten yet today?",
  heroSub: "An Auckland restaurant guide ranked by real Google ratings and review counts",
  searchPlaceholder: "Search all of Auckland — a dish, cuisine or restaurant name…",
  search: "Search",
  cuisine: "Cuisine",
  area: "Area",
  allAreas: "All Auckland 全奥克兰",
  loadMore: "Load more",
  loadingMore: "Loading…",
  searching: "Searching…",
  shown: (n: number) => `Showing ${n}`,
  moreHint: "Google returns at most 60 places per search. Want more? Pick an area or cuisine, or search by name.",
  loadError: "Couldn't load more. Please try again.",
  maxCuisines: (n: number) => `Pick up to ${n} cuisines at once`,
  price: "Price",
  openNow: "Open now",
  closed: "Closed",
  hoursUnknown: "Hours unknown",
  sortBy: "Sort",
  sort: { score: "Best overall", rating: "Highest rated", reviews: "Most reviewed", distance: "Nearest" },
  useMyLocation: "Use my location",
  locating: "Locating…",
  locationDenied: "Couldn't get your location — sorted by best overall instead",
  clearFilters: "Clear filters",
  results: (n: number) => `${n} restaurant${n === 1 ? "" : "s"}`,
  reviews: (n: string) => `${n} reviews`,
  noRating: "No rating yet",
  noResults: "No restaurants match these filters. Try loosening them?",
  rankingNote: (m: number, c: string) => `Best overall = Bayesian-weighted rating (m = ${m}, average of current results C = ${c}), balancing rating and number of reviews.`,
  minVotes: "Minimum reference votes m",
  advanced: "Ranking settings",
  back: "← Back to list",
  address: "Address",
  phone: "Phone",
  hours: "Opening hours",
  visitWebsite: "Visit website",
  noWebsite: "No website",
  viewOnGoogle: "View on Google Maps",
  viewOnTripadvisor: "View on Tripadvisor",
  googleMapsShort: "Google Maps",
  tripadvisorShort: "Tripadvisor",
  directions: "Directions",
  signatureDishes: "Signature dishes",
  dishesSourceAi: "Compiled from Google reviews (AI-generated, for reference only)",
  dishesSourceManual: "Editor's picks",
  dishesEmpty: "No signature dishes listed yet.",
  mentions: (n: number) => `mentioned in ${n} review${n === 1 ? "" : "s"}`,
  latestReviews: "Latest Google reviews",
  allReviewsOnGoogle: "See all reviews on Google →",
  noReviews: "No reviews yet.",
  reviewFrom: "Review from Google",
  report: "Report",
  location: "Location",
  photoBy: "Photo: ",
  prev: "Previous",
  next: "Next",
  errorTitle: "Oops — the kitchen's running late",
  errorBody: "We couldn't load restaurant data from Google right now. Please try again shortly.",
  errorNoKey: "No Google Maps API key is configured (add GOOGLE_MAPS_KEY to the GitHub repository secrets, then redeploy).",
  retry: "Try again",
  notFoundTitle: "Restaurant not found",
  notFoundBody: "It may have closed, or the link is wrong.",
  home: "Back to home",
  poweredBy: "Powered by Google",
  footerNote: "Ratings, reviews and photos are fetched live from Google Maps; copyright belongs to their authors.",
  switchTo: "中",
  switchLabel: "切换到中文",
};

const DICTS: Record<Locale, Dict> = { zh, en };
export const getDict = (locale: Locale): Dict => DICTS[locale];

/** 从 Accept-Language 推断语言：任何 zh 变体 → 中文，否则英文 */
export function localeFromAcceptLanguage(header: string | null): Locale {
  if (!header) return DEFAULT_LOCALE;
  const langs = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of langs) {
    if (tag.startsWith("zh")) return "zh";
    if (tag.startsWith("en")) return "en";
  }
  return DEFAULT_LOCALE;
}
