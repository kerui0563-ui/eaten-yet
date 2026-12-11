/**
 * 菜系分类：
 *  - match：根据 Google 返回的 primaryType / types 关键词给每家店打标签（显示用）；
 *  - query：用户选这个菜系时，发给 Google Text Search 的搜索词（搜索用）。
 */
export const CUISINES = [
  { key: "chinese", zh: "中餐", en: "Chinese", query: "Chinese restaurant", match: ["chinese", "cantonese", "sichuan", "szechuan", "dim_sum", "hot_pot", "dumpling", "taiwanese", "shanghainese", "hunan", "peking_duck", "noodle"] },
  { key: "japanese", zh: "日料", en: "Japanese", query: "Japanese restaurant", match: ["japanese", "sushi", "ramen", "izakaya", "yakitori", "udon", "tonkatsu", "teppanyaki", "yakiniku"] },
  { key: "korean", zh: "韩餐", en: "Korean", query: "Korean restaurant", match: ["korean"] },
  { key: "thai", zh: "泰餐", en: "Thai", query: "Thai restaurant", match: ["thai"] },
  { key: "vietnamese", zh: "越南菜", en: "Vietnamese", query: "Vietnamese restaurant", match: ["vietnamese", "pho"] },
  { key: "indian", zh: "印度菜", en: "Indian", query: "Indian restaurant", match: ["indian", "nepalese", "pakistani", "sri_lankan"] },
  { key: "italian", zh: "意大利菜", en: "Italian", query: "Italian restaurant", match: ["italian", "pizza", "pasta"] },
  { key: "mexican", zh: "墨西哥菜", en: "Mexican", query: "Mexican restaurant", match: ["mexican", "taco", "latin_american"] },
  { key: "seafood", zh: "海鲜", en: "Seafood", query: "seafood restaurant", match: ["seafood", "fish_and_chips", "oyster"] },
  { key: "vegetarian", zh: "素食", en: "Vegetarian", query: "vegetarian vegan restaurant", match: ["vegetarian", "vegan"] },
  { key: "brunch", zh: "早午餐", en: "Brunch", query: "brunch", match: ["brunch", "breakfast"] },
  { key: "cafe", zh: "咖啡馆", en: "Café", query: "cafe", match: ["cafe", "coffee", "tea_house", "bakery", "dessert"] },
  { key: "western", zh: "新西兰/西餐", en: "Kiwi & Western", query: "New Zealand modern restaurant", match: ["new_zealand", "american", "steak", "british", "french", "european", "australian", "mediterranean", "greek", "spanish", "fine_dining", "bar_and_grill", "hamburger", "barbecue", "gastropub", "bistro"] },
  { key: "other", zh: "其他", en: "Other", query: "restaurant", match: [] as string[] },
] as const;

export type CuisineKey = (typeof CUISINES)[number]["key"];
export const CUISINE_KEYS = CUISINES.map((c) => c.key) as CuisineKey[];

/** 一次最多同时搜几个菜系（每个菜系 = 一次 Google 请求） */
export const MAX_CUISINES = 4;

export const getCuisine = (key: CuisineKey) => CUISINES.find((x) => x.key === key)!;

export function cuisineLabel(key: CuisineKey) {
  const c = getCuisine(key);
  return `${c.zh} ${c.en}`;
}

/** 返回最多 2 个菜系标签；primaryType 优先，其次 types 的顺序 */
export function classifyCuisines(primaryType: string | undefined, types: string[] = []): CuisineKey[] {
  const ordered = [primaryType, ...types].filter(Boolean) as string[];
  const result: CuisineKey[] = [];
  for (const t of ordered) {
    for (const c of CUISINES) {
      if (c.match.some((m) => t.includes(m)) && !result.includes(c.key)) result.push(c.key);
    }
    if (result.length >= 2) break;
  }
  return result.length ? result.slice(0, 2) : ["other"];
}
