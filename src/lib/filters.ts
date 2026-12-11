import { AREA_KEYS, type AreaKey } from "./areas";
import { CUISINE_KEYS, MAX_CUISINES, type CuisineKey } from "./cuisines";
import { SORTS, type Filters, type SortKey } from "./ranking";

type Params = Record<string, string | string[] | undefined> | URLSearchParams;

const get = (p: Params, k: string): string | undefined => {
  if (p instanceof URLSearchParams) return p.get(k) ?? undefined;
  const v = p[k];
  return Array.isArray(v) ? v[0] : v;
};
const list = (v: string | undefined) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);

/** URL 查询参数 ⇄ 筛选状态。例：?cuisine=chinese,japanese&area=cbd&price=1,2&open=1&q=dumpling&sort=rating&m=100 */
export function parseFilters(p: Params, defaultM: number): Filters {
  const m = Number.parseInt(get(p, "m") ?? "", 10);
  const sort = get(p, "sort");
  return {
    cuisines: list(get(p, "cuisine"))
      .filter((c): c is CuisineKey => CUISINE_KEYS.includes(c as CuisineKey))
      .slice(0, MAX_CUISINES),
    area: (AREA_KEYS.includes(get(p, "area") as AreaKey) ? get(p, "area") : null) as AreaKey | null,
    prices: list(get(p, "price")).map(Number).filter((n) => n >= 1 && n <= 4),
    openNow: get(p, "open") === "1",
    q: (get(p, "q") ?? "").slice(0, 80),
    sort: SORTS.includes(sort as SortKey) ? (sort as SortKey) : "score",
    m: Number.isFinite(m) && m >= 0 && m <= 5000 ? m : defaultM,
  };
}

/** 只包含会改变 Google 搜索结果的条件（排序和 m 只影响本地排序） */
export function searchKey(f: Filters): string {
  return serializeFilters({ ...f, sort: "score", m: 0 }, 0);
}

export function serializeFilters(f: Filters, defaultM: number): string {
  const p = new URLSearchParams();
  if (f.cuisines.length) p.set("cuisine", f.cuisines.join(","));
  if (f.area) p.set("area", f.area);
  if (f.prices.length) p.set("price", [...f.prices].sort().join(","));
  if (f.openNow) p.set("open", "1");
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.sort !== "score") p.set("sort", f.sort);
  if (f.m !== defaultM) p.set("m", String(f.m));
  return p.toString();
}
