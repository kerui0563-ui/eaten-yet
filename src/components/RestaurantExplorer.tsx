"use client";

/**
 * 首页：筛选栏 + 结果列表。
 * - 改搜索条件（关键词、菜系、区域、价格、营业中）→ 更新网址 → 浏览器实时向 Google 搜索全奥克兰。
 * - 改排序方式 / m → 只在浏览器里重新排序，不产生 Google 请求。
 * - "加载更多" / "按距离" → 继续向 Google 请求（用户位置不进网址）。
 */
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { AREAS, REGIONS } from "@/lib/areas";
import { CUISINES, MAX_CUISINES, type CuisineKey } from "@/lib/cuisines";
import { serializeFilters } from "@/lib/filters";
import { getDict, type Locale } from "@/lib/i18n";
import { meanRating, rankRestaurants, SORTS, type Filters, type SortKey } from "@/lib/ranking";
import { PlacesError, searchRestaurants, type SearchResult } from "@/lib/places";
import type { RestaurantSummary } from "@/lib/types";
import { RestaurantCard } from "./RestaurantCard";
import { PoweredByGoogle } from "./PoweredByGoogle";
import { ErrorState } from "./ErrorState";
import { CardSkeleton } from "./Skeletons";

type Props = {
  locale: Locale;
  initialFilters: Filters;
  defaultM: number;
};

type Geo = { status: "idle" | "locating" | "denied" } | { status: "ok"; lat: number; lng: number };

const mergeUnique = (a: RestaurantSummary[], b: RestaurantSummary[]) => {
  const ids = new Set(a.map((r) => r.id));
  return [...a, ...b.filter((r) => !ids.has(r.id))];
};

const EMPTY: SearchResult = { results: [], tokens: {} };

export function RestaurantExplorer({ locale, initialFilters, defaultM }: Props) {
  const t = getDict(locale);
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [f, setF] = useState<Filters>(initialFilters);
  const [qDraft, setQDraft] = useState(initialFilters.q);
  // base = 按区域搜到的结果；nearData = 按距离搜到的结果
  const [base, setBase] = useState<SearchResult | null>(null);
  const [fatal, setFatal] = useState<{ noKey: boolean } | null>(null);
  const [nearData, setNearData] = useState<SearchResult | null>(null);
  const [geo, setGeo] = useState<Geo>({ status: "idle" });
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const near = useMemo(() => (geo.status === "ok" ? { lat: geo.lat, lng: geo.lng } : null), [geo]);
  const useNear = f.sort === "distance" && near != null;
  const data = (useNear && nearData ? nearData : base) ?? EMPTY;
  const firstLoad = base == null && !fatal;
  const ranked = useMemo(() => rankRestaurants(data.results, f, near), [data.results, f, near]);
  const C = useMemo(() => meanRating(data.results), [data.results]);

  // 首屏：按网址里的筛选条件搜索（搜索条件一变，整个组件会重新挂载）
  useEffect(() => {
    let cancelled = false;
    searchRestaurants(initialFilters)
      .then((r) => !cancelled && setBase(r))
      .catch((err) => !cancelled && setFatal({ noKey: err instanceof PlacesError && err.code === "NO_KEY" }));
    return () => {
      cancelled = true;
    };
  }, [initialFilters]);

  /** 搜索条件变化：写入网址，重新搜索 */
  function applySearch(patch: Partial<Filters>) {
    const next = { ...f, ...patch };
    setF(next);
    const qs = serializeFilters(next, defaultM);
    startTransition(() => router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false }));
  }

  /** 只影响排序：本地重排，网址用 replaceState 同步 */
  function applySort(patch: Partial<Pick<Filters, "sort" | "m">>) {
    const next = { ...f, ...patch };
    setF(next);
    const qs = serializeFilters(next, defaultM);
    window.history.replaceState(null, "", `${pathname}${qs ? `?${qs}` : ""}`);
  }

  // 选择"按距离"：先定位，再以用户位置为中心搜索
  useEffect(() => {
    if (f.sort !== "distance") return;
    if (geo.status === "idle") {
      if (!("geolocation" in navigator)) return setGeo({ status: "denied" });
      setGeo({ status: "locating" });
      navigator.geolocation.getCurrentPosition(
        (pos) => setGeo({ status: "ok", lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {
          setGeo({ status: "denied" });
          setF((prev) => ({ ...prev, sort: "score" }));
        },
        { timeout: 10000, maximumAge: 300000 },
      );
      return;
    }
    if (geo.status === "ok" && !nearData) {
      searchRestaurants(f, { lat: geo.lat, lng: geo.lng })
        .then(setNearData)
        .catch(() => setError(t.loadError));
    }
    // f 的其他字段变化会让组件重新挂载，这里只需关心排序和定位
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.sort, geo, nearData, t.loadError]);

  async function loadMore() {
    setLoadingMore(true);
    setError(null);
    try {
      const more = await searchRestaurants(f, useNear ? near : null, data.tokens);
      const merged = { results: mergeUnique(data.results, more.results), tokens: more.tokens };
      if (useNear) setNearData(merged);
      else setBase(merged);
    } catch {
      setError(t.loadError);
    } finally {
      setLoadingMore(false);
    }
  }

  const toggleCuisine = (key: CuisineKey) => {
    if (f.cuisines.includes(key)) return applySearch({ cuisines: f.cuisines.filter((c) => c !== key) });
    if (f.cuisines.length >= MAX_CUISINES) return setError(t.maxCuisines(MAX_CUISINES));
    setError(null);
    applySearch({ cuisines: [...f.cuisines, key] });
  };
  const togglePrice = (p: number) =>
    applySearch({ prices: f.prices.includes(p) ? f.prices.filter((x) => x !== p) : [...f.prices, p] });
  const hasFilters = f.cuisines.length || f.area || f.prices.length || f.openNow || f.q;
  const hasMore = Object.keys(data.tokens).length > 0;

  const chip = (active: boolean) =>
    `shrink-0 border px-3 py-1.5 text-sm transition-colors cursor-pointer ${
      active ? "bg-ink text-paper border-ink" : "bg-paper border-ink/30 hover:border-ink"
    }`;

  if (fatal) return <ErrorState locale={locale} detail={fatal.noKey ? t.errorNoKey : undefined} />;

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* ── 筛选栏 ── */}
      <section aria-label={t.search} className="py-6 space-y-4 border-b border-ink/20">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (qDraft.trim() !== f.q) applySearch({ q: qDraft.trim() });
          }}
          className="flex"
        >
          <input
            type="search"
            value={qDraft}
            onChange={(e) => setQDraft(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            maxLength={80}
            className="flex-1 min-w-0 bg-paper border border-ink px-4 py-2.5 placeholder:text-muted outline-none focus:ring-2 focus:ring-chili"
          />
          <button type="submit" className="bg-ink text-paper px-5 border border-ink hover:bg-chili cursor-pointer">
            {t.search}
          </button>
        </form>

        <div>
          <p className="kicker text-muted mb-2">{t.cuisine}</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar md:flex-wrap -mx-4 px-4 md:mx-0 md:px-0">
            {CUISINES.map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={f.cuisines.includes(c.key)}
                onClick={() => toggleCuisine(c.key)}
                className={chip(f.cuisines.includes(c.key))}
              >
                {c.zh} <span className="opacity-70">{c.en}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
          <label className="flex flex-col gap-1">
            <span className="kicker text-muted">{t.area}</span>
            <select
              value={f.area ?? ""}
              onChange={(e) => applySearch({ area: e.target.value || null })}
              className="bg-paper border border-ink px-3 py-1.5 text-sm cursor-pointer max-w-[16rem]"
            >
              <option value="">{t.allAreas}</option>
              {REGIONS.map((region) => (
                <optgroup key={region.key} label={`${region.zh} ${region.en}`}>
                  {AREAS.filter((a) => a.region === region.key).map((a) => (
                    <option key={a.key} value={a.key}>
                      {locale === "zh" ? `${a.zh} ${a.en}` : a.en}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1">
            <span className="kicker text-muted">{t.price}</span>
            <div className="flex">
              {[1, 2, 3, 4].map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={f.prices.includes(p)}
                  onClick={() => togglePrice(p)}
                  className={`${chip(f.prices.includes(p))} -ml-px first:ml-0 min-w-11`}
                >
                  {"$".repeat(p)}
                </button>
              ))}
            </div>
          </div>

          <button type="button" aria-pressed={f.openNow} onClick={() => applySearch({ openNow: !f.openNow })} className={chip(f.openNow)}>
            <span className={`inline-block size-2 rounded-full mr-2 align-middle ${f.openNow ? "bg-paper" : "bg-chili"}`} />
            {t.openNow}
          </button>

          <label className="flex flex-col gap-1 md:ml-auto">
            <span className="kicker text-muted">{t.sortBy}</span>
            <select
              value={f.sort}
              onChange={(e) => {
                const sort = e.target.value as SortKey;
                if (sort === "distance" && geo.status === "denied") setGeo({ status: "idle" });
                applySort({ sort });
              }}
              className="bg-paper border border-ink px-3 py-1.5 text-sm cursor-pointer"
            >
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {t.sort[s]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {geo.status === "locating" && <p className="text-sm text-muted">{t.locating}</p>}
        {geo.status === "denied" && f.sort === "score" && <p className="text-sm text-chili">{t.locationDenied}</p>}
        {error && <p className="text-sm text-chili">{error}</p>}
      </section>

      {/* ── 结果信息 ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
        <div className="flex items-center gap-4">
          <strong aria-live="polite">{isPending || firstLoad ? t.searching : t.shown(ranked.length)}</strong>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setQDraft("");
                applySearch({ cuisines: [], area: null, prices: [], openNow: false, q: "" });
              }}
              className="underline underline-offset-4 hover:text-chili cursor-pointer"
            >
              {t.clearFilters}
            </button>
          ) : null}
        </div>
        <PoweredByGoogle />
      </div>

      {/* ── 卡片列表 ── */}
      <div className={`transition-opacity ${isPending ? "opacity-40 pointer-events-none" : ""}`} aria-busy={isPending}>
        {firstLoad ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <CardSkeleton />
              </li>
            ))}
          </ul>
        ) : ranked.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ranked.map((r, i) => (
              <li key={r.id}>
                <RestaurantCard locale={locale} r={r} rank={f.sort === "score" ? i + 1 : undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-20 text-center text-muted">{t.noResults}</p>
        )}
      </div>

      {/* ── 加载更多 ── */}
      <div className="mt-8 text-center">
        {hasMore ? (
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore || isPending}
            className="border border-ink bg-paper px-8 py-3 font-bold hover:bg-ink hover:text-paper disabled:opacity-50 cursor-pointer"
          >
            {loadingMore ? t.loadingMore : t.loadMore}
          </button>
        ) : ranked.length >= 20 ? (
          <p className="text-sm text-muted max-w-md mx-auto">{t.moreHint}</p>
        ) : null}
      </div>

      {/* ── 排序说明 + m 可调 ── */}
      <details className="mt-10 text-sm text-muted border-t border-ink/20 pt-4">
        <summary className="cursor-pointer select-none">{t.advanced}</summary>
        <p className="mt-3">{t.rankingNote(f.m, C.toFixed(2))}</p>
        <p className="mt-2 font-mono text-xs">score = (v / (v + m)) × R + (m / (v + m)) × C</p>
        <label className="mt-3 flex items-center gap-3">
          {t.minVotes}
          <input
            type="number"
            min={0}
            max={5000}
            step={10}
            value={f.m}
            onChange={(e) => applySort({ m: Math.max(0, Math.min(5000, Number(e.target.value) || 0)) })}
            className="w-24 bg-paper border border-ink px-2 py-1"
          />
        </label>
      </details>
    </div>
  );
}
